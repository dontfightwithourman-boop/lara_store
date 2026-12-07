import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { getCurrentUser } from "@/lib/auth";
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
    title: fa ? "مدیریت فروشگاه" : "Store operations",
    description: fa
      ? "داشبورد زندهٔ لارا: فروش، سفارش‌ها، نظرها و پیام‌ها از پایگاه داده."
      : "Lara's live dashboard: revenue, orders, reviews and messages from the database.",
    robots: { index: false },
  };
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;

  const user = await getCurrentUser();
  if (!user) {
    redirect(`${href(locale, "/login")}?next=${encodeURIComponent(href(locale, "/admin"))}`);
  }
  if (user.role !== "ADMIN") notFound();

  return <AdminDashboard locale={locale} adminName={user.name} />;
}
