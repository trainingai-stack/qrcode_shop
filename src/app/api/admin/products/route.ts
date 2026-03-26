import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID, toNumber } from "@/lib/constants";

export async function GET() {
  const products = await prisma.product.findMany({
    where: { shopId: DEFAULT_SHOP_ID },
    orderBy: [{ sort: "asc" }, { id: "asc" }],
    include: {
      category: true,
      skus: {
        orderBy: { sort: "asc" },
      },
    },
  });

  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const body = await request.json();

  const product = await prisma.product.create({
    data: {
      shopId: DEFAULT_SHOP_ID,
      name: String(body.name ?? ""),
      price: String(body.price ?? "0"),
      imageUrl: body.imageUrl ? String(body.imageUrl) : null,
      description: body.description ? String(body.description) : null,
      enabled: body.enabled === undefined ? true : Boolean(body.enabled),
      sort: toNumber(body.sort, 0),
      categoryId: body.categoryId ? toNumber(body.categoryId) : null,
    },
    include: {
      category: true,
      skus: true,
    },
  });

  return NextResponse.json(product, { status: 201 });
}
