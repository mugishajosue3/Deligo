import { OrderStatusBadge } from "@/components/order-status-badge";
import { createClient } from "@/lib/supabase/server";
import { formatRwf } from "@/lib/format";
import { getMerchantForOwner } from "@/lib/supabase/merchant";
import type { OrderStatus } from "@/lib/types";

interface OrderRow {
  id: string;
  status: OrderStatus;
  total_rwf: number;
  created_at: string;
  driver_name: string | null;
  profiles: { name: string } | null;
  order_items: { quantity: number; menu_items: { name: string } | null }[];
}

export default async function MerchantOrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const merchant = await getMerchantForOwner(supabase, user!.id);

  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, status, total_rwf, created_at, driver_name, profiles(name), order_items(quantity, menu_items(name))"
    )
    .eq("merchant_id", merchant!.id)
    .order("created_at", { ascending: false })
    .returns<OrderRow[]>();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">Incoming orders</h1>
      <p className="mt-1 text-stone-500">Orders placed at {merchant!.name}.</p>

      {(!orders || orders.length === 0) && (
        <p className="mt-8 text-stone-500">No orders yet.</p>
      )}

      <div className="mt-6 space-y-3">
        {orders?.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-stone-900">
                  {order.profiles?.name ?? "Customer"}
                </p>
                <p className="text-sm text-stone-500">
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
              {order.driver_name ? (
                <span className="text-sm text-stone-500">
                  Driver: {order.driver_name}
                </span>
              ) : (
                <span className="text-sm text-stone-400">No driver assigned yet</span>
              )}
              <span className="font-semibold text-stone-900">
                {formatRwf(order.total_rwf)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
