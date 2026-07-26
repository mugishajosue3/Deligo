import { AdminOrdersList, type AdminOrderRow } from "@/components/admin-orders-list";
import { createClient } from "@/lib/supabase/server";

export default async function AdminOrdersPage() {
  const supabase = await createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select(
      "id, status, total_rwf, created_at, driver_name, merchants(name), profiles(name), order_items(quantity, menu_items(name))"
    )
    .order("created_at", { ascending: false })
    .returns<AdminOrderRow[]>();

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">All orders</h1>
      <p className="mt-1 text-stone-500">
        Every order across every restaurant on Deligo.
      </p>

      <div className="mt-6">
        <AdminOrdersList initialOrders={orders ?? []} />
      </div>
    </div>
  );
}
