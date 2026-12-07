import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "۴۰۴ — لارا",
  robots: { index: false },
};

/**
 * Rendered for URLs that match no route. It cannot rely on the locale layout,
 * so it ships its own html/body and inline styles.
 */
export default function GlobalNotFound() {
  return (
    <html lang="fa" dir="rtl" data-theme="dark" suppressHydrationWarning>
      <body
        style={{
          minHeight: "100vh",
          margin: 0,
          display: "grid",
          placeItems: "center",
          background: "#0b0b0c",
          color: "#f2f2f0",
          fontFamily:
            "Vazirmatn, 'Segoe UI', Tahoma, system-ui, -apple-system, sans-serif",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: 460, textAlign: "center" }}>
          <p
            style={{
              fontSize: 11,
              letterSpacing: "0.16em",
              color: "#8a8a86",
              textTransform: "uppercase",
              margin: 0,
            }}
          >
            404
          </p>
          <h1 style={{ fontSize: 30, fontWeight: 600, margin: "14px 0 0" }}>
            این صفحه پیدا نشد.
          </h1>
          <p style={{ fontSize: 14, lineHeight: 1.9, color: "#a8a8a4", marginTop: 12 }}>
            شاید نشانی را اشتباه وارد کرده‌اید یا محصول از فروشگاه حذف شده باشد.
            <br />
            This page could not be found.
          </p>
          <div
            style={{
              marginTop: 28,
              display: "flex",
              gap: 10,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <a
              href="/fa"
              style={{
                background: "#f2f2f0",
                color: "#0b0b0c",
                padding: "10px 20px",
                borderRadius: 2,
                fontSize: 13,
                textDecoration: "none",
              }}
            >
              بازگشت به فروشگاه
            </a>
            <a
              href="/fa/collections/all"
              style={{
                border: "1px solid #2a2a2c",
                color: "#f2f2f0",
                padding: "10px 20px",
                borderRadius: 2,
                fontSize: 13,
                textDecoration: "none",
              }}
            >
              همهٔ محصولات
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
