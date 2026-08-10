import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/products";
import { createOrder, updateOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Card payments via IntaSend hosted checkout.
// The customer leaves your site, pays on IntaSend, and comes back to
// /order/[ref]. Verify the amount in IntaSend's dashboard before shipping —
// see the README for wiring up their webhook once you have live keys.
export async function POST(request) {
  try {
    const body = await request.json();
    const priced = priceOrder(body.items, body.delivery);

    if (!priced.lines.length) {
      return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });
    }

    // Stock is checked here, not in the browser. Two people can be buying the
    // last thobe at the same moment.
    if (priced.problems.length) {
      return NextResponse.json({ error: priced.problems.join(" ") }, { status: 409 });
    }

    const name = String(body.name || "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Add the name for this order." }, { status: 400 });
    }

    const publicKey = process.env.INTASEND_PUBLIC_KEY;
    if (!publicKey) {
      return NextResponse.json(
        { error: "Card payments are not switched on yet." },
        { status: 503 }
      );
    }

    const order = await createOrder({
      ...priced,
      name,
      phone: String(body.phone || "").trim(),
      email: String(body.email || "").trim(),
      address: String(body.address || "").trim().slice(0, 300),
      method: "card",
    });

    const base =
      process.env.INTASEND_ENV === "production"
        ? "https://payment.intasend.com"
        : "https://sandbox.intasend.com";

    const [firstName, ...rest] = name.split(" ");

    const res = await fetch(`${base}/api/v1/checkout/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        public_key: publicKey,
        currency: "KES",
        amount: order.total,
        first_name: firstName,
        last_name: rest.join(" ") || firstName,
        email: order.email || undefined,
        phone_number: order.phone || undefined,
        api_ref: order.ref,
        method: "CARD-PAYMENT",
        redirect_url: `${process.env.PUBLIC_BASE_URL}/order/${order.ref}`,
      }),
      cache: "no-store",
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.url) {
      await updateOrder(order.ref, { status: "failed", reason: "IntaSend rejected the checkout" });
      return NextResponse.json(
        { error: "Card payment could not start. Try M-Pesa instead." },
        { status: 502 }
      );
    }

    await updateOrder(order.ref, { intasendId: data.id || null });

    return NextResponse.json({ ref: order.ref, url: data.url });
  } catch (err) {
    console.error("Card checkout failed:", err);
    return NextResponse.json(
      { error: "Card payment could not start. Try M-Pesa instead." },
      { status: 500 }
    );
  }
}
