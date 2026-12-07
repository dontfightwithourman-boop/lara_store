import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { AimTrack, PostureDiagram } from "@/components/motion";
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
    title: fa ? "راهنمای خرید" : "The buying guide",
    description: fa
      ? "چطور ماوس، کیبورد، هدست و میز را یک‌بار درست انتخاب کنیم. گریپ، وزن سوئیچ، تیونینگ صدا و مشخصاتی که مهم نیستند."
      : "How to choose a mouse, keyboard, headset and desk setup once. Grip, switch weight, audio tuning and the specs that do not matter.",
  };
}

const content = {
  fa: {
    eyebrow: "راهنمای خرید",
    title: "یک‌بار بخرید. بعد دیگر به آن فکر نکنید.",
    lead: "چهار بخش کوتاه دربارهٔ تصمیم‌هایی که واقعاً حس تجهیزات را عوض می‌کنند: اندازهٔ دست، چیدمان، تیونینگ و ارتفاع میز. بدون لینک همکاری و بدون نمایش مشخصات.",
    inShort: "خلاصه",
    skipEyebrow: "چیزهایی که کنار می‌گذاریم",
    skipTitle: "سه چیزی که به‌ندرت ارزش پولشان را برمی‌گردانند.",
    sections: [
      {
        id: "mouse",
        number: "۰۱",
        title: "از دستتان شروع کنید، نه از سنسور",
        intro:
          "تقریباً هر ماوسی در این محدودهٔ قیمت به‌قدری خوب ردیابی می‌کند که تفاوتش را حس نکنید. پول واقعاً به فرم بدنه می‌رود.",
        body: [
          "دستتان را از پایهٔ کف دست تا نوک انگشت وسط اندازه بگیرید. زیر ۱۷ سانتی‌متر کوچک، ۱۸ تا ۱۹ متوسط و بالای ۲۰ بزرگ است. بعد یک دقیقه نگاه کنید چطور ماوس را می‌گیرید: انگشتان قوس‌دار با کف روی ماوس یعنی کلوی، کف کاملاً چسبیده یعنی پالم و فقط نوک انگشتان یعنی فینگرتیپ.",
          "کلوی و فینگرتیپ معمولاً با بدنه‌های کوتاه‌تر و متقارن جور درمی‌آیند. پالم پشتی بلندتر و طول بیشتر می‌خواهد. اگر ماوس برای پالم کوتاه باشد، مچ با خم شدن جبرانش می‌کند؛ همان چیزی که در ساعت سوم حس می‌کنید، نه ساعت اول.",
          "عدد DPI بالای حدود ۳٬۲۰۰ را نادیده بگیرید؛ بیشتر بازیکن‌ها بین ۴۰۰ تا ۱٬۶۰۰ کار می‌کنند. چیزی که مهم‌تر است فاصلهٔ لیفت‌آف، تأخیر کلیک و این است که فرم اجازه بدهد گریپتان را تحت فشار حفظ کنید.",
        ],
        note: "اگر بین دو اندازه مانده‌اید، بزرگ‌تر را انتخاب کنید. عادت کردن به ماوس کمی بزرگ‌تر آسان‌تر از کنار آمدن با ماوس کوچک است.",
      },
      {
        id: "keyboard",
        number: "۰۲",
        title: "اول چیدمان، بعد سوئیچ",
        intro:
          "چیدمان تعیین می‌کند چقدر میز دارید و چقدر باید دوباره یاد بگیرید. آن را درست انتخاب کنید، سوئیچ دیگر سلیقه است نه ریسک.",
        body: [
          "بورد فول‌سایز یک پد عددی اضافه می‌کند که بیشتر بازیکن‌ها هیچ‌وقت لمسش نمی‌کنند. TKL کلیدهای فانکشن و جهت را نگه می‌دارد. ۶۵ درصد جهت‌ها را نگه می‌دارد و ردیف فانکشن را به لایه می‌برد. ۶۰ درصد جهت‌ها را حذف می‌کند و واقعاً روش دیگری برای تایپ است. اگر روزانه با اکسل کار می‌کنید، TKL یا بزرگ‌تر بمانید.",
          "برای وزن سوئیچ، خطی ۴۵ گرم انتخاب امنی برای بازی و تایپ طولانی است. تاکتیل برجستگی‌ای اضافه می‌کند که بدون صدا حس می‌شود؛ کلیکی آن‌قدر بلند است که در خانهٔ مشترک مسئله می‌شود. سوکت هات‌سواپ می‌گذارد بعداً بدون خرید بورد جدید نظرتان را عوض کنید.",
          "نوع مونت و دمپینگ از نام سوئیچ مهم‌تر است. بورد گسکت‌مونت با فوم، صدای پایین‌تر و حس نرم‌تری از همان سوئیچ‌ها در بدنهٔ سفت دارد. اگر سکوت مهم است، داخل بورد را ببینید، نه تبلیغات را.",
        ],
        note: "کیبورد تنها جایی است که بالاتر از قیمت ورودی خرج می‌کنیم. تفاوت بورد ۳ میلیونی و ۱۲ میلیونی را هر روز، برای سال‌ها، حس می‌کنید.",
      },
      {
        id: "audio",
        number: "۰۳",
        title: "خنثی بهتر از سوراند مجازی",
        intro:
          "بیشتر هدست‌های گیمینگ بیس را آن‌قدر جلو می‌برند که صدای قدم پشت انفجار گم می‌شود. تیونینگ صاف‌تر با کمی تقویت میدرنج بالا بیشتر می‌گوید دشمن کجاست.",
        body: [
          "هدست بسته شما را جدا می‌کند و صدا را داخل نگه می‌دارد؛ طراحی باز صدای وسیع‌تر و خنک‌تری می‌دهد اما بیرون می‌ریزد. برای اتاق مشترک یا خیابان شلوغ، بسته انتخاب عملی است.",
          "پردازش سوراند مجازی معمولاً یک تقویت بیس با ریورب است. صحنهٔ صوتی را مصنوعی پهن می‌کند و نشانه‌های موقعیتی را محو می‌کند. استریوی خوب تیون‌شده دقیق‌تر است. اگر هدستی سوراند را ویژگی اصلی‌اش می‌داند، نشانهٔ خوبی است که به پاسخ فرکانسی‌اش نگاه کنید.",
          "کیفیت میکروفن بیشتر به جای گذاشتن و رد کردن صدا مربوط است تا به قیمت. یک کپسول کاردیوئید روی بازوی نزدیک دهان از میکروفن عالی روی میز با دو متر فاصله بهتر عمل می‌کند.",
        ],
        note: "راحتی هم یک مشخصه است: زیر ۳۰۰ گرم، فشار کم و پد تنفس‌پذیر. هدستی که بعد از یک ساعت برمی‌دارید، هدست خوبی نیست.",
      },
      {
        id: "desk",
        number: "۰۴",
        title: "قبل از خرید هر چیز دیگری، ارتفاع را درست کنید",
        intro:
          "گران‌ترین تجهیزات دنیا نمی‌توانند مانیتوری را که ۱۲ سانت پایین‌تر از چشم است جبران کنند. از میز شروع کنید و به بالا بروید.",
        body: [
          "با شانه‌های رها و آرنج‌های حدوداً ۹۰ درجه، آرنج باید هم‌سطح میز باشد. یک‌سوم بالای مانیتور باید در سطح چشم و حدود یک دست دورتر باشد. بازوی مانیتور معمولاً از میز جدید ارزان‌تر است و هم ارتفاع را حل می‌کند هم عمق را.",
          "مچ هنگام تایپ باید نزدیک خنثی باشد: نه به عقب خم، نه افتاده. مچ‌بند سفت پایهٔ کف دست را نگه می‌دارد. پد ژله‌ای نرم می‌گذارد مچ به اکستنشن فرو برود، یعنی همان وضعیتی که می‌خواستید از آن فرار کنید.",
          "نورپردازی از آنچه بیشتر آدم‌ها فکر می‌کنند مهم‌تر است. یک چراغ پشت مانیتور و هیچ نوری مستقیم در خط دید، خستگی‌ای را کم می‌کند که دو ساعت بازی را چهار ساعت حس می‌دهد.",
        ],
        note: "قبل از خرید صندلی، روی همین صندلی فعلی یک حولهٔ تاشده پشت کمر بگذارید. اگر بهتر شد، به پشتیبانی کمری نیاز دارید نه صندلی نو.",
      },
    ],
    skips: [
      {
        title: "پالس ۸٬۰۰۰ هرتز",
        body: "باتری می‌خورد و چیزی به شما نمی‌دهد که بیرون آزمایشگاه حس شود. ۱٬۰۰۰ هرتز کافی است.",
      },
      {
        title: "صندلی «گیمینگ» با بالشتک",
        body: "صندلی مسابقه‌ای برای خودرو شکل گرفته. برای میز، نشیمن تخت، کمری قابل تنظیم و دسته‌ای می‌خواهید که به میز نخورد.",
      },
      {
        title: "نورپردازی به‌عنوان یک ویژگی",
        body: "نور، عملکرد نیست. اگر تیتر صفحهٔ محصول است، بقیهٔ محصول معمولاً معمولی است.",
      },
    ],
    asideTitle: "در این صفحه",
    skipLink: "چیزهایی که کنار می‌گذاریم",
    faqLink: "ارسال، بازگشت و گارانتی",
    ctaEyebrow: "هنوز مردد هستید؟",
    ctaBody:
      "اندازهٔ دست، بازی‌هایی که می‌کنید و بودجه‌تان را بگویید. با دو گزینه و دلیلشان جواب می‌دهیم — از جمله وقتی گزینهٔ ارزان‌تر خرید بهتری است.",
    ctaPrimary: "پرسیدن سؤال",
    ctaSecondary: "دیدن مجموعه",
  },
  en: {
    eyebrow: "Buying guide",
    title: "Buy once. Then stop thinking about it.",
    lead: "Four short sections on the decisions that actually change how gear feels: hand size, layout, tuning and desk height. No affiliate links, no spec-sheet theatre.",
    inShort: "In short",
    skipEyebrow: "What we would skip",
    skipTitle: "Three things that rarely earn their price.",
    sections: [
      {
        id: "mouse",
        number: "01",
        title: "Start with your hand, not the sensor",
        intro:
          "Almost every mouse in this price range tracks well enough that you will never notice the difference. Shape is where the money actually goes.",
        body: [
          "Measure your hand from the base of your palm to the tip of your middle finger. Under 17 cm is small, 18–19 cm is average, over 20 cm is large. Then watch how you hold the mouse for a minute: fingers arched with the palm resting is claw, palm flat and full is palm, fingertips only is fingertip.",
          "Claw and fingertip grips generally suit shorter, symmetrical shells. Palm grips want a taller back and more length. If a mouse is too short for a palm grip, your wrist compensates by bending — which is the part you feel in hour three, not hour one.",
          "Ignore DPI numbers above roughly 3,200. Most players use 400–1,600. What matters more is lift-off distance, click latency and whether the shape lets you keep the same grip under pressure.",
        ],
        note: "If you are between two sizes, choose the larger one. A mouse that is slightly too big is easier to adjust to than one that is too small.",
      },
      {
        id: "keyboard",
        number: "02",
        title: "Layout first, switches second",
        intro:
          "The layout decides how much desk you have and how much you have to relearn. Get that right and the switches are a preference, not a risk.",
        body: [
          "A full-size board adds a number pad most players never touch. TKL keeps function keys and arrows. 65% keeps arrows and moves the function row into a layer. 60% removes arrows and is a genuinely different way of typing. If you use spreadsheets daily, stay at TKL or larger.",
          "For switch weight, 45 g linear is the safe default for gaming and long typing sessions. Tactile switches add a bump you can feel without a click; clicky switches are loud enough to be a household issue. Hot-swap sockets let you change your mind later without buying another board.",
          "Mounting and damping matter more than the switch name. A gasket-mounted board with foam sounds deeper and feels softer than the same switches in a stiff tray-mount case. If quiet matters, look at the internals, not the marketing.",
        ],
        note: "A keyboard is the one place we would spend above the entry price. The difference is felt every day for years.",
      },
      {
        id: "audio",
        number: "03",
        title: "Neutral beats virtual surround",
        intro:
          "Most gaming headsets push bass until footsteps disappear behind explosions. A flatter tuning with a lift in the upper mids will tell you more about where someone is.",
        body: [
          "Closed-back headsets isolate you and keep sound in; open-back designs sound wider and cooler but leak. For a shared room or a noisy street, closed-back is the practical choice.",
          "Virtual 7.1 processing is usually a bass boost with reverb. It widens the soundstage artificially and smears positional cues. Stereo, tuned well, is more accurate. If a headset advertises surround as its main feature, that is a signal to look at the frequency response instead.",
          "Microphone quality is mostly about placement and rejection. A cardioid capsule on a boom close to your mouth will beat a superb microphone mounted on your desk two feet away.",
        ],
        note: "Comfort is a spec too: under 300 g, light clamp and breathable pads. A headset you take off after an hour is not a good headset.",
      },
      {
        id: "desk",
        number: "04",
        title: "Fix height before you buy anything else",
        intro:
          "The most expensive gear in the world cannot compensate for a screen that sits 12 cm too low. Start with the desk and work upwards.",
        body: [
          "With your shoulders relaxed and arms at roughly 90 degrees, your elbows should sit at desk height. The top third of your monitor should be at eye level, about an arm's length away. A monitor arm is usually cheaper than a new desk and solves both height and depth.",
          "Your wrist should be close to neutral while typing — not bent back, not dropped. A firm wrist rest supports the heel of the hand. A soft gel pad lets the wrist sink into extension, which is the position you were trying to avoid.",
          "Lighting matters more than most people expect. A single lamp behind the monitor and no light directly in your eyeline reduces the fatigue that makes a two-hour session feel like four.",
        ],
        note: "Before buying a chair, sit in your current one with a folded towel behind your lower back. If that helps, you need lumbar support, not a new chair.",
      },
    ],
    skips: [
      {
        title: "8,000 Hz polling",
        body: "It costs battery and gains you nothing you can perceive outside a lab. 1,000 Hz is more than enough.",
      },
      {
        title: "“Gaming” chairs with bolsters",
        body: "Racing seats are shaped for a car. For a desk, you want a flat seat, adjustable lumbar and arms that do not hit the desk.",
      },
      {
        title: "RGB as a feature",
        body: "Lighting is not performance. If it is the headline of the product page, the rest of the product is usually ordinary.",
      },
    ],
    asideTitle: "On this page",
    skipLink: "What we would skip",
    faqLink: "Delivery, returns and warranty",
    ctaEyebrow: "Still deciding?",
    ctaBody:
      "Tell us your hand size, the games you play and your budget. We will answer with two options and the reasons — including when the cheaper one is the better buy.",
    ctaPrimary: "Ask a question",
    ctaSecondary: "Browse the selection",
  },
};

