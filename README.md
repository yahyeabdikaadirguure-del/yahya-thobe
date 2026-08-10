# Yahya Thobes — online shop

A Next.js storefront that takes M-Pesa payments through Safaricom's Daraja API and
card payments through IntaSend.

This guide assumes you don't write code. Follow it in order. Where something can
go wrong, I've said what the error looks like and what fixes it.

---

## What you need before starting

1. **Node.js 20 or newer** — download from nodejs.org, run the installer.
2. **A code editor** — VS Code is free and standard.
3. **An ngrok account** — free, at ngrok.com. This is how Safaricom reaches your
   laptop during testing.

---

## Part 1 — Get it running on your laptop

Open a terminal in this folder and run:

```bash
npm install
cp .env.example .env.local
```

Then start it:

```bash
npm run dev
```

Open http://localhost:3000. You'll see the shop with placeholder tiles instead of
photos — that's expected until you add images.

---

## Part 2 — Make Safaricom able to reach you

M-Pesa payments work like this: you ask Safaricom to prompt the customer's phone,
the customer types their PIN, and **Safaricom calls your server back** to say
whether it worked. That callback can't reach `localhost`, so you need a public
address.

In a second terminal:

```bash
ngrok http 3000
```

It prints a URL like `https://a1b2-41-90-x-x.ngrok-free.app`. Copy it into
`.env.local`:

```
PUBLIC_BASE_URL=https://a1b2-41-90-x-x.ngrok-free.app
```

Stop the dev server (Ctrl+C) and run `npm run dev` again. **The app only reads
`.env.local` at startup** — if you change it, you must restart.

> The ngrok URL changes every time you restart ngrok on a free plan. Update
> `.env.local` and restart the app each time.

---

## Part 3 — Test with Safaricom's sandbox

1. Go to developer.safaricom.co.ke and create an account.
2. Create an app, tick **Lipa Na M-Pesa Sandbox**.
3. Copy the **Consumer Key** and **Consumer Secret** into `.env.local`.

The other sandbox values are already filled in for you. Restart, add a thobe to
the basket, and check out using **any** Safaricom number — sandbox doesn't send a
real prompt, but you'll see the request succeed and the callback arrive in your
terminal.

**Sandbox test PIN is `1234`** if you use Safaricom's simulator.

### If it fails

| What you see | What's wrong |
|---|---|
| "Daraja rejected the credentials" | Consumer Key or Secret is wrong, or you copied a trailing space |
| "Invalid Timestamp" | Your computer's clock is wrong — sync it |
| Prompt sends but page waits forever | `PUBLIC_BASE_URL` is wrong, ngrok isn't running, or you didn't restart after editing `.env.local` |
| "Invalid Access Token" | You set `MPESA_ENV=production` but pasted sandbox keys |

---

## Part 4 — Going live

You need these in order. The paperwork is the slow part; budget four to six weeks.

1. **Registered business** — eCitizen BRS, about KSh 950 for a sole proprietorship.
2. **Business KRA PIN** — not your personal one.
3. **Paybill or Till** — apply at m-pesaforbusiness.co.ke.
4. **Daraja production access** — click **Go Live** on your app in the Daraja
   portal. You'll be asked for your shortcode, your test evidence, and business
   documents.

When your live credentials arrive, change `.env.local`:

```
MPESA_ENV=production
MPESA_CONSUMER_KEY=<live key>
MPESA_CONSUMER_SECRET=<live secret>
MPESA_PASSKEY=<live passkey from Safaricom>
```

### Paybill or Till — set these correctly

This is the most common reason live payments fail.

**If you have a Paybill:**
```
MPESA_SHORTCODE=<your paybill>
MPESA_PARTY_B=<your paybill>
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
```

**If you have a Till (Buy Goods):**
```
MPESA_SHORTCODE=<your HEAD OFFICE number>
MPESA_PARTY_B=<your till number>
MPESA_TRANSACTION_TYPE=CustomerBuyGoodsOnline
```

For a Till, the shortcode is **not** the number customers see. Safaricom gives you
a separate Head Office number — ask for it when your till is activated. Getting
these two swapped produces a vague "invalid request" that's hard to diagnose.

---

## Part 5 — Card payments

1. Sign up at intasend.com.
2. Copy your **publishable key** into `INTASEND_PUBLIC_KEY`.
3. Test in sandbox first (`INTASEND_ENV=sandbox`).
4. Switch to `production` once approved.

Card payments send the customer to IntaSend and back. Before you post a card
order, confirm the payment landed in your IntaSend dashboard — the return trip
alone isn't proof. When you're processing real volume, set up IntaSend's webhook
so this happens automatically; that's a small addition to `app/api/card/route.js`.

---

## Part 6 — Putting it online

**Use a host with a persistent disk: Railway, Render, or a VPS.**

Orders are stored in a JSON file (`.data/orders.json`). On serverless hosts like
Vercel that file is wiped between requests, so **paid orders would vanish**. If
you want to use Vercel, swap `lib/orders.js` for a real database first — every
other file stays the same.

On Railway or Render:
1. Push this folder to GitHub.
2. Create a new project from the repo.
3. Add every variable from `.env.example` in the host's settings panel.
4. Set `PUBLIC_BASE_URL` to your real domain, e.g. `https://yahyathobes.co.ke`.
5. Attach a persistent volume and set `DATA_DIR` to a path on it.

Then go back to the Daraja portal and update your callback URL to your real
domain. Safaricom will not reach an ngrok address that no longer exists.

---

## Running the shop day to day

**Add or change a thobe:** edit `lib/products.js`. Each entry has a name, price
in shillings, fabric, colours, and a slug (the bit in the web address). Change the
file, save, redeploy.

**Add photos:** put JPEGs in `public/thobes/` and make the filename match the
`image` line for that thobe. Until then the tile shows the cut name on a fabric
swatch, which looks intentional — no rush.

**See your orders:** open `.data/orders.json`. Each order has a reference like
`YT-K4M2P`, the customer's details, and the M-Pesa receipt code.

**Change delivery fees:** the `DELIVERY` block at the top of `lib/products.js`.

**Change your phone number, address or hours:** all of it lives in
`lib/site.js`. Nothing else needs touching — the footer, the page titles, the
sitemap and the data Google reads all follow from that one file.

---

## Things worth knowing

**Prices are recalculated on the server.** Whatever the browser claims a thobe
costs is ignored — `priceOrder()` in `lib/products.js` looks up the real price. If
it didn't, someone could edit the page and buy a thobe for one shilling.

**Underpayments are caught.** If M-Pesa reports less than the order total, the
order is marked `underpaid` rather than `paid`, so you don't ship it by mistake.

**Dropped callbacks are handled.** If Safaricom's callback never arrives, the app
asks Safaricom directly after 15 seconds. Orders left hanging past three minutes
are marked failed.

**Duplicate callbacks are ignored.** Safaricom sometimes sends the same one twice.

---

## When something breaks

The terminal running `npm run dev` prints the real error. Copy the whole message —
it almost always names the problem directly. `PAID YT-XXXXX` lines in that output
mean a payment completed successfully.
