import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const body = await request.json();
  const { id } = await params;
  const categoryId = toNumber(id, 0);

  const category = await prisma.category.update({
    where: { id: categoryId },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : undefined,
      sort: body.sort !== undefined ? toNumber(body.sort, 0) : undefined,
    },
  });

  return NextResponse.json(category);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const categoryId = toNumber(id, 0);

  await prisma.$transaction([
    prisma.product.updateMany({
      where: { categoryId: categoryId },
      data: { categoryId: null },
    }),
    prisma.category.delete({
      where: { id: categoryId },
    }),
  ]);

  return NextResponse.json({ success: true });
}
