import { NextResponse } from "next/server";
import { parseCallback } from "@/lib/mpesa";
import { findByCheckoutId, updateOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

// Safaricom posts here when the customer enters their PIN, cancels, or times out.
// This URL must be reachable over HTTPS from the public internet — Safaricom
// cannot reach localhost. Use ngrok while developing.
export async function POST(request) {
  // Always acknowledge. If we return an error, Safaricom retries and you end up
  // processing the same payment repeatedly.
  const ack = NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });

  try {
    const result = parseCallback(await request.json());
    if (!result) return ack;

    const order = await findByCheckoutId(result.checkoutRequestId);
    if (!order) {
      console.warn("Callback for unknown order:", result.checkoutRequestId);
      return ack;
    }

    // Already settled — Safaricom sometimes delivers the same callback twice.
    if (order.status === "paid") return ack;

    if (result.resultCode === 0) {
      // Guard against an underpayment slipping through as a completed sale.
      const paid = Number(result.amount);
      if (paid && paid < order.total) {
        await updateOrder(order.ref, {
          status: "underpaid",
          receipt: result.receipt,
          amountPaid: paid,
          reason: `Paid KSh ${paid} of KSh ${order.total}`,
        });
        return ack;
      }

      await updateOrder(order.ref, {
        status: "paid",
        receipt: result.receipt,
        amountPaid: paid || order.total,
        paidAt: new Date().toISOString(),
      });

      // Hook your SMS or WhatsApp confirmation in here.
      console.log(`PAID ${order.ref} — ${result.receipt}`);
    } else {
      // 1032 = customer cancelled. 1037 = no response / phone unreachable.
      // 1 = insufficient balance.
      await updateOrder(order.ref, {
        status: "failed",
        reason: result.resultDesc,
        resultCode: result.resultCode,
      });
    }
  } catch (err) {
    console.error("Callback processing failed:", err);
  }

  return ack;
}
