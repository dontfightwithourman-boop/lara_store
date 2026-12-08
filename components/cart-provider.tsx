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
  const stock = line.stock;
  return typeof stock === "number" && Number.isFinite(stock)
    ? Math.max(0, Math.min(MAX_QTY, Math.trunc(stock)))
    : MAX_QTY;
}

function restoreLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const restored: CartLine[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const line = entry as Partial<CartLine>;
    if (
      typeof line.slug !== "string" || !line.slug ||
      typeof line.name !== "string" || typeof line.image !== "string" ||
      typeof line.price !== "number" || !Number.isFinite(line.price) || line.price < 0 ||
      typeof line.qty !== "number" || !Number.isFinite(line.qty) || line.qty <= 0 ||
      (line.variant !== undefined && typeof line.variant !== "string")
    ) continue;
    const stock = typeof line.stock === "number" && Number.isFinite(line.stock)
      ? Math.max(0, Math.trunc(line.stock)) : undefined;
    const max = maxQtyFor({ stock });
    if (max === 0) continue;
    const normalized: CartLine = {
      slug: line.slug, name: line.name, image: line.image,
      price: line.price, variant: line.variant, stock,
      qty: Math.min(max, Math.max(1, Math.trunc(line.qty))),
    };
    const existing = restored.find((item) => lineId(item) === lineId(normalized));
    if (existing) existing.qty = Math.min(maxQtyFor(existing), existing.qty + normalized.qty);
    else restored.push(normalized);
  }
  return restored;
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
        setLines(restoreLines(JSON.parse(raw)));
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
    if (!Number.isFinite(qty) || qty <= 0 || maxQtyFor(line) === 0) return;
    qty = Math.max(1, Math.trunc(qty));
    setLines((current) => {
      const id = lineId(line);
      const existing = current.find((item) => lineId(item) === id);
      if (existing) {
        return current.map((item) =>
          lineId(item) === id
            ? { ...item, ...line, qty: Math.min(item.qty + qty, maxQtyFor(line)) }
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
    if (!Number.isFinite(qty)) return;
    qty = Math.trunc(qty);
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
