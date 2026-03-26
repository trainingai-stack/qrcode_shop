"use client";

import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";

type ProductSku = {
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
  categoryId: number | null;
  skus: ProductSku[];
};

type Category = {
  id: number;
  name: string;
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
  categories: Category[];
};

type CartItem = {
  productId: number;
  skuId: number | null;
  qty: number;
  productName: string;
  skuName: string | null;
  price: number;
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

  const [activeCategoryId, setActiveCategoryId] = useState<number | null>(null);
  const [skuModalProduct, setSkuModalProduct] = useState<Product | null>(null);
  const [selectedSkuId, setSelectedSkuId] = useState<number | null>(null);

  const productRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const productListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/front/shops/${shopId}/menu`)
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        if (json.categories?.length > 0) {
          setActiveCategoryId(json.categories[0].id);
        }
      });
  }, [shopId]);

  const categoriesWithAll = useMemo(() => {
    if (!data) return [];
    return data.categories;
  }, [data]);

  const productsByCategory = useMemo(() => {
    if (!data) return new Map<number, Product[]>();
    const map = new Map<number, Product[]>();
    data.categories.forEach((cat) => {
      map.set(cat.id, []);
    });
    data.products.forEach((product) => {
      if (product.categoryId && map.has(product.categoryId)) {
        map.get(product.categoryId)!.push(product);
      }
    });
    return map;
  }, [data]);

  const total = useMemo(() => {
    return cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  }, [cart]);

  function getProductCartQty(productId: number): number {
    let total = 0;
    cart.forEach((item) => {
      if (item.productId === productId) {
        total += item.qty;
      }
    });
    return total;
  }

  function changeQty(product: Product, skuId: number | null, delta: number) {
    const sku = skuId ? product.skus.find((s) => s.id === skuId) : null;
    const price = sku ? Number(sku.price) : Number(product.price);

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === product.id && item.skuId === skuId
      );

      if (existingIndex >= 0) {
        const newQty = prev[existingIndex].qty + delta;
        if (newQty <= 0) {
          return prev.filter((_, i) => i !== existingIndex);
        }
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], qty: newQty };
        return updated;
      }

      if (delta > 0) {
        return [
          ...prev,
          {
            productId: product.id,
            skuId,
            qty: delta,
            productName: product.name,
            skuName: sku ? sku.name : null,
            price,
          },
        ];
      }

      return prev;
    });
  }

  function handleProductClick(product: Product) {
    if (product.skus.length >= 2) {
      setSkuModalProduct(product);
      setSelectedSkuId(product.skus[0]?.id ?? null);
    } else {
      changeQty(product, null, 1);
    }
  }

  function handleSkuConfirm() {
    if (!skuModalProduct) return;
    changeQty(skuModalProduct, selectedSkuId, 1);
    setSkuModalProduct(null);
    setSelectedSkuId(null);
  }

  function scrollToCategory(categoryId: number) {
    setActiveCategoryId(categoryId);
    const element = productRefs.current.get(categoryId);
    if (element && productListRef.current) {
      const container = productListRef.current;
      const offset = element.offsetTop - container.offsetTop;
      container.scrollTo({ top: offset, behavior: "smooth" });
    }
  }

  async function submitOrder() {
    if (!data) return;
    const items = cart.map((item) => ({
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
      setCart([]);
    }
  }

  if (!data) return <div className="p-4">加载中...</div>;
  if (!data.isOpen) return <div className="p-4">店铺暂未营业</div>;

  return (
    <div className="flex h-screen flex-col">
      <div className="shrink-0 overflow-hidden rounded-b-xl bg-white shadow-sm">
        {data.bannerUrl ? (
          <img src={data.bannerUrl} alt="店招图" className="h-32 w-full object-cover" />
        ) : (
          <div className="flex h-32 items-center justify-center bg-slate-200 text-slate-600">
            店招图
          </div>
        )}
        <div className="space-y-1 p-3">
          <h1 className="text-lg font-semibold">{data.title || data.name}</h1>
          {data.address ? (
            <p className="text-xs text-slate-500">地址：{data.address}</p>
          ) : null}
          {data.businessHours ? (
            <p className="text-xs text-slate-500">营业时间：{data.businessHours}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-24 shrink-0 overflow-y-auto border-r bg-slate-50">
          {categoriesWithAll.map((cat) => (
            <button
              key={cat.id}
              className={`w-full px-2 py-3 text-left text-sm transition ${
                activeCategoryId === cat.id
                  ? "bg-white font-medium text-emerald-600"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              onClick={() => scrollToCategory(cat.id)}
            >
              <div className="relative">
                {cat.name}
                {activeCategoryId === cat.id && (
                  <div className="absolute left-0 top-0 h-full w-0.5 bg-emerald-600" />
                )}
              </div>
            </button>
          ))}
        </div>

        <div ref={productListRef} className="flex-1 overflow-y-auto p-3 pb-40">
          {categoriesWithAll.map((cat) => {
            const products = productsByCategory.get(cat.id) ?? [];
            if (products.length === 0) return null;

            return (
              <div
                key={cat.id}
                ref={(el) => {
                  if (el) productRefs.current.set(cat.id, el);
                }}
                className="mb-4"
              >
                <div className="mb-2 font-medium text-slate-700">{cat.name}</div>
                <div className="space-y-2">
                  {products.map((product) => (
                    <div
                      key={product.id}
                      className="flex gap-3 rounded-lg bg-white p-3 shadow-sm"
                      onClick={() => handleProductClick(product)}
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-slate-100">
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
                            <div className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              {product.description}
                            </div>
                          ) : null}
                          <div className="mt-1 flex items-center gap-1">
                            <span className="text-sm text-red-600">
                              ¥{Number(product.price).toFixed(2)}
                            </span>
                            {product.skus.length >= 2 && (
                              <span className="rounded bg-slate-100 px-1 text-xs text-slate-500">
                                {product.skus.length}种规格
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center justify-end">
                          <div
                            className="flex items-center gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {getProductCartQty(product.id) > 0 && (
                              <>
                                <button
                                  className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-slate-600"
                                  onClick={() => {
                                    const firstItem = cart.find(
                                      (item) => item.productId === product.id
                                    );
                                    if (firstItem) {
                                      changeQty(
                                        product,
                                        firstItem.skuId,
                                        -1
                                      );
                                    }
                                  }}
                                >
                                  -
                                </button>
                                <span className="w-6 text-center text-sm">
                                  {getProductCartQty(product.id)}
                                </span>
                              </>
                            )}
                            <button
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white"
                              onClick={() => handleProductClick(product)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-white p-3">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <div>
            <div className="text-xs text-slate-500">合计</div>
            <div className="text-lg font-semibold text-red-600">
              ¥{total.toFixed(2)}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              className="rounded border border-slate-300 px-3 py-2 text-sm"
              onClick={() => {
                const modal = document.getElementById("order-info-modal");
                if (modal) modal.classList.remove("hidden");
              }}
            >
              {cart.length > 0 ? `${cart.length}件` : "备注"}
            </button>
            <button
              className="rounded bg-emerald-600 px-6 py-2 text-white disabled:opacity-60"
              disabled={submitting || total <= 0}
              onClick={submitOrder}
            >
              {submitting ? "提交中..." : "提交订单"}
            </button>
          </div>
        </div>
      </div>

      <div
        id="order-info-modal"
        className="fixed inset-0 z-50 hidden items-end justify-center bg-black/30"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            e.currentTarget.classList.add("hidden");
          }
        }}
      >
        <div className="w-full max-w-lg rounded-t-xl bg-white p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-medium">就餐信息</h3>
            <button
              className="text-slate-500"
              onClick={() => {
                const modal = document.getElementById("order-info-modal");
                if (modal) modal.classList.add("hidden");
              }}
            >
              关闭
            </button>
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
              rows={3}
            />
          </div>

          {cart.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 text-sm font-medium">已选商品</div>
              <div className="max-h-40 space-y-2 overflow-y-auto">
                {cart.map((item, index) => (
                  <div
                    key={`${item.productId}-${item.skuId}-${index}`}
                    className="flex items-center justify-between text-sm"
                  >
                    <div>
                      <span>{item.productName}</span>
                      {item.skuName && (
                        <span className="ml-1 text-slate-500">({item.skuName})</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-red-600">
                        ¥{(item.price * item.qty).toFixed(2)}
                      </span>
                      <span className="text-slate-500">x{item.qty}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {successText && (
            <div className="mt-3 text-sm text-emerald-600">{successText}</div>
          )}
        </div>
      </div>

      {skuModalProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSkuModalProduct(null);
            }
          }}
        >
          <div className="mx-4 w-full max-w-sm rounded-xl bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-medium">选择规格</h3>
              <button
                className="text-slate-500"
                onClick={() => setSkuModalProduct(null)}
              >
                关闭
              </button>
            </div>

            <div className="mb-4">
              <div className="mb-2 font-medium">{skuModalProduct.name}</div>
              <div className="flex flex-wrap gap-2">
                {skuModalProduct.skus.map((sku) => (
                  <button
                    key={sku.id}
                    className={`rounded-lg border px-3 py-2 text-sm transition ${
                      selectedSkuId === sku.id
                        ? "border-emerald-600 bg-emerald-50 text-emerald-600"
                        : "border-slate-200 hover:border-emerald-300"
                    }`}
                    onClick={() => setSelectedSkuId(sku.id)}
                  >
                    <div>{sku.name}</div>
                    <div className="text-xs text-red-600">
                      ¥{Number(sku.price).toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              className="w-full rounded-lg bg-emerald-600 py-2 text-white"
              onClick={handleSkuConfirm}
            >
              确认
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
