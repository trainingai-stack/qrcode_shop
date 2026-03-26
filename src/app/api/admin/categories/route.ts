import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID, toNumber } from "@/lib/constants";

export async function GET() {
  const categories = await prisma.category.findMany({
    where: { shopId: DEFAULT_SHOP_ID },
    orderBy: [{ sort: "asc" }, { id: "asc" }],
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  const body = await request.json();

  const category = await prisma.category.create({
    data: {
      shopId: DEFAULT_SHOP_ID,
      name: String(body.name ?? ""),
      enabled: body.enabled === undefined ? true : Boolean(body.enabled),
      sort: toNumber(body.sort, 0),
    },
  });

  return NextResponse.json(category, { status: 201 });
}
