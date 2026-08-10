import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import { SITE, businessSchema } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Emirati kanduras in Nairobi`,
    // Every other page gets "Page name — Yahya Thobes"
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_KE",
    url: SITE.url,
    title: `${SITE.name} — Emirati kanduras in Nairobi`,
    description: SITE.description,
    images: [{ url: "/thobes/hero.jpg", width: 1385, height: 694, alt: "Emirati kanduras in four colours" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — Emirati kanduras in Nairobi`,
    description: SITE.description,
    images: ["/thobes/hero.jpg"],
  },
  robots: { index: true, follow: true },
  category: "shopping",
};

export const viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-KE">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* Tells Google and AI answer engines what this business is and where. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessSchema()) }}
        />
      </head>
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>

          <footer id="contact" className="foot wrap">
            <div>
              <dt>{SITE.name}</dt>
              {/* This block is the NAP. It must match your Google Business
                  Profile character for character. */}
              <dd>
                <address style={{ fontStyle: "normal" }}>
                  {SITE.addressShort}
                  <br />
                  {SITE.address.locality} {SITE.address.postalCode}
                  <br />
                  <a href={`tel:${SITE.phone}`}>{SITE.phoneDisplay}</a>
                  <br />
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </address>
              </dd>
            </div>

            <div>
              <dt>Opening hours</dt>
              <dd>
                Mon–Thu, Sat · 9am–7pm
                <br />
                Friday · 9am–12.30pm, 2.30–7pm
                <br />
                Sunday · 10am–5pm
              </dd>
            </div>

            <div>
              <dt>Payment &amp; delivery</dt>
              <dd>
                M-Pesa · Visa · Mastercard
                <br />
                Collect in Eastleigh
                <br />
                Nairobi next day, courier countrywide
                <br />
                <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer">
                  Find us on the map
                </a>
              </dd>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
