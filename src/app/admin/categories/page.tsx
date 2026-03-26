"use client";

import { useEffect, useState } from "react";

type Category = {
  id: number;
  name: string;
  sort: number;
  _count?: { products: number };
};

type CategoryDraft = {
  id: number;
  name: string;
  sort: number;
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDraft[]>([]);
  const [newCategory, setNewCategory] = useState({ name: "", sort: 0 });
  const [savingId, setSavingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);

  async function loadCategories() {
    const res = await fetch("/api/admin/categories", { cache: "no-store" });
    const data = await res.json();
    setCategories(
      (data ?? []).map((c: Category) => ({
        id: c.id,
        name: c.name,
        sort: c.sort,
      }))
    );
  }

  useEffect(() => {
    loadCategories();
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
    setNewCategory({ name: "", sort: 0 });
    await loadCategories();
  }

  async function saveRow(row: CategoryDraft) {
    setSavingId(row.id);
    await fetch(`/api/admin/categories/${row.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: row.name, sort: row.sort }),
    });
    setSavingId(null);
    await loadCategories();
  }

  async function deleteRow(id: number) {
    setDeletingId(id);
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    setDeletingId(null);
    await loadCategories();
  }

  function patchRow(id: number, patch: Partial<CategoryDraft>) {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">分类管理</h1>

      <div className="overflow-x-auto rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="px-3 py-2 text-left">分类名称</th>
              <th className="px-3 py-2 text-left">排序（小号在前）</th>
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
                  placeholder="新增分类名"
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
                <button
                  className="rounded bg-slate-900 px-3 py-1 text-white disabled:opacity-60"
                  onClick={createCategory}
                  disabled={creating}
                >
                  {creating ? "新增中..." : "新增"}
                </button>
              </td>
            </tr>

            {categories.map((row) => (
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
                    type="number"
                    value={row.sort}
                    onChange={(e) =>
                      patchRow(row.id, { sort: Number(e.target.value) || 0 })
                    }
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
