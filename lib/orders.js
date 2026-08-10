// Order storage, kept deliberately simple: one JSON file on disk.
//
// This works on any host with a persistent disk (Railway, Render, a VPS).
// It does NOT work on serverless hosts like Vercel, where the filesystem is
// wiped between requests. See the README before you deploy.
//
// When you outgrow this, replace the four functions at the bottom with
// database calls. Nothing else in the app needs to change.

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const DIR = process.env.DATA_DIR || path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "orders.json");

// Serialises writes so two callbacks arriving at once cannot clobber each other.
let queue = Promise.resolve();

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeAll(data) {
  await fs.mkdir(DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, FILE); // atomic — never leaves a half-written file
}

function withLock(fn) {
  const run = queue.then(fn, fn);
  queue = run.catch(() => {});
  return run;
}

/** Short, readable, and safe to read aloud over the phone. */
export function newRef() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no I/O/0/1
  const bytes = crypto.randomBytes(5);
  let out = "";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `YT-${out}`;
}

export function createOrder(order) {
  return withLock(async () => {
    const all = await readAll();
    const ref = newRef();
    all[ref] = {
      ref,
      status: "pending",
      createdAt: new Date().toISOString(),
      ...order,
    };
    await writeAll(all);
    return all[ref];
  });
}

export function getOrder(ref) {
  return withLock(async () => (await readAll())[ref] || null);
}

export function updateOrder(ref, patch) {
  return withLock(async () => {
    const all = await readAll();
    if (!all[ref]) return null;
    all[ref] = { ...all[ref], ...patch, updatedAt: new Date().toISOString() };
    await writeAll(all);
    return all[ref];
  });
}

/** The callback only knows the CheckoutRequestID, not our reference. */
export function findByCheckoutId(checkoutRequestId) {
  return withLock(async () => {
    const all = await readAll();
    return (
      Object.values(all).find((o) => o.checkoutRequestId === checkoutRequestId) || null
    );
  });
}
