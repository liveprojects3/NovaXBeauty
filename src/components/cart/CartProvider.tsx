"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  addToCart,
  cartStore,
  clearCart,
  computeTotals,
  detailLines,
  removeFromCart,
  setCartQuantity,
  type CartTotals,
  type DetailedCartLine,
} from "@/lib/cart";

interface CartContextValue extends CartTotals {
  lines: DetailedCartLine[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** Add a product. Opens the drawer unless `openDrawer` is false. */
  add: (slug: string, quantity?: number, openDrawer?: boolean) => void;
  setQuantity: (slug: string, quantity: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * Global cart state. The data lives in a localStorage-backed external store
 * (see src/lib/cart.ts); this provider layers drawer UI state and derived
 * totals on top of it.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const rawLines = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.get,
    cartStore.getServer,
  );
  const [isOpen, setIsOpen] = useState(false);

  const lines = useMemo(() => detailLines(rawLines), [rawLines]);
  const totals = useMemo(() => computeTotals(lines), [lines]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const add = useCallback((slug: string, quantity = 1, openDrawer = true) => {
    addToCart(slug, quantity);
    if (openDrawer) setIsOpen(true);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      ...totals,
      lines,
      isOpen,
      openCart,
      closeCart,
      add,
      setQuantity: setCartQuantity,
      remove: removeFromCart,
      clear: clearCart,
    }),
    [totals, lines, isOpen, openCart, closeCart, add],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>.");
  return context;
}
