import Link from "next/link";
import Rail from "@/components/Rail";
import Reveal from "@/components/Reveal";
import { PRODUCTS, DELIVERY } from "@/lib/products";

export default function Home() {
  const from = Math.min(...PRODUCTS.map((p) => p.price));

  return (
    <>
      <section className="hero">
        <img
          src="/thobes/hero.jpg"
          alt="The Emirati kandura in grey, white, cream and navy"
          fetchPriority="high"
        />
        <div className="hero__scrim" />
        <div className="hero__inner">
          <h1 className="display hero__title">Emirati kanduras, Nairobi</h1>
          <p className="hero__sub">
            Japanese Nida-M in five colours, from KSh{" "}
            {new Intl.NumberFormat("en-KE").format(from)}
          </p>
          <Link href="#rail" className="btn-outline">
            Shop now
          </Link>
        </div>
      </section>

      <section id="rail" className="wrap">
        <div className="section-head">
          <h2>Thobes in stock</h2>
          <Link href="#sizing">Sizing guide</Link>
        </div>
      </section>

      <Reveal>
        <Rail products={PRODUCTS} />
      </Reveal>

      <Reveal>
        <section id="sizing" className="note-band wrap">
          <div className="note-band__grid">
            <h2>How thobe sizing works</h2>
            <div>
              <p>
                A thobe is sold by its length in inches, from the top of your
                shoulder to where you want the hem to sit. Measure that, round up
                to the nearest even number, and that is your size.
              </p>
              <p>
                If you fall between two, take the longer one. A thobe that skims
                the shoe looks right; one that floats above the ankle does not.
              </p>
              <p>
                Every product page carries the full chest, shoulder and sleeve
                measurements for the length you pick.
              </p>
            </div>
          </div>
        </section>
      </Reveal>

      <div className="wrap">
        <dl className="trust">
          <div className="trust__item">
            <dt>Payment</dt>
            <dd>M-Pesa or card</dd>
          </div>
          <div className="trust__item">
            <dt>Nairobi</dt>
            <dd>Next-day delivery</dd>
          </div>
          <div className="trust__item">
            <dt>Countrywide</dt>
            <dd>KSh {DELIVERY.upcountry.fee} by courier</dd>
          </div>
          <div className="trust__item">
            <dt>Collection</dt>
            <dd>Same day, Eastleigh</dd>
          </div>
        </dl>
      </div>
    </>
  );
}
