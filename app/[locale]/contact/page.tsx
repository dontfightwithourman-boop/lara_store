import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/contact-form";
import { Instagram, Telegram, Whatsapp } from "@/components/icons";
import { getChrome } from "@/lib/chrome";
import { href, isLocale } from "@/lib/i18n";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const fa = locale !== "en";
  return {
    title: fa ? "تماس با لارا" : "Contact",
    description: fa
      ? "دربارهٔ یک محصول، سفارش، بازگشت یا گارانتی بپرسید. یک آدم واقعی در تهران، کمتر از یک روز کاری جواب می‌دهد."
      : "Ask Lara about a product, an order, a return or a warranty claim. A person in Tehran answers within one working day.",
  };
}

const content = {
  fa: {
    eyebrow: "تماس",
    title: "قبل از خرید بپرسید. اگر مناسب نبود، می‌گوییم.",
    lead: "دو نفر این پیام‌ها را می‌خوانند. بگویید چه بازی می‌کنید، چه چیزی را جایگزین می‌کنید و چه چیزی از چیدمان فعلی‌تان اذیتتان می‌کند. جواب مفید معمولاً کمتر از یک روز طول می‌کشد.",
    emailLabel: "ترجیح می‌دهید ایمیل بزنید؟",
    email: "hello@lara.example",
    hoursEyebrow: "ساعات پاسخ‌گویی",
    hours: "هر روز، ۹ صبح تا ۹ شب به وقت تهران. پیام‌های شبانه معمولاً صبح روز بعد، قبل از اولین چای، جواب می‌گیرند.",
    ordersEyebrow: "سفارش و بازگشت",
    orders:
      "اگر شمارهٔ سفارش دارید بفرستید؛ یک رفت‌وبرگشت کم می‌شود. برای گارانتی، یک عکس از ایراد واقعاً کمک می‌کند.",
    visitEyebrow: "شوروم با وقت قبلی",
    visit: ["تهران، خیابان ولیعصر، نبش زرتشت، پلاک ۸۴، طبقهٔ سوم", "ماوس‌ها و کیبوردها برای امتحان آماده‌اند."],
    beforeEyebrow: "قبل از نوشتن",
    beforeA: "ارسال و بازگشت در",
    beforeB: "پرسش‌های پرتکرار",
    beforeC: "توضیح داده شده و",
    beforeD: "راهنمای خرید",
    beforeE: "بیشتر سؤال‌های اندازه را جواب می‌دهد.",
    channels: "پیام مستقیم",
  },
  en: {
    eyebrow: "Contact",
    title: "Ask before you buy. We will tell you if it is wrong.",
    lead: "Two people read this inbox. Tell us what you play, what you are replacing and what annoys you about your current setup. A useful answer usually takes less than a day.",
    emailLabel: "Prefer email?",
    email: "hello@lara.example",
    hoursEyebrow: "Support hours",
    hours: "Every day, 9:00–21:00 Tehran time. Messages sent overnight are answered the next morning, usually before the first tea is finished.",
    ordersEyebrow: "Orders & returns",
    orders:
      "Include your order number if you have one — it saves a round trip. For warranty claims, a photo of the fault is genuinely helpful.",
    visitEyebrow: "Visit by appointment",
    visit: ["Valiasr St, Zartosht junction, No. 84, 3rd floor, Tehran", "Mice and keyboards are set up to try."],
    beforeEyebrow: "Before you write",
    beforeA: "Delivery and returns are covered in the",
    beforeB: "FAQ",
    beforeC: ", and the",
    beforeD: "buying guide",
    beforeE: "answers most sizing questions.",
    channels: "Direct message",
  },
};

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const t: (typeof content)["fa"] = content[locale];

  return (
    <div>
      <section className="border-b border-line-soft">
        <div className="shell py-14 md:py-20">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[760px] font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.12]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[580px] text-[14px] leading-[2] text-mist">{t.lead}</p>
        </div>
      </section>

      <section className="shell grid gap-10 py-14 lg:grid-cols-[1.4fr_0.8fr] lg:gap-16">
        <div>
          <ContactForm />
          <p className="mt-5 text-[11px] text-dim">
            {t.emailLabel}{" "}
            <a
              href={`mailto:${t.email}`}
              className="text-mist underline decoration-line underline-offset-4 hover:text-chalk"
            >
              {t.email}
            </a>
          </p>
        </div>

        <aside className="space-y-8">
          <div>
            <p className="eyebrow">{t.hoursEyebrow}</p>
            <p className="mt-3 text-[13px] leading-[2] text-mist">{t.hours}</p>
          </div>

          <div className="border-t border-line-soft pt-6">
            <p className="eyebrow">{t.channels}</p>
            <div className="mt-3 flex gap-2">
              <a
                href="https://t.me/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Telegram"
                className="flex h-10 w-10 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Telegram className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/lara"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://wa.me/9891002233"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center border border-line text-mist transition-colors hover:border-mist/50 hover:text-chalk"
              >
                <Whatsapp className="h-4 w-4" />
              </a>
            </div>
            <p dir="ltr" className="mt-3 text-[11px] text-dim tabular-nums">
              021-91002233
            </p>
          </div>

          <div className="border-t border-line-soft pt-6">
            <p className="eyebrow">{t.ordersEyebrow}</p>
            <p className="mt-3 text-[13px] leading-[2] text-mist">{t.orders}</p>
          </div>

          <div className="border-t border-line-soft pt-6">
            <p className="eyebrow">{t.visitEyebrow}</p>
            <address className="mt-3 text-[13px] leading-[2] text-mist not-italic">
              {t.visit[0]}
              <br />
              {t.visit[1]}
            </address>
          </div>

          <div className="border-t border-line-soft pt-6">
            <p className="eyebrow">{t.beforeEyebrow}</p>
            <p className="mt-3 text-[13px] leading-[2] text-mist">
              {t.beforeA}{" "}
              <Link
                href={href(locale, "/faq")}
                className="text-chalk underline decoration-line underline-offset-4"
              >
                {t.beforeB}
              </Link>
              {t.beforeC}{" "}
              <Link
                href={href(locale, "/guide")}
                className="text-chalk underline decoration-line underline-offset-4"
              >
                {t.beforeD}
              </Link>{" "}
              {t.beforeE}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-dim">{chrome.filtersNote}</p>
        </aside>
      </section>
    </div>
  );
}
