import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountView } from "@/components/account-view";
import { getCurrentUser } from "@/lib/auth";
import { accountCopy } from "@/lib/account-copy";
import { href, isLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "حساب من" : "My account",
    description: fa ? "سفارش‌ها و اطلاعات حساب شما در لارا." : "Your Lara orders and account details.",
    robots: { index: false },
  };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`${href(locale, "/login")}?next=${encodeURIComponent(href(locale, "/account"))}`);
  }

  return (
    <AccountView
      locale={locale}
      copy={accountCopy[locale].account}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}
