import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

const transition: Record<string, string[]> = {
  NEW: ["SERVED", "CANCELLED"],
  SERVED: ["DONE"],
  DONE: [],
  CANCELLED: [],
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = await request.json();
  const nextStatus = String(body.status ?? "");

  const order = await prisma.order.findUnique({ where: { id: toNumber(id) } });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!transition[order.status].includes(nextStatus)) {
    return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: nextStatus as "NEW" | "SERVED" | "DONE" | "CANCELLED",
      finishedAt: nextStatus === "DONE" ? new Date() : null,
    },
  });

  return NextResponse.json(updated);
}
