import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const productId = toNumber(id, 0);

  const skus = await prisma.productSku.findMany({
    where: { productId },
    orderBy: [{ sort: "asc" }, { id: "asc" }],
  });

  return NextResponse.json(skus);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const body = await request.json();
  const { id } = await params;
  const productId = toNumber(id, 0);

  const sku = await prisma.productSku.create({
    data: {
      productId,
      name: String(body.name ?? ""),
      price: String(body.price ?? "0"),
      enabled: body.enabled === undefined ? true : Boolean(body.enabled),
      sort: toNumber(body.sort, 0),
    },
  });

  return NextResponse.json(sku, { status: 201 });
}
