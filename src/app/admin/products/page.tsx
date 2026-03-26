"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
};

type Sku = {
  id: number;
  name: string;
  price: string;
  sort: number;
};

type Product = {
  id: number;
  name: string;
  price: string;
  imageUrl: string | null;
  description: string | null;
  category: Category | null;
  skus: Sku[];
};

type ProductDraft = {
  id: number;
  name: string;
  price: string;
  imageUrl: string;
  description: string;
  sort: number;
  enabled: boolean;
  categoryId: number | null;
  skus: Sku[];
  showSkus: boolean;
  hasChanges: boolean;
};

export default function AdminProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<ProductDraft[]>([]);
  const [newProduct, setNewProduct] = useState<Omit<ProductDraft, "id" | "skus" | "showSkus" | "hasChanges">>({
    name: "",
    price: "",
    imageUrl: "",
    description: "",
    sort: 0,
    enabled: true,
    categoryId: null,
  });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  async function loadCategories() {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    const data = await res.json();
    setCategories(data ?? []);
  }

  async function loadProducts() {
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
        categoryId: p.category?.id ?? null,
        skus: p.skus ?? [],
        showSkus: false,
        hasChanges: false,
      })),
    );
  }

  useEffect(() => {
    loadCategories();
    loadProducts();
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
      categoryId: null,
    });
    await loadProducts();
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
        categoryId: row.categoryId,
      }),
    });
    setSavingId(null);
    // 只重置当前行的hasChanges，保持展开状态
    setProducts((prev) =>
      prev.map((p) => (p.id === row.id ? { ...p, hasChanges: false } : p))
    );
  }

  async function deleteRow(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setDeletingId(null);
    await loadProducts();
  }

  async function addSku(productId: number) {
    await fetch(`/api/admin/products/${productId}/skus`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "新规格", price: "0", sort: 0 }),
    });
    await loadProducts();
    // 保持SKU区域展开
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, showSkus: true } : p))
    );
  }

  async function updateSku(productId: number, sku: Sku) {
    await fetch(`/api/admin/products/${productId}/skus/${sku.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: sku.name, price: sku.price, sort: sku.sort }),
    });
    // 不刷新整个列表，避免收起SKU区域
  }

  async function deleteSku(productId: number, skuId: number) {
    await fetch(`/api/admin/products/${productId}/skus/${skuId}`, {
      method: "DELETE",
    });
    await loadProducts();
    // 保持SKU区域展开
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, showSkus: true } : p))
    );
  }

  function patchRow(id: number, patch: Partial<ProductDraft>) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch, hasChanges: true } : p))
    );
  }

  function patchSku(productId: number, skuId: number, patch: Partial<Sku>) {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              skus: p.skus.map((s) => (s.id === skuId ? { ...s, ...patch } : s)),
              hasChanges: true,
            }
          : p
      )
    );
  }

  function toggleSkus(id: number) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, showSkus: !p.showSkus } : p))
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">菜品管理</h1>

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-3 py-2 text-left">菜品名称</th>
              <th className="px-3 py-2 text-left">价格</th>
              <th className="px-3 py-2 text-left">分类</th>
              <th className="px-3 py-2 text-left">图片URL</th>
              <th className="px-3 py-2 text-left">描述</th>
              <th className="px-3 py-2 text-left">排序</th>
              <th className="px-3 py-2 text-left">上架</th>
              <th className="px-3 py-2 text-left">SKU</th>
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
                  placeholder="新增菜品名称"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  className="w-24 rounded border px-2 py-1"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct((s) => ({ ...s, price: e.target.value }))}
                  placeholder="0.00"
                />
              </td>
              <td className="px-3 py-2">
                <select
                  className="w-32 rounded border px-2 py-1"
                  value={newProduct.categoryId ?? ""}
                  onChange={(e) =>
                    setNewProduct((s) => ({
                      ...s,
                      categoryId: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                >
                  <option value="">未分类</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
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
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, sort: Number(e.target.value) || 0 }))
                  }
                />
              </td>
              <td className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={newProduct.enabled}
                  onChange={(e) => setNewProduct((s) => ({ ...s, enabled: e.target.checked }))}
                />
              </td>
              <td className="px-3 py-2">-</td>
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
              <>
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
                      className="w-24 rounded border px-2 py-1"
                      value={row.price}
                      onChange={(e) => patchRow(row.id, { price: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="w-32 rounded border px-2 py-1"
                      value={row.categoryId ?? ""}
                      onChange={(e) => {
                        const newCategoryId = e.target.value ? Number(e.target.value) : null;
                        patchRow(row.id, { categoryId: newCategoryId });
                      }}
                    >
                      <option value="">未分类</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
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
                      onChange={(e) =>
                        patchRow(row.id, { sort: Number(e.target.value) || 0 })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) => {
                        patchRow(row.id, { enabled: e.target.checked });
                      }}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      className="rounded bg-blue-600 px-2 py-1 text-xs text-white"
                      onClick={() => toggleSkus(row.id)}
                    >
                      {row.skus.length > 0 ? `${row.skus.length}个规格` : "添加规格"}
                      {row.showSkus ? " ▲" : " ▼"}
                    </button>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      {row.hasChanges && (
                        <button
                          className="rounded bg-emerald-600 px-3 py-1 text-white disabled:opacity-60"
                          onClick={() => saveRow(row)}
                          disabled={savingId === row.id}
                        >
                          {savingId === row.id ? "保存中..." : "保存"}
                        </button>
                      )}
                      <button
                        className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-60"
                        onClick={() => deleteRow(row.id)}
                        disabled={deletingId === row.id}
                      >
                        {deletingId === row.id ? "删除中..." : "删除"}
                      </button>
                    </div>
                  </td>
                </tr>
                {row.showSkus && (
                  <tr className="border-t bg-slate-50">
                    <td colSpan={9} className="px-3 py-2">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-sm">SKU管理</span>
                          <button
                            className="rounded bg-emerald-600 px-2 py-1 text-xs text-white"
                            onClick={() => addSku(row.id)}
                          >
                            + 添加SKU
                          </button>
                        </div>
                        {row.skus.length === 0 ? (
                          <div className="text-xs text-slate-500">暂无SKU</div>
                        ) : (
                          <div className="space-y-1">
                            {row.skus.map((sku) => (
                              <div key={sku.id} className="flex items-center gap-2">
                                <input
                                  className="w-32 rounded border px-2 py-1 text-sm"
                                  value={sku.name}
                                  onChange={(e) =>
                                    patchSku(row.id, sku.id, { name: e.target.value })
                                  }
                                  placeholder="规格名称"
                                />
                                <input
                                  className="w-24 rounded border px-2 py-1 text-sm"
                                  value={sku.price}
                                  onChange={(e) =>
                                    patchSku(row.id, sku.id, { price: e.target.value })
                                  }
                                  placeholder="价格"
                                />
                                <input
                                  className="w-16 rounded border px-2 py-1 text-sm"
                                  type="number"
                                  value={sku.sort}
                                  onChange={(e) =>
                                    patchSku(row.id, sku.id, {
                                      sort: Number(e.target.value) || 0,
                                    })
                                  }
                                  placeholder="排序"
                                />
                                <button
                                  className="rounded bg-emerald-500 px-2 py-1 text-xs text-white"
                                  onClick={() => updateSku(row.id, sku)}
                                >
                                  保存
                                </button>
                                <button
                                  className="rounded bg-red-500 px-2 py-1 text-xs text-white"
                                  onClick={() => deleteSku(row.id, sku.id)}
                                >
                                  删除
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>

      {products.length === 0 && (
        <div className="text-center text-sm text-slate-500">暂无菜品，请添加</div>
      )}
    </div>
  );
}
