"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type QrItem = {
 tableNo: number;
 url: string;
 qrCodeDataUrl: string;
};

type QrResp = {
 shopId: number;
 baseUrl: string;
 tableCount: number;
 items: QrItem[];
};

export default function AdminQrcodePage() {
 const [tableCount, setTableCount] = useState(10);
 const [data, setData] = useState<QrResp | null>(null);
 const [loading, setLoading] = useState(false);

 async function load(count: number) {
 setLoading(true);
 const res = await fetch(`/api/admin/qrcode?tableCount=${count}`, { cache: "no-store" });
 setData(await res.json());
 setLoading(false);
 }

 useEffect(() => {
 fetch(`/api/admin/qrcode?tableCount=${tableCount}`, { cache: "no-store" })
 .then((res) => res.json())
 .then((json) => setData(json));
 }, [tableCount]);

 return (
 <div className="space-y-4">
 <h1 className="text-xl font-semibold">按桌号批量二维码</h1>

 <div className="flex items-end gap-2 rounded border bg-white p-4">
 <label className="grid gap-1 text-sm">
 <span>桌数</span>
 <input
 className="w-28 rounded border px-3 py-2"
 type="number"
 min={1}
 max={200}
 value={tableCount}
 onChange={(e) => setTableCount(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
 />
 </label>
 <button
 className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
 onClick={() => void load(tableCount)}
 disabled={loading}
 >
 {loading ? "生成中..." : "生成二维码"}
 </button>
 </div>

 {data ? (
 <div className="space-y-3">
 <p className="text-sm text-slate-600 break-all">基础链接：{data.baseUrl}</p>
 <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
 {data.items.map((item) => (
 <div key={item.tableNo} className="space-y-2 rounded border bg-white p-3">
 <div className="font-medium">{item.tableNo} 号桌</div>
 <Image src={item.qrCodeDataUrl} alt={`${item.tableNo}号桌二维码`} width={220} height={220} />
 <p className="text-xs text-slate-500 break-all">{item.url}</p>
 </div>
 ))}
 </div>
 </div>
 ) : (
 <div>暂无二维码数据</div>
 )}
 </div>
 );
}
