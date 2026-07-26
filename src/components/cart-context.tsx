"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  menuItemId: string;
  name: string;
  priceRwf: number;
  quantity: number;
}

interface CartState {
  merchantId: string | null;
  merchantName: string | null;
  items: CartItem[];
}

interface CartContextValue extends CartState {
  addItem: (
    merchantId: string,
    merchantName: string,
    item: { menuItemId: string; name: string; priceRwf: number }
  ) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  removeItem: (menuItemId: string) => void;
  clear: () => void;
  subtotal: number;
  itemCount: number;
}

const STORAGE_KEY = "deligo_cart";
const EMPTY_STATE: CartState = { merchantId: null, merchantName: null, items: [] };

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CartState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        // One-time read of client-only storage; SSR has no localStorage,
        // so this can't be a lazy useState initializer without a
        // server/client hydration mismatch.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState(JSON.parse(raw));
      } catch {
        // ignore corrupt cart
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  function addItem(
    merchantId: string,
    merchantName: string,
    item: { menuItemId: string; name: string; priceRwf: number }
  ) {
    setState((prev) => {
      if (prev.merchantId && prev.merchantId !== merchantId) {
        const confirmed = window.confirm(
          `Your cart has items from ${prev.merchantName}. Starting an order from ${merchantName} will clear it. Continue?`
        );
        if (!confirmed) return prev;
        return {
          merchantId,
          merchantName,
          items: [{ ...item, quantity: 1 }],
        };
      }

      const existing = prev.items.find((i) => i.menuItemId === item.menuItemId);
      const items = existing
        ? prev.items.map((i) =>
            i.menuItemId === item.menuItemId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          )
        : [...prev.items, { ...item, quantity: 1 }];

      return { merchantId, merchantName, items };
    });
  }

  function updateQuantity(menuItemId: string, quantity: number) {
    setState((prev) => {
      if (quantity <= 0) {
        const items = prev.items.filter((i) => i.menuItemId !== menuItemId);
        return items.length === 0 ? EMPTY_STATE : { ...prev, items };
      }
      return {
        ...prev,
        items: prev.items.map((i) =>
          i.menuItemId === menuItemId ? { ...i, quantity } : i
        ),
      };
    });
  }

  function removeItem(menuItemId: string) {
    updateQuantity(menuItemId, 0);
  }

  function clear() {
    setState(EMPTY_STATE);
  }

  const subtotal = state.items.reduce(
    (sum, i) => sum + i.priceRwf * i.quantity,
    0
  );
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        ...state,
        addItem,
        updateQuantity,
        removeItem,
        clear,
        subtotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
