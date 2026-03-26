"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  sort: number;
};

type ProductSku = {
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
  categoryId: number | null;
  sort: number;
  enabled: boolean;
  skus: ProductSku[];
};

type ProductDraft = {
  id: number;
  name: string;
  price: string;
  imageUrl: string;
  description: string;
  categoryId: number | null;
  sort: number;
  enabled: boolean;
  skus: ProductSku[];
  skusExpanded: boolean;
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductDraft[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [newProduct, setNewProduct] = useState<Omit<ProductDraft, "id" | "skus" | "skusExpanded">>({
    name: "",
    price: "",
    imageUrl: "",
    description: "",
    categoryId: null,
    sort: 0,
    enabled: true,
  });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    async function loadData() {
      const [categoriesRes, productsRes] = await Promise.all([
        fetch("/api/admin/categories", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }),
      ]);
      const categoriesData = await categoriesRes.json();
      const productsData = await productsRes.json();
      setCategories(categoriesData ?? []);
      setProducts(
        (productsData ?? []).map((p: Product) => ({
          id: p.id,
          name: p.name,
          price: String(p.price),
          imageUrl: p.imageUrl ?? "",
          description: p.description ?? "",
          categoryId: p.categoryId,
          sort: p.sort,
          enabled: p.enabled,
          skus: p.skus ?? [],
          skusExpanded: false,
        }))
      );
    }
    loadData();
  }, []);

  async function loadProducts() {
    const res = await fetch("/api/admin/products", { cache: "no-store" });
    const data = await res.json();
    setProducts(
      (data ?? []).map((p: Product) => ({
        id: p.id,
        name: p.name,
        price: String(p.price),
        imageUrl: p.imageUrl ?? "",
        description: p.description ?? "",
        categoryId: p.categoryId,
        sort: p.sort,
        enabled: p.enabled,
        skus: p.skus ?? [],
        skusExpanded: false,
      }))
    );
  }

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
      categoryId: null,
      sort: 0,
      enabled: true,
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
        categoryId: row.categoryId,
        sort: row.sort,
        enabled: row.enabled,
      }),
    });
    setSavingId(null);
    await loadProducts();
  }

  async function deleteRow(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setDeletingId(null);
    await loadProducts();
  }

  function patchRow(id: number, patch: Partial<ProductDraft>) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  }

  async function addSku(productId: number) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    await fetch(`/api/admin/products/${productId}/skus`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "新规格", price: product.price, sort: 0 }),
    });
    await loadProducts();
  }

  async function saveSku(productId: number, sku: ProductSku) {
    await fetch(`/api/admin/skus/${sku.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: sku.name, price: sku.price, sort: sku.sort }),
    });
    await loadProducts();
  }

  async function deleteSku(productId: number, skuId: number) {
    await fetch(`/api/admin/skus/${skuId}`, { method: "DELETE" });
    await loadProducts();
  }

  function patchSku(productId: number, skuId: number, patch: Partial<ProductSku>) {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          skus: p.skus.map((s) => (s.id === skuId ? { ...s, ...patch } : s)),
        };
      })
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">商品管理</h1>

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full min-w-[1100px] text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-3 py-2 text-left">商品名</th>
              <th className="px-3 py-2 text-left">价格</th>
              <th className="px-3 py-2 text-left">分类</th>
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
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, name: e.target.value }))
                  }
                  placeholder="新增商品名"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  className="w-20 rounded border px-2 py-1"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, price: e.target.value }))
                  }
                  placeholder="0.00"
                />
              </td>
              <td className="px-3 py-2">
                <select
                  className="rounded border px-2 py-1"
                  value={newProduct.categoryId ?? ""}
                  onChange={(e) =>
                    setNewProduct((s) => ({
                      ...s,
                      categoryId: e.target.value ? Number(e.target.value) : null,
                    }))
                  }
                >
                  <option value="">无分类</option>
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
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, imageUrl: e.target.value }))
                  }
                  placeholder="https://..."
                />
              </td>
              <td className="px-3 py-2">
                <input
                  className="w-full rounded border px-2 py-1"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, description: e.target.value }))
                  }
                  placeholder="描述"
                />
              </td>
              <td className="px-3 py-2">
                <input
                  className="w-16 rounded border px-2 py-1"
                  type="number"
                  value={newProduct.sort}
                  onChange={(e) =>
                    setNewProduct((s) => ({
                      ...s,
                      sort: Number(e.target.value) || 0,
                    }))
                  }
                />
              </td>
              <td className="px-3 py-2">
                <input
                  type="checkbox"
                  checked={newProduct.enabled}
                  onChange={(e) =>
                    setNewProduct((s) => ({ ...s, enabled: e.target.checked }))
                  }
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
                      className="w-20 rounded border px-2 py-1"
                      value={row.price}
                      onChange={(e) => patchRow(row.id, { price: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="rounded border px-2 py-1"
                      value={row.categoryId ?? ""}
                      onChange={(e) =>
                        patchRow(row.id, {
                          categoryId: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                    >
                      <option value="">无分类</option>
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
                      onChange={(e) =>
                        patchRow(row.id, { imageUrl: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-full rounded border px-2 py-1"
                      value={row.description}
                      onChange={(e) =>
                        patchRow(row.id, { description: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-16 rounded border px-2 py-1"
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
                      onChange={(e) =>
                        patchRow(row.id, { enabled: e.target.checked })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-1">
                      <button
                        className="rounded bg-blue-600 px-2 py-1 text-xs text-white disabled:opacity-60"
                        onClick={() => void saveRow(row)}
                        disabled={savingId === row.id}
                      >
                        {savingId === row.id ? "保存中" : "保存"}
                      </button>
                      <button
                        className="rounded bg-red-600 px-2 py-1 text-xs text-white disabled:opacity-60"
                        onClick={() => void deleteRow(row.id)}
                        disabled={deletingId === row.id}
                      >
                        {deletingId === row.id ? "删除中" : "删除"}
                      </button>
                      <button
                        className="rounded bg-purple-600 px-2 py-1 text-xs text-white"
                        onClick={() =>
                          patchRow(row.id, { skusExpanded: !row.skusExpanded })
                        }
                      >
                        SKU({row.skus.length})
                      </button>
                    </div>
                  </td>
                </tr>
                {row.skusExpanded && (
                  <tr key={`${row.id}-skus`} className="border-t bg-slate-50">
                    <td colSpan={8} className="px-3 py-2">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">SKU规格管理</span>
                          <button
                            className="rounded bg-emerald-600 px-2 py-1 text-xs text-white"
                            onClick={() => void addSku(row.id)}
                          >
                            添加SKU
                          </button>
                        </div>
                        {row.skus.length === 0 ? (
                          <div className="text-sm text-slate-500">
                            暂无SKU，点击上方按钮添加
                          </div>
                        ) : (
                          <div className="grid gap-2">
                            {row.skus.map((sku) => (
                              <div
                                key={sku.id}
                                className="flex items-center gap-2 rounded border bg-white p-2"
                              >
                                <input
                                  className="w-32 rounded border px-2 py-1 text-sm"
                                  value={sku.name}
                                  onChange={(e) =>
                                    patchSku(row.id, sku.id, { name: e.target.value })
                                  }
                                  placeholder="规格名"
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
                                  className="rounded bg-blue-600 px-2 py-1 text-xs text-white"
                                  onClick={() => void saveSku(row.id, sku)}
                                >
                                  保存
                                </button>
                                <button
                                  className="rounded bg-red-600 px-2 py-1 text-xs text-white"
                                  onClick={() => void deleteSku(row.id, sku.id)}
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
    </div>
  );
}
