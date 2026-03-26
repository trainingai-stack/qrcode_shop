import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID } from "@/lib/constants";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");

  const baseDate = date ? new Date(`${date}T00:00:00`) : new Date();
  const start = new Date(baseDate);
  start.setHours(0, 0, 0, 0);
  const end = new Date(baseDate);
  end.setHours(23, 59, 59, 999);

  const orders = await prisma.order.findMany({
    where: {
      shopId: DEFAULT_SHOP_ID,
      status: "DONE",
      finishedAt: {
        gte: start,
        lte: end,
      },
    },
    select: {
      id: true,
      totalAmount: true,
      finishedAt: true,
      orderNo: true,
    },
    orderBy: { finishedAt: "desc" },
  });

  const totalAmount = orders.reduce((acc, order) => acc + Number(order.totalAmount), 0);

  return NextResponse.json({
    date: start.toISOString().slice(0, 10),
    orderCount: orders.length,
    totalAmount: totalAmount.toFixed(2),
    orders,
  });
}
