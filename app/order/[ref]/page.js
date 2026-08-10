"use client";

import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { useCart, shillings } from "@/components/CartProvider";
import { SITE } from "@/lib/site";

export default function OrderStatus({ params }) {
  const { ref } = use(params);
  const { clear } = useCart();
  const [order, setOrder] = useState(null);
  const cleared = useRef(false);

  useEffect(() => {
    let live = true;
    let timer;

    async function check() {
      try {
        const res = await fetch(`/api/orders/${ref}`, { cache: "no-store" });
        const data = await res.json();
        if (!live) return;

        setOrder(data);

        if (data.status === "paid" && !cleared.current) {
          cleared.current = true;
          clear();
        }

        if (data.status === "pending") timer = setTimeout(check, 3000);
      } catch {
        if (live) timer = setTimeout(check, 4000);
      }
    }

    check();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [ref, clear]);

  if (!order) {
    return (
      <div className="wrap status">
        <p className="eyebrow">Checking</p>
        <div className="stitch" />
      </div>
    );
  }

  if (order.error) {
    return (
      <div className="wrap status">
        <p className="eyebrow">Order {ref}</p>
        <h1 className="display status__title">Not found</h1>
        <p className="status__body">We have no record of this reference.</p>
        <p style={{ marginTop: "2rem" }}>
          <Link href="/" className="btn btn--ghost btn--auto">
            Back to the rail
          </Link>
        </p>
      </div>
    );
  }

  if (order.status === "pending") {
    return (
      <div className="wrap status">
        <p className="eyebrow">Order {order.ref}</p>
        <h1 className="display status__title">Check your phone</h1>
        <p className="status__body">
          Enter your M-Pesa PIN to pay KSh {shillings(order.total)}. This page updates
          on its own — leave it open.
        </p>
        <div className="stitch" />
        <p className="line__meta" style={{ marginTop: "1.5rem" }}>
          No prompt after a minute? Dial *334#, choose M-Pesa, and check your pending
          requests.
        </p>
      </div>
    );
  }

  if (order.status === "paid") {
    return (
      <div className="wrap status">
        <p className="eyebrow">Order {order.ref}</p>
        <h1 className="display status__title">Paid. Thank you.</h1>
        <p className="status__body">
          We are packing it now. You will get a message when it leaves the shop.
        </p>

        <dl className="receipt">
          <div className="specsheet__row">
            <dt>Reference</dt>
            <dd>{order.ref}</dd>
          </div>
          <div className="specsheet__row">
            <dt>M-Pesa code</dt>
            <dd>{order.receipt || "—"}</dd>
          </div>
          <div className="specsheet__row" style={{ borderBottom: 0 }}>
            <dt>Paid</dt>
            <dd>KSh {shillings(order.total)}</dd>
          </div>
        </dl>

        <p style={{ marginTop: "2rem" }}>
          <Link href="/" className="btn btn--ghost btn--auto">
            Keep shopping
          </Link>
        </p>
      </div>
    );
  }

  if (order.status === "underpaid") {
    return (
      <div className="wrap status">
        <p className="eyebrow">Order {order.ref}</p>
        <h1 className="display status__title">Part paid</h1>
        <p className="status__body">
          We received less than the total. Call the shop on{" "}
          <a href={`tel:${SITE.phone}`}>{SITE.phoneDisplay}</a> with reference{" "}
          {order.ref} and we will sort it out.
        </p>
      </div>
    );
  }

  return (
    <div className="wrap status">
      <p className="eyebrow">Order {order.ref}</p>
      <h1 className="display status__title">Payment did not go through</h1>
      <p className="status__body">
        {order.reason || "The prompt was cancelled or timed out."} Your basket is
        still here — try again.
      </p>
      <p style={{ marginTop: "2rem" }}>
        <Link href="/checkout" className="btn btn--auto">
          Back to checkout
        </Link>
      </p>
    </div>
  );
}
