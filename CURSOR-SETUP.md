# Running Yahya Thobes in Cursor

Written for someone who has never opened a code editor. Do these in order.
Nothing here can break your computer.

---

## Step 1 — Unzip the folder

Unzip `yahya-thobes.zip` somewhere you'll find again. Your Documents folder is
fine. Your Downloads folder is not — you'll delete it by accident one day.

You should end up with a folder called `yahya-thobes` containing folders named
`app`, `components`, `lib`, and `public`.

---

## Step 2 — Install Node.js

Go to **nodejs.org** and download the **LTS** version. Run the installer and click
through it. Nothing to configure.

This is the engine that runs the shop. Without it nothing else works.

---

## Step 3 — Install Cursor

Go to **cursor.com**, download, install, open it. Sign up for the free tier — it's
enough to get going.

---

## Step 4 — Open the project

In Cursor: **File → Open Folder**, then pick the `yahya-thobes` folder.

Pick the folder itself, not a file inside it, and not the folder that contains it.
If the left sidebar shows `app`, `components`, `lib`, `public`, `package.json`,
you've got it right.

---

## Step 5 — Open the terminal

Press **Ctrl + `** (backtick — the key above Tab, left of the number 1).
On Mac: **Cmd + `**. Or use **Terminal → New Terminal** from the top menu.

A panel opens at the bottom. This is where you type commands. It should already
be pointed at your project folder.

---

## Step 6 — Install the shop's dependencies

In that terminal, type this and press Enter:

```bash
npm install
```

Wait. It downloads a few hundred files and takes a minute or two on decent
internet. Warnings in yellow are normal. Red text saying `ERR!` is not — if you
see that, jump to Step 11.

---

## Step 7 — Create your settings file

In the terminal:

**Mac or Linux:**
```bash
cp .env.example .env.local
```

**Windows:**
```bash
copy .env.example .env.local
```

Now `.env.local` appears in the sidebar. Click it. This is where your payment
credentials live. It already has Safaricom's public test values filled in, so you
can test today.

---

## Step 8 — Start it

```bash
npm run dev
```

You'll see `Ready in 2s` and a local address. Ctrl+click `http://localhost:3000`
or paste it into your browser.

The shop loads. Tiles show cut names on fabric swatches because you haven't added
photos yet — that's expected.

**Leave this terminal running.** The shop is live only while it's going. To stop
it, press Ctrl+C in that terminal.

To make a second terminal for other commands, click the **+** icon in the terminal
panel rather than stopping this one.

---

## Step 9 — Let Safaricom reach you

M-Pesa can't call back to `localhost`. You need a temporary public address.

1. Sign up free at **ngrok.com** and follow their two-line setup.
2. Open a **second** terminal (the + icon) and run:

```bash
ngrok http 3000
```

3. It prints a line starting `Forwarding` with a URL like
   `https://a1b2-41-90-x-x.ngrok-free.app`. Copy that URL.
4. Open `.env.local` in Cursor and paste it in:

```
PUBLIC_BASE_URL=https://a1b2-41-90-x-x.ngrok-free.app
```

5. Save with **Ctrl+S** (**Cmd+S** on Mac).
6. Go back to the first terminal, press **Ctrl+C**, then run `npm run dev` again.

> The app reads `.env.local` only when it starts. Every time you edit that file,
> you must restart. This catches everyone at least once.

---

## Step 10 — Get your Safaricom test keys

1. Go to **developer.safaricom.co.ke** and create an account.
2. Create an app and tick **Lipa Na M-Pesa Sandbox**.
3. Copy the **Consumer Key** and **Consumer Secret** into `.env.local`.
4. Save, restart the app.

Now add a thobe to the basket and check out. Watch the terminal — you'll see the
request go to Safaricom and the callback come back.

---

## Step 11 — When something goes wrong

This is what Cursor is actually for.

1. In the terminal, select the error text and copy it.
2. Press **Ctrl + I** (**Cmd + I** on Mac) to open the Agent.
3. Paste the error and add: *"This happened when I ran npm run dev. Fix it."*

The Agent can read your files, run commands, and fix things itself. Let it. If it
asks permission to run a command, read the command first, then approve.

If it proposes changes across several files, there's an **Accept all** button.
Before accepting anything you don't understand, ask it: *"Explain what you just
changed in plain English."*

---

## Making changes without writing code

Press **Ctrl+I** / **Cmd+I** and describe what you want. Real examples for this
project:

> Add a new thobe to lib/products.js called "Emirati Sand" — Emirati cut,
> Japanese Nida-M fabric, KSh 6,800, colours sand, stone and white.

> Update the opening hours in `@lib/site.js` — we now close at 8pm on Saturdays.

> Nairobi delivery should now cost 350 shillings instead of 300.

> Add sizes 64 and 66 to the length ruler.

> The M-Pesa prompt never arrives on my phone. Check my setup and tell me what's
> wrong.

Type **@** in the chat to point it at a specific file — `@lib/products.js` is far
more reliable than "the products file."

Press **Shift + Tab** to switch between modes. **Plan** makes it explain before
touching anything, which is the safer default while you're learning.

---

## Two rules about your credentials

**Never paste live payment keys into the Cursor chat.** Chat contents go to a model
provider. Sandbox keys are harmless; live ones are not. Put them in `.env.local`
and refer to the file by name instead.

**Never commit `.env.local` to GitHub.** The `.gitignore` file already prevents
this. Don't remove that line.

To be extra safe, create a file called `.cursorignore` in the project folder
containing one line:

```
.env.local
```

That keeps the file out of the AI's reach entirely.

---

## What next

Once the sandbox flow works end to end, go back to **README.md** and read Part 4
onwards — that covers switching to live Safaricom credentials, the Paybill vs Till
settings that trip most people up, and putting the shop on a real domain.
