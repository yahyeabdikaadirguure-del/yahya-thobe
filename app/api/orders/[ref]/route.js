import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/orders";
import { queryStkStatus } from "@/lib/mpesa";

export const dynamic = "force-dynamic";

// The checkout page polls this while the customer is entering their PIN.
export async function GET(_request, { params }) {
  const { ref } = await params;
  const order = await getOrder(ref);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  let current = order;

  // If the callback has not landed after 15 seconds, ask Safaricom directly.
  // Callbacks do get dropped, and a customer staring at a spinner will leave.
  const age = Date.now() - new Date(order.createdAt).getTime();

  if (current.status === "pending" && current.checkoutRequestId && age > 15_000) {
    try {
      const q = await queryStkStatus(current.checkoutRequestId);
      const code = q.ResultCode !== undefined ? Number(q.ResultCode) : null;

      if (code === 0) {
        current = await updateOrder(ref, {
          status: "paid",
          paidAt: new Date().toISOString(),
          reason: "Confirmed by status query",
        });
      } else if (code !== null && code !== 1032 && q.errorCode !== "500.001.1001") {
        // 1032 is "still waiting for the customer". Anything else is a real end state.
        current = await updateOrder(ref, {
          status: "failed",
          reason: q.ResultDesc || "Payment did not complete",
        });
      }
    } catch {
      // Query is best-effort. Keep polling; the callback may still arrive.
    }
  }

  // Give up on anything left hanging past three minutes.
  if (current.status === "pending" && age > 180_000) {
    current = await updateOrder(ref, {
      status: "failed",
      reason: "No response from the phone",
    });
  }

  return NextResponse.json({
    ref: current.ref,
    status: current.status,
    total: current.total,
    receipt: current.receipt || null,
    reason: current.reason || null,
  });
}
