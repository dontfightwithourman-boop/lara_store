import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "@/components/icons";
import { SensorSweep } from "@/components/motion";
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
    title: fa ? "دربارهٔ لارا" : "About Lara",
    description: fa
      ? "لارا یک فروشگاه کوچک و گزیده در تهران است. هر محصول پیش از ورود به قفسه، دست‌کم دویست ساعت استفاده می‌شود."
      : "Lara is a small, selective gaming store in Tehran. Every product is used for at least 200 hours before it earns a place on the shelf.",
  };
}

const content = {
  fa: {
    eyebrow: "دربارهٔ لارا",
    title: "فروشگاهی برای کسانی که از تعویض‌کردن خسته‌اند.",
    body: [
      "لارا در سال ۱۳۹۸ با دو نفر، یک میز و تپه‌ای از لوازم جانبی شروع شد که یک سال دوام نیاوردند. می‌خواستیم فروشگاهی باشد که چیز کمتری بفروشد، صادقانه توضیح بدهد و وقتی محصول خراب شد، پشتش بایستد.",
      "همهٔ ایده هنوز همین است. برای مهارت، نه ظاهر.",
    ],
    photoAlt: "کارگاه لارا در تهران، در حال مونتاژ یک کیبورد",
    bench: "کارگاه، تهران",
    numbers: [
      { value: "۱۳۹۸", label: "تأسیس در تهران" },
      { value: "۹", label: "محصول روی قفسه" },
      { value: "۱٬۱۴۰", label: "نظر تأییدشده" },
      { value: "۲", label: "نفر پاسخگو" },
    ],
    shortEyebrow: "خلاصهٔ ماجرا",
    shortTitle: "بیشتر فروشگاه‌ها با اضافه‌کردن رشد می‌کنند. ما با حذف‌کردن.",
    shortBody: [
      "هزاران محصول گیمینگ وجود دارد و شاید چهل‌تایی که بدون شرط پیشنهادشان کنیم. بقیه بد نیستند — فقط از چیزی که داریم بهتر نیستند، یا مشکلی را با ویژگی‌ای حل می‌کنند که مشکل تازه می‌سازد.",
      "کاتالوگ را آن‌قدر کوچک نگه می‌داریم که بتوانیم دربارهٔ هر قلم از حافظه جواب بدهیم. این جملهٔ تبلیغاتی نیست؛ دلیل وجود فروشگاه است. اگر ساعت ۱۱ شب دربارهٔ وزن سوئیچ پیام بدهید، کسی جواب می‌دهد که ماه‌ها با آن کیبورد کار کرده.",
      "حراج لحظه‌ای نداریم، جایگاه تبلیغاتی نمی‌فروشیم و هیچ محصولی نمی‌تواند پول بدهد تا پیشنهاد شود. باید خوب باشد و بعد از پایان مهلت بازگشت هم خوب بماند.",
    ],
    principlesEyebrow: "چطور انتخاب می‌کنیم",
    principlesTitle: "چهار آزمون پیش از رسیدن هر چیز به قفسه.",
    principles: [
      {
        number: "۰۱",
        title: "دویست ساعت، حداقل",
        body: "هر محصول دست‌کم دویست ساعت در کار، بازی و ساعت‌های خسته‌کنندهٔ بین‌شان استفاده می‌شود. اگر هفتهٔ سوم چیزی اذیتمان کرد، وارد فهرست نمی‌شود.",
      },
      {
        number: "۰۲",
        title: "بازش می‌کنیم",
        body: "بدنه، سوئیچ، پد، کابل. اگر محصولی با چسب و خوش‌بینی سر هم شده باشد، در باز کردنش معلوم می‌شود، خیلی قبل از اینکه در دست شما معلوم شود.",
      },
      {
        number: "۰۳",
        title: "نرم‌افزار هم بخشی از کیفیت ساخت است",
        body: "ماوسی که برای تغییر DPI اکانت می‌خواهد، ماوس بدتری است. نرم‌افزار، نصب و رفتارش بدون اینترنت را تست می‌کنیم.",
      },
      {
        number: "۰۴",
        title: "گارانتی را خودمان می‌فروشیم",
        body: "وقتی مشکلی پیش بیاید، به ما برمی‌گردد. پشت توزیع‌کننده پنهان نمی‌شویم و برای محصولاتی که می‌فروشیم قطعهٔ یدکی نگه می‌داریم.",
      },
    ],
    quoteTitle:
      "«یک محصول خوب باید از هفتهٔ دوم خسته‌کننده باشد. اگر هنوز به آن فکر می‌کنید، ما چیزی را اشتباه انجام داده‌ایم.»",
    quoteBy: "نازنین، هم‌بنیان‌گذار",
    closing:
      "کاتالوگ عمداً کوتاه است. اگر مطمئن نیستید از کجا شروع کنید، راهنما طوری نوشته شده که حتی اگر چیزی نخرید هم به کارتان بیاید.",
    shop: "دیدن انتخاب لارا",
    guide: "راهنمای خرید",
  },
  en: {
    eyebrow: "About Lara",
    title: "A store for people tired of replacing things.",
    body: [
      "Lara began in 2019 with two people, one desk and a growing pile of peripherals that did not survive a year. We wanted a store that sold fewer things, described them honestly, and stood behind them when they failed.",
      "That is still the whole idea. For skill, not skin.",
    ],
    photoAlt: "A Wooting 60HE+ being assembled on the Lara bench in Tehran",
    bench: "The bench, Tehran",
    numbers: [
      { value: "2019", label: "Founded in Tehran" },
      { value: "9", label: "Products on the shelf" },
      { value: "1,140", label: "Verified reviews" },
      { value: "2", label: "People answering" },
    ],
    shortEyebrow: "The short version",
    shortTitle: "Most stores grow by adding. We grow by removing.",
    shortBody: [
      "There are thousands of gaming products and perhaps forty that we would recommend without a caveat. The rest are not bad — they are simply not better than something we already sell, or they solve a problem with a feature that creates a new one.",
      "We keep the catalogue small enough that we can answer questions about every item from memory. That is not a marketing line; it is the reason the store exists. If you message us at 11 pm about a switch weight, the person replying has used that keyboard for months.",
      "We do not run flash sales, we do not sell sponsored placements, and a product cannot pay to be featured. It has to be good, and it has to stay good after the return window closes.",
    ],
    principlesEyebrow: "How we choose",
    principlesTitle: "Four tests before anything reaches the shelf.",
    principles: [
      {
        number: "01",
        title: "Two hundred hours, minimum",
        body: "Every product is used for at least 200 hours across work, play and the boring hours in between. If something starts to annoy us in week three, it does not get listed.",
      },
      {
        number: "02",
        title: "We take it apart",
        body: "Cases, switches, feet, cables. If a product is held together by glue and optimism, that shows up in the teardown long before it shows up in your hands.",
      },
      {
        number: "03",
        title: "Software counts as build quality",
        body: "A mouse that needs an account to change DPI is a worse mouse. We test the software, the install, and what happens when the internet is off.",
      },
      {
        number: "04",
        title: "We own the warranty",
        body: "When a claim happens, it comes to us. We do not hide behind a distributor, and we keep parts for the products we sell.",
      },
    ],
    quoteTitle:
      "“A good product should be boring by the second week. If you are still thinking about it, we did something wrong.”",
    quoteBy: "Nazanin, co-founder",
    closing:
      "The catalogue is short on purpose. If you are not sure where to start, the guide is written to be useful even if you buy nothing.",
    shop: "Shop the selection",
    guide: "Buying guide",
  },
};

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const t: (typeof content)["fa"] = content[locale];

  return (
    <div>
      <section className="shell grid items-center gap-12 py-14 md:py-20 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 font-display text-[clamp(2.1rem,5vw,3.7rem)] leading-[1.12]">
            {t.title}
          </h1>
          {t.body.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="mt-5 max-w-[500px] text-[14.5px] leading-[2] text-mist">
              {paragraph}
            </p>
          ))}
        </div>
        <div className="zoomable relative aspect-[4/3] overflow-hidden bg-surface lg:aspect-[5/4]">
          <Image
            src="/images/about.jpg"
            alt={t.photoAlt}
            fill
            priority
            sizes="(min-width: 1024px) 48vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <p className="absolute bottom-4 start-4 border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] text-white/75 backdrop-blur">
            {t.bench}
          </p>
        </div>
      </section>

      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.numbers.map((item) => (
            <div key={item.label}>
              <p className="font-display text-[26px] leading-none">{item.value}</p>
              <p className="mt-2 text-[11px] text-dim">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shell grid gap-10 py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p className="eyebrow">{t.shortEyebrow}</p>
          <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.2]">
            {t.shortTitle}
          </h2>
          <SensorSweep className="mt-8 hidden h-24 w-24 text-mist/60 lg:block" />
        </div>
        <div className="space-y-5">
          {t.shortBody.map((paragraph) => (
            <p key={paragraph.slice(0, 20)} className="text-[14px] leading-[2] text-mist">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="border-t border-line-soft" id="principles">
        <div className="shell py-16 md:py-20">
          <p className="eyebrow">{t.principlesEyebrow}</p>
          <h2 className="mt-4 max-w-[600px] font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.2]">
            {t.principlesTitle}
          </h2>
          <div className="mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-2">
            {t.principles.map((principle) => (
              <div key={principle.number} className="bg-ink p-7">
                <span className="font-display text-[11px] text-dim">{principle.number}</span>
                <h3 className="mt-4 font-display text-[17px] text-chalk">{principle.title}</h3>
                <p className="mt-2 max-w-[430px] text-[12.5px] leading-[2] text-mist">
                  {principle.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line-soft">
        <div className="shell py-16 md:py-20">
          <blockquote className="mx-auto max-w-[760px] text-center">
            <p className="font-display text-[clamp(1.4rem,3.2vw,2.2rem)] leading-[1.6] text-chalk">
              {t.quoteTitle}
            </p>
            <footer className="mt-6 text-[11px] text-dim">{t.quoteBy}</footer>
          </blockquote>
        </div>
      </section>

      <section className="border-t border-line-soft">
        <div className="shell flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <p className="max-w-[500px] text-[13px] leading-[1.95] text-mist">{t.closing}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={href(locale, "/collections/all")} className="btn btn-primary">
              {t.shop}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={href(locale, "/guide")} className="btn btn-ghost">
              {t.guide}
            </Link>
          </div>
        </div>
      </section>

      <p className="shell pb-10 text-[11px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}
