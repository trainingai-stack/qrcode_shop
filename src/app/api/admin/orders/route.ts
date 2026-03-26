import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID } from "@/lib/constants";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const orders = await prisma.order.findMany({
    where: {
      shopId: DEFAULT_SHOP_ID,
      status: status ? (status as "NEW" | "SERVED" | "DONE" | "CANCELLED") : undefined,
    },
    include: {
      items: true,
    },
    orderBy: [{ createdAt: "desc" }],
  });

  const newCount = await prisma.order.count({
    where: {
      shopId: DEFAULT_SHOP_ID,
      status: "NEW",
    },
  });

  return NextResponse.json({
    newCount,
    orders,
  });
}
