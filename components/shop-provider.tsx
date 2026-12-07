"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Chrome } from "@/lib/chrome";
import type { Locale, Product, StoreSettings } from "@/lib/types";
import { dirOf, href } from "@/lib/i18n";

interface ShopContextValue {
  locale: Locale;
  chrome: Chrome;
  dir: "rtl" | "ltr";
  path: (path: string) => string;
  /** Published products in dashboard order, already translated. */
  products: Product[];
  settings: StoreSettings;
}

const ShopContext = createContext<ShopContextValue | null>(null);

export function ShopProvider({
  locale,
  chrome,
  products,
  settings,
  children,
}: {
  locale: Locale;
  chrome: Chrome;
  products: Product[];
  settings: StoreSettings;
  children: ReactNode;
}) {
  return (
    <ShopContext.Provider
      value={{
        locale,
        chrome,
        dir: dirOf(locale),
        path: (path: string) => href(locale, path),
        products,
        settings,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}
