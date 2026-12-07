"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useShop } from "@/components/shop-provider";

export interface CartLine {
  slug: string;
  name: string;
  price: number;
  image: string;
  variant?: string;
  qty: number;
  stock?: number;
}

/** The order API accepts at most ten units of one line. */
export const MAX_QTY = 10;

function maxQtyFor(line: Pick<CartLine, "stock">) {
  return Math.max(1, Math.min(MAX_QTY, line.stock ?? MAX_QTY));
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  isOpen: boolean;
  hydrated: boolean;
  openCart: () => void;
  closeCart: () => void;
  addLine: (line: Omit<CartLine, "qty">, qty?: number) => void;
  removeLine: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "lara-cart-v2";

export function lineId(line: Pick<CartLine, "slug" | "variant">) {
  return line.variant ? `${line.slug}::${line.variant}` : line.slug;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { settings } = useShop();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setLines(
            parsed.filter(
              (line) =>
                line &&
                typeof line.slug === "string" &&
                typeof line.price === "number" &&
                typeof line.qty === "number",
            ),
          );
        }
      }
    } catch {
      // A corrupt cart should never block the store.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Storage may be unavailable in private mode.
    }
  }, [lines, hydrated]);

  useEffect(() => {
    if (!isOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [isOpen]);

  const addLine = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    setLines((current) => {
      const id = lineId(line);
      const existing = current.find((item) => lineId(item) === id);
      if (existing) {
        return current.map((item) =>
          lineId(item) === id
            ? { ...item, qty: Math.min(item.qty + qty, maxQtyFor(item)) }
            : item,
        );
      }
      return [...current, { ...line, qty: Math.min(Math.max(qty, 1), maxQtyFor(line)) }];
    });
    setIsOpen(true);
  }, []);

  const removeLine = useCallback((id: string) => {
    setLines((current) => current.filter((item) => lineId(item) !== id));
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((current) =>
      qty <= 0
        ? current.filter((item) => lineId(item) !== id)
        : current.map((item) =>
            lineId(item) === id ? { ...item, qty: Math.min(qty, maxQtyFor(item)) } : item,
          ),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
    const shipping =
      subtotal === 0 || subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      isOpen,
      hydrated,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addLine,
      removeLine,
      setQty,
      clear,
    };
  }, [lines, isOpen, hydrated, addLine, removeLine, setQty, clear, settings]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
