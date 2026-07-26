import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusStepper } from "@/components/status-stepper";
import { createClient } from "@/lib/supabase/server";
import { formatRwf } from "@/lib/format";
import type { Merchant, Order } from "@/lib/types";

interface OrderItemRow {
  id: string;
  quantity: number;
  price_at_order: number;
  menu_items: { name: string } | null;
}

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*, merchants(*)")
    .eq("id", id)
    .maybeSingle<Order & { merchants: Merchant }>();

  if (!order) notFound();

  const { data: orderItems } = await supabase
    .from("order_items")
    .select("id, quantity, price_at_order, menu_items(name)")
    .eq("order_id", id)
    .returns<OrderItemRow[]>();

  return (
    <div className="max-w-2xl">
      <Link
        href="/customer/orders"
        className="text-sm text-stone-500 hover:text-stone-700"
      >
        ← My orders
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-stone-900">
        {order.merchants.name}
      </h1>
      <p className="text-stone-500">
        Placed{" "}
        {new Date(order.created_at).toLocaleString("en-GB", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </p>

      <div className="mt-8 bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <StatusStepper current={order.status} />
      </div>

      {order.driver_name && (
        <div className="mt-4 bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex items-center gap-3">
          <span className="h-9 w-9 rounded-full bg-brand-light text-brand flex items-center justify-center font-semibold">
            {order.driver_name.charAt(0)}
          </span>
          <div>
            <p className="text-sm text-stone-500">Your driver</p>
            <p className="font-medium text-stone-900">{order.driver_name}</p>
          </div>
        </div>
      )}

      <div className="mt-4 bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3">
          Items
        </h2>
        <div className="space-y-2">
          {orderItems?.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-stone-700">
                {item.quantity} × {item.menu_items?.name ?? "Item"}
              </span>
              <span className="text-stone-900 font-medium">
                {formatRwf(item.price_at_order * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between">
          <span className="font-medium text-stone-900">Total</span>
          <span className="text-lg font-semibold text-stone-900">
            {formatRwf(order.total_rwf)}
          </span>
        </div>
      </div>
    </div>
  );
}
