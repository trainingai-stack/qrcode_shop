import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { DEFAULT_SHOP_ID } from "@/lib/constants";

export async function GET() {
 const shop = await prisma.shop.findUnique({
 where: { id: DEFAULT_SHOP_ID },
 });

 if (!shop) {
 return NextResponse.json({ error: "Shop not found" }, { status: 404 });
 }

 return NextResponse.json(shop);
}

export async function PUT(request: Request) {
 const body = await request.json();

 const updated = await prisma.shop.update({
 where: { id: DEFAULT_SHOP_ID },
 data: {
 name: String(body.name ?? ""),
 title: String(body.title ?? ""),
 bannerUrl: body.bannerUrl ? String(body.bannerUrl) : null,
 logoUrl: body.logoUrl ? String(body.logoUrl) : null,
 address: body.address ? String(body.address) : null,
 businessHours: body.businessHours ? String(body.businessHours) : null,
 isOpen: Boolean(body.isOpen),
 frontBaseUrl: String(body.frontBaseUrl ?? ""),
 },
 });

 return NextResponse.json(updated);
}
