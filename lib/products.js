// The catalogue. This file is your admin panel — edit it to add, reprice or
// restock thobes. Everything is plain data; nothing here needs code knowledge.
//
// Prices are whole Kenyan shillings. Sizes are the thobe length in inches.
//
// Right now the shop stocks one cut, the Emirati kandura, in five colours.
// Each colour is its own listing so you can price and restock them separately.
// When the Saudi, Omani and Moroccan cuts arrive, add them here the same way.

export const SIZES = [52, 54, 56, 58, 60, 62];

// What each length actually measures, shown as a table on the product page.
export const MEASUREMENTS = {
  52: { chest: 44, shoulder: 17.0, sleeve: 22.5 },
  54: { chest: 46, shoulder: 17.5, sleeve: 23.0 },
  56: { chest: 48, shoulder: 18.0, sleeve: 23.5 },
  58: { chest: 50, shoulder: 18.5, sleeve: 24.0 },
  60: { chest: 52, shoulder: 19.0, sleeve: 24.5 },
  62: { chest: 54, shoulder: 19.5, sleeve: 25.0 },
};

export const DELIVERY = {
  pickup: { label: "Collect in Eastleigh", detail: "Ready same day", fee: 0 },
  nairobi: { label: "Nairobi delivery", detail: "Next day", fee: 300 },
  upcountry: { label: "Countrywide courier", detail: "2–4 days", fee: 500 },
};

// Show "only N left" at or below this number.
export const LOW_STOCK = 3;

// Shared across every Emirati listing, so you edit the wording in one place.
const EMIRATI = {
  cut: "Emirati",
  category: "Thobes",
  fabric: "Japanese Nida-M",
  weight: "Medium, matte finish",
  note: "Collarless round neckline with the tasselled farwala at the throat. Straight sleeves, no cuff buttons. Nida-M holds its shape through the day and resists creasing — it falls clean from the shoulder to the ankle.",
  care: "Machine wash cold, hang to dry, warm iron. Do not tumble dry.",
};

export const PRODUCTS = [
  {
    ...EMIRATI,
    sku: "YT-EMR-WHT",
    slug: "emirati-white",
    name: "Emirati Kandura — White",
    price: 6500,
    featured: true,
    badge: "Bestseller",
    rating: null,
    reviews: 0,
    images: ["/thobes/emirati-white.jpg"],
    swatch: "#f4f2ec",
    colors: [{ name: "White", hex: "#f4f2ec" }],
    stock: { 52: 4, 54: 6, 56: 8, 58: 5, 60: 2, 62: 0 },
  },
  {
    ...EMIRATI,
    sku: "YT-EMR-CRM",
    slug: "emirati-cream",
    name: "Emirati Kandura — Cream",
    price: 6500,
    featured: true,
    badge: null,
    rating: null,
    reviews: 0,
    images: ["/thobes/emirati-cream.jpg"],
    swatch: "#e9e0cc",
    colors: [{ name: "Cream", hex: "#e9e0cc" }],
    stock: { 52: 3, 54: 5, 56: 6, 58: 4, 60: 2, 62: 1 },
  },
  {
    ...EMIRATI,
    sku: "YT-EMR-GRY",
    slug: "emirati-grey",
    name: "Emirati Kandura — Grey",
    price: 6500,
    featured: false,
    badge: null,
    rating: null,
    reviews: 0,
    images: ["/thobes/emirati-grey.jpg"],
    swatch: "#a3a8ad",
    colors: [{ name: "Grey", hex: "#a3a8ad" }],
    stock: { 52: 2, 54: 4, 56: 5, 58: 4, 60: 2, 62: 0 },
  },
  {
    ...EMIRATI,
    sku: "YT-EMR-NVY",
    slug: "emirati-navy",
    name: "Emirati Kandura — Navy",
    price: 6800,
    featured: true,
    badge: "New",
    rating: null,
    reviews: 0,
    images: ["/thobes/emirati-navy.jpg"],
    swatch: "#26303f",
    colors: [{ name: "Navy", hex: "#26303f" }],
    stock: { 52: 2, 54: 3, 56: 4, 58: 3, 60: 1, 62: 0 },
  },
  {
    ...EMIRATI,
    sku: "YT-EMR-BLK",
    slug: "emirati-black",
    name: "Emirati Kandura — Black",
    price: 6800,
    featured: false,
    badge: null,
    rating: null,
    reviews: 0,
    // Only a close-up of the neckline exists for this one so far. `fit` tells
    // the tile to show the whole crop instead of filling the frame. Once you
    // have a full-length photo, swap the image and delete the fit line.
    images: ["/thobes/emirati-black.jpg"],
    fit: "contain",
    swatch: "#1c1c1e",
    colors: [{ name: "Black", hex: "#1c1c1e" }],
    stock: { 52: 1, 54: 3, 56: 4, 58: 3, 60: 2, 62: 0 },
  },
];

export function getProduct(slug) {
  return PRODUCTS.find((p) => p.slug === slug) || null;
}

/** The other colours of the same cut, for the links on a product page. */
export function siblings(product) {
  return PRODUCTS.filter((p) => p.cut === product.cut && p.slug !== product.slug);
}

export function stockFor(product, size) {
  return product?.stock?.[size] ?? 0;
}

export function totalStock(product) {
  return Object.values(product.stock || {}).reduce((a, b) => a + b, 0);
}

/**
 * Recalculates the total from the catalogue and checks stock, ignoring whatever
 * the browser claims. Never trust prices or availability sent from the client —
 * anyone can edit them before they reach you.
 *
 * A non-empty `problems` array means the order must not proceed.
 */
export function priceOrder(items, deliveryKey) {
  let subtotal = 0;
  const lines = [];
  const problems = [];
  const wanted = new Map();

  for (const item of items || []) {
    const product = getProduct(item.slug);
    if (!product) {
      problems.push("One of the items is no longer sold.");
      continue;
    }

    const size = SIZES.includes(Number(item.size)) ? Number(item.size) : SIZES[2];
    const color = product.colors[0].name;
    const qty = Math.max(1, Math.min(20, parseInt(item.qty, 10) || 1));

    const key = `${product.slug}:${size}`;
    wanted.set(key, (wanted.get(key) || 0) + qty);

    subtotal += product.price * qty;
    lines.push({
      sku: product.sku,
      slug: product.slug,
      name: product.name,
      price: product.price,
      qty,
      size,
      color,
    });
  }

  for (const [key, qty] of wanted) {
    const [slug, size] = key.split(":");
    const product = getProduct(slug);
    const have = stockFor(product, Number(size));
    if (qty > have) {
      problems.push(
        have === 0
          ? `${product.name} in ${size}″ is sold out.`
          : `Only ${have} left of ${product.name} in ${size}″.`
      );
    }
  }

  const delivery = DELIVERY[deliveryKey] ? deliveryKey : "pickup";
  const deliveryFee = DELIVERY[delivery].fee;

  return { lines, subtotal, delivery, deliveryFee, total: subtotal + deliveryFee, problems };
}
