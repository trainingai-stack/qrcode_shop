import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
 variable: "--font-geist-sans",
 subsets: ["latin"],
});

const geistMono = Geist_Mono({
 variable: "--font-geist-mono",
 subsets: ["latin"],
});

export const metadata: Metadata = {
 title: "扫码点餐系统",
 description: "基于 Next.js + Prisma + SQLite 的单店扫码点餐系统",
};

export default function RootLayout({
 children,
}: Readonly<{
 children: React.ReactNode;
}>) {
 return (
 <html
 lang="zh-CN"
 className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
 >
 <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
 <header className="border-b bg-white">
 <nav className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3 text-sm">
 <Link href="/" className="font-semibold">
 扫码点餐
 </Link>
 <Link href="/admin">后台</Link>
 <Link href="/admin/products">商品管理</Link>
 <Link href="/admin/orders">订单列表</Link>
 <Link href="/admin/accounting">记账</Link>
 <Link href="/admin/qrcode">二维码</Link>
 </nav>
 </header>
 <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">{children}</main>
 </body>
 </html>
 );
}
