"use client";
/* eslint-disable @next/next/no-img-element */

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";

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
  products: Product[];
};

type CartItem = {
  productId: number;
  skuId?: number | null;
  skuName?: string | null;
  qty: number;
  price: string;
  productName: string;
};

export default function MenuPage() {
  const params = useParams<{ shopId: string }>();
  const searchParams = useSearchParams();
  const shopId = Number(params.shopId);

  const [data, setData] = useState<MenuData | null>(null);
  const [tableNo, setTableNo] = useState(() => searchParams.get("tableNo") ?? "");
  const [dinerCount, setDinerCount] = useState(1);
  const [remark, setRemark] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [successText, setSuccessText] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showSkuModal, setShowSkuModal] = useState(false);
  const [showCartPanel, setShowCartPanel] = useState(false);

  const categoryRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    fetch(`/api/front/shops/${shopId}/menu`)
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        if (json.categories && json.categories.length > 0) {
          setActiveCategory(json.categories[0].id);
        }
      });
  }, [shopId]);

  const total = useMemo(() => {
    return cart.reduce((acc, item) => acc + Number(item.price) * item.qty, 0);
  }, [cart]);

  const cartItemCount = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.qty, 0);
  }, [cart]);

  const allCategories = useMemo(() => {
    if (!data) return [];
    const cats = [...data.categories];
    if (data.uncategorizedProducts.length > 0) {
      cats.push({
        id: 0,
        name: "其他",
        products: data.uncategorizedProducts,
      });
    }
    return cats;
  }, [data]);

  function scrollToCategory(categoryId: number) {
    setActiveCategory(categoryId);
    const element = categoryRefs.current.get(categoryId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function getCartItemKey(productId: number, skuId: number | null | undefined) {
    return skuId ? `${productId}-${skuId}` : `${productId}`;
  }

  function changeQty(product: Product, delta: number, sku?: Sku | null) {
    const skuId = sku?.id || null;
    const skuName = sku?.name || null;
    const price = sku?.price || product.price;
    const key = getCartItemKey(product.id, skuId);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => getCartItemKey(item.productId, item.skuId) === key
      );

      if (existingIndex >= 0) {
        const next = [...prev];
        const newQty = next[existingIndex].qty + delta;
        if (newQty <= 0) {
          next.splice(existingIndex, 1);
        } else {
          next[existingIndex] = { ...next[existingIndex], qty: newQty };
        }
        return next;
      } else if (delta > 0) {
        return [
          ...prev,
          {
            productId: product.id,
            skuId,
            skuName,
            qty: delta,
            price,
            productName: product.name,
          },
        ];
      }
      return prev;
    });
  }

  function handleProductClick(product: Product) {
    const enabledSkus = product.skus.filter((s) => s.enabled);
    if (enabledSkus.length >= 2) {
      setSelectedProduct(product);
      setShowSkuModal(true);
    } else {
      changeQty(product, 1, enabledSkus[0] || null);
    }
  }

  function handleSkuSelect(sku: Sku) {
    if (selectedProduct) {
      changeQty(selectedProduct, 1, sku);
      setShowSkuModal(false);
      setSelectedProduct(null);
    }
  }

  function getProductQty(productId: number): number {
    return cart
      .filter((item) => item.productId === productId)
      .reduce((acc, item) => acc + item.qty, 0);
  }

  async function submitOrder() {
    if (!data) return;
    if (cart.length === 0) return;

    const items = cart.map((item) => ({
      productId: item.productId,
      skuId: item.skuId,
      qty: item.qty,
    }));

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
      setCart([]);
      setShowCartPanel(false);
    }
  }

  if (!data) return <div className="p-4">加载中...</div>;
  if (!data.isOpen) return <div className="p-4">店铺暂未营业</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="pb-32">
        <div className="overflow-hidden bg-white shadow-sm">
          {data.bannerUrl ? (
            <img
              src={data.bannerUrl}
              alt="店招图"
              className="h-40 w-full object-cover"
            />
          ) : (
            <div className="flex h-40 items-center justify-center bg-slate-200 text-slate-600">
              店招图
            </div>
          )}
          <div className="space-y-1 p-4">
            <h1 className="text-xl font-semibold">{data.title || data.name}</h1>
            {data.address ? (
              <p className="text-xs text-slate-500">地址：{data.address}</p>
            ) : null}
            {data.businessHours ? (
              <p className="text-xs text-slate-500">营业时间：{data.businessHours}</p>
            ) : null}
          </div>
        </div>

        <div className="flex">
          <div className="w-24 bg-gray-50 min-h-screen sticky top-0">
            {allCategories.map((category) => (
              <div
                key={category.id}
                className={`p-3 text-center text-sm cursor-pointer border-b transition-colors ${
                  activeCategory === category.id
                    ? "bg-white text-amber-600 font-medium border-l-4 border-amber-500"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
                onClick={() => scrollToCategory(category.id)}
              >
                {category.name}
              </div>
            ))}
          </div>

          <div className="flex-1 p-3 space-y-4">
            {allCategories.map((category) => (
              <div
                key={category.id}
                ref={(el) => {
                  if (el) categoryRefs.current.set(category.id, el);
                }}
              >
                <div className="font-medium text-gray-800 mb-3 px-2 py-1 bg-amber-50 rounded">
                  {category.name}
                </div>
                <div className="space-y-2">
                  {category.products.map((product) => (
                    <div
                      key={product.id}
                      className="flex gap-3 rounded-xl bg-white p-3 shadow-sm"
                    >
                      <div
                        className="h-20 w-20 overflow-hidden rounded bg-slate-100 flex-shrink-0 cursor-pointer"
                        onClick={() => handleProductClick(product)}
                      >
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
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div
                            className="font-medium truncate cursor-pointer hover:text-amber-600"
                            onClick={() => handleProductClick(product)}
                          >
                            {product.name}
                          </div>
                          {product.description ? (
                            <div className="text-xs text-slate-500 truncate">
                              {product.description}
                            </div>
                          ) : null}
                          {product.skus.filter((s) => s.enabled).length >= 2 && (
                            <div className="text-xs text-amber-600 mt-1">
                              多规格可选
                            </div>
                          )}
                          <div className="mt-1 text-red-600 font-medium">
                            ¥{Number(product.price).toFixed(2)}
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          {getProductQty(product.id) > 0 && (
                            <button
                              className="rounded border w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                              onClick={() => changeQty(product, -1)}
                            >
                              -
                            </button>
                          )}
                          {getProductQty(product.id) > 0 && (
                            <span className="w-6 text-center text-sm">
                              {getProductQty(product.id)}
                            </span>
                          )}
                          <button
                            className="rounded border w-7 h-7 flex items-center justify-center text-amber-600 hover:bg-amber-50 border-amber-300"
                            onClick={() => handleProductClick(product)}
                          >
                            +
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

      <div className="fixed bottom-0 left-0 right-0 border-t bg-white shadow-lg">
        <div className="flex items-center justify-between p-3 max-w-md mx-auto">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => cart.length > 0 && setShowCartPanel(true)}
          >
            <div className="relative">
              <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </div>
            <div>
              <div className="text-xs text-slate-500">合计</div>
              <div className="text-lg font-semibold text-red-600">
                ¥{total.toFixed(2)}
              </div>
            </div>
          </div>
          <button
            className="rounded bg-amber-500 px-6 py-2 text-white disabled:opacity-60 font-medium"
            disabled={submitting || total <= 0}
            onClick={() => cart.length > 0 && setShowCartPanel(true)}
          >
            {submitting ? "提交中..." : "去结算"}
          </button>
        </div>
      </div>

      {showSkuModal && selectedProduct && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => {
            setShowSkuModal(false);
            setSelectedProduct(null);
          }}
        >
          <div
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 max-h-[70vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg">选择规格</h3>
              <button
                className="text-gray-400 hover:text-gray-600 text-xl"
                onClick={() => {
                  setShowSkuModal(false);
                  setSelectedProduct(null);
                }}
              >
                ×
              </button>
            </div>
            <div className="flex items-start gap-3 mb-4 pb-4 border-b">
              <div className="h-20 w-20 overflow-hidden rounded bg-slate-100 flex-shrink-0">
                {selectedProduct.imageUrl ? (
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                    暂无图
                  </div>
                )}
              </div>
              <div>
                <div className="font-medium">{selectedProduct.name}</div>
                {selectedProduct.description && (
                  <div className="text-xs text-gray-500 mt-1">
                    {selectedProduct.description}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {selectedProduct.skus
                .filter((s) => s.enabled)
                .map((sku) => (
                  <div
                    key={sku.id}
                    className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:border-amber-500 hover:bg-amber-50 transition-colors"
                    onClick={() => handleSkuSelect(sku)}
                  >
                    <span className="font-medium">{sku.name}</span>
                    <span className="text-red-600 font-semibold">
                      ¥{Number(sku.price).toFixed(2)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {showCartPanel && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-50"
          onClick={() => setShowCartPanel(false)}
        >
          <div
            className="fixed bottom-20 left-0 right-0 bg-white rounded-t-2xl max-h-[60vh] overflow-auto mx-auto max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="font-semibold">购物车</h3>
              <button
                className="text-sm text-gray-500 hover:text-red-500"
                onClick={() => setCart([])}
              >
                清空
              </button>
            </div>
            <div className="p-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  购物车是空的
                </div>
              ) : (
                cart.map((item, index) => {
                  const product = data.products.find(
                    (p) => p.id === item.productId
                  );
                  return (
                    <div key={index} className="flex items-center gap-3">
                      <div className="h-14 w-14 overflow-hidden rounded bg-slate-100 flex-shrink-0">
                        {product?.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                            暂无图
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {item.productName}
                        </div>
                        {item.skuName && (
                          <div className="text-xs text-gray-500">
                            {item.skuName}
                          </div>
                        )}
                        <div className="text-red-600 text-sm font-semibold mt-1">
                          ¥{Number(item.price).toFixed(2)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="rounded border w-6 h-6 flex items-center justify-center text-xs"
                          onClick={() => {
                            const product = data.products.find(
                              (p) => p.id === item.productId
                            );
                            if (product) {
                              const sku = product.skus.find(
                                (s) => s.id === item.skuId
                              );
                              changeQty(product, -1, sku || null);
                            }
                          }}
                        >
                          -
                        </button>
                        <span className="w-6 text-center text-sm">
                          {item.qty}
                        </span>
                        <button
                          className="rounded border w-6 h-6 flex items-center justify-center text-xs text-amber-600 border-amber-300"
                          onClick={() => {
                            const product = data.products.find(
                              (p) => p.id === item.productId
                            );
                            if (product) {
                              const sku = product.skus.find(
                                (s) => s.id === item.skuId
                              );
                              changeQty(product, 1, sku || null);
                            }
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <div className="p-4 border-t">
              <div className="space-y-3">
                <input
                  className="w-full rounded border px-3 py-2 text-sm"
                  placeholder="桌号"
                  value={tableNo}
                  onChange={(e) => setTableNo(e.target.value)}
                />
                <input
                  className="w-full rounded border px-3 py-2 text-sm"
                  type="number"
                  min={1}
                  value={dinerCount}
                  onChange={(e) =>
                    setDinerCount(Math.max(1, Number(e.target.value) || 1))
                  }
                  placeholder="人数"
                />
                <textarea
                  className="w-full rounded border px-3 py-2 text-sm"
                  placeholder="备注（如少辣、不要香菜）"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={2}
                />
              </div>
            </div>
            <div className="p-4 border-t bg-gray-50">
              <button
                className="w-full rounded bg-amber-500 py-3 text-white font-semibold disabled:opacity-60"
                disabled={submitting || cart.length === 0}
                onClick={submitOrder}
              >
                {submitting ? "提交中..." : `提交订单 · 合计 ¥${total.toFixed(2)}`}
              </button>
              {successText && (
                <div className="text-center text-sm text-emerald-600 mt-2">{successText}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
