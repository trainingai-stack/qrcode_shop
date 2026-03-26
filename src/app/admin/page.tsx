"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Dashboard = {
 newCount: number;
 todayDoneCount: number;
 todayDoneAmount: string;
};

function todayStr() {
 return new Date().toISOString().slice(0, 10);
}

export default function AdminHomePage() {
 const [data, setData] = useState<Dashboard>({
 newCount: 0,
 todayDoneCount: 0,
 todayDoneAmount: "0.00",
 });

 useEffect(() => {
 async function load() {
 const [ordersRes, accountingRes] = await Promise.all([
 fetch("/api/admin/orders"),
 fetch(`/api/admin/accounting/daily?date=${todayStr()}`),
 ]);
 const ordersJson = await ordersRes.json();
 const accountingJson = await accountingRes.json();

 setData({
 newCount: Number(ordersJson.newCount ?? 0),
 todayDoneCount: Number(accountingJson.orderCount ?? 0),
 todayDoneAmount: String(accountingJson.totalAmount ?? "0.00"),
 });
 }

 void load();
 }, []);

 return (
 <div className="space-y-6">
 <h1 className="text-xl font-semibold">后台首页</h1>
 <div className="grid gap-3 sm:grid-cols-3">
 <div className="rounded border bg-white p-4">
 <div className="text-xs text-slate-500">新订单</div>
 <div className="mt-2 text-2xl font-bold text-red-600">{data.newCount}</div>
 </div>
 <div className="rounded border bg-white p-4">
 <div className="text-xs text-slate-500">今日已完成单数</div>
 <div className="mt-2 text-2xl font-bold">{data.todayDoneCount}</div>
 </div>
 <div className="rounded border bg-white p-4">
 <div className="text-xs text-slate-500">今日已完成金额</div>
 <div className="mt-2 text-2xl font-bold">¥{data.todayDoneAmount}</div>
 </div>
 </div>

 <div className="flex flex-wrap gap-2">
 <Link className="rounded border bg-white px-4 py-2" href="/admin/orders">
 查看订单
 </Link>
 <Link className="rounded border bg-white px-4 py-2" href="/admin/categories">
 分类管理
 </Link>
 <Link className="rounded border bg-white px-4 py-2" href="/admin/products">
 菜品管理
 </Link>
 <Link className="rounded border bg-white px-4 py-2" href="/admin/qrcode">
 店铺二维码
 </Link>
 </div>
 </div>
 );
}
