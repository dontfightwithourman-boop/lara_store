"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { SearchOverlay } from "@/components/search-overlay";
import { useSession } from "@/components/session-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useShop } from "@/components/shop-provider";
import { Bag, ChevronDown, Close, Globe, Menu, Search, User } from "@/components/icons";
import { switchLocaleHref } from "@/lib/i18n";
import { categoriesOf } from "@/lib/catalog";

export function SiteHeader() {
  const { chrome, locale, path } = useShop();
  const { count, openCart } = useCart();
  const { user } = useSession();
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const categories = categoriesOf(locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [menuOpen]);

  const navLinks = [
    { href: path("/guide"), label: chrome.nav.guide },
    { href: path("/about"), label: chrome.nav.about },
    ...(user?.role === "ADMIN" ? [{ href: path("/admin"), label: chrome.nav.admin }] : []),
  ];
  const accountHref = path(user ? "/account" : "/login");
  const accountLabel = user ? chrome.nav.account : chrome.nav.login;

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 ${
          scrolled ? "bg-ink/95" : "bg-ink/80"
        }`}
      >
        <span
          aria-hidden="true"
          className={`divider-soft absolute inset-x-0 bottom-0 transition-opacity duration-300 ${
            scrolled ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="shell flex h-[68px] items-center justify-between gap-4 md:h-[76px]">
          <div className="flex items-center gap-8 xl:gap-10">
            <Link href={path("/")} aria-label="Lara" className="group flex items-baseline gap-2">
              <span className="font-display text-[15px] font-semibold tracking-[0.42em] text-chalk">
                LARA
              </span>
              <span className="relative flex h-[6px] w-[6px]">
                <span className="absolute inset-0 rounded-full bg-signal" />
                <span className="absolute inset-0 rounded-full bg-signal anim-ping" />
              </span>
            </Link>

            <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
              <div className="group relative">
                <Link
                  href={path("/collections/all")}
                  className="hover-line flex items-center gap-1.5 py-2 text-[13px] text-mist transition-colors hover:text-chalk"
                >
                  {chrome.nav.shop}
                  <ChevronDown className="h-3.5 w-3.5 text-dim" />
                </Link>
                <div className="pointer-events-none absolute start-0 top-full w-[460px] pt-3 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                  <div className="rgb-frame bg-ink-soft p-2 shadow-[var(--c-elevate)]">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={path(`/collections/${category.slug}`)}
                        className="group/item flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-surface"
                      >
                        <span>
                          <span className="block text-[13px] text-chalk">{category.name}</span>
                          <span className="mt-0.5 block text-[11px] text-dim">
                            {category.description}
                          </span>
                        </span>
                        <span className="font-display text-[10px] text-dim">{category.number}</span>
                      </Link>
                    ))}
                    <Link
                      href={path("/collections/all")}
                      className="mt-1 flex items-center justify-between border-t border-line-soft px-4 py-3 text-[12px] text-mist transition-colors hover:text-chalk"
                    >
                      {chrome.nav.all}
                      <span aria-hidden="true">←</span>
                    </Link>
                  </div>
                </div>
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover-line py-2 text-[13px] text-mist transition-colors hover:text-chalk"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center sm:gap-1">
            <span
              aria-hidden="true"
              className="mx-2 hidden h-5 w-px bg-gradient-to-b from-transparent via-line to-transparent lg:block"
            />
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 items-center gap-2 rounded-sm px-1.5 text-mist transition-colors hover:text-chalk sm:px-3"
              aria-label={chrome.actions.search}
            >
              <Search className="h-[18px] w-[18px]" />
              <span className="hidden text-[12px] xl:inline">{chrome.actions.search}</span>
              <span className="hidden rounded border border-line px-1.5 py-0.5 text-[10px] text-dim xl:inline">
                ⌘K
              </span>
            </button>

            <Link
              href={switchLocaleHref(locale, pathname)}
              className="hidden h-10 items-center gap-1.5 rounded-sm px-2.5 text-[11px] text-mist transition-colors hover:text-chalk sm:flex"
              aria-label={chrome.locale.switchTo}
              title={chrome.locale.switchTo}
            >
              <Globe className="h-[16px] w-[16px]" />
              {chrome.locale.other}
            </Link>

            <ThemeToggle />

            {!user && (
              <div className="hidden items-center gap-3 md:flex">
                <Link
                  href={path("/login")}
                  className="text-[12.5px] text-mist transition-colors hover:text-chalk"
                >
                  {chrome.nav.login}
                </Link>
                <Link
                  href={`${path("/login")}?mode=register`}
                  className="border border-signal/50 px-2.5 py-1.5 text-[11.5px] text-signal transition-colors hover:bg-signal-soft"
                >
                  {chrome.nav.register}
                </Link>
              </div>
            )}

            <Link
              href={accountHref}
              className="flex h-10 w-10 items-center justify-center rounded-sm text-mist transition-colors hover:text-chalk"
              aria-label={accountLabel}
              title={accountLabel}
            >
              <User className="h-[18px] w-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 items-center gap-2 rounded-sm px-1.5 text-mist transition-colors hover:text-chalk sm:px-3"
              aria-label={`${chrome.actions.openBag} · ${count}`}
            >
              <Bag className="h-[18px] w-[18px]" />
              <span className="text-[12px] tabular-nums">{count}</span>
              {count > 0 && (
                <span className="absolute top-2 end-1 h-1.5 w-1.5 animate-pulse rounded-full bg-signal sm:end-2" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-mist transition-colors hover:text-chalk lg:hidden"
              aria-label={chrome.actions.menu}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={chrome.actions.close}
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />
          <div className="absolute inset-x-0 top-0 max-h-[92vh] overflow-y-auto border-b border-line bg-ink px-5 pt-5 pb-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-display text-[14px] tracking-[0.4em]">LARA</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center text-mist"
                aria-label={chrome.actions.close}
              >
                <Close className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col" aria-label="Mobile">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={path(`/collections/${category.slug}`)}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-line-soft py-4 text-[15px] text-chalk"
                >
                  {category.name}
                  <span className="text-[10px] text-dim">{category.number}</span>
                </Link>
              ))}
              <Link
                href={path("/collections/all")}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between border-b border-line-soft py-4 text-[15px] text-chalk"
              >
                {chrome.nav.all}
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line-soft py-4 text-[15px] text-chalk"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href={path("/faq")}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line-soft py-4 text-[15px] text-chalk"
              >
                {chrome.nav.faq}
              </Link>
              {user ? (
                <Link
                  href={accountHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b border-line-soft py-4 text-[15px] text-chalk"
                >
                  {chrome.nav.account}
                  <span className="text-[10px] text-dim">{user.name}</span>
                </Link>
              ) : (
                <>
                  <Link
                    href={path("/login")}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-line-soft py-4 text-[15px] text-chalk"
                  >
                    {chrome.nav.login}
                  </Link>
                  <Link
                    href={`${path("/login")}?mode=register`}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-line-soft py-4 text-[15px] text-signal"
                  >
                    {chrome.nav.register}
                  </Link>
                </>
              )}
              <Link
                href={path("/contact")}
                onClick={() => setMenuOpen(false)}
                className="py-4 text-[15px] text-chalk"
              >
                {chrome.nav.contact}
              </Link>
            </nav>
            <div className="mt-6 flex items-center justify-between border-t border-line-soft pt-5">
              <Link
                href={switchLocaleHref(locale, pathname)}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-2 text-[12px] text-mist"
              >
                <Globe className="h-4 w-4" />
                {chrome.locale.other}
              </Link>
              <ThemeToggle />
            </div>
            <p className="eyebrow mt-4">{chrome.brand.slogan}</p>
          </div>
        </div>
      )}
    </>
  );
}
