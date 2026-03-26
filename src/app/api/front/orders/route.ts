import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

type OrderItemInput = {
  productId: number;
  skuId: number | null;
  qty: number;
};

function buildOrderNo(shopId: number): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `S${shopId}-${y}${m}${d}${hh}${mm}${ss}${rand}`;
}

export async function POST(request: Request) {
  const body = await request.json();
  const shopId = toNumber(body.shopId);
  const dinerCount = toNumber(body.dinerCount, 1);
  const tableNo = body.tableNo ? String(body.tableNo) : null;
  const remark = body.remark ? String(body.remark) : null;
  const items = (Array.isArray(body.items) ? body.items : []) as OrderItemInput[];

  if (!shopId || items.length === 0) {
    return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
  }

  const productIds = items.map((item) => toNumber(item.productId)).filter(Boolean);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, shopId, enabled: true },
    include: {
      skus: true,
    },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  const normalizedItems = items
    .map((item) => ({
      productId: toNumber(item.productId),
      skuId: item.skuId ? toNumber(item.skuId) : null,
      qty: Math.max(1, toNumber(item.qty, 1)),
    }))
    .filter((item) => item.productId && productMap.has(item.productId));

  if (normalizedItems.length === 0) {
    return NextResponse.json({ error: "No valid items" }, { status: 400 });
  }

  const lineItems = normalizedItems.map((item) => {
    const product = productMap.get(item.productId)!;
    const sku = item.skuId ? product.skus.find((s) => s.id === item.skuId) : null;
    const price = sku ? Number(sku.price) : Number(product.price);
    const lineAmount = price * item.qty;

    return {
      productId: product.id,
      skuId: sku?.id ?? null,
      productNameSnapshot: product.name,
      skuNameSnapshot: sku?.name ?? null,
      priceSnapshot: price.toFixed(2),
      qty: item.qty,
      lineAmount: lineAmount.toFixed(2),
    };
  });

  const totalAmount = lineItems.reduce((acc, item) => acc + Number(item.lineAmount), 0);

  const order = await prisma.order.create({
    data: {
      shopId,
      orderNo: buildOrderNo(shopId),
      status: "NEW",
      dinerCount,
      tableNo,
      remark,
      totalAmount: totalAmount.toFixed(2),
      items: {
        create: lineItems.map((item) => ({
          productId: item.productId,
          skuId: item.skuId,
          productNameSnapshot: item.productNameSnapshot,
          skuNameSnapshot: item.skuNameSnapshot,
          priceSnapshot: item.priceSnapshot,
          qty: item.qty,
          lineAmount: item.lineAmount,
        })),
      },
    },
    include: {
      items: true,
    },
  });

  return NextResponse.json(order, { status: 201 });
}
