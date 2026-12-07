import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { Check } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { accountCopy } from "@/lib/account-copy";
import { getChrome } from "@/lib/chrome";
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
    title: fa ? "ورود و ثبت‌نام" : "Sign in",
    description: fa
      ? "به حساب لارا وارد شوید یا حساب بسازید تا سفارش‌ها و نظرهایتان را یک جا ببینید."
      : "Sign in to Lara or create an account to follow orders and reviews in one place.",
    robots: { index: false },
  };
}

function safeNext(next: string | undefined, locale: string) {
  if (!next) return null;
  if (!next.startsWith(`/${locale}/`)) return null;
  return next;
}

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; mode?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const { next, mode } = await searchParams;
  const copy = accountCopy[locale];
  const chrome = getChrome(locale);

  const user = await getCurrentUser();
  if (user) {
    const target =
      safeNext(next, locale) ??
      (user.role === "ADMIN" ? href(locale, "/admin") : href(locale, "/account"));
    redirect(target);
  }

  return (
    <div className="shell py-8 md:py-14">
      <div className="mx-auto max-w-[1060px] border border-line bg-ink-soft">
        <div className="grid lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative hidden min-h-[600px] overflow-hidden bg-surface lg:block">
            <Image
              src="/images/hero.jpg"
              alt={
                locale === "fa"
                  ? "میز بازی لارا با کیبورد و ماوس در نور کم"
                  : "A Lara desk with keyboard and mouse in low light"
              }
              fill
              priority
              sizes="(min-width: 1024px) 480px, 0px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/15" />
            <div className="relative flex h-full flex-col justify-between p-9">
              <span className="font-display text-[12px] tracking-[0.42em] text-white/85">
                LARA
              </span>

              <div>
                <p className="text-[10px] tracking-[0.18em] text-white/45 uppercase">
                  {copy.auth.eyebrow}
                </p>
                <p className="mt-4 max-w-[300px] font-display text-[26px] leading-[1.4] text-white">
                  {copy.auth.panelTitle}
                </p>
                <ul className="mt-7 space-y-3">
                  {copy.auth.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-white/65">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[10px] tracking-[0.14em] text-white/35">{copy.auth.panelNote}</p>
            </div>
          </aside>

          <div className="p-6 sm:p-9 lg:p-11">
            <div className="mx-auto max-w-[400px]">
              <div className="mb-7 flex items-center justify-between lg:hidden">
                <span className="font-display text-[12px] tracking-[0.42em]">LARA</span>
                <Link
                  href={href(locale, "/")}
                  className="text-[11px] text-dim transition-colors hover:text-chalk"
                >
                  {chrome.common.home}
                </Link>
              </div>

              <AuthForm
                copy={copy.auth}
                next={safeNext(next, locale) ?? undefined}
                initialMode={mode === "register" ? "register" : "login"}
              />
            </div>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-5 max-w-[1060px] px-1 text-[10.5px] leading-relaxed text-dim">
        {copy.auth.privacyNote}
      </p>
    </div>
  );
}
