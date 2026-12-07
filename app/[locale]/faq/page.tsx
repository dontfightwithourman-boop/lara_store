import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "@/components/icons";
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
    title: fa ? "پرسش‌های پرتکرار" : "FAQ",
    description: fa
      ? "زمان ارسال به تهران و شهرستان، روش‌های پرداخت، بازگشت کالا و گارانتی. پاسخ روشن، بدون تبصرهٔ ریز."
      : "Delivery times across Iran, payment methods, returns and warranty claims. Plain answers, no small print.",
  };
}

const content = {
  fa: {
    eyebrow: "پرسش‌های پرتکرار",
    title: "سؤال‌هایی که واقعاً از ما می‌پرسند.",
    lead: "اگر جوابتان اینجا نیست، به",
    leadTail: "پیام بدهید. یک آدم واقعی در کمتر از یک روز کاری جواب می‌دهد.",
    email: "hello@lara.example",
    groups: [
      {
        title: "سفارش و ارسال",
        items: [
          {
            id: "shipping",
            question: "هزینه و زمان ارسال چقدر است؟",
            answer:
              "ارسال برای سفارش‌های بالای ۱۲ میلیون تومان رایگان است. زیر این مبلغ، هزینهٔ پست پیشتاز ۴۵۰ هزار تومان است که پیش از پرداخت در سبد خرید نشان داده می‌شود. سفارش‌های ثبت‌شده تا ساعت ۱۴ همان روز کاری از انبار تهران خارج می‌شوند؛ تهران و کرج معمولاً ۲۴ ساعته و سایر شهرها ۲ تا ۴ روز کاری. کد رهگیری پس از ارسال پیامک می‌شود.",
          },
          {
            id: "cities",
            question: "به همهٔ شهرهای ایران ارسال می‌کنید؟",
            answer:
              "بله، به سراسر ایران با پست پیشتاز و تیپاکس. برای شهرهای کوچک‌تر ممکن است یک روز بیشتر طول بکشد. اگر آدرس شما در فهرست شهرها نبود، همان‌جا در مرحلهٔ پرداخت پیام بدهید تا با روش دیگری هماهنگ کنیم.",
          },
          {
            id: "payment",
            question: "چطور پرداخت کنم؟",
            answer:
              "پرداخت آنلاین با درگاه امن بانکی (شاپیفای) انجام می‌شود و همهٔ کارت‌های عضو شتاب پذیرفته می‌شوند. برای سفارش‌های بالای ۵ میلیون تومان امکان پرداخت در چهار قسط با اسنپ‌پی وجود دارد. پرداخت در محل فقط برای تهران و با هماهنگی تلفنی انجام می‌شود.",
          },
          {
            id: "changes",
            question: "بعد از ثبت سفارش می‌توانم تغییرش بدهم؟",
            answer:
              "اگر هنوز ارسال نشده، بله. تا چند ساعت بعد از ثبت، به پیام تأیید سفارش پاسخ بدهید تا آدرس، رنگ یا محتویات را اصلاح کنیم. بعد از تحویل به پست امکان توقف مرسوله نیست، اما می‌توانید از دریافت خودداری کنید تا پس از برگشت، مبلغ بازگردانده شود.",
          },
        ],
      },
      {
        title: "بازگشت و گارانتی",
        items: [
          {
            id: "returns",
            question: "شرایط بازگشت کالا چیست؟",
            answer:
              "هفت روز از زمان تحویل، بازشده یا بازنشده. تجهیزات را درست استفاده کنید: نصب کنید، بازی کنید، تصمیم بگیرید. اگر مناسب نبود، از همان پیام سفارش درخواست بازگشت بدهید تا پیک یا پست هماهنگ شود. مبلغ حداکثر سه روز کاری پس از رسیدن کالا به حساب اصلی برمی‌گردد و هزینهٔ ارسال اولیه هم بازگردانده می‌شود.",
          },
          {
            id: "warranty",
            question: "گارانتی چطور انجام می‌شود؟",
            answer:
              "گارانتی به ما برمی‌گردد، نه به شرکتی واسطه. شمارهٔ سفارش و توضیح کوتاه مشکل را بفرستید. اگر در بازهٔ گارانتی و آسیب ناشی از ضربه نباشد، تعمیر یا تعویض می‌کنیم و هزینهٔ رفت‌وبرگشت با ماست. بسته به دسته، بین ۱۸ ماه تا ۱۲ سال گارانتی دارد که در صفحهٔ هر محصول نوشته شده است.",
          },
          {
            id: "used",
            question: "می‌توانم چیزی را که یک ماه استفاده کرده‌ام برگردانم؟",
            answer:
              "تا هفت روز، بله و بدون توضیح. بعد از آن فقط در صورت ایراد فنی. کالاهای برگشتی را بازسازی می‌کنیم و به‌عنوان Open-box با قیمت کمتر می‌فروشیم؛ همین اجازه می‌دهد در بازهٔ بازگشت سخت‌گیری نکنیم.",
          },
          {
            id: "authentic",
            question: "از اصل بودن کالا چطور مطمئن شوم؟",
            answer:
              "هر محصول با کارت گارانتی لارا و شمارهٔ سریال یکتا ارسال می‌شود و شمارهٔ سریال در فاکتور رسمی ثبت است. اگر روزی شک کردید، سریال را برای ما بفرستید تا در سامانهٔ خودمان بررسی کنیم.",
          },
        ],
      },
      {
        title: "محصولات",
        items: [
          {
            id: "selection",
            question: "چرا فقط نُه محصول دارید؟",
            answer:
              "چون فقط چیزی را می‌فروشیم که خودمان می‌خریدیم. هر قلم باید دست‌کم به‌اندازهٔ جایگزینی که تست کرده‌ایم خوب باشد و بعد از ماه‌ها استفاده خوب بماند. وقتی محصولی از این معیار پایین بیاید، از فروشگاه خارج می‌شود.",
          },
          {
            id: "restock",
            question: "محصولی ناموجود است. کِی برمی‌گردد؟",
            answer:
              "بیشتر شارژ مجدد دو تا چهار هفته طول می‌کشد. موجودی کم در صفحهٔ محصول نمایش داده می‌شود. نام محصول را پیام بدهید تا تاریخ واقعی را بگوییم، نه یک تخمین کلی.",
          },
          {
            id: "try",
            question: "می‌توانم قبل از خرید امتحان کنم؟",
            answer:
              "شوروم کوچکی در تهران داریم که با وقت قبلی می‌توانید بیایید؛ ماوس‌ها و کیبوردها برای استفاده آماده‌اند. برای بقیه، هفت روز مهلت بازگشت همان فرصت آزمایش است و هزینهٔ ارسال برگشت با ماست.",
          },
        ],
      },
    ],
    asideEyebrow: "هنوز گیر کرده‌اید؟",
    asideBody:
      "بگویید چه بازی می‌کنید و چه چیزی را جایگزین می‌کنید. با یک پیشنهاد جواب می‌دهیم، یا می‌گوییم همان چیزی که دارید را نگه دارید.",
    asideCta: "تماس با ما",
    hours: "هر روز، ۹ تا ۲۱",
    city: "تهران، ایران",
  },
  en: {
    eyebrow: "FAQ",
    title: "The questions we actually get asked.",
    lead: "If yours is not here, message",
    leadTail: ". A person replies within one working day.",
    email: "hello@lara.example",
    groups: [
      {
        title: "Orders & delivery",
        items: [
          {
            id: "shipping",
            question: "How much is delivery, and how fast is it?",
            answer:
              "Free over 12,000,000 toman. Below that, Pishtaz post is 450,000 toman, shown in the bag before you pay. Orders placed before 2 pm leave the Tehran warehouse the same working day; Tehran and Karaj usually next day, other cities 2–4 working days. The tracking number arrives by SMS.",
          },
          {
            id: "cities",
            question: "Do you deliver everywhere in Iran?",
            answer:
              "Yes, across Iran by Pishtaz and Tipax. Smaller cities can take one day longer. If your address is missing at checkout, message us and we will arrange an alternative.",
          },
          {
            id: "payment",
            question: "How do I pay?",
            answer:
              "Online through a secure bank gateway (Shaparak/Shapify); all Shetab cards are accepted. Orders over 5,000,000 toman can be split into four instalments with Snapp Pay. Cash on delivery is available in Tehran by arrangement.",
          },
          {
            id: "changes",
            question: "Can I change my order after placing it?",
            answer:
              "If it has not shipped, yes. Reply to the confirmation message within a couple of hours and we will adjust the address, variant or contents. Once it is with the courier we cannot intercept it, but you can refuse delivery and we will refund it when it returns.",
          },
        ],
      },
      {
        title: "Returns & warranty",
        items: [
          {
            id: "returns",
            question: "What is the return policy?",
            answer:
              "Seven days from delivery, opened or not. Use the gear properly — set it up, play with it, decide. If it is not right, request a return from your order message and we arrange pickup or post. Refunds go back to the original card within three working days of arrival, including the original delivery cost.",
          },
          {
            id: "warranty",
            question: "How do warranty claims work?",
            answer:
              "They come to us, not a distributor. Send the order number and a short description of the fault. If it is within the warranty period and not accidental damage, we repair or replace it and cover shipping both ways. Coverage runs from 18 months to 12 years depending on the category, listed on each product page.",
          },
          {
            id: "used",
            question: "Can I return something I used for a month?",
            answer:
              "Within seven days, yes, without explanation. After that only for a technical fault. Returned items are refurbished and sold as open-box rather than discarded, which is why we can be relaxed about it.",
          },
          {
            id: "authentic",
            question: "How do I know the product is genuine?",
            answer:
              "Every item ships with a Lara warranty card and a unique serial number, recorded on the official invoice. If you ever doubt it, send us the serial and we will check it in our system.",
          },
        ],
      },
      {
        title: "Products",
        items: [
          {
            id: "selection",
            question: "Why are there only nine products?",
            answer:
              "Because we only list what we would buy ourselves. Every item has to be at least as good as the alternative we tested, and it has to stay good after months of use. When something stops meeting that bar, it leaves the store.",
          },
          {
            id: "restock",
            question: "An item is out of stock. How long until it returns?",
            answer:
              "Most restocks take two to four weeks. Low-stock items show the remaining count on the product page. Message us with the product name and we will tell you the actual expected date rather than a generic estimate.",
          },
          {
            id: "try",
            question: "Can I try something before buying?",
            answer:
              "We have a small showroom in Tehran, open by appointment — mice and keyboards are set up to use. For everyone else, the seven-day return window is the trial, and return shipping is on us.",
          },
        ],
      },
    ],
    asideEyebrow: "Still stuck?",
    asideBody:
      "Describe what you play and what you are replacing. We will answer with a recommendation, or tell you to keep what you have.",
    asideCta: "Contact us",
    hours: "Every day, 9:00–21:00",
    city: "Tehran, Iran",
  },
};

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const t: (typeof content)["fa"] = content[locale];

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: t.groups.flatMap((group) =>
              group.items.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            ),
          }),
        }}
      />

      <section className="border-b border-line-soft">
        <div className="shell py-14 md:py-20">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-5 max-w-[720px] font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.12]">
            {t.title}
          </h1>
          <p className="mt-6 max-w-[560px] text-[14px] leading-[2] text-mist">
            {t.lead}{" "}
            <a
              href={`mailto:${t.email}`}
              className="text-chalk underline decoration-line underline-offset-4"
            >
              {t.email}
            </a>
            {t.leadTail}
          </p>
        </div>
      </section>

      <section className="shell grid gap-12 py-14 lg:grid-cols-[1fr_300px] lg:gap-20">
        <div>
          {t.groups.map((group) => (
            <div key={group.title} className="mb-12 last:mb-0">
              <h2 className="text-[11px] tracking-[0.1em] text-dim uppercase">{group.title}</h2>
              <div className="mt-4 border-t border-line-soft">
                {group.items.map((item) => (
                  <details
                    key={item.id}
                    id={item.id}
                    className="group scroll-mt-28 border-b border-line-soft"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <h3 className="text-[14px] leading-relaxed text-chalk transition-colors group-hover:text-chalk/80">
                        {item.question}
                      </h3>
                      <Plus className="h-4 w-4 shrink-0 text-dim transition-transform duration-300 group-open:rotate-45" />
                    </summary>
                    <p className="max-w-[660px] pb-5 text-[13px] leading-[2.05] text-mist">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <aside>
          <div className="border border-line bg-ink-soft p-6">
            <p className="eyebrow">{t.asideEyebrow}</p>
            <p className="mt-3 text-[13px] leading-[2] text-mist">{t.asideBody}</p>
            <Link href={href(locale, "/contact")} className="btn btn-ghost mt-5 w-full">
              {t.asideCta}
            </Link>
            <div className="mt-6 space-y-2 border-t border-line-soft pt-5 text-[11px] text-dim">
              <p dir="ltr">{t.email}</p>
              <p>{t.hours}</p>
              <p>{t.city}</p>
            </div>
          </div>
          <p className="mt-4 text-[11px] leading-relaxed text-dim">{chrome.filtersNote}</p>
        </aside>
      </section>
    </div>
  );
}
