"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-context";
import { createClient } from "@/lib/supabase/client";
import { formatRwf } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const { merchantId, merchantName, items, subtotal, clear } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (items.length === 0 && !orderPlaced) router.replace("/customer/cart");
  }, [items.length, orderPlaced, router]);

  if (items.length === 0 && !orderPlaced) return null;

  async function handlePlaceOrder() {
    setPlacing(true);
    setError(null);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in.");
      setPlacing(false);
      return;
    }

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        merchant_id: merchantId,
        status: "placed",
        total_rwf: subtotal,
      })
      .select("id")
      .single();

    if (orderError || !order) {
      setError(orderError?.message ?? "Could not place order.");
      setPlacing(false);
      return;
    }

    const { error: itemsError } = await supabase.from("order_items").insert(
      items.map((item) => ({
        order_id: order.id,
        menu_item_id: item.menuItemId,
        quantity: item.quantity,
        price_at_order: item.priceRwf,
      }))
    );

    if (itemsError) {
      setError(itemsError.message);
      setPlacing(false);
      return;
    }

    setOrderPlaced(true);
    clear();
    router.push(`/customer/orders/${order.id}`);
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-stone-900">Checkout</h1>
      <p className="mt-1 text-stone-500">From {merchantName}</p>

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3">
          Order summary
        </h2>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.menuItemId} className="flex justify-between text-sm">
              <span className="text-stone-700">
                {item.quantity} × {item.name}
              </span>
              <span className="text-stone-900 font-medium">
                {formatRwf(item.priceRwf * item.quantity)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-stone-100 flex justify-between">
          <span className="font-medium text-stone-900">Total</span>
          <span className="text-lg font-semibold text-stone-900">
            {formatRwf(subtotal)}
          </span>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm p-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3">
          Payment method
        </h2>
        <div className="flex items-center gap-3 rounded-lg border border-brand bg-brand-light px-4 py-3">
          <input type="radio" checked readOnly className="accent-brand" />
          <div>
            <p className="text-sm font-medium text-stone-900">Cash on delivery</p>
            <p className="text-xs text-stone-500">Pay the driver when your order arrives.</p>
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        onClick={handlePlaceOrder}
        disabled={placing}
        className="mt-6 w-full rounded-lg bg-brand hover:bg-brand-dark text-white font-medium py-3 transition-colors disabled:opacity-50"
      >
        {placing ? "Placing order..." : `Place order — ${formatRwf(subtotal)}`}
      </button>
    </div>
  );
}
