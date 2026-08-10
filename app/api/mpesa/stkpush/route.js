import { NextResponse } from "next/server";
import { priceOrder } from "@/lib/products";
import { createOrder, updateOrder } from "@/lib/orders";
import { stkPush, normalizePhone, isValidPhone } from "@/lib/mpesa";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "That does not look like a Kenyan mobile number. Try 07XX XXX XXX." },
        { status: 400 }
      );
    }

    const name = String(body.name || "").trim();
    if (name.length < 2) {
      return NextResponse.json({ error: "Add the name for this order." }, { status: 400 });
    }

    // Priced server-side from the catalogue, not from the browser.
    const priced = priceOrder(body.items, body.delivery);

    if (!priced.lines.length) {
      return NextResponse.json({ error: "Your basket is empty." }, { status: 400 });
    }

    // Stock is checked here, not in the browser. Two people can be buying the
    // last thobe at the same moment.
    if (priced.problems.length) {
      return NextResponse.json({ error: priced.problems.join(" ") }, { status: 409 });
    }

    const order = await createOrder({
      ...priced,
      name,
      phone,
      address: String(body.address || "").trim().slice(0, 300),
      method: "mpesa",
    });

    try {
      const push = await stkPush({
        amount: order.total,
        phone,
        reference: order.ref,
        description: "Yahya Thobes",
      });

      await updateOrder(order.ref, {
        checkoutRequestId: push.checkoutRequestId,
        merchantRequestId: push.merchantRequestId,
      });

      return NextResponse.json({ ref: order.ref, message: push.customerMessage });
    } catch (err) {
      await updateOrder(order.ref, { status: "failed", reason: err.message });
      return NextResponse.json({ error: err.message, ref: order.ref }, { status: 502 });
    }
  } catch (err) {
    console.error("STK push failed:", err);
    return NextResponse.json(
      { error: "We could not reach M-Pesa. Try again in a moment." },
      { status: 500 }
    );
  }
}
