"use client";
/* eslint-disable @next/next/no-img-element */

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type Product = {
 id: number;
 name: string;
 price: string;
 imageUrl: string | null;
 description: string | null;
};

type MenuData = {
 id: number;
 name: string;
 title: string;
 bannerUrl: string | null;
 address: string | null;
 businessHours: string | null;
 isOpen: boolean;
 products: Product[];
};

export default function MenuPage() {
 const params = useParams<{ shopId: string }>();
 const searchParams = useSearchParams();
 const shopId = Number(params.shopId);

 const [data, setData] = useState<MenuData | null>(null);
 const [tableNo, setTableNo] = useState(() => searchParams.get("tableNo") ?? "");
 const [dinerCount, setDinerCount] = useState(1);
 const [remark, setRemark] = useState("");
 const [cart, setCart] = useState<Record<number, number>>({});
 const [submitting, setSubmitting] = useState(false);
 const [successText, setSuccessText] = useState("");

 useEffect(() => {
 fetch(`/api/front/shops/${shopId}/menu`)
 .then((res) => res.json())
 .then((json) => setData(json));
 }, [shopId]);



 const total = useMemo(() => {
 if (!data) return 0;
 return data.products.reduce((acc, product) => {
 const qty = cart[product.id] ?? 0;
 return acc + Number(product.price) * qty;
 }, 0);
 }, [data, cart]);

 function changeQty(productId: number, delta: number) {
 setCart((prev) => {
 const next = { ...prev };
 const qty = (next[productId] ?? 0) + delta;
 if (qty <= 0) delete next[productId];
 else next[productId] = qty;
 return next;
 });
 }

 async function submitOrder() {
 if (!data) return;
 const items = Object.entries(cart).map(([productId, qty]) => ({
 productId: Number(productId),
 qty,
 }));
 if (items.length === 0) return;

 setSubmitting(true);
 const res = await fetch("/api/front/orders", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 shopId: data.id,
 tableNo,
 dinerCount,
 remark,
 items,
 }),
 });
 const json = await res.json();
 setSubmitting(false);

 if (res.ok) {
 setSuccessText(`下单成功，订单号 ${json.orderNo ?? json.id}`);
 setCart({});
 }
 }

 if (!data) return <div className="p-4">加载中...</div>;
 if (!data.isOpen) return <div className="p-4">店铺暂未营业</div>;

 return (
 <div className="mx-auto max-w-md space-y-4 pb-24">
 <div className="overflow-hidden rounded-xl bg-white shadow-sm">
 {data.bannerUrl ? (
 <img src={data.bannerUrl} alt="店招图" className="h-44 w-full object-cover" />
 ) : (
 <div className="flex h-44 items-center justify-center bg-slate-200 text-slate-600">店招图</div>
 )}
 <div className="space-y-1 p-4">
 <h1 className="text-xl font-semibold">{data.title || data.name}</h1>
 {data.address ? <p className="text-xs text-slate-500">地址：{data.address}</p> : null}
 {data.businessHours ? <p className="text-xs text-slate-500">营业时间：{data.businessHours}</p> : null}
 </div>
 </div>

 <div className="space-y-2">
 {data.products.map((product) => (
 <div key={product.id} className="flex gap-3 rounded-xl bg-white p-3 shadow-sm">
 <div className="h-20 w-20 overflow-hidden rounded bg-slate-100">
 {product.imageUrl ? (
 <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
 ) : (
 <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">暂无图</div>
 )}
 </div>
 <div className="flex flex-1 flex-col justify-between">
 <div>
 <div className="font-medium">{product.name}</div>
 {product.description ? <div className="text-xs text-slate-500">{product.description}</div> : null}
 <div className="mt-1 text-red-600">¥{Number(product.price).toFixed(2)}</div>
 </div>
 <div className="flex items-center justify-end gap-2">
 <button className="rounded border px-2" onClick={() => changeQty(product.id, -1)}>
 -
 </button>
 <span className="w-6 text-center">{cart[product.id] ?? 0}</span>
 <button className="rounded border px-2" onClick={() => changeQty(product.id, 1)}>
 +
 </button>
 </div>
 </div>
 </div>
 ))}
 </div>

 <div className="space-y-2 rounded-xl bg-white p-4 shadow-sm">
 <h2 className="font-medium">就餐信息</h2>
 <input
 className="w-full rounded border px-3 py-2"
 placeholder="桌号"
 value={tableNo}
 onChange={(e) => setTableNo(e.target.value)}
 />
 <input
 className="w-full rounded border px-3 py-2"
 type="number"
 min={1}
 value={dinerCount}
 onChange={(e) => setDinerCount(Math.max(1, Number(e.target.value) || 1))}
 placeholder="人数"
 />
 <textarea
 className="w-full rounded border px-3 py-2"
 placeholder="备注（如少辣、不要香菜）"
 value={remark}
 onChange={(e) => setRemark(e.target.value)}
 />
 {successText ? <div className="text-sm text-emerald-600">{successText}</div> : null}
 </div>

 <div className="fixed bottom-0 left-0 right-0 border-t bg-white p-3">
 <div className="mx-auto flex max-w-md items-center justify-between">
 <div>
 <div className="text-xs text-slate-500">合计</div>
 <div className="text-lg font-semibold">¥{total.toFixed(2)}</div>
 </div>
 <button
 className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
 disabled={submitting || total <= 0}
 onClick={submitOrder}
 >
 {submitting ? "提交中..." : "提交订单"}
 </button>
 </div>
 </div>
 </div>
 );
}
