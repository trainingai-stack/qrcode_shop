"use client";

import { useEffect, useMemo, useState } from "react";

type AccountingOrder = {
 id: number;
 orderNo: string;
 totalAmount: string;
 finishedAt: string;
};

type AccountingResp = {
 date: string;
 orderCount: number;
 totalAmount: string;
 orders: AccountingOrder[];
};

function today() {
 return new Date().toISOString().slice(0, 10);
}

export default function AccountingPage() {
 const [date, setDate] = useState(today());
 const [data, setData] = useState<AccountingResp | null>(null);

 useEffect(() => {
 fetch(`/api/admin/accounting/daily?date=${date}`, { cache: "no-store" })
 .then((res) => res.json())
 .then((json) => setData(json));
 }, [date]);

 const rows = useMemo(() => data?.orders ?? [], [data]);

 return (
 <div className="space-y-4">
 <h1 className="text-xl font-semibold">记账统计</h1>
 <label className="flex items-center gap-2 text-sm">
 <span>选择日期</span>
 <input
 type="date"
 className="rounded border px-3 py-2"
 value={date}
 onChange={(e) => setDate(e.target.value)}
 />
 </label>

 <div className="grid gap-3 sm:grid-cols-2">
 <div className="rounded border bg-white p-4">
 <div className="text-xs text-slate-500">已完成订单数</div>
 <div className="mt-2 text-2xl font-bold">{data?.orderCount ?? 0}</div>
 </div>
 <div className="rounded border bg-white p-4">
 <div className="text-xs text-slate-500">已完成订单金额</div>
 <div className="mt-2 text-2xl font-bold">¥{data?.totalAmount ?? "0.00"}</div>
 </div>
 </div>

 <div className="rounded border bg-white p-4">
 <h2 className="mb-3 font-medium">明细</h2>
 <div className="grid gap-2 text-sm">
 {rows.map((order) => (
 <div key={order.id} className="flex items-center justify-between rounded border p-2">
 <span>{order.orderNo}</span>
 <span>¥{Number(order.totalAmount).toFixed(2)}</span>
 </div>
 ))}
 {rows.length === 0 ? <div className="text-slate-500">暂无已完成订单</div> : null}
 </div>
 </div>
 </div>
 );
}
