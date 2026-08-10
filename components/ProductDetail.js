"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart, shillings } from "./CartProvider";
import { SIZES, MEASUREMENTS, LOW_STOCK, stockFor, siblings } from "@/lib/products";

export default function ProductDetail({ product }) {
  const { add } = useCart();

  const firstAvailable = SIZES.find((s) => stockFor(product, s) > 0) ?? SIZES[2];
  const [size, setSize] = useState(firstAvailable);
  const [qty, setQty] = useState(1);
  const [broken, setBroken] = useState(false);
  const [added, setAdded] = useState(false);

  const color = product.colors[0].name;
  const available = stockFor(product, size);
  const m = MEASUREMENTS[size];
  const others = siblings(product);

  function addToBasket() {
    add({ slug: product.slug, name: product.name, price: product.price, size, color, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="detail">
      <div
        className="mosaic"
        data-single={product.images.length < 2}
        style={{ "--fit": product.fit || "cover" }}
      >
        {product.images.map((src, i) => (
          <div className="mosaic__cell" key={src}>
            {!broken ? (
              <img
                src={src}
                alt={`${product.name}, ${product.cut} cut in ${product.fabric} — view ${i + 1}`}
                onError={() => setBroken(true)}
              />
            ) : (
              <div className="card__placeholder">
                <span className="card__cut">{product.cut}</span>
                <span className="eyebrow">{product.fabric}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="detail__panel">
        <Link href="/#rail" className="detail__crumb">
          ← All thobes
        </Link>

        <h1 className="detail__title">{product.name}</h1>
        <p className="detail__price">KSh {shillings(product.price)}</p>

        <div className="detail__rule" />

        {others.length > 0 && (
          <div className="field" style={{ marginTop: 0 }}>
            <div className="field__label">
              <span className="label">
                Colour <b>{color}</b>
              </span>
            </div>
            <div className="swatches">
              <span
                className="swatch"
                aria-current="true"
                title={color}
                style={{ background: product.colors[0].hex }}
              />
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/product/${other.slug}`}
                  className="swatch"
                  title={other.colors[0].name}
                  aria-label={other.colors[0].name}
                  style={{ background: other.colors[0].hex }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="field">
          <div className="field__label">
            <span className="label">
              Length <b>{size}″</b>
            </span>
            <span className="label" style={{ marginLeft: "auto" }}>
              {available === 0
                ? "Sold out"
                : available <= LOW_STOCK
                  ? `Only ${available} left`
                  : "In stock"}
            </span>
          </div>

          <div className="sizes">
            {SIZES.map((s) => {
              const out = stockFor(product, s) === 0;
              return (
                <button
                  key={s}
                  type="button"
                  className="size"
                  aria-pressed={size === s}
                  disabled={out}
                  title={out ? `${s}″ sold out` : `${s}″`}
                  onClick={() => setSize(s)}
                >
                  {s}″
                </button>
              );
            })}
          </div>

          {m && (
            <p className="label" style={{ marginTop: "0.75rem" }}>
              At {size}″ — chest {m.chest}″, shoulder {m.shoulder}″, sleeve {m.sleeve}″
            </p>
          )}
        </div>

        <div className="buyrow">
          <div className="stepper">
            <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One fewer">
              −
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => setQty(Math.min(available, qty + 1))}
              disabled={qty >= available}
              aria-label="One more"
            >
              +
            </button>
          </div>

          <button type="button" className="btn" onClick={addToBasket} disabled={available === 0}>
            {available === 0 ? "Sold out in this length" : added ? "Added to basket" : "Add to basket"}
          </button>
        </div>

        {added && (
          <Link href="/checkout" className="linkish">
            Go to checkout
          </Link>
        )}

        <p className="detail__note">{product.note}</p>

        <dl className="specsheet">
          <div className="specsheet__row">
            <dt>Code</dt>
            <dd>{product.sku}</dd>
          </div>
          <div className="specsheet__row">
            <dt>Cut</dt>
            <dd>{product.cut}</dd>
          </div>
          <div className="specsheet__row">
            <dt>Fabric</dt>
            <dd>{product.fabric}</dd>
          </div>
          <div className="specsheet__row">
            <dt>Weight</dt>
            <dd>{product.weight}</dd>
          </div>
          <div className="specsheet__row">
            <dt>Care</dt>
            <dd style={{ textAlign: "right", maxWidth: "22ch" }}>{product.care}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
