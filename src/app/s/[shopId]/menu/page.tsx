"use client";
/* eslint-disable @next/next/no-img-element */

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";

type Sku = {
  id: number;
  name: string;
  price: string;
};

type Product = {
  id: number;
  name: string;
  price: string;
  imageUrl: string | null;
  description: string | null;
  skus: Sku[];
};

type Category = {
  id: number;
  name: string;
  products: Product[];
};

type MenuData = {
  id: number;
  name: string;
  title: string;
  bannerUrl: string | null;
  address: string | null;
  businessHours: string | null;
  isOpen: boolean;
  categories: Category[];
  uncategorizedProducts: Product[];
};

type CartItem = {
  productId: number;
  skuId?: number;
  qty: number;
};

export default function MenuPage() {
  const params = useParams<{ shopId: string }>();
  const searchParams = useSearchParams();
  const shopId = Number(params.shopId);

  const [data, setData] = useState<MenuData | null>(null);
  const [tableNo, setTableNo] = useState(() => searchParams.get("tableNo") ?? "");
  const [dinerCount, setDinerCount] = useState(1);
  const [remark, setRemark] = useState("");
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successText, setSuccessText] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const categoryRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    fetch(`/api/front/shops/${shopId}/menu`)
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        if (json.categories.length > 0) {
          setActiveCategory(json.categories[0].id);
        }
      });
  }, [shopId]);

  const allCategories = useMemo(() => {
    if (!data) return [];
    const cats = [...data.categories];
    if (data.uncategorizedProducts.length > 0) {
      cats.push({ id: -1, name: "其他", products: data.uncategorizedProducts });
    }
    return cats;
  }, [data]);

  const total = useMemo(() => {
    if (!data) return 0;
    return Object.values(cart).reduce((acc, item) => {
      const product = findProduct(item.productId);
      if (!product) return acc;
      
      let price = Number(product.price);
      if (item.skuId) {
        const sku = product.skus.find((s) => s.id === item.skuId);
        if (sku) price = Number(sku.price);
      }
      return acc + price * item.qty;
    }, 0);
  }, [data, cart]);

  function findProduct(productId: number): Product | null {
    if (!data) return null;
    for (const cat of allCategories) {
      const product = cat.products.find((p) => p.id === productId);
      if (product) return product;
    }
    return null;
  }

  function getCartKey(productId: number, skuId?: number): string {
    return skuId ? `${productId}-${skuId}` : `${productId}`;
  }

  function changeQty(productId: number, delta: number, skuId?: number) {
    const key = getCartKey(productId, skuId);
    setCart((prev) => {
      const next = { ...prev };
      const current = next[key];
      const qty = (current?.qty ?? 0) + delta;
      if (qty <= 0) {
        delete next[key];
      } else {
        next[key] = { productId, skuId, qty };
      }
      return next;
    });
  }

  function getQty(productId: number, skuId?: number): number {
    const key = getCartKey(productId, skuId);
    return cart[key]?.qty ?? 0;
  }

  function getProductTotalQty(productId: number): number {
    return Object.values(cart)
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.qty, 0);
  }

  function scrollToCategory(categoryId: number) {
    setActiveCategory(categoryId);
    const element = categoryRefs.current[categoryId];
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleProductClick(product: Product) {
    if (product.skus.length >= 2) {
      setSelectedProduct(product);
    } else if (product.skus.length === 1) {
      changeQty(product.id, 1, product.skus[0].id);
    } else {
      changeQty(product.id, 1);
    }
  }

  const [showOrderModal, setShowOrderModal] = useState(false);

  async function submitOrder() {
    if (!data) return;
    const items = Object.values(cart).map((item) => ({
      productId: item.productId,
      skuId: item.skuId,
      qty: item.qty,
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
      setShowOrderModal(false);
    }
  }

  if (!data) return <div className="p-4">加载中...</div>;
  if (!data.isOpen) return <div className="p-4">店铺暂未营业</div>;

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <div className="flex-shrink-0">
        <div className="overflow-hidden">
          {data.bannerUrl ? (
            <img src={data.bannerUrl} alt="店招图" className="h-32 w-full object-cover" />
          ) : (
            <div className="flex h-32 items-center justify-center bg-slate-200 text-slate-600">店招图</div>
          )}
        </div>
        <div className="space-y-1 bg-white p-4 shadow-sm">
          <h1 className="text-xl font-semibold">{data.title || data.name}</h1>
          {data.address ? <p className="text-xs text-slate-500">地址：{data.address}</p> : null}
          {data.businessHours ? <p className="text-xs text-slate-500">营业时间：{data.businessHours}</p> : null}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Categories */}
        <div className="w-24 flex-shrink-0 overflow-y-auto bg-slate-100">
          {allCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => scrollToCategory(category.id)}
              className={`w-full p-3 text-left text-sm transition-colors ${
                activeCategory === category.id
                  ? "bg-white font-medium text-red-600"
                  : "text-slate-600 hover:bg-slate-200"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Right Content - Products */}
        <div className="flex-1 overflow-y-auto p-2">
          <div className="space-y-6 pb-32">
            {allCategories.map((category) => (
              <div
                key={category.id}
                ref={(el) => { categoryRefs.current[category.id] = el; }}
                className="space-y-2"
              >
                <h2 className="sticky top-0 bg-slate-50 py-2 text-sm font-medium text-slate-700">
                  {category.name}
                </h2>
                <div className="space-y-2">
                  {category.products.map((product) => (
                    <div
                      key={product.id}
                      className="flex gap-3 rounded-xl bg-white p-3 shadow-sm"
                    >
                      <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded bg-slate-100">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                            暂无图
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="font-medium">{product.name}</div>
                          {product.description ? (
                            <div className="text-xs text-slate-500">{product.description}</div>
                          ) : null}
                          <div className="mt-1 text-red-600">
                            ¥{Number(product.price).toFixed(2)}
                            {product.skus.length > 0 && (
                              <span className="ml-1 text-xs text-slate-400">
                                起
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          {getProductTotalQty(product.id) > 0 && (
                            <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs text-white">
                              {getProductTotalQty(product.id)}
                            </span>
                          )}
                          <button
                            className="rounded bg-red-600 px-3 py-1 text-sm text-white"
                            onClick={() => handleProductClick(product)}
                          >
                            {product.skus.length >= 2 ? "选规格" : "+"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Success Message Toast */}
      {successText && (
        <div className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-emerald-600 px-6 py-4 text-white shadow-lg">
          <div className="text-center">
            <div className="mb-2 text-2xl">✓</div>
            <div>{successText}</div>
            <button
              className="mt-3 rounded bg-white px-4 py-1 text-sm text-emerald-600"
              onClick={() => setSuccessText("")}
            >
              确定
            </button>
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="flex-shrink-0 border-t bg-white p-3">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">合计</div>
            <div className="text-lg font-semibold">¥{total.toFixed(2)}</div>
          </div>
          <button
            className="rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
            disabled={submitting || total <= 0}
            onClick={() => setShowOrderModal(true)}
          >
            {submitting ? "提交中..." : "去结算"}
          </button>
        </div>
      </div>

      {/* SKU Selection Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-md rounded-t-xl bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">{selectedProduct.name}</h3>
              <button
                className="text-2xl text-slate-400"
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
            </div>

            <div className="mb-4 space-y-3">
              {selectedProduct.skus.map((sku) => (
                <div
                  key={sku.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <div className="font-medium">{sku.name}</div>
                    <div className="text-red-600">¥{Number(sku.price).toFixed(2)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getQty(selectedProduct.id, sku.id) > 0 && (
                      <>
                        <button
                          className="flex h-8 w-8 items-center justify-center rounded-full border"
                          onClick={() => changeQty(selectedProduct.id, -1, sku.id)}
                        >
                          -
                        </button>
                        <span className="w-6 text-center">
                          {getQty(selectedProduct.id, sku.id)}
                        </span>
                      </>
                    )}
                    <button
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white"
                      onClick={() => changeQty(selectedProduct.id, 1, sku.id)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="w-full rounded bg-slate-900 py-3 text-white"
              onClick={() => setSelectedProduct(null)}
            >
              完成
            </button>
          </div>
        </div>
      )}

      {/* Order Form Modal */}
      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-md rounded-t-xl bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">确认订单</h3>
              <button
                className="text-2xl text-slate-400"
                onClick={() => setShowOrderModal(false)}
              >
                ×
              </button>
            </div>

            {/* Cart Summary */}
            <div className="mb-4 max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-3">
              {Object.values(cart).map((item) => {
                const product = findProduct(item.productId);
                if (!product) return null;
                let price = Number(product.price);
                let skuName = "";
                if (item.skuId) {
                  const sku = product.skus.find((s) => s.id === item.skuId);
                  if (sku) {
                    price = Number(sku.price);
                    skuName = sku.name;
                  }
                }
                return (
                  <div key={getCartKey(item.productId, item.skuId)} className="flex justify-between py-1 text-sm">
                    <span>
                      {product.name}
                      {skuName && <span className="text-slate-500">（{skuName}）</span>}
                      ×{item.qty}
                    </span>
                    <span>¥{(price * item.qty).toFixed(2)}</span>
                  </div>
                );
              })}
              <div className="mt-2 border-t pt-2 text-right font-medium">
                合计：¥{total.toFixed(2)}
              </div>
            </div>

            <div className="space-y-3">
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
                rows={2}
              />
              {successText ? (
                <div className="text-sm text-emerald-600">{successText}</div>
              ) : null}
              <button
                className="w-full rounded bg-slate-900 py-3 text-white disabled:opacity-60"
                disabled={submitting}
                onClick={submitOrder}
              >
                {submitting ? "提交中..." : "确认下单"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
