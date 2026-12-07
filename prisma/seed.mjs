/**
 * Seeds the store with an administrator, a few demo customers, and sample
 * orders, reviews and messages so the dashboard has something to show on day
 * one. Safe to run more than once: users are upserted and the demo records are
 * only created when their table is still empty.
 *
 * Run with: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PRODUCTS = {
  "logitech-g-pro-x-superlight-2": { name: "لاجیتک G Pro X Superlight 2", price: 9_450_000 },
  "wooting-60he": { name: "ووتینگ 60HE+", price: 14_200_000 },
  "steelseries-arctis-nova-pro-wireless": { name: "استیل سریز Arctis Nova Pro Wireless", price: 23_900_000 },
  "razer-gigantus-v2": { name: "ریزر Gigantus V2", price: 2_150_000 },
  "ergotron-lx": { name: "ارگوترون LX", price: 12_600_000 },
  "deltahub-carpio-2": { name: "دلتاهوب Carpio 2.0", price: 2_380_000 },
  "secretlab-titan-evo": { name: "سکرت‌لب TITAN Evo", price: 79_500_000 },
  "quiet-setup": { name: "ست آرام", price: 23_400_000 },
  "long-session": { name: "ست شب‌های طولانی", price: 35_200_000 },
};

const FREE_SHIPPING = 12_000_000;
const FLAT_SHIPPING = 450_000;

function totals(items) {
  const subtotal = items.reduce((sum, item) => sum + PRODUCTS[item.slug].price * item.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING ? 0 : FLAT_SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping };
}

const demoCustomers = [
  { email: "sara@example.com", name: "سارا محمدی", phone: "09121234567" },
  { email: "reza@example.com", name: "رضا کاظمی", phone: "09351112233" },
  { email: "nima@example.com", name: "نیما رستگار", phone: "09197778899" },
  { email: "mahsa@example.com", name: "مهسا فتحی", phone: "09124445566" },
];

const demoOrders = [
  { number: "LR-7K2M9Q", daysAgo: 2, status: "PAID", customer: 0, city: "تهران", items: [["wooting-60he", 1]] },
  { number: "LR-4B8X1D", daysAgo: 3, status: "PACKING", customer: 1, city: "اصفهان", items: [["logitech-g-pro-x-superlight-2", 1], ["razer-gigantus-v2", 1]] },
  { number: "LR-9T3R6V", daysAgo: 5, status: "SHIPPED", customer: 2, city: "شیراز", items: [["quiet-setup", 1]] },
  { number: "LR-2N7C5H", daysAgo: 8, status: "DELIVERED", customer: 3, city: "تبریز", items: [["secretlab-titan-evo", 1]] },
  { number: "LR-6J1W8S", daysAgo: 12, status: "DELIVERED", customer: 0, city: "تهران", items: [["long-session", 1]] },
  { number: "LR-3F9G4L", daysAgo: 18, status: "DELIVERED", customer: 1, city: "مشهد", items: [["steelseries-arctis-nova-pro-wireless", 1], ["deltahub-carpio-2", 1]] },
  { number: "LR-8M5P2Z", daysAgo: 26, status: "DELIVERED", customer: 2, city: "کرج", items: [["ergotron-lx", 1]] },
  { number: "LR-5V1K7B", daysAgo: 34, status: "DELIVERED", customer: 3, city: "تهران", items: [["logitech-g-pro-x-superlight-2", 1]] },
  { number: "LR-1Q6D9T", daysAgo: 47, status: "CANCELLED", customer: 0, city: "رشت", items: [["razer-gigantus-v2", 2]] },
  { number: "LR-7H2N4X", daysAgo: 61, status: "DELIVERED", customer: 1, city: "تهران", items: [["wooting-60he", 1], ["deltahub-carpio-2", 1]] },
  { number: "LR-4C8S3W", daysAgo: 78, status: "DELIVERED", customer: 2, city: "یزد", items: [["quiet-setup", 1], ["razer-gigantus-v2", 1]] },
  { number: "LR-9P5J1M", daysAgo: 96, status: "DELIVERED", customer: 3, city: "تهران", items: [["steelseries-arctis-nova-pro-wireless", 1]] },
  { number: "LR-2R7F6K", daysAgo: 121, status: "DELIVERED", customer: 0, city: "اهواز", items: [["ergotron-lx", 1], ["logitech-g-pro-x-superlight-2", 1]] },
  { number: "LR-6T1B8Q", daysAgo: 148, status: "DELIVERED", customer: 1, city: "تهران", items: [["long-session", 1]] },
  { number: "LR-3W9L5Z", daysAgo: 176, status: "DELIVERED", customer: 2, city: "قم", items: [["wooting-60he", 1]] },
  { number: "LR-8D4P2C", daysAgo: 214, status: "DELIVERED", customer: 3, city: "تهران", items: [["secretlab-titan-evo", 1]] },
  { number: "LR-5N1G7V", daysAgo: 268, status: "DELIVERED", customer: 0, city: "کرمان", items: [["logitech-g-pro-x-superlight-2", 1], ["razer-gigantus-v2", 1]] },
];

const demoReviews = [
  {
    email: "sara@example.com",
    slug: "wooting-60he",
    rating: 5,
    title: "بعد از سه ماه، هنوز هیچ کلیدی صدا نمی‌دهد",
    body: "برای بازی و کار روزانه استفاده می‌کنم. سوییچ‌ها یکدست‌اند، بدنه تکان نمی‌خورد و باتری را هفته‌ای یک‌بار شارژ می‌کنم. تنها نکته این است که برای دست‌های کوچک، ارتفاعش کمی زیاد است.",
    verified: true,
  },
  {
    email: "reza@example.com",
    slug: "logitech-g-pro-x-superlight-2",
    rating: 5,
    title: "دقیقاً همان چیزی که در توضیحات آمده بود",
    body: "از ماوس سنگین آمدم و اولش فکر می‌کردم سبکی اذیت می‌کند. یک هفته بعد، دستم دیگر خسته نمی‌شود و در بازی‌های تیراندازی کنترل بهتری دارم. باتری هم واقعاً همان چیزی است که گفته شده.",
    verified: true,
  },
  {
    email: "nima@example.com",
    slug: "quiet-setup",
    rating: 4,
    title: "ست خوب، اما پد کمی کوچک بود",
    body: "کیبورد و ماوس عالی‌اند و هماهنگی رنگشان در اتاق خوب درمی‌آید. پد برای میز من کوچک بود و جدا خریدم. اگر میز بزرگ دارید، اندازهٔ پد را قبل از خرید چک کنید.",
    verified: true,
  },
  {
    email: "mahsa@example.com",
    slug: "secretlab-titan-evo",
    rating: 5,
    title: "کمرم بعد از ساعت‌های طولانی درد نمی‌گیرد",
    body: "بیشتر روز را پشت میز کار می‌کنم. تنظیم گودی کمر و دسته‌ها واقعاً فرق دارد. مونتاژ نیم ساعت طول کشید و راهنمایش واضح بود.",
    verified: true,
  },
  {
    email: "nima@example.com",
    slug: "razer-gigantus-v2",
    rating: 4,
    title: "صاف می‌ماند و لبه‌هایش بالا نمی‌آید",
    body: "بعد از دو ماه، هیچ فرورفتگی یا موجی ندارد. رنگش گرد و خاک را کمتر نشان می‌دهد. برای ماوس‌های با سنسور حساس هیچ پرشی ندیدم.",
    verified: false,
  },
  {
    email: "sara@example.com",
    slug: "deltahub-carpio-2",
    rating: 3,
    title: "خوب است، ولی جای بیشتری می‌خواهد",
    body: "کیفیت ساخت خوب است، اما روی میز باریک من جای کافی نداشت و مجبور شدم جابه‌جا کنم. برای میزهای عمیق‌تر انتخاب درستی است.",
    verified: true,
  },
];

const demoFeedback = [
  {
    name: "امیر حسینی",
    contact: "amir@example.com",
    topic: "انتخاب محصول",
    message: "بین Wooting 60HE+ و Arctis Nova Pro مانده‌ام. بیشتر بازی‌های نقش‌آفرینی بازی می‌کنم و به کلیدهای ماکرو نیاز دارم. کدام را پیشنهاد می‌کنید؟",
    status: "NEW",
  },
  {
    name: "الهام رضایی",
    contact: "09123334455",
    topic: "وضعیت سفارش",
    message: "سفارش LR-9T3R6V را پنج روز پیش ثبت کردم و کد رهگیری هنوز نیامده. اگر امکانش هست بررسی کنید.",
    status: "NEW",
  },
  {
    name: "بهنام کریمی",
    contact: "behnam@example.com",
    topic: "گارانتی",
    message: "چرخ صندلی TITAN Evo بعد از هشت ماه صدا می‌دهد. عکس فرستادم به تلگرام. طبق گارانتی تعویض می‌شود؟",
    status: "HANDLED",
  },
  {
    name: "نگار سلطانی",
    contact: "negar@example.com",
    topic: "سایر",
    message: "اگر ست شب‌های طولانی را با صندلی TITAN Evo بگیرم، امکان ارسال همزمان و یک بسته وجود دارد؟",
    status: "HANDLED",
  },
];

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@lara.shop").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "change-this-before-launch";
  const adminName = process.env.ADMIN_NAME || "Store owner";

  // The seed keeps the administrator's password in sync with ADMIN_PASSWORD so
  // `npm run db:seed` is also the supported way to reset it.
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", name: adminName, passwordHash: adminHash },
    create: {
      email: adminEmail,
      name: adminName,
      role: "ADMIN",
      passwordHash: adminHash,
    },
  });

  const customerHash = await bcrypt.hash("LaraDemo!1405", 12);
  const customers = [];
  for (const customer of demoCustomers) {
    customers.push(
      await prisma.user.upsert({
        where: { email: customer.email },
        update: {},
        create: {
          email: customer.email,
          name: customer.name,
          phone: customer.phone,
          role: "USER",
          passwordHash: customerHash,
        },
      }),
    );
  }

  if ((await prisma.order.count()) === 0) {
    for (const order of demoOrders) {
      const items = order.items.map(([slug, qty]) => ({ slug, qty }));
      const money = totals(items);
      const customer = customers[order.customer];
      const createdAt = new Date(Date.now() - order.daysAgo * 24 * 60 * 60 * 1000);
      await prisma.order.create({
        data: {
          number: order.number,
          userId: customer.id,
          customerName: customer.name,
          phone: customer.phone,
          email: customer.email,
          city: order.city,
          address: `${order.city}، خیابان نمونه، پلاک ${12 + order.daysAgo}`,
          postalCode: "1234567890",
          paymentMethod: order.daysAgo % 3 === 0 ? "snappay" : "gateway",
          shippingMethod: "pishtaz",
          status: order.status,
          subtotal: money.subtotal,
          shipping: money.shipping,
          total: money.total,
          createdAt,
          updatedAt: createdAt,
          items: {
            create: items.map((item) => ({
              slug: item.slug,
              name: PRODUCTS[item.slug].name,
              unitPrice: PRODUCTS[item.slug].price,
              qty: item.qty,
            })),
          },
        },
      });
    }
    console.log(`Seeded ${demoOrders.length} demo orders.`);
  }

  if ((await prisma.review.count()) === 0) {
    for (const review of demoReviews) {
      const user = customers.find((customer) => customer.email === review.email);
      if (!user) continue;
      await prisma.review.create({
        data: {
          productSlug: review.slug,
          userId: user.id,
          rating: review.rating,
          title: review.title,
          body: review.body,
          status: "APPROVED",
          verified: review.verified,
        },
      });
    }
    console.log(`Seeded ${demoReviews.length} demo reviews.`);
  }

  if ((await prisma.feedback.count()) === 0) {
    for (const message of demoFeedback) {
      await prisma.feedback.create({ data: message });
    }
    console.log(`Seeded ${demoFeedback.length} demo messages.`);
  }

  console.log(`Admin ready: ${admin.email} (role ${admin.role})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
