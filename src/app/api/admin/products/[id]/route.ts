import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const product = await prisma.product.update({
    where: { id: toNumber(id) },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      price: body.price !== undefined ? String(body.price) : undefined,
      imageUrl:
        body.imageUrl !== undefined
          ? body.imageUrl
            ? String(body.imageUrl)
            : null
          : undefined,
      description:
        body.description !== undefined
          ? body.description
            ? String(body.description)
            : null
          : undefined,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : undefined,
      sort: body.sort !== undefined ? toNumber(body.sort, 0) : undefined,
      categoryId:
        body.categoryId !== undefined
          ? body.categoryId
            ? toNumber(body.categoryId)
            : null
          : undefined,
    },
    include: {
      skus: true,
    },
  });

  return NextResponse.json(product);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  await prisma.product.delete({
    where: { id: toNumber(id) },
  });

  return NextResponse.json({ ok: true });
}
