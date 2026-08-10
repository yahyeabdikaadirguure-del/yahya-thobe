// Every piece of business information the site and search engines need,
// in one place. Change it here and it updates the page titles, the footer,
// the sitemap and the structured data Google reads.
//
// CRITICAL: the name, address and phone below must match your Google Business
// Profile and every directory listing EXACTLY — same spelling, same phone
// format. Mismatches ("Road" vs "Rd", or a different number format) actively
// suppress local rankings.

export const SITE = {
  name: "Yahya Thobes",
  legalName: "Yahya Thobes",

  // Your live domain. No trailing slash. Until this is real, nothing ranks.
  url: "https://yahyathobes.co.ke",

  tagline: "Emirati kanduras in Nairobi",

  description:
    "Emirati kanduras in Japanese Nida-M, five colours, sizes 52″–62″. Buy online with M-Pesa or card. Collect in Eastleigh, next-day delivery in Nairobi, courier countrywide.",

  // --- NAP: keep identical everywhere ---
  phone: "+254758894644",
  phoneDisplay: "0758 894 644",
  email: "hello@yahyathobes.co.ke",

  address: {
    // Written the way you would say it aloud. Use this exact wording on your
    // Google Business Profile and every directory listing.
    street: "Safina Plaza, Shop G8, 7th Street, Eastleigh",
    locality: "Nairobi",
    region: "Nairobi County",
    postalCode: "00610",
    country: "KE",
  },

  // Shorter form for tight spaces like the footer.
  addressShort: "Safina Plaza G8, 7th Street, Eastleigh",

  // APPROXIMATE — 7th Street, Eastleigh. Replace with your exact shopfront:
  // open Google Maps, right-click the building, click the coordinates to copy.
  // Google uses this to decide who is "near" you, so precision is worth a minute.
  geo: { lat: -1.2801, lng: 36.8463 },

  // Google Maps link to your shop. Replace with your real Business Profile link.
  mapUrl: "https://maps.google.com/?q=Safina+Plaza+7th+Street+Eastleigh+Nairobi",

  // 24-hour times. Delete a day to show it as closed.
  hours: [
    { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday"], open: "09:00", close: "19:00" },
    { days: ["Friday"], open: "09:00", close: "12:30" },
    { days: ["Friday"], open: "14:30", close: "19:00" },
    { days: ["Sunday"], open: "10:00", close: "17:00" },
  ],

  // Fill these in as you create them. They tell Google these profiles are yours.
  socials: [
    // "https://www.instagram.com/yahyathobes",
    // "https://www.facebook.com/yahyathobes",
  ],

  areaServed: ["Nairobi", "Mombasa", "Kisumu", "Nakuru", "Eldoret", "Kenya"],
};

/** Structured data describing the shop itself. Google and AI answer engines
 *  read this to decide what you sell and where you are. */
export function businessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": `${SITE.url}/#shop`,
    name: SITE.name,
    description: SITE.description,
    url: SITE.url,
    telephone: SITE.phone,
    email: SITE.email,
    image: `${SITE.url}/thobes/hero.jpg`,
    priceRange: "KSh 6,500 – KSh 6,800",
    currenciesAccepted: "KES",
    paymentAccepted: "M-Pesa, Visa, Mastercard",
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.locality,
      addressRegion: SITE.address.region,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.lat,
      longitude: SITE.geo.lng,
    },
    openingHoursSpecification: SITE.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.open,
      closes: h.close,
    })),
    areaServed: SITE.areaServed.map((a) => ({ "@type": "Place", name: a })),
    ...(SITE.socials.length ? { sameAs: SITE.socials } : {}),
  };
}

/** Structured data for a single thobe, so it can appear as a rich result. */
export function productSchema(product, inStock) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${SITE.url}/product/${product.slug}#product`,
    name: product.name,
    description: product.note,
    sku: product.sku,
    image: product.images.map((i) => `${SITE.url}${i}`),
    color: product.colors[0].name,
    material: product.fabric,
    category: "Men's thobes",
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/product/${product.slug}`,
      priceCurrency: "KES",
      price: product.price,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE.url}/#shop` },
    },
    // No aggregateRating here on purpose. Marking up reviews you have not
    // received is a manual-action risk, and Google does check.
  };
}
