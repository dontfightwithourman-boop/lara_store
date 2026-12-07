import type { Metadata } from "next";
import { CartClient } from "./cart-client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "سبد خرید" : "Your bag",
    description: fa
      ? "سبد خرید لارا را ببینید، هزینهٔ ارسال را از قبل بدانید و سفارش را کامل کنید."
      : "Review your Lara bag, see delivery costs up front and check out.",
    robots: { index: false },
  };
}

export default function CartPage() {
  return <CartClient />;
}
