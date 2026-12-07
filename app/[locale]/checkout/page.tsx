import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { getCurrentUser } from "@/lib/auth";
import { accountCopy } from "@/lib/account-copy";
import { isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "تکمیل خرید" : "Checkout",
    description: fa
      ? "اطلاعات ارسال و روش پرداخت را کامل کنید. سفارش روی سرور ثبت می‌شود."
      : "Complete your delivery details and payment method. Your order is recorded on the server.",
    robots: { index: false },
  };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  const user = await getCurrentUser();

  return (
    <CheckoutForm
      locale={locale}
      copy={accountCopy[locale].checkout}
      statuses={accountCopy[locale].account.statuses}
      prefill={user ? { name: user.name, phone: user.phone ?? "", email: user.email } : null}
    />
  );
}
