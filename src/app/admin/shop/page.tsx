"use client";

import { useEffect, useState } from "react";

type Shop = {
 id: number;
 name: string;
 title: string;
 bannerUrl: string | null;
 logoUrl: string | null;
 address: string | null;
 businessHours: string | null;
 isOpen: boolean;
 frontBaseUrl: string;
};

export default function AdminShopPage() {
 const [shop, setShop] = useState<Shop | null>(null);
 const [saving, setSaving] = useState(false);

 useEffect(() => {
 fetch("/api/admin/shop")
 .then((res) => res.json())
 .then((data) => setShop(data));
 }, []);

 async function save() {
 if (!shop) return;
 setSaving(true);
 await fetch("/api/admin/shop", {
 method: "PUT",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(shop),
 });
 setSaving(false);
 }

 if (!shop) return <div>加载中...</div>;

 return (
 <div className="space-y-4">
 <h1 className="text-xl font-semibold">店铺信息设置</h1>
 <div className="grid max-w-2xl gap-3 rounded border bg-white p-4">
 <label className="grid gap-1 text-sm">
 <span>店铺名称</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.name}
 onChange={(e) => setShop({ ...shop, name: e.target.value })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>店铺标题</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.title}
 onChange={(e) => setShop({ ...shop, title: e.target.value })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>店招图 URL</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.bannerUrl ?? ""}
 onChange={(e) => setShop({ ...shop, bannerUrl: e.target.value || null })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>Logo URL</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.logoUrl ?? ""}
 onChange={(e) => setShop({ ...shop, logoUrl: e.target.value || null })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>地址</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.address ?? ""}
 onChange={(e) => setShop({ ...shop, address: e.target.value || null })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>营业时间</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.businessHours ?? ""}
 onChange={(e) => setShop({ ...shop, businessHours: e.target.value || null })}
 />
 </label>

 <label className="grid gap-1 text-sm">
 <span>前台基础地址</span>
 <input
 className="rounded border px-3 py-2"
 value={shop.frontBaseUrl}
 onChange={(e) => setShop({ ...shop, frontBaseUrl: e.target.value })}
 />
 </label>

 <label className="flex items-center gap-2 text-sm">
 <input
 type="checkbox"
 checked={shop.isOpen}
 onChange={(e) => setShop({ ...shop, isOpen: e.target.checked })}
 />
 <span>营业中</span>
 </label>

 <button
 className="w-fit rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
 onClick={save}
 disabled={saving}
 >
 {saving ? "保存中..." : "保存配置"}
 </button>
 </div>
 </div>
 );
}
