"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { formatRwf } from "@/lib/format";

export default function CartPage() {
  const { merchantName, items, updateQuantity, removeItem, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <h1 className="text-2xl font-semibold text-stone-900">Your cart is empty</h1>
        <p className="mt-2 text-stone-500">Add items from a restaurant to get started.</p>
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
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold text-stone-900">Your cart</h1>
      <p className="mt-1 text-stone-500">From {merchantName}</p>

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm divide-y divide-stone-100">
        {items.map((item) => (
          <div key={item.menuItemId} className="p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-medium text-stone-900">{item.name}</p>
              <p className="text-sm text-stone-500">{formatRwf(item.priceRwf)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                className="h-7 w-7 rounded-full border border-stone-300 text-stone-600 hover:border-stone-400 flex items-center justify-center"
                aria-label={`Decrease ${item.name}`}
              >
                −
              </button>
              <span className="w-6 text-center text-sm font-medium">
                {item.quantity}
              </span>
              <button
                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                className="h-7 w-7 rounded-full border border-stone-300 text-stone-600 hover:border-stone-400 flex items-center justify-center"
                aria-label={`Increase ${item.name}`}
              >
                +
              </button>
            </div>
            <p className="w-20 text-right text-sm font-semibold text-stone-900">
              {formatRwf(item.priceRwf * item.quantity)}
            </p>
            <button
              onClick={() => removeItem(item.menuItemId)}
              className="text-stone-400 hover:text-red-600 text-sm"
              aria-label={`Remove ${item.name}`}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex items-center justify-between">
        <span className="text-stone-500">Subtotal</span>
        <span className="text-lg font-semibold text-stone-900">
          {formatRwf(subtotal)}
        </span>
      </div>

      <Link
        href="/customer/checkout"
        className="mt-6 block text-center rounded-lg bg-brand hover:bg-brand-dark text-white font-medium py-3 transition-colors"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
