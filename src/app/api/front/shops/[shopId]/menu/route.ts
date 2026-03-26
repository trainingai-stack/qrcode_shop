import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shopId: string }> }
) {
  const { shopId } = await params;
  const id = toNumber(shopId);

  const shop = await prisma.shop.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      title: true,
      bannerUrl: true,
      address: true,
      businessHours: true,
      isOpen: true,
      products: {
        where: { enabled: true },
        orderBy: [{ sort: "asc" }, { id: "asc" }],
        select: {
          id: true,
          name: true,
          price: true,
          imageUrl: true,
          description: true,
          categoryId: true,
          skus: {
            orderBy: [{ sort: "asc" }, { id: "asc" }],
            select: {
              id: true,
              name: true,
              price: true,
            },
          },
        },
      },
      categories: {
        orderBy: [{ sort: "asc" }, { id: "asc" }],
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  return NextResponse.json(shop);
}
