"use client";

import { useEffect, useState } from "react";

type Product = {
 id: number;
 name: string;
 price: string;
 imageUrl: string | null;
 description: string | null;
};

type ProductDraft = {
 id: number;
 name: string;
 price: string;
 imageUrl: string;
 description: string;
 sort: number;
 enabled: boolean;
};

export default function AdminProductsPage() {
 const [products, setProducts] = useState<ProductDraft[]>([]);
 const [newProduct, setNewProduct] = useState<Omit<ProductDraft, "id">>({
 name: "",
 price: "",
 imageUrl: "",
 description: "",
 sort: 0,
 enabled: true,
 });
 const [savingId, setSavingId] = useState<number | null>(null);
 const [deletingId, setDeletingId] = useState<number | null>(null);
 const [creating, setCreating] = useState(false);

 async function load() {
 const res = await fetch("/api/admin/products", { cache: "no-store" });
 const data = await res.json();
 setProducts(
 (data ?? []).map((p: Product & { sort: number; enabled: boolean }) => ({
 id: p.id,
 name: p.name,
 price: String(p.price),
 imageUrl: p.imageUrl ?? "",
 description: p.description ?? "",
 sort: p.sort,
 enabled: p.enabled,
 })),
 );
 }

 useEffect(() => {
 fetch("/api/admin/products", { cache: "no-store" })
 .then((res) => res.json())
 .then((data) => {
 setProducts(
 (data ?? []).map((p: Product & { sort: number; enabled: boolean }) => ({
 id: p.id,
 name: p.name,
 price: String(p.price),
 imageUrl: p.imageUrl ?? "",
 description: p.description ?? "",
 sort: p.sort,
 enabled: p.enabled,
 })),
 );
 });
 }, []);

 async function createProduct() {
 if (!newProduct.name.trim() || !newProduct.price) return;
 setCreating(true);
 await fetch("/api/admin/products", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify(newProduct),
 });
 setCreating(false);
 setNewProduct({
 name: "",
 price: "",
 imageUrl: "",
 description: "",
 sort: 0,
 enabled: true,
 });
 await load();
 }

 async function saveRow(row: ProductDraft) {
 setSavingId(row.id);
 await fetch(`/api/admin/products/${row.id}`, {
 method: "PUT",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 name: row.name,
 price: row.price,
 imageUrl: row.imageUrl,
 description: row.description,
 sort: row.sort,
 enabled: row.enabled,
 }),
 });
 setSavingId(null);
 await load();
 }

 async function deleteRow(id: number) {
 setDeletingId(id);
 await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
 setDeletingId(null);
 await load();
 }

 function patchRow(id: number, patch: Partial<ProductDraft>) {
 setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
 }

 return (
 <div className="space-y-4">
 <h1 className="text-xl font-semibold">商品管理</h1>

 <div className="overflow-x-auto rounded border bg-white">
 <table className="w-full min-w-[980px] text-sm">
 <thead className="bg-slate-100">
 <tr>
 <th className="px-3 py-2 text-left">商品名</th>
 <th className="px-3 py-2 text-left">价格</th>
 <th className="px-3 py-2 text-left">图片URL</th>
 <th className="px-3 py-2 text-left">描述</th>
 <th className="px-3 py-2 text-left">排序</th>
 <th className="px-3 py-2 text-left">上架</th>
 <th className="px-3 py-2 text-left">操作</th>
 </tr>
 </thead>
 <tbody>
 <tr className="border-t bg-emerald-50">
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={newProduct.name}
 onChange={(e) => setNewProduct((s) => ({ ...s, name: e.target.value }))}
 placeholder="新增商品名"
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={newProduct.price}
 onChange={(e) => setNewProduct((s) => ({ ...s, price: e.target.value }))}
 placeholder="0.00"
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={newProduct.imageUrl}
 onChange={(e) => setNewProduct((s) => ({ ...s, imageUrl: e.target.value }))}
 placeholder="https://..."
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={newProduct.description}
 onChange={(e) => setNewProduct((s) => ({ ...s, description: e.target.value }))}
 placeholder="描述"
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-20 rounded border px-2 py-1"
 type="number"
 value={newProduct.sort}
 onChange={(e) => setNewProduct((s) => ({ ...s, sort: Number(e.target.value) || 0 }))}
 />
 </td>
 <td className="px-3 py-2">
 <input
 type="checkbox"
 checked={newProduct.enabled}
 onChange={(e) => setNewProduct((s) => ({ ...s, enabled: e.target.checked }))}
 />
 </td>
 <td className="px-3 py-2">
 <button
 className="rounded bg-slate-900 px-3 py-1 text-white disabled:opacity-60"
 onClick={createProduct}
 disabled={creating}
 >
 {creating ? "新增中..." : "新增"}
 </button>
 </td>
 </tr>

 {products.map((row) => (
 <tr key={row.id} className="border-t">
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={row.name}
 onChange={(e) => patchRow(row.id, { name: e.target.value })}
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={row.price}
 onChange={(e) => patchRow(row.id, { price: e.target.value })}
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={row.imageUrl}
 onChange={(e) => patchRow(row.id, { imageUrl: e.target.value })}
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-full rounded border px-2 py-1"
 value={row.description}
 onChange={(e) => patchRow(row.id, { description: e.target.value })}
 />
 </td>
 <td className="px-3 py-2">
 <input
 className="w-20 rounded border px-2 py-1"
 type="number"
 value={row.sort}
 onChange={(e) => patchRow(row.id, { sort: Number(e.target.value) || 0 })}
 />
 </td>
 <td className="px-3 py-2">
 <input
 type="checkbox"
 checked={row.enabled}
 onChange={(e) => patchRow(row.id, { enabled: e.target.checked })}
 />
 </td>
 <td className="px-3 py-2">
 <div className="flex gap-2">
 <button
 className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-60"
 onClick={() => void saveRow(row)}
 disabled={savingId === row.id}
 >
 {savingId === row.id ? "保存中" : "保存"}
 </button>
 <button
 className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-60"
 onClick={() => void deleteRow(row.id)}
 disabled={deletingId === row.id}
 >
 {deletingId === row.id ? "删除中" : "删除"}
 </button>
 </div>
 </td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </div>
 );
}
