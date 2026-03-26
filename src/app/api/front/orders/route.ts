import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/constants";

type OrderItemInput = {
  productId: number;
  skuId?: number;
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

  // 获取所有SKU
  const skuIds = items.map((item) => toNumber(item.skuId)).filter(Boolean);
  const skus = skuIds.length > 0 
    ? await prisma.productSku.findMany({
        where: { id: { in: skuIds } },
      })
    : [];
  const skuMap = new Map(skus.map((s) => [s.id, s]));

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
    
    // 如果有SKU，使用SKU的价格和名称
    let price = Number(product.price);
    let skuName: string | null = null;
    
    if (item.skuId) {
      const sku = skuMap.get(item.skuId);
      if (sku && sku.productId === product.id) {
        price = Number(sku.price);
        skuName = sku.name;
      }
    }
    
    const lineAmount = price * item.qty;

    return {
      productId: product.id,
      skuId: item.skuId,
      productNameSnapshot: product.name,
      skuNameSnapshot: skuName,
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
        create: lineItems,
      },
    },
    include: {
      items: true,
    },
  });

  return NextResponse.json(order, { status: 201 });
}
