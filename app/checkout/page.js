"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart, shillings } from "@/components/CartProvider";
import { DELIVERY } from "@/lib/products";

export default function Checkout() {
  const { items, setQty, count, ready } = useCart();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [delivery, setDelivery] = useState("pickup");
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const fee = DELIVERY[delivery].fee;
  const total = subtotal + fee;

  const payload = () => ({
    items: items.map((i) => ({ slug: i.slug, size: i.size, color: i.color, qty: i.qty })),
    delivery,
    name,
    phone,
    email,
    address,
  });

  async function payWithMpesa() {
    setError("");
    setBusy("mpesa");
    try {
      const res = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment could not start.");
      router.push(`/order/${data.ref}`);
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  async function payWithCard() {
    setError("");
    setBusy("card");
    try {
      const res = await fetch("/api/card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Card payment could not start.");
      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  if (!ready) return null;

  if (count === 0) {
    return (
      <div className="wrap empty">
        <p className="eyebrow">Basket</p>
        <p style={{ marginTop: "1rem" }}>Nothing here yet.</p>
        <p style={{ marginTop: "1.5rem" }}>
          <Link href="/#rail" className="btn btn--ghost btn--auto">
            Browse the rail
          </Link>
        </p>
      </div>
    );
  }

  const canPay = name.trim().length > 1 && phone.replace(/\D/g, "").length >= 9;

  return (
    <div className="wrap checkout">
      <div>
        <p className="eyebrow">Checkout</p>
        <h1 className="display" style={{ fontSize: "clamp(1.75rem, 6vw, 2.75rem)", marginTop: "0.5rem" }}>
          Your order
        </h1>

        <div style={{ marginTop: "2rem" }}>
          {items.map((item, index) => (
            <div className="line" key={`${item.slug}-${item.size}-${item.color}`}>
              <div>
                <div className="line__name">{item.name}</div>
                <div className="line__meta">
                  {item.size}″ · {item.color} · KSh {shillings(item.price)}
                </div>
                <div style={{ marginTop: "0.5rem" }}>
                  <div className="qty">
                    <button onClick={() => setQty(index, item.qty - 1)} aria-label="One fewer">
                      –
                    </button>
                    <span>{item.qty}</span>
                    <button onClick={() => setQty(index, item.qty + 1)} aria-label="One more">
                      +
                    </button>
                  </div>
                </div>
              </div>
              <span className="price">{shillings(item.price * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="field">
          <span className="field-label">Getting it to you</span>
          <div className="delivery-opts">
            {Object.entries(DELIVERY).map(([key, opt]) => (
              <button
                key={key}
                type="button"
                className="delivery-opt"
                aria-pressed={delivery === key}
                onClick={() => setDelivery(key)}
              >
                <span>
                  <strong>{opt.label}</strong>
                  <br />
                  <span className="line__meta">{opt.detail}</span>
                </span>
                <span className="spec">{opt.fee ? `KSh ${shillings(opt.fee)}` : "Free"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="field stack">
          <div>
            <label className="field-label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Yahya Abdi"
              autoComplete="name"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="phone">
              M-Pesa number
            </label>
            <input
              id="phone"
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0712 345 678"
              inputMode="tel"
              autoComplete="tel"
            />
          </div>

          <div>
            <label className="field-label" htmlFor="email">
              Email <span style={{ textTransform: "none" }}>(for card payments)</span>
            </label>
            <input
              id="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              inputMode="email"
              autoComplete="email"
            />
          </div>

          {delivery !== "pickup" && (
            <div>
              <label className="field-label" htmlFor="address">
                Where to deliver
              </label>
              <textarea
                id="address"
                className="input"
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Estate, street, building, landmark"
              />
            </div>
          )}
        </div>
      </div>

      <aside className="summary">
        <p className="eyebrow">Total due</p>

        <div className="line" style={{ borderBottom: "1px solid var(--rule)" }}>
          <span>Thobes ({count})</span>
          <span className="spec">{shillings(subtotal)}</span>
        </div>
        <div className="line">
          <span>{DELIVERY[delivery].label}</span>
          <span className="spec">{fee ? shillings(fee) : "—"}</span>
        </div>

        <div className="total">
          <span className="eyebrow">KSh</span>
          <span className="total__value">{shillings(total)}</span>
        </div>

        {error && (
          <p className="notice" style={{ marginTop: "1rem" }}>
            {error}
          </p>
        )}

        <div style={{ marginTop: "1.25rem", display: "grid", gap: "0.6rem" }}>
          <button className="btn" onClick={payWithMpesa} disabled={!canPay || busy}>
            {busy === "mpesa" ? "Sending prompt…" : "Pay with M-Pesa"}
          </button>
          <button className="btn btn--ghost" onClick={payWithCard} disabled={!canPay || busy}>
            {busy === "card" ? "Opening…" : "Pay with card"}
          </button>
        </div>

        <p className="line__meta" style={{ marginTop: "0.9rem" }}>
          M-Pesa sends a PIN prompt to the number above. Keep the phone nearby.
        </p>
      </aside>
    </div>
  );
}
