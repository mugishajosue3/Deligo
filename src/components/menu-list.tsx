"use client";

import { useCart } from "@/components/cart-context";
import { formatRwf } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function MenuList({
  merchantId,
  merchantName,
  menuItems,
}: {
  merchantId: string;
  merchantName: string;
  menuItems: MenuItem[];
}) {
  const { addItem, items } = useCart();

  const categories = Array.from(new Set(menuItems.map((i) => i.category)));

  function quantityInCart(menuItemId: string) {
    return items.find((i) => i.menuItemId === menuItemId)?.quantity ?? 0;
  }

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <div key={category}>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-400 mb-3">
            {category}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {menuItems
              .filter((item) => item.category === category)
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 flex gap-4"
                >
                  {item.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-20 w-20 rounded-xl object-cover shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-stone-900">{item.name}</h3>
                    {item.description && (
                      <p className="mt-0.5 text-sm text-stone-500 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-semibold text-stone-900">
                        {formatRwf(item.price_rwf)}
                      </span>
                      <button
                        onClick={() =>
                          addItem(merchantId, merchantName, {
                            menuItemId: item.id,
                            name: item.name,
                            priceRwf: item.price_rwf,
                          })
                        }
                        className="rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium px-3 py-1.5 transition-colors"
                      >
                        {quantityInCart(item.id) > 0
                          ? `Add (${quantityInCart(item.id)})`
                          : "Add"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
