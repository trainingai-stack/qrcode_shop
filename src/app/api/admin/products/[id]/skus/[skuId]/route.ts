import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; skuId: string }> },
) {
  const { skuId } = await params;
  const body = await request.json();

  const sku = await prisma.productSku.update({
    where: { id: toNumber(skuId) },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      price: body.price !== undefined ? String(body.price) : undefined,
      sort: body.sort !== undefined ? toNumber(body.sort, 0) : undefined,
    },
  });

  return NextResponse.json(sku);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; skuId: string }> },
) {
  const { skuId } = await params;

  await prisma.productSku.delete({
    where: { id: toNumber(skuId) },
  });

  return NextResponse.json({ ok: true });
}
