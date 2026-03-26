import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID, toNumber } from "@/lib/constants";

export async function GET(request: Request) {
 const shop = await prisma.shop.findUnique({ where: { id: DEFAULT_SHOP_ID } });

 if (!shop) {
 return NextResponse.json({ error: "Shop not found" }, { status: 404 });
 }

 const { searchParams } = new URL(request.url);
 const tableCount = Math.max(1, Math.min(200, toNumber(searchParams.get("tableCount"), 1)));
 const baseUrl = `${shop.frontBaseUrl.replace(/\/$/, "")}/s/${shop.id}/menu`;

 const items = await Promise.all(
 Array.from({ length: tableCount }, async (_, index) => {
 const tableNo = index + 1;
 const url = `${baseUrl}?tableNo=${tableNo}`;
 const qrCodeDataUrl = await QRCode.toDataURL(url, { width: 300, margin: 2 });
 return { tableNo, url, qrCodeDataUrl };
 }),
 );

 return NextResponse.json({
 shopId: shop.id,
 baseUrl,
 tableCount,
 items,
 });
}
