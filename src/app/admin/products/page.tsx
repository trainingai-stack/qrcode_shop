"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  sort: number;
  enabled: boolean;
  _count?: { products: number };
};

type Sku = {
  id: number;
  name: string;
  price: string;
  enabled: boolean;
  sort: number;
};

type Product = {
  id: number;
  name: string;
  price: string;
  imageUrl: string | null;
  description: string | null;
  sort: number;
  enabled: boolean;
  categoryId: number | null;
  skus: Sku[];
};

type ProductDraft = Omit<Product, "id" | "skus"> & { imageUrl: string; description: string };
type SkuDraft = Omit<Sku, "id">;

export default function AdminProductsPage() {
  const [activeTab, setActiveTab] = useState<"categories" | "products">("products");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showSkuModal, setShowSkuModal] = useState(false);

  const [newCategory, setNewCategory] = useState<Omit<Category, "id" | "_count">>({
    name: "",
    sort: 0,
    enabled: true,
  });

  const [newProduct, setNewProduct] = useState<ProductDraft>({
    name: "",
    price: "",
    imageUrl: "",
    description: "",
    sort: 0,
    enabled: true,
    categoryId: null,
  });

  const [newSku, setNewSku] = useState<SkuDraft>({
    name: "",
    price: "",
    enabled: true,
    sort: 0,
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
      (data ?? []).map((p: Product) => ({
        ...p,
        price: String(p.price),
        imageUrl: p.imageUrl ?? "",
        description: p.description ?? "",
      }))
    );
  }

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, []);

  async function createCategory() {
    if (!newCategory.name.trim()) return;
    setCreating(true);
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCategory),
    });
    setCreating(false);
    setNewCategory({ name: "", sort: 0, enabled: true });
    await loadCategories();
  }

  async function saveCategory(row: Category) {
    setSavingId(row.id);
    await fetch(`/api/admin/categories/${row.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: row.name,
        enabled: row.enabled,
        sort: row.sort,
      }),
    });
    setSavingId(null);
    await loadCategories();
  }

  async function deleteCategory(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    setDeletingId(null);
    await loadCategories();
    await loadProducts();
  }

  function patchCategory(id: number, patch: Partial<Category>) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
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
      sort: 0,
      enabled: true,
      categoryId: null,
    });
    await loadProducts();
  }

  async function saveProduct(row: Product) {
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
    await loadProducts();
  }

  async function deleteProduct(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    setDeletingId(null);
    await loadProducts();
  }

  function patchProduct(id: number, patch: Partial<Product>) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  }

  async function loadProductSkus(productId: number) {
    const res = await fetch(`/api/admin/products/${productId}/skus`, {
      cache: "no-store",
    });
    const data = await res.json();
    return (data ?? []).map((s: Sku) => ({
      ...s,
      price: String(s.price),
    }));
  }

  async function createSku(productId: number) {
    if (!newSku.name.trim() || !newSku.price) return;
    setCreating(true);
    await fetch(`/api/admin/products/${productId}/skus`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSku),
    });
    setCreating(false);
    setNewSku({ name: "", price: "", enabled: true, sort: 0 });
    if (selectedProduct) {
      const skus = await loadProductSkus(productId);
      setSelectedProduct({ ...selectedProduct, skus });
    }
  }

  async function saveSku(sku: Sku) {
    setSavingId(sku.id);
    await fetch(`/api/admin/skus/${sku.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: sku.name,
        price: sku.price,
        enabled: sku.enabled,
        sort: sku.sort,
      }),
    });
    setSavingId(null);
    if (selectedProduct) {
      const skus = await loadProductSkus(selectedProduct.id);
      setSelectedProduct({ ...selectedProduct, skus });
    }
  }

  async function deleteSku(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/skus/${id}`, { method: "DELETE" });
    setDeletingId(null);
    if (selectedProduct) {
      const skus = await loadProductSkus(selectedProduct.id);
      setSelectedProduct({ ...selectedProduct, skus });
    }
  }

  function patchSku(id: number, patch: Partial<Sku>) {
    if (!selectedProduct) return;
    setSelectedProduct({
      ...selectedProduct,
      skus: selectedProduct.skus.map((s) =>
        s.id === id ? { ...s, ...patch } : s
      ),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">商品管理</h1>
        <div className="flex gap-2">
          <button
            className={`rounded px-4 py-2 ${
              activeTab === "categories"
                ? "bg-slate-900 text-white"
                : "bg-slate-100"
            }`}
            onClick={() => setActiveTab("categories")}
          >
            分类管理
          </button>
          <button
            className={`rounded px-4 py-2 ${
              activeTab === "products"
                ? "bg-slate-900 text-white"
                : "bg-slate-100"
            }`}
            onClick={() => setActiveTab("products")}
          >
            菜品管理
          </button>
        </div>
      </div>

      {activeTab === "categories" && (
        <div className="overflow-x-auto rounded border bg-white">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="bg-slate-100">
              <tr>
                <th className="px-3 py-2 text-left">分类名称</th>
                <th className="px-3 py-2 text-left">排序</th>
                <th className="px-3 py-2 text-left">启用</th>
                <th className="px-3 py-2 text-left">菜品数量</th>
                <th className="px-3 py-2 text-left">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t bg-emerald-50">
                <td className="px-3 py-2">
                  <input
                    className="w-full rounded border px-2 py-1"
                    value={newCategory.name}
                    onChange={(e) =>
                      setNewCategory((s) => ({ ...s, name: e.target.value }))
                    }
                    placeholder="新增分类名称"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    className="w-20 rounded border px-2 py-1"
                    type="number"
                    value={newCategory.sort}
                    onChange={(e) =>
                      setNewCategory((s) => ({
                        ...s,
                        sort: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="checkbox"
                    checked={newCategory.enabled}
                    onChange={(e) =>
                      setNewCategory((s) => ({ ...s, enabled: e.target.checked }))
                    }
                  />
                </td>
                <td className="px-3 py-2">-</td>
                <td className="px-3 py-2">
                  <button
                    className="rounded bg-emerald-600 px-3 py-1 text-white disabled:opacity-60 hover:bg-emerald-700"
                    onClick={createCategory}
                    disabled={creating}
                  >
                    {creating ? "保存中..." : "保存新增"}
                  </button>
                </td>
              </tr>

              {categories.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="px-3 py-2">
                    <input
                      className="w-full rounded border px-2 py-1"
                      value={row.name}
                      onChange={(e) =>
                        patchCategory(row.id, { name: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-20 rounded border px-2 py-1"
                      type="number"
                      value={row.sort}
                      onChange={(e) =>
                        patchCategory(row.id, {
                          sort: Number(e.target.value) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) =>
                        patchCategory(row.id, { enabled: e.target.checked })
                      }
                    />
                  </td>
                  <td className="px-3 py-2">{row._count?.products || 0}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      <button
                        className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-60"
                        onClick={() => void saveCategory(row)}
                        disabled={savingId === row.id}
                      >
                        {savingId === row.id ? "保存中" : "保存"}
                      </button>
                      <button
                        className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-60"
                        onClick={() => void deleteCategory(row.id)}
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
      )}

      {activeTab === "products" && (
        <>
          <div className="overflow-x-auto rounded border bg-white">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-3 py-2 text-left">菜品名称</th>
                  <th className="px-3 py-2 text-left">分类</th>
                  <th className="px-3 py-2 text-left">价格</th>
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
                      onChange={(e) =>
                        setNewProduct((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="新增菜品名称"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <select
                      className="w-full rounded border px-2 py-1"
                      value={newProduct.categoryId ?? ""}
                      onChange={(e) =>
                        setNewProduct((s) => ({
                          ...s,
                          categoryId: e.target.value
                            ? Number(e.target.value)
                            : null,
                        }))
                      }
                    >
                      <option value="">未分类</option>
                      {categories
                        .filter((c) => c.enabled)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-24 rounded border px-2 py-1"
                      value={newProduct.price}
                      onChange={(e) =>
                        setNewProduct((s) => ({ ...s, price: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                    className="w-full rounded border px-2 py-1"
                    value={newProduct.imageUrl || ""}
                    onChange={(e) =>
                      setNewProduct((s) => ({
                        ...s,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                  />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-full rounded border px-2 py-1"
                      value={newProduct.description || ""}
                      onChange={(e) =>
                        setNewProduct((s) => ({
                          ...s,
                          description: e.target.value,
                        }))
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
                  <td className="px-3 py-2">-</td>
                  <td className="px-3 py-2">
                    <button
                      className="rounded bg-emerald-600 px-3 py-1 text-white disabled:opacity-60 hover:bg-emerald-700"
                      onClick={createProduct}
                      disabled={creating}
                    >
                      {creating ? "保存中..." : "保存新增"}
                    </button>
                  </td>
                </tr>

                {products.map((row) => (
                  <tr key={row.id} className="border-t">
                    <td className="px-3 py-2">
                      <input
                        className="w-full rounded border px-2 py-1"
                        value={row.name}
                        onChange={(e) =>
                          patchProduct(row.id, { name: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <select
                        className="w-full rounded border px-2 py-1"
                        value={row.categoryId ?? ""}
                        onChange={(e) =>
                          patchProduct(row.id, {
                            categoryId: e.target.value
                              ? Number(e.target.value)
                              : null,
                          })
                        }
                      >
                        <option value="">未分类</option>
                        {categories
                          .filter((c) => c.enabled)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-24 rounded border px-2 py-1"
                        value={row.price}
                        onChange={(e) =>
                          patchProduct(row.id, { price: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-full rounded border px-2 py-1"
                        value={row.imageUrl || ""}
                        onChange={(e) =>
                          patchProduct(row.id, { imageUrl: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-full rounded border px-2 py-1"
                        value={row.description || ""}
                        onChange={(e) =>
                          patchProduct(row.id, { description: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-16 rounded border px-2 py-1"
                        type="number"
                        value={row.sort}
                        onChange={(e) =>
                          patchProduct(row.id, {
                            sort: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={row.enabled}
                        onChange={(e) =>
                          patchProduct(row.id, { enabled: e.target.checked })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <button
                        className="rounded bg-amber-500 px-2 py-1 text-white text-xs"
                        onClick={() => {
                          setSelectedProduct(row);
                          setShowSkuModal(true);
                        }}
                      >
                        管理({row.skus.length})
                      </button>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button
                          className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-60"
                          onClick={() => void saveProduct(row)}
                          disabled={savingId === row.id}
                        >
                          {savingId === row.id ? "保存中" : "保存"}
                        </button>
                        <button
                          className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-60"
                          onClick={() => void deleteProduct(row.id)}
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
        </>
      )}

      {showSkuModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">SKU管理 - {selectedProduct.name}</h2>
              <button
                className="text-gray-500 hover:text-gray-700 text-2xl"
                onClick={() => setShowSkuModal(false)}
              >
                ×
              </button>
            </div>

            <table className="w-full text-sm">
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-3 py-2 text-left">SKU名称</th>
                  <th className="px-3 py-2 text-left">价格</th>
                  <th className="px-3 py-2 text-left">排序</th>
                  <th className="px-3 py-2 text-left">启用</th>
                  <th className="px-3 py-2 text-left">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t bg-emerald-50">
                  <td className="px-3 py-2">
                    <input
                      className="w-full rounded border px-2 py-1"
                      value={newSku.name}
                      onChange={(e) =>
                        setNewSku((s) => ({ ...s, name: e.target.value }))
                      }
                      placeholder="如：大份、中辣"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-24 rounded border px-2 py-1"
                      value={newSku.price}
                      onChange={(e) =>
                        setNewSku((s) => ({ ...s, price: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      className="w-16 rounded border px-2 py-1"
                      type="number"
                      value={newSku.sort}
                      onChange={(e) =>
                        setNewSku((s) => ({
                          ...s,
                          sort: Number(e.target.value) || 0,
                        }))
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={newSku.enabled}
                      onChange={(e) =>
                        setNewSku((s) => ({ ...s, enabled: e.target.checked }))
                      }
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      className="rounded bg-emerald-600 px-3 py-1 text-white disabled:opacity-60 hover:bg-emerald-700"
                      onClick={() => void createSku(selectedProduct.id)}
                      disabled={creating}
                    >
                      {creating ? "保存中..." : "保存新增"}
                    </button>
                  </td>
                </tr>

                {selectedProduct.skus.map((sku) => (
                  <tr key={sku.id} className="border-t">
                    <td className="px-3 py-2">
                      <input
                        className="w-full rounded border px-2 py-1"
                        value={sku.name}
                        onChange={(e) =>
                          patchSku(sku.id, { name: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-24 rounded border px-2 py-1"
                        value={sku.price}
                        onChange={(e) =>
                          patchSku(sku.id, { price: e.target.value })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        className="w-16 rounded border px-2 py-1"
                        type="number"
                        value={sku.sort}
                        onChange={(e) =>
                          patchSku(sku.id, {
                            sort: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={sku.enabled}
                        onChange={(e) =>
                          patchSku(sku.id, { enabled: e.target.checked })
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button
                          className="rounded bg-blue-600 px-3 py-1 text-white disabled:opacity-60"
                          onClick={() => void saveSku(sku)}
                          disabled={savingId === sku.id}
                        >
                          {savingId === sku.id ? "保存中" : "保存"}
                        </button>
                        <button
                          className="rounded bg-red-600 px-3 py-1 text-white disabled:opacity-60"
                          onClick={() => void deleteSku(sku.id)}
                          disabled={deletingId === sku.id}
                        >
                          {deletingId === sku.id ? "删除中" : "删除"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-4 flex justify-end">
              <button
                className="rounded bg-slate-900 px-4 py-2 text-white"
                onClick={() => setShowSkuModal(false)}
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
