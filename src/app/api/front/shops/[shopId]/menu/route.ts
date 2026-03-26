import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shopId: string }> },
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
    },
  });

  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  // 获取分类和菜品
  const categories = await prisma.category.findMany({
    where: { shopId: id },
    orderBy: { sort: "asc" },
    include: {
      products: {
        where: { enabled: true },
        orderBy: [{ sort: "asc" }, { id: "asc" }],
        include: {
          skus: {
            orderBy: { sort: "asc" },
          },
        },
      },
    },
  });

  // 获取未分类的菜品
  const uncategorizedProducts = await prisma.product.findMany({
    where: { shopId: id, enabled: true, categoryId: null },
    orderBy: [{ sort: "asc" }, { id: "asc" }],
    include: {
      skus: {
        orderBy: { sort: "asc" },
      },
    },
  });

  return NextResponse.json({
    ...shop,
    categories,
    uncategorizedProducts,
  });
}
