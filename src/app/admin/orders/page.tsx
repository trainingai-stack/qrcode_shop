"use client";

import { useEffect, useRef, useState } from "react";

type OrderItem = {
  id: number;
  productNameSnapshot: string;
  skuNameSnapshot: string | null;
  priceSnapshot: string;
  qty: number;
};

type Order = {
  id: number;
  orderNo: string;
  status: "NEW" | "SERVED" | "DONE" | "CANCELLED";
  totalAmount: string;
  dinerCount: number;
  tableNo: string | null;
  remark: string | null;
  createdAt: string;
  items: OrderItem[];
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [newCount, setNewCount] = useState(0);
  const prevCountRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  async function load() {
    const res = await fetch("/api/admin/orders", { cache: "no-store" });
    const data = await res.json();
    setOrders(data.orders ?? []);
    const nextCount = Number(data.newCount ?? 0);

    if (nextCount > prevCountRef.current && prevCountRef.current > 0) {
      document.title = `(${nextCount}) 新订单提醒`;
      void audioRef.current?.play().catch(() => undefined);
    } else {
      document.title = "订单列表";
    }

    prevCountRef.current = nextCount;
    setNewCount(nextCount);
  }

  useEffect(() => {
    audioRef.current = new Audio(
      "data:audio/wav;base64,UklGRmQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAAAAA="
    );

    fetch("/api/admin/orders", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders ?? []);
        const count = Number(data.newCount ?? 0);
        prevCountRef.current = count;
        setNewCount(count);
        document.title = "订单列表";
      });

    const timer = setInterval(() => {
      void load();
    }, 5000);

    return () => {
      clearInterval(timer);
      document.title = "扫码点餐系统";
    };
  }, []);

  async function updateStatus(id: number, status: "SERVED" | "DONE" | "CANCELLED") {
    await fetch(`/api/admin/orders/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">订单列表</h1>
      <p className="text-sm text-red-600">新订单：{newCount}</p>

      <div className="grid gap-3">
        {orders.map((order) => (
          <div key={order.id} className="space-y-2 rounded border bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-medium">{order.orderNo}</div>
                <div className="text-xs text-slate-500">
                  {new Date(order.createdAt).toLocaleString()} · {order.tableNo ? `桌号 ${order.tableNo}` : "无桌号"} · {order.dinerCount} 人
                </div>
              </div>
              <div className="text-sm">状态：{order.status}</div>
            </div>

            {order.remark ? <div className="text-sm text-slate-600">备注：{order.remark}</div> : null}

            <ul className="list-disc pl-5 text-sm">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.productNameSnapshot}
                  {item.skuNameSnapshot ? `（${item.skuNameSnapshot}）` : ""}
                  x {item.qty} · ¥{Number(item.priceSnapshot).toFixed(2)}
                </li>
              ))}
            </ul>

            <div className="text-right font-semibold">合计 ¥{Number(order.totalAmount).toFixed(2)}</div>

            <div className="flex gap-2">
              {order.status === "NEW" ? (
                <button
                  className="rounded bg-slate-900 px-3 py-1 text-white"
                  onClick={() => void updateStatus(order.id, "SERVED")}
                >
                  菜上齐（待支付）
                </button>
              ) : null}
              {order.status === "SERVED" ? (
                <button
                  className="rounded bg-emerald-600 px-3 py-1 text-white"
                  onClick={() => void updateStatus(order.id, "DONE")}
                >
                  标记已完成
                </button>
              ) : null}
              {order.status === "NEW" ? (
                <button
                  className="rounded bg-slate-400 px-3 py-1 text-white"
                  onClick={() => void updateStatus(order.id, "CANCELLED")}
                >
                  取消订单
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
