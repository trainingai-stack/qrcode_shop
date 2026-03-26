import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const skus = await prisma.productSku.findMany({
    where: { productId: toNumber(id) },
    orderBy: [{ sort: "asc" }, { id: "asc" }],
  });

  return NextResponse.json(skus);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const sku = await prisma.productSku.create({
    data: {
      productId: toNumber(id),
      name: String(body.name ?? ""),
      price: String(body.price ?? "0"),
      sort: toNumber(body.sort, 0),
    },
  });

  return NextResponse.json(sku, { status: 201 });
}
