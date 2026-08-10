import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { getProduct, PRODUCTS, totalStock } from "@/lib/products";
import { SITE, productSchema } from "@/lib/site";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Not found" };

  // Titles carry the location, because that is what people actually search for.
  const title = `${product.name} — ${product.fabric} thobe, Nairobi`;
  const description = `${product.note} Sizes ${52}″–${62}″, KSh ${product.price.toLocaleString("en-KE")}. Pay by M-Pesa or card. Collect in Eastleigh or get it delivered.`;

  return {
    title,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `${SITE.url}/product/${product.slug}`,
      images: product.images.map((i) => ({ url: i })),
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema(product, totalStock(product) > 0)),
        }}
      />
      <ProductDetail product={product} />
    </>
  );
}
