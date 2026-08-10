"use client";

import Link from "next/link";
import { useState } from "react";
import { shillings } from "./CartProvider";
import { totalStock } from "@/lib/products";

function Stars({ rating }) {
  return (
    <span className="stars" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(rating) ? "star star--on" : "star"}>
          ★
        </span>
      ))}
    </span>
  );
}

export default function ProductCard({ product }) {
  const [broken, setBroken] = useState(false);
  const [saved, setSaved] = useState(false);
  const soldOut = totalStock(product) === 0;
  const badge = soldOut ? "Sold out" : product.badge;

  return (
    <article className="card">
      <div className="card__frame" style={{ "--fit": product.fit || "cover" }}>
        {badge && <span className={soldOut ? "badge badge--out" : "badge"}>{badge}</span>}

        <Link href={`/product/${product.slug}`} className="card__link" aria-label={product.name}>
          {!broken ? (
            <img
              src={product.images[0]}
              alt={`${product.name} — ${product.fabric} ${product.cut} thobe from Yahya Thobes, Nairobi`}
              onError={() => setBroken(true)}
              loading="lazy"
            />
          ) : (
            <div className="card__placeholder">
              <span className="card__cut">{product.cut}</span>
              <span className="eyebrow">{product.fabric}</span>
            </div>
          )}
        </Link>

        <button
          type="button"
          className="wish"
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          onClick={() => setSaved(!saved)}
        >
          {saved ? "♥" : "♡"}
        </button>

        {!soldOut && (
          <Link
            href={`/product/${product.slug}`}
            className="quick-add"
            aria-label={`Choose a length for ${product.name}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7h14l-1 12H6L5 7z" strokeLinejoin="round" />
              <path d="M12 10.5v5M9.5 13h5" strokeLinecap="round" />
            </svg>
          </Link>
        )}
      </div>

      <Link href={`/product/${product.slug}`} className="card__body">
        <h3 className="card__name">{product.name}</h3>

        {product.rating ? (
          <p className="card__rating">
            <Stars rating={product.rating} />
            <span className="card__reviews">({product.reviews})</span>
          </p>
        ) : null}

        <p className="price price--lg">KSh {shillings(product.price)}</p>
      </Link>
    </article>
  );
}
