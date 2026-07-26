import Link from "next/link";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { createClient } from "@/lib/supabase/server";
import { formatRwf } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

interface OrderRow {
  id: string;
  status: OrderStatus;
  total_rwf: number;
  created_at: string;
  merchants: { name: string } | null;
}

export default async function CustomerOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("id, status, total_rwf, created_at, merchants(name)")
    .order("created_at", { ascending: false })
    .returns<OrderRow[]>();

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-semibold text-stone-900">No orders yet</h1>
        <p className="mt-2 text-stone-500">Your order history will show up here.</p>
        <Link
          href="/customer"
          className="mt-6 inline-block rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium px-6 py-2.5 transition-colors"
        >
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">My orders</h1>

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm divide-y divide-stone-100">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/customer/orders/${order.id}`}
            className="p-4 flex items-center justify-between gap-4 hover:bg-stone-50"
          >
            <div>
              <p className="font-medium text-stone-900">
                {order.merchants?.name ?? "Restaurant"}
              </p>
              <p className="text-sm text-stone-500">
                {new Date(order.created_at).toLocaleString("en-GB", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold text-stone-900">
                {formatRwf(order.total_rwf)}
              </span>
              <OrderStatusBadge status={order.status} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
