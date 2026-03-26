import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();

  const category = await prisma.category.update({
    where: { id: toNumber(id) },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      sort: body.sort !== undefined ? toNumber(body.sort, 0) : undefined,
    },
  });

  return NextResponse.json(category);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  // 将该分类下的菜品分类置为null
  await prisma.product.updateMany({
    where: { categoryId: toNumber(id) },
    data: { categoryId: null },
  });

  await prisma.category.delete({
    where: { id: toNumber(id) },
  });

  return NextResponse.json({ ok: true });
}
