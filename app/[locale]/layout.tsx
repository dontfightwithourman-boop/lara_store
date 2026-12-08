import type { Metadata } from "next";
import { unstable_noStore as noStore } from "next/cache";
import { Inter, Inter_Tight, Vazirmatn } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { CursorSwitch } from "@/components/cursor-switch";
import { PointerFx } from "@/components/pointer-fx";
import { SessionProvider } from "@/components/session-provider";
import { ShopProvider } from "@/components/shop-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getChrome } from "@/lib/chrome";
import { listProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { dirOf, isLocale } from "@/lib/i18n";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
  weight: ["400", "500", "600"],
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale === "fa";

  return {
    metadataBase: new URL("https://lara.example.com"),
    title: {
      default: fa ? "لارا — برای مهارت، نه ظاهر" : "Lara — For skill, not skin",
      template: fa ? "%s · لارا" : "%s · Lara",
    },
    description: fa
      ? "فروشگاه گزیدهٔ تجهیزات گیمینگ برای کسانی که به عملکرد، راحتی و کیفیت ساخت اهمیت می‌دهند. نُه محصول، تست‌شده در تهران، ارسال به سراسر ایران."
      : "A selective gaming store for players who care about performance, comfort and build quality. Nine products, tested in Tehran, delivered across Iran.",
    keywords: fa
      ? ["تجهیزات گیمینگ", "ماوس گیمینگ", "کیبورد مکانیکال", "هدست گیمینگ", "میز گیمینگ", "لارا"]
      : ["premium gaming gear", "gaming mouse", "mechanical keyboard", "gaming headset", "Lara"],
    alternates: {
      canonical: `/${locale}`,
      languages: { fa: "/fa", en: "/en" },
    },
    openGraph: {
      title: fa ? "لارا — برای مهارت، نه ظاهر" : "Lara — For skill, not skin",
      description: fa
        ? "فروشگاهی کوچک و گزیده برای گیمرهایی که ترجیح می‌دهند یک‌بار درست بخرند."
        : "A small, selective gaming store for players who would rather buy once.",
      type: "website",
      siteName: fa ? "لارا" : "Lara",
      locale: fa ? "fa_IR" : "en_US",
    },
  };
}

const themeScript = `(function(){try{var t=localStorage.getItem("lara-theme");document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:"light"}catch(e){document.documentElement.dataset.theme="light"}})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  // Products and store settings are editable from the dashboard, so the shell
  // is rendered per request instead of being frozen at build time.
  noStore();
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const dir = dirOf(locale);
  const [products, settings] = await Promise.all([listProducts(locale), getSettings()]);

  return (
    <html
      lang={locale}
      dir={dir}
      data-theme="light"
      suppressHydrationWarning
      className={`${inter.variable} ${interTight.variable} ${vazirmatn.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ShopProvider locale={locale} chrome={chrome} products={products} settings={settings}>
          <SessionProvider>
            <CartProvider>
            <a
              href="#main"
              className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:bg-chalk focus:px-4 focus:py-2 focus:text-ink"
            >
              {chrome.actions.skip}
            </a>
            <SiteHeader />
            <main id="main">{children}</main>
            <SiteFooter locale={locale} chrome={chrome} settings={settings} />
              <CartDrawer />
              <PointerFx />
              <CursorSwitch locale={locale} />
            </CartProvider>
          </SessionProvider>
        </ShopProvider>
      </body>
    </html>
  );
}