export default async function GuidePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const t: (typeof content)["fa"] = content[locale];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line-soft">
        <div className="aurora">
          <span className="end-[-8%] top-[-20%] h-[32vw] w-[32vw] bg-rgb-4" />
          <span className="start-[-6%] bottom-[-24%] h-[26vw] w-[26vw] bg-rgb-2" />
        </div>
        <div className="shell relative py-14 md:py-20">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[840px] font-display text-[clamp(2.1rem,5vw,3.7rem)] leading-[1.12]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[640px] text-[14.5px] leading-[2] text-mist">{t.lead}</p>
          <div className="mt-8 flex flex-wrap gap-2">
            {t.sections.map((section) => (
              <a key={section.id} href={`#${section.id}`} className="chip">
                {section.number} · {section.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1fr_280px] lg:gap-20">
        <div className="max-w-[720px]">
          {t.sections.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="scroll-mt-28 border-b border-line-soft py-10 first:pt-0 last:border-0"
            >
              <p className="eyebrow">{section.number}</p>
              <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)] leading-[1.3]">
                {section.title}
              </h2>
              <p className="mt-4 text-[14px] leading-[2] text-chalk">{section.intro}</p>
              <div className="mt-4 space-y-4">
                {section.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 20)} className="text-[13.5px] leading-[2.05] text-mist">
                    {paragraph}
                  </p>
                ))}
              </div>
              <p className="mt-6 border-s-2 border-signal/60 ps-4 text-[12.5px] leading-[2] text-mist">
                <span className="text-[10px] text-signal">{t.inShort}</span>
                <br />
                {section.note}
              </p>

              {section.id === "mouse" && <AimTrack className="mt-8 h-24 w-full text-mist/50" />}
              {section.id === "desk" && <PostureDiagram className="mt-8 h-32 w-full text-mist/50" />}
            </article>
          ))}

          <section className="scroll-mt-28 pt-10" id="what-we-skip">
            <p className="eyebrow">{t.skipEyebrow}</p>
            <h2 className="mt-3 font-display text-[clamp(1.5rem,3vw,2rem)]">{t.skipTitle}</h2>
            <div className="mt-6 divide-y divide-line-soft border-y border-line-soft">
              {t.skips.map((skip, index) => (
                <div
                  key={skip.title}
                  className="grid grid-cols-[32px_1fr] gap-4 py-5 transition-colors duration-300 hover:bg-surface/40"
                >
                  <span className="font-display text-[11px] text-dim">0{index + 1}</span>
                  <div>
                    <h3 className="text-[14px] text-chalk">{skip.title}</h3>
                    <p className="mt-1.5 text-[12.5px] leading-[1.95] text-mist">{skip.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-12 border border-line bg-ink-soft p-7">
            <p className="eyebrow">{t.ctaEyebrow}</p>
            <p className="mt-3 max-w-[520px] text-[14px] leading-[2] text-mist">{t.ctaBody}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={href(locale, "/contact")} className="btn btn-primary">
                {t.ctaPrimary}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link href={href(locale, "/collections/all")} className="btn btn-ghost">
                {t.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[104px]">
            <p className="eyebrow">{t.asideTitle}</p>
            <ul className="mt-4 space-y-3 border-s border-line-soft">
              {t.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block border-s border-transparent ps-4 text-[12px] text-mist transition-colors hover:border-mist hover:text-chalk"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#what-we-skip"
                  className="block border-s border-transparent ps-4 text-[12px] text-mist transition-colors hover:border-mist hover:text-chalk"
                >
                  {t.skipLink}
                </a>
              </li>
            </ul>
            <Link
              href={href(locale, "/faq")}
              className="mt-8 inline-flex items-center gap-2 text-[11px] text-dim transition-colors hover:text-chalk"
            >
              {t.faqLink}
              <ArrowUpRight className="h-3.5 w-3.5 rtl-flip" />
            </Link>
          </div>
        </aside>
      </section>

      <p className="shell pb-6 text-[11px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}
