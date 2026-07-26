"use client";

import { useState } from "react";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { formatRwf } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/types";
import type { AdminOrderRow } from "@/components/admin-orders-list";

export function AdminOrderCard({
  order,
  onUpdate,
}: {
  order: AdminOrderRow;
  onUpdate: (
    orderId: string,
    patch: { status?: OrderStatus; driver_name?: string }
  ) => Promise<void>;
}) {
  const [driverInput, setDriverInput] = useState(order.driver_name ?? "");
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingDriver, setSavingDriver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(status: OrderStatus) {
    setSavingStatus(true);
    setError(null);
    try {
      await onUpdate(order.id, { status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleAssignDriver() {
    setSavingDriver(true);
    setError(null);
    try {
      await onUpdate(order.id, { driver_name: driverInput });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign driver.");
    } finally {
      setSavingDriver(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="font-medium text-stone-900">
            {order.merchants?.name ?? "Restaurant"}
          </p>
          <p className="text-sm text-stone-500">
            {order.profiles?.name ?? "Customer"} ·{" "}
            {new Date(order.created_at).toLocaleString("en-GB", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="mt-3 text-sm text-stone-600 space-y-0.5">
        {order.order_items.map((item, idx) => (
          <p key={idx}>
            {item.quantity} × {item.menu_items?.name ?? "Item"}
          </p>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between">
        <span className="text-sm text-stone-500">Total</span>
        <span className="font-semibold text-stone-900">
          {formatRwf(order.total_rwf)}
        </span>
      </div>

      <div className="mt-3 pt-3 border-t border-stone-100 grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">
            Status
          </label>
          <select
            value={order.status}
            disabled={savingStatus}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            className="w-full rounded-lg border border-stone-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent disabled:opacity-50"
          >
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ORDER_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1">
            Driver
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Driver name"
              value={driverInput}
              onChange={(e) => setDriverInput(e.target.value)}
              className="flex-1 min-w-0 rounded-lg border border-stone-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent"
            />
            <button
              onClick={handleAssignDriver}
              disabled={savingDriver}
              className="rounded-lg bg-stone-800 hover:bg-stone-900 text-white text-sm font-medium px-3 py-1.5 transition-colors disabled:opacity-50 shrink-0"
            >
              {savingDriver ? "..." : "Assign"}
            </button>
          </div>
        </div>
      </div>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
