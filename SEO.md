# Getting found on Google

What the code already does, and what only you can do.

---

## Already built in

- Page titles and descriptions that name Nairobi and Eastleigh
- `/sitemap.xml` and `/robots.txt`, generated automatically
- ClothingStore structured data — your address, hours, phone, payment methods
- Product structured data on every thobe, with live price and stock
- Open Graph images, so links look right when shared on WhatsApp
- Canonical URLs, descriptive alt text, one `<h1>` per page
- Checkout and order pages excluded from search results

All of it reads from `lib/site.js`. **Open that file first and replace the
placeholders** — the address, the phone number, the coordinates, the map link.
Everything else follows from it.

---

## Step 1 — Buy the domain

Nothing above matters while the site is on `localhost:3000`.

Get `yahyathobes.co.ke` from a KeNIC-accredited registrar (Truehost, Sasahost,
Kenya Web Experts). Roughly KSh 1,000–2,000 a year. A `.co.ke` also signals to
Google that you serve Kenya, which a `.com` does not.

Then deploy — see README Part 6 — and set `SITE.url` in `lib/site.js` to match.

---

## Step 2 — Google Business Profile

**This will bring you more customers than the website. Do it before anything
else on this list.** It is free, it takes an afternoon, and Google Business
Profile signals are rated the single biggest factor in local pack rankings —
ahead of on-page work and backlinks.

1. Go to business.google.com and claim "Yahya Thobes".
2. Primary category: **Clothing store**. Secondary: **Men's clothing store**.
3. Address and phone must match `lib/site.js` **character for character**.
   "Street" vs "St", or `0758 894 644` vs `+254 758 894 644`, is enough to
   weaken your ranking. The site uses **0758 894 644** — use that exact form
   everywhere, and write the address as
   **Safina Plaza, Shop G8, 7th Street, Eastleigh, Nairobi**.
4. Verify — usually a postcard or a video call.
5. Add every thobe under Products, with price and description. This section is
   widely neglected and it feeds Google's AI answers directly.
6. Photos: shopfront, interior, the rail, you behind the counter. Real faces
   signal a real business.
7. Post weekly. New stock, Eid offers, opening hours over Ramadan. Active
   profiles rank in the top three roughly 1.4x more often than dormant ones with
   identical star ratings.

---

## Step 3 — Reviews

Reviews are the second biggest factor. Aim for a steady trickle, not a burst —
twenty reviews in one week looks bought, and Google treats it that way.

Ask every satisfied customer at the counter. Print the QR code from your Business
Profile and stick it by the till. Reply to every review, including bad ones,
because the reply is public and future customers read it.

Do not buy reviews and do not write them yourself. It gets detected, and the
penalty is worse than having none.

---

## Step 4 — Be consistent everywhere

Every place your shop is listed — Facebook, Instagram bio, Jiji, BrighterMonday,
WhatsApp Business, any Kenyan directory — must show the **same** name, address
and phone as `lib/site.js`. Inconsistency is the most common quiet reason a
local business ranks below a competitor across the street.

---

## Step 5 — Search Console

Free, at search.google.com/search-console.

1. Add your domain, verify by DNS record.
2. Submit `https://yahyathobes.co.ke/sitemap.xml`.
3. Check it monthly. It tells you the actual phrases people used to find you —
   which is far more useful than guessing.

---

## What to aim for

Forget "number one for thobes". That belongs to global retailers with budgets
you do not want to compete with.

Realistic and worth far more:

- thobes Nairobi
- kandura Nairobi
- thobe shop Eastleigh
- Emirati thobe Kenya
- where to buy thobes in Nairobi
- thobes near me

These have fewer searches and far higher intent. Somebody typing "thobes
Eastleigh" is deciding where to walk to this afternoon.

---

## Later, when you have time

Write one page per topic people genuinely ask about, in your own words:

- How to measure yourself for a thobe
- Emirati vs Saudi vs Omani cuts, and how to choose
- Nida-M vs Korean fabric in Nairobi heat
- Caring for a white thobe

Each becomes a page that can rank on its own and gives you something to link
from your weekly Business Profile posts. Write them because a customer would
find them useful — pages written for search engines read like it, and neither
Google nor a customer is fooled.

---

## Timeline, honestly

- Weeks 1–2: Business Profile verified, site live, sitemap submitted
- Weeks 3–8: you start appearing for "thobes Eastleigh" and similar
- Months 3–6: with steady reviews and weekly posts, top three in the local pack
  for Nairobi thobe searches

Anyone promising faster is selling something.
