// Safaricom Daraja API client.
// Handles OAuth, STK Push (M-Pesa Express) and status queries.

const BASE =
  process.env.MPESA_ENV === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

/**
 * Turns anything a Kenyan customer might type into the 2547XXXXXXXX form
 * Daraja requires. Handles 0712..., +254712..., 254712..., 712...
 */
export function normalizePhone(input) {
  const digits = String(input || "").replace(/\D/g, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  if (digits.length === 9) return "254" + digits;
  return digits;
}

/** Safaricom (07xx) and Airtel/Telkom-ported (01xx) mobile numbers. */
export function isValidPhone(msisdn) {
  return /^254[17]\d{8}$/.test(msisdn);
}

/**
 * Daraja expects the timestamp in East Africa Time, not UTC.
 * If your server runs in UTC (most do) and you use `new Date()` directly,
 * you will get "Invalid Timestamp" errors. This pins it to Africa/Nairobi.
 */
function timestamp() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .formatToParts(new Date())
    .reduce((acc, p) => ((acc[p.type] = p.value), acc), {});

  return `${parts.year}${parts.month}${parts.day}${parts.hour}${parts.minute}${parts.second}`;
}

// Tokens last an hour. Cache so we are not hitting Safaricom on every checkout.
let cachedToken = null;

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.value;
  }

  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;

  if (!key || !secret) {
    throw new Error(
      "MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET are missing from .env.local"
    );
  }

  const basic = Buffer.from(`${key}:${secret}`).toString("base64");

  const res = await fetch(
    `${BASE}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${basic}` }, cache: "no-store" }
  );

  const data = await res.json().catch(() => ({}));

  if (!res.ok || !data.access_token) {
    throw new Error(
      `Daraja rejected the credentials (${res.status}). ${
        data.errorMessage || "Check your Consumer Key and Secret."
      }`
    );
  }

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Number(data.expires_in || 3599) * 1000,
  };

  return cachedToken.value;
}

/**
 * Sends the PIN prompt to the customer's phone.
 *
 * Paybill vs Till matters here:
 *   Paybill  -> SHORTCODE and PARTY_B are both your paybill number
 *   Till     -> SHORTCODE is your Head Office number, PARTY_B is the till
 * Getting these backwards is the single most common STK Push failure.
 */
export async function stkPush({ amount, phone, reference, description }) {
  const token = await getAccessToken();
  const ts = timestamp();

  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  const partyB = process.env.MPESA_PARTY_B || shortcode;
  const type = process.env.MPESA_TRANSACTION_TYPE || "CustomerPayBillOnline";

  if (!shortcode || !passkey) {
    throw new Error("MPESA_SHORTCODE and MPESA_PASSKEY are missing from .env.local");
  }

  const password = Buffer.from(`${shortcode}${passkey}${ts}`).toString("base64");

  const payload = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: ts,
    TransactionType: type,
    // Daraja rejects decimals. Shillings only.
    Amount: Math.round(Number(amount)),
    PartyA: phone,
    PartyB: partyB,
    PhoneNumber: phone,
    CallBackURL: `${process.env.PUBLIC_BASE_URL}/api/mpesa/callback`,
    // Shows up on the customer's prompt and your statement. Max 12 chars.
    AccountReference: String(reference).slice(0, 12),
    TransactionDesc: String(description || "Payment").slice(0, 13),
  };

  const res = await fetch(`${BASE}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));

  if (data.ResponseCode !== "0") {
    throw new Error(
      data.errorMessage || data.CustomerMessage || "M-Pesa could not start the payment."
    );
  }

  return {
    checkoutRequestId: data.CheckoutRequestID,
    merchantRequestId: data.MerchantRequestID,
    customerMessage: data.CustomerMessage,
  };
}

/**
 * Fallback for when the callback never arrives — dropped webhook, server
 * restart, customer on a bad connection. Ask Safaricom directly.
 */
export async function queryStkStatus(checkoutRequestId) {
  const token = await getAccessToken();
  const ts = timestamp();
  const shortcode = process.env.MPESA_SHORTCODE;
  const password = Buffer.from(
    `${shortcode}${process.env.MPESA_PASSKEY}${ts}`
  ).toString("base64");

  const res = await fetch(`${BASE}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: ts,
      CheckoutRequestID: checkoutRequestId,
    }),
    cache: "no-store",
  });

  return res.json().catch(() => ({}));
}

/** Pulls the useful bits out of Daraja's nested callback shape. */
export function parseCallback(body) {
  const cb = body?.Body?.stkCallback;
  if (!cb) return null;

  const items = cb.CallbackMetadata?.Item || [];
  const get = (name) => items.find((i) => i.Name === name)?.Value;

  return {
    checkoutRequestId: cb.CheckoutRequestID,
    resultCode: Number(cb.ResultCode),
    resultDesc: cb.ResultDesc,
    receipt: get("MpesaReceiptNumber") || null,
    amount: get("Amount") || null,
    phone: get("PhoneNumber") ? String(get("PhoneNumber")) : null,
  };
}
