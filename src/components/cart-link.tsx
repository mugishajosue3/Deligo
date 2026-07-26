"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";

export function CartLink() {
  const { itemCount } = useCart();

  return (
    <Link
      href="/customer/cart"
      className="relative text-sm font-medium text-stone-600 hover:text-stone-900"
    >
      Cart
      {itemCount > 0 && (
        <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-brand text-white text-xs font-semibold h-5 min-w-5 px-1">
          {itemCount}
        </span>
      )}
    </Link>
  );
}
