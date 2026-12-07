import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Card, Check, ReturnArrow, Shield, Sparkle, Truck } from "@/components/icons";
import { AimTrack, KeycapWave, LatencyRing, PostureDiagram, ScrollCue, SensorSweep, Waveform } from "@/components/motion";
import { ProductCard, Rating } from "@/components/product-card";
import { categoriesOf, formatPrice } from "@/lib/catalog";
import { listProducts } from "@/lib/products";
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
    title: fa ? "لارا — برای مهارت، نه ظاهر" : "Lara — For skill, not skin",
    description: fa
      ? "فروشگاه گزیدهٔ تجهیزات گیمینگ در تهران. نُه محصول، دویست ساعت تست پیش از عرضه، ارسال به سراسر ایران و گارانتی ۱۸ ماهه."
      : "A selective gaming store in Tehran. Nine products, 200 hours of testing, delivery across Iran and an 18-month warranty.",
  };
}

const copy = {
  fa: {
    eyebrow: "گزیده، از ۱۳۹۸ · تهران",
    titleA: "برای مهارت،",
    titleB: "نه ظاهر.",
    lead: "فروشگاهی کوچک از تجهیزاتی که در ساعت ششم هم درست کار می‌کنند، نه فقط در عکس. نُه محصول، هر کدام تا وقتی که نقطهٔ ضعفش پیدا شود تست شده.",
    shop: "دیدن انتخاب لارا",
    guide: "راهنمای خرید",
    stats: [
      { label: "ساعت تست", value: "۲۰۰+" },
      { label: "گارانتی", value: "۱۸ ماه" },
      { label: "امتیاز خریداران", value: "۴٫۸ / ۵" },
    ],
    heroTag: "ست آرام · ۲۳٬۴۰۰٬۰۰۰ تومان",
    inFrame: "در قاب",
    inFrameValue: "Wooting 60HE+ · G Pro X Superlight 2 · Gigantus V2",
    promiseHeading: "چهار قولی که روی همهٔ سفارش‌ها هست",
    marquee: [
      "دویست ساعت تست پیش از عرضه",
      "ارسال از انبار تهران",
      "گارانتی ۱۸ ماههٔ لارا",
      "پرداخت قسطی با اسنپ‌پی",
      "۷ روز مهلت بازگشت",
      "ضمانت اصالت کالا",
    ],
    categoriesEyebrow: "قفسه‌ها",
    categoriesTitle: "چهار دسته. چیز دیگری وارد نمی‌شود.",
    categoriesLink: "دیدن همهٔ محصولات",
    explore: "کشف کردن",
    vibeEyebrow: "حال‌وهوای بازی",
    vibeTitle: "نور، وقتی معنی داشته باشد.",
    vibeLead:
      "ما طرفدار نورپردازی‌ای هستیم که به فضای بازی شکل بدهد، نه نورپردازی‌ای که جای کیفیت ساخت را بگیرد. این چیدمان با همان وسواس چیده شده؛ فقط حالا شب‌ها هم درست دیده می‌شود.",
    vibePoints: [
      "نور غیرمستقیم پشت میز، بدون تابش روی صفحه",
      "کیبورد با نور هر کلید، قابل خاموش کردن در یک ثانیه",
      "همه‌چیز روی یک پد، بدون کابل روی میز",
    ],
    vibeCta: "دیدن ست‌های آماده",
    selectionEyebrow: "انتخاب لارا",
    selectionTitle: "چیزهایی که دوباره می‌خریدیم.",
    selectionLead:
      "سه قطعه که بدون هیچ شرطی پیشنهاد می‌کنیم. بقیهٔ مجموعه هم خوب است؛ این‌ها آن‌هایی هستند که خودمان استفاده می‌کنیم.",
    unsure: "مطمئن نیستید؟",
    unsureTitle: "از شکل دستتان شروع کنید.",
    unsureBody:
      "راهنما دربارهٔ گریپ، وزن سوئیچ، ارتفاع میز و دو چیزی که ارزش بیشتر خرج کردن دارند می‌گوید.",
    guideCta: "راهنمای خرید",
    philosophyEyebrow: "چرا فروشگاه کوچک است",
    philosophyTitle: "ترجیح می‌دهیم یک چیز را دو برابر بهتر بفروشیم.",
    philosophyBody:
      "بیشتر فروشگاه‌ها با اضافه کردن رشد می‌کنند. ما با حذف کردن. هر محصول باید از یک آزمون رد شود: بعد از شش ماه استفادهٔ معمولی باز هم پیشنهادش می‌دهیم؟ اگر جواب «شاید» باشد، وارد قفسه نمی‌شود.",
    bench: "کارگاه ۰۲ · تهران",
    trustEyebrow: "چرا اینجا بخرید",
    trustTitle: "سه چیزی که در عکس محصول دیده نمی‌شود.",
    trust: [
      {
        title: "حس دقیق، نه شلوغی",
        body: "ماوس و کیبورد را در بازی واقعی تست می‌کنیم، نه در بنچمارک. آنچه حس می‌کنید مهم‌تر از عدد روی جعبه است.",
      },
      {
        title: "صدا برای شنیدن جزئیات",
        body: "هدست‌ها را با footsteps و دیالوگ تنظیم می‌کنیم. بیسی که همه‌چیز را بپوشاند، مزیت نیست.",
      },
      {
        title: "ارگونومی، نه ژست",
        body: "ارتفاع صفحه، زاویهٔ مچ و تکیه‌گاه کمر را با بدن واقعی می‌سنجیم؛ با آدم‌هایی که روزی هشت ساعت پشت میزند.",
      },
    ],
    reviewsEyebrow: "از خریداران",
    reviewsTitle: "بعد از یک سال چه می‌گویند.",
    vote: "خرید تأییدشده",
    bundleEyebrow: "ست آرام",
    bundleTitle: "ماوس، کیبورد و پد. همین.",
    bundleBody:
      "سه سطحی که مدام لمس می‌کنید، با هم و ارزان‌تر از خرید جدا. هر قطعه جعبه و گارانتی خودش را دارد.",
    bundleCta: "دیدن ست",
    bundleSave: "صرفه‌جویی",
    closingTitle: "یک‌بار درست بخرید.",
    closingBody:
      "اگر مطمئن نیستید چه چیزی مناسب شماست، پیام بدهید. ترجیح می‌دهیم از خرید اشتباه منصرفتان کنیم تا اینکه یک سفارش بیشتر بزنیم.",
    closingCta: "مشورت با لارا",
    closingSecondary: "خواندن راهنما",
    testimonials: [
      {
        quote:
          "سه سال است از این فروشگاه خرید می‌کنم و تنها چیزی که عوض شده، پد ماوس است. با هیچ جای دیگری این اتفاق نیفتاده.",
        name: "آرش محمدی",
        detail: "مشتری از ۱۴۰۱",
      },
      {
        quote:
          "اولین فروشگاهی که منصرفم کرد از خرید گران‌ترین صندلی. بعداً فهمیدم حق با آن‌ها بود.",
        name: "نگار کریمی",
        detail: "خریدار TITAN Evo",
      },
      {
        quote:
          "توضیحات محصول را کسی نوشته که واقعاً استفاده کرده. فقط راهنمای خرید جلوی دو خرید اشتباه را گرفت.",
        name: "پویا حسینی",
        detail: "اول راهنما را می‌خواند",
      },
    ],
  },
  en: {
    eyebrow: "Selective since 2019 · Tehran",
    titleA: "For skill,",
    titleB: "not skin.",
    lead: "A small store of gear chosen for how it performs in the sixth hour, not how it looks in a photograph. Nine products, each tested until we found the compromise.",
    shop: "Shop the selection",
    guide: "Read the buying guide",
    stats: [
      { label: "Hours tested", value: "200+" },
      { label: "Warranty", value: "18 months" },
      { label: "Rated", value: "4.8 / 5" },
    ],
    heroTag: "The Quiet Setup · 23,400,000 T",
    inFrame: "In the frame",
    inFrameValue: "Wooting 60HE+ · G Pro X Superlight 2 · Gigantus V2",
    promiseHeading: "Four promises on every order",
    marquee: [
      "200 hours of testing",
      "Ships from Tehran",
      "18-month Lara warranty",
      "Snapp Pay instalments",
      "7-day returns",
      "Authenticity guaranteed",
    ],
    categoriesEyebrow: "The shelves",
    categoriesTitle: "Four categories. Nothing else gets in.",
    categoriesLink: "View all products",
    explore: "Explore",
    vibeEyebrow: "The gaming room",
    vibeTitle: "Light, when it means something.",
    vibeLead:
      "We like lighting that shapes a room, not lighting that hides build quality. This setup is put together with the same discipline — it just happens to look right at night too.",
    vibePoints: [
      "Indirect light behind the desk, never on the screen",
      "Per-key backlight, switched off in one second",
      "Everything on one mat, no cables across the desk",
    ],
    vibeCta: "See the bundles",
    selectionEyebrow: "Lara's selection",
    selectionTitle: "What we would buy again.",
    selectionLead:
      "Three pieces we recommend without a caveat. The rest of the catalogue is good — these are the ones we use ourselves.",
    unsure: "Not sure yet?",
    unsureTitle: "Start with the shape of your hand.",
    unsureBody:
      "The guide covers grip, switch weight, desk height and the two things worth spending more on.",
    guideCta: "Buying guide",
    philosophyEyebrow: "Why the store is small",
    philosophyTitle: "We would rather sell you one thing twice as good.",
    philosophyBody:
      "Most stores grow by adding. We grow by removing. Every product has to survive the same test: would we still recommend it after six months of ordinary use? If the answer is a maybe, it does not go on the shelf.",
    bench: "Bench 02 · Tehran",
    trustEyebrow: "Why buy here",
    trustTitle: "Three things a product photo cannot show.",
    trust: [
      {
        title: "Precision, not noise",
        body: "We test mice and keyboards in real games, not benchmarks. What your hand feels matters more than the number on the box.",
      },
      {
        title: "Tuned for detail",
        body: "Headsets are tuned with footsteps and dialogue in mind. Bass that covers everything else is not an advantage.",
      },
      {
        title: "Ergonomics, not posture theatre",
        body: "Screen height, wrist angle and lumbar support are checked against real bodies — people who sit at a desk for eight hours.",
      },
    ],
    reviewsEyebrow: "From owners",
    reviewsTitle: "What they say after a year.",
    vote: "Verified purchase",
    bundleEyebrow: "The Quiet Setup",
    bundleTitle: "Mouse, keyboard and mat. That's it.",
    bundleBody:
      "The three surfaces you touch constantly, together and cheaper than separately. Each piece keeps its own box and warranty.",
    bundleCta: "See the bundle",
    bundleSave: "Save",
    closingTitle: "Buy once, properly.",
    closingBody:
      "If you are not sure what suits you, send a message. We would rather talk you out of the wrong purchase than take one more order.",
    closingCta: "Ask Lara",
    closingSecondary: "Read the guide",
    testimonials: [
      {
        quote:
          "Three years in, the only thing I have replaced is a set of mouse feet. That has never happened with gear I bought anywhere else.",
        name: "Arash M.",
        detail: "Customer since 2022",
      },
      {
        quote:
          "The first store that talked me out of the most expensive chair. They were right, and I noticed about a month later.",
        name: "Negar K.",
        detail: "Bought the TITAN Evo",
      },
      {
        quote:
          "Every description reads like someone actually used the thing. The buying guide alone saved me from two bad purchases.",
        name: "Pouya H.",
        detail: "Reads the guide first",
      },
    ],
  },
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const t: (typeof copy)["fa"] = copy[locale];
  const categories = categoriesOf(locale);
  const products = await listProducts(locale);
  const featured = products.filter((product) => product.featured);
  const selection = (featured.length > 0 ? featured : products).slice(0, 3);
  const bundle =
    products.find((product) => product.slug === "quiet-setup") ??
    products.find((product) => product.category === "bundles") ??
    products[0];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Store",
            name: locale === "fa" ? "لارا" : "Lara",
            slogan: chrome.brand.slogan,
            address: {
              "@type": "PostalAddress",
              addressLocality: "Tehran",
              addressCountry: "IR",
            },
            currenciesAccepted: "IRR",
            paymentAccepted: "Bank gateway, Snapp Pay, cash on delivery in Tehran",
          }),
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="aurora">
          <span className="start-[-6%] top-[-12%] h-[52vw] w-[52vw] bg-rgb-2" />
          <span className="end-[-10%] top-[18%] h-[40vw] w-[40vw] bg-rgb-1" />
          <span className="start-[26%] bottom-[-22%] h-[36vw] w-[36vw] bg-rgb-3" />
        </div>

        <div className="shell relative grid items-center gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-20">
          <div className="fade-up">
            <p className="eyebrow inline-flex items-center gap-2">
              <Sparkle className="h-3.5 w-3.5 text-signal" />
              {t.eyebrow}
            </p>
            <h1 className="display-tight mt-6 font-display text-[clamp(2.8rem,7.2vw,5.2rem)] leading-[1.02] font-medium">
              {t.titleA}
              <br />
              <span className="rgb-text">{t.titleB}</span>
            </h1>
            <p className="mt-7 max-w-[440px] text-[15px] leading-[1.85] text-mist">{t.lead}</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href={href(locale, "/collections/all")} className="btn btn-primary group">
                {t.shop}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link
                href={href(locale, "/guide")}
                className="group inline-flex items-center gap-2 text-[13px] text-mist transition-colors hover:text-chalk"
              >
                {t.guide}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 rtl-flip" />
              </Link>
            </div>

            <dl className="mt-14 grid max-w-[440px] grid-cols-3 gap-6 border-t border-line-soft pt-7">
              {t.stats.map((stat) => (
                <div key={stat.label}>
                  <dd className="font-display text-[20px] text-chalk">{stat.value}</dd>
                  <dt className="mt-1 text-[10px] text-dim">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </div>

          <div className="fade-in relative">
            <div
              data-tilt
              className="rgb-frame glow-ring zoomable relative aspect-[4/4.6] w-full overflow-hidden bg-surface scan"
            >
              <Image
                src="/images/hero.jpg"
                alt={
                  locale === "fa"
                    ? "کیبورد Wooting 60HE+ و ماوس G Pro X Superlight 2 روی پد Gigantus V2 در نور کم"
                    : "A Wooting 60HE+ keyboard and G Pro X Superlight 2 mouse on a Gigantus V2 mat in low light"
                }
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <span className="absolute top-4 start-4 border border-white/15 bg-black/55 px-2.5 py-1 text-[9px] tracking-[0.1em] text-white/85 backdrop-blur">
                {t.heroTag}
              </span>
              <div className="absolute end-4 bottom-4 start-4 flex items-end justify-between gap-4 border border-white/15 bg-black/55 p-4 backdrop-blur-md">
                <div>
                  <p className="text-[10px] text-white/50">{t.inFrame}</p>
                  <p className="mt-1 text-[12px] text-white/90">{t.inFrameValue}</p>
                </div>
                <Rating value={4.9} count={51} className="hidden sm:inline-flex" />
              </div>
            </div>

            <div className="pointer-events-none absolute -top-8 -end-6 h-24 w-24 text-mist/70 sm:h-28 sm:w-28">
              <SensorSweep className="h-full w-full" />
            </div>
            <div className="pointer-events-none absolute -bottom-6 -start-4 hidden w-[120px] text-mist/60 sm:block">
              <KeycapWave className="w-full" />
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-4 hidden justify-center md:flex">
          <ScrollCue className="h-8 w-5 text-dim" />
        </div>
      </section>

      {/* Promises */}
      <section aria-label={t.promiseHeading} className="border-b border-line-soft">
        <div className="shell grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Truck, label: chrome.promises.shipping },
            { icon: ReturnArrow, label: chrome.promises.returns },
            { icon: Shield, label: chrome.promises.authentic },
            { icon: Card, label: chrome.trust.secure },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0 text-signal" />
              <p className="text-[11.5px] leading-snug text-mist">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RGB marquee */}
      <div aria-hidden="true" className="overflow-hidden border-b border-line-soft bg-ink-soft py-3">
        <div className="marquee gap-8">
          {[...t.marquee, ...t.marquee].map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="flex shrink-0 items-center gap-8 text-[10px] tracking-[0.16em] text-dim uppercase"
            >
              <span className="h-1 w-1 rounded-full bg-rgb-2" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Categories */}
      <section className="shell py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.categoriesEyebrow}</p>
            <h2 className="mt-4 max-w-[560px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.categoriesTitle}
            </h2>
          </div>
          <Link href={href(locale, "/collections/all")} className="link-quiet text-[12px]">
            {t.categoriesLink}
          </Link>
        </div>

        <div className="mt-10 grid gap-px border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={href(locale, `/collections/${category.slug}`)}
              className="spotlight group relative flex flex-col bg-ink p-5 transition-colors duration-300 hover:bg-surface/60"
            >
              <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px scale-x-0 bg-gradient-to-r from-rgb-2 via-rgb-3 to-rgb-1 transition-transform duration-500 group-hover:scale-x-100" />
              <div className="relative aspect-[16/11] overflow-hidden bg-surface">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-90 transition-all duration-[900ms] group-hover:scale-[1.05] group-hover:opacity-100"
                />
              </div>
              <div className="mt-5 flex items-baseline justify-between">
                <h3 className="font-display text-[15px] text-chalk">{category.name}</h3>
                <span className="font-display text-[10px] text-dim">{category.number}</span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-mist">{category.description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-[11px] text-dim transition-colors group-hover:text-chalk">
                {t.explore}
                <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Gaming room */}
      <section className="relative overflow-hidden border-y border-line-soft bg-ink-soft">
        <div className="aurora">
          <span className="end-[-8%] top-[-10%] h-[34vw] w-[34vw] bg-rgb-4" />
          <span className="start-[-10%] bottom-[-16%] h-[30vw] w-[30vw] bg-rgb-2" />
        </div>
        <div className="shell relative grid items-center gap-10 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-24">
          <div className="relative">
            <div className="zoomable relative aspect-[16/10] overflow-hidden border border-line">
              <Image
                src="/images/rgb-setup.jpg"
                alt={
                  locale === "fa"
                    ? "میز بازی در شب با نور غیرمستقیم و کیبورد نورانی"
                    : "A gaming desk at night with indirect RGB light and a backlit keyboard"
                }
                fill
                sizes="(min-width: 1024px) 56vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-6 end-4 w-[168px] border border-line bg-ink p-3">
              <KeycapWave className="w-full" />
              <p className="mt-2 text-center text-[9px] text-dim">
                {locale === "fa" ? "نور هر کلید، قابل خاموش کردن" : "Per-key light, switchable off"}
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow">{t.vibeEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.5rem)] leading-[1.15]">
              {t.vibeTitle}
            </h2>
            <p className="mt-5 max-w-[460px] text-[13.5px] leading-[1.95] text-mist">{t.vibeLead}</p>
            <ul className="mt-6 space-y-3">
              {t.vibePoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[12.5px] text-mist">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rgb-3" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href={href(locale, "/collections/bundles")} className="btn btn-ghost mt-8">
              {t.vibeCta}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>

      {/* Selection */}
      <section className="shell py-20 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.selectionEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.selectionTitle}
            </h2>
          </div>
          <p className="max-w-[300px] text-[13px] leading-relaxed text-mist">{t.selectionLead}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {selection.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index === 0} />
          ))}
          <div className="spotlight relative flex flex-col justify-between overflow-hidden border border-line-soft bg-surface p-6">
            <div className="pointer-events-none absolute -end-8 -top-8 h-32 w-32 text-mist/40">
              <AimTrack className="h-full w-full" />
            </div>
            <div className="relative">
              <p className="eyebrow">{t.unsure}</p>
              <p className="mt-4 font-display text-[21px] leading-[1.3] text-chalk">
                {t.unsureTitle}
              </p>
              <p className="mt-3 text-[12px] leading-relaxed text-mist">{t.unsureBody}</p>
            </div>
            <Link href={href(locale, "/guide")} className="btn btn-ghost relative mt-8 w-full justify-between">
              {t.guideCta}
              <ArrowUpRight className="h-4 w-4 rtl-flip" />
            </Link>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="shell grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2 lg:gap-20">
        <div className="zoomable relative aspect-[4/3] overflow-hidden bg-surface">
          <Image
            src="/images/about.jpg"
            alt={
              locale === "fa"
                ? "کارگاه لارا در تهران، در حال مونتاژ یک کیبورد"
                : "A Wooting 60HE+ being assembled on a workbench in Tehran"
            }
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-black/55 via-transparent to-transparent" />
          <p className="absolute bottom-4 start-4 border border-white/15 bg-black/55 px-3 py-1.5 text-[10px] text-white/70 backdrop-blur">
            {t.bench}
          </p>
        </div>
        <div>
          <p className="eyebrow">{t.philosophyEyebrow}</p>
          <h2 className="mt-4 max-w-[500px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
            {t.philosophyTitle}
          </h2>
          <p className="mt-6 max-w-[470px] text-[14px] leading-[2] text-mist">{t.philosophyBody}</p>
          <div className="mt-8 flex items-center gap-4">
            <LatencyRing className="h-14 w-14 shrink-0 text-mist" />
            <p className="max-w-[280px] text-[11.5px] leading-relaxed text-dim">
              {locale === "fa"
                ? "هر ادعای عملکردی با اندازه‌گیری پشتیبانی می‌شود: تأخیر کلیک، ردیابی و عمر باتری."
                : "Every performance claim is backed by a measurement: click latency, tracking and battery life."}
            </p>
          </div>
        </div>
      </section>

      {/* Trust / animated diagrams */}
      <section className="border-y border-line-soft bg-ink-soft">
        <div className="shell py-16 md:py-20">
          <p className="eyebrow">{t.trustEyebrow}</p>
          <h2 className="mt-4 max-w-[560px] font-display text-[clamp(1.7rem,3.4vw,2.4rem)] leading-[1.15]">
            {t.trustTitle}
          </h2>
          <div className="mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-3">
            {t.trust.map((item, index) => {
              const Glyph = [SensorSweep, Waveform, PostureDiagram][index];
              return (
                <div key={item.title} className="spotlight group bg-ink p-6">
                  <div className="h-20 w-full text-mist/70 transition-colors duration-500 group-hover:text-mist">
                    <Glyph className="h-full w-full" />
                  </div>
                  <h3 className="mt-4 font-display text-[16px] text-chalk">{item.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-[1.9] text-mist">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="shell py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">{t.reviewsEyebrow}</p>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,3.4vw,2.4rem)] leading-[1.15]">
              {t.reviewsTitle}
            </h2>
          </div>
          <Rating value={4.8} count={1140} />
        </div>
        <div className="mt-10 grid gap-px border border-line-soft bg-line-soft md:grid-cols-3">
          {t.testimonials.map((item) => (
            <figure key={item.name} className="spotlight flex flex-col justify-between bg-ink p-6">
              <blockquote className="text-[13.5px] leading-[2] text-mist">
                «{item.quote}»
              </blockquote>
              <figcaption className="mt-6 border-t border-line-soft pt-4">
                <p className="text-[12px] text-chalk">{item.name}</p>
                <p className="mt-1 text-[10px] text-dim">{item.detail}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Bundle */}
      {bundle && (
        <section className="shell">
          <div className="rgb-frame relative grid overflow-hidden bg-ink-soft lg:grid-cols-[1fr_0.9fr]">
            <div className="relative z-10 p-8 md:p-12">
              <p className="eyebrow">{t.bundleEyebrow}</p>
              <h2 className="mt-4 font-display text-[clamp(1.7rem,3.2vw,2.4rem)] leading-[1.15]">
                {t.bundleTitle}
              </h2>
              <p className="mt-4 max-w-[420px] text-[13px] leading-[1.95] text-mist">{t.bundleBody}</p>
              <div className="mt-6 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-[22px] tabular-nums">
                  {formatPrice(bundle.price, locale)}
                </span>
                {bundle.compareAt && (
                  <>
                    <span className="text-[12px] text-dim line-through tabular-nums">
                      {formatPrice(bundle.compareAt, locale)}
                    </span>
                    <span className="text-[11px] text-signal">
                      {t.bundleSave} {formatPrice(bundle.compareAt - bundle.price, locale)}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={href(locale, `/product/${bundle.slug}`)} className="btn btn-primary">
                  {t.bundleCta}
                  <ArrowRight className="h-4 w-4 rtl-flip" />
                </Link>
                <Link href={href(locale, "/collections/bundles")} className="btn btn-ghost">
                  {chrome.common.viewAll}
                </Link>
              </div>
            </div>
            <div className="zoomable relative min-h-[260px] overflow-hidden">
              <Image
                src={bundle.images[0]}
                alt={bundle.name}
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-soft via-transparent to-transparent rtl:bg-gradient-to-l" />
            </div>
          </div>
        </section>
      )}

      {/* Closing */}
      <section className="shell py-20">
        <div className="flex flex-col items-start justify-between gap-8 border-t border-line-soft pt-12 md:flex-row md:items-end">
          <div>
            <h2 className="max-w-[480px] font-display text-[clamp(1.8rem,3.6vw,2.6rem)] leading-[1.15]">
              {t.closingTitle}
            </h2>
            <p className="mt-4 max-w-[440px] text-[13.5px] leading-[1.95] text-mist">{t.closingBody}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={href(locale, "/contact")} className="btn btn-primary">
              {t.closingCta}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={href(locale, "/guide")} className="btn btn-ghost">
              {t.closingSecondary}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
