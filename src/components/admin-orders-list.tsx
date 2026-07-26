"use client";

import { useState } from "react";
import { AdminOrderCard } from "@/components/admin-order-card";
import { createClient } from "@/lib/supabase/client";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";

export interface AdminOrderRow {
  id: string;
  status: OrderStatus;
  total_rwf: number;
  created_at: string;
  driver_name: string | null;
  merchants: { name: string } | null;
  profiles: { name: string } | null;
  order_items: { quantity: number; menu_items: { name: string } | null }[];
}

export function AdminOrdersList({ initialOrders }: { initialOrders: AdminOrderRow[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  async function handleUpdate(
    orderId: string,
    patch: { status?: OrderStatus; driver_name?: string }
  ) {
    const supabase = createClient();
    const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
    if (error) throw error;
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
  }

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            filter === "all"
              ? "bg-stone-900 text-white"
              : "bg-white border border-stone-200 text-stone-600 hover:border-stone-300"
          }`}
        >
          All ({orders.length})
        </button>
        {ORDER_STATUSES.map((status) => {
          const count = orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === status
                  ? "bg-stone-900 text-white"
                  : "bg-white border border-stone-200 text-stone-600 hover:border-stone-300"
              }`}
            >
              {ORDER_STATUS_LABELS[status]} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 text-stone-500">No orders in this category.</p>
      )}

      <div className="mt-6 space-y-3">
        {filtered.map((order) => (
          <AdminOrderCard key={order.id} order={order} onUpdate={handleUpdate} />
        ))}
      </div>
    </div>
  );
}
