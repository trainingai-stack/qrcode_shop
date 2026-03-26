import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const body = await request.json();
  const { id } = await params;
  const skuId = toNumber(id, 0);

  const sku = await prisma.productSku.update({
    where: { id: skuId },
    data: {
      name: body.name !== undefined ? String(body.name) : undefined,
      price: body.price !== undefined ? String(body.price) : undefined,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : undefined,
      sort: body.sort !== undefined ? toNumber(body.sort, 0) : undefined,
    },
  });

  return NextResponse.json(sku);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const skuId = toNumber(id, 0);

  await prisma.productSku.delete({
    where: { id: skuId },
  });

  return NextResponse.json({ success: true });
}
