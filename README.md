# THRIFTKULTURE: Website & Admin Guide

A fast, mobile-first shoe store. Customers browse, filter by UK size, and order through a short form that opens **WhatsApp (0330 7167113)** with the order pre-filled. There are no customer accounts and no cart. You manage everything from a private **admin panel at `/admin`**.

---

## 1. What's in the box

| Path | What it is |
|---|---|
| `index.html`, `shop.html`, `product.html`, `size-guide.html`, `about.html`, `faq.html`, `delivery.html`, `returns.html`, `privacy.html`, `contact.html`, `404.html` | The pages |
| `admin/` | The admin panel (login, products, settings) |
| `data/products/*.json` | **One file per product** (the admin edits these) |
| `data/settings.json` | Announcement bar, delivery charges, contact details, social links, analytics IDs |
| `data/products.json`, `p/*.html`, `sitemap.xml` | **Auto-generated.** Don't edit; they're rebuilt on every save |
| `assets/products/` | Product photos |
| `assets/img/` | Logo, favicon, hero image, social share image |
| `assets/css/style.css` | All styling. The colour palette (charcoal grey, light green, logo gold) is at the very top |
| `assets/js/` | `core.js` (header, footer, search, shared helpers), `shop.js`, `product.js` (gallery + order flow), `home.js` |
| `tools/build-data.js` | The build step that publishes your products |
| `api/whatsapp.mjs`, `api/_lib/bot.mjs` | The WhatsApp AI assistant (see section 10). Does nothing until you add its keys |

---

## 2. Publish the site (free, about 15 minutes)

The site lives in a **GitHub repository** and is hosted by **Netlify**. Every time you save in the admin, Netlify rebuilds and the change is live within about a minute.

1. The code is already in your private GitHub repository: **https://github.com/azamkhan97144/thriftkulture**.
2. `admin/config.yml` is already set to `repo: azamkhan97144/thriftkulture`.
3. **Create a free Netlify account** at netlify.com and choose *Add new site → Import an existing project → GitHub* → pick `thriftkulture`. Netlify reads `netlify.toml` automatically (build command `node tools/build-data.js`, publish directory `.`). Click **Deploy**.
4. Your site is live at `something.netlify.app`.

### Connect your domain (e.g. thriftkulture.pk)
1. Buy the domain (a `.pk` domain comes from PKNIC or a reseller).
2. In Netlify: *Domain management → Add a domain* → enter `thriftkulture.pk`.
3. At your domain registrar, set the DNS records Netlify shows you (usually an `A` record to Netlify's IP and a `CNAME` for `www`). HTTPS is added automatically.
4. Update `siteUrl` in **Admin → Store settings** if your domain is different.

> **Vercel instead?** It also works (`vercel.json` is included). The admin's "Sign in with GitHub" button needs Netlify's free login service, though. On Vercel, use "Sign in with token" (see below) or set up the free [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth).

---

## 3. Admin panel: log in

Go to **`https://thriftkulture.pk/admin`**. Customers never see this page. It's hidden from Google and has no links pointing to it.

**Option A: Sign in with GitHub (recommended, one-time setup)**
1. On GitHub: *Settings → Developer settings → OAuth Apps → New OAuth App*
   - Homepage URL: `https://thriftkulture.pk`
   - Authorization callback URL: `https://api.netlify.com/auth/done`
2. Copy the **Client ID** and generate a **Client secret**.
3. In Netlify: *Site configuration → Access & security → OAuth → Install provider → GitHub*, then paste both.
4. Now the **Sign in with GitHub** button on `/admin` works, on your phone too.

**Option B: Sign in with token (no setup)**
GitHub → *Settings → Developer settings → Personal access tokens → Fine-grained → Generate*. Give access only to the `thriftkulture` repository, with **Contents: Read and write**. Paste the token on the `/admin` login screen.

**Security:** only GitHub accounts with write access to your repository can save anything. Turn on two-factor authentication on your GitHub account. To give a staff member access, add them as a collaborator on the repository. To remove access, remove them.

---

## 4. Managing products (from phone or computer)

Open **Admin → Products**.

| Task | How |
|---|---|
| **Add** a shoe | *New Product*, fill in the form, then **Save** |
| **Edit** | Tap the product, change it, then **Save** |
| **Duplicate** (e.g. same model, new colour) | Open a product, use the **⋮ menu → Duplicate**, change the name, then **Save** |
| **Delete** | Open the product, then **⋮ menu → Delete** |
| **Hide without deleting** | Tick **Hide from website** |
| **Mark whole product sold out** | Tick **Mark whole product as SOLD OUT** (it stays visible with an "Ask on WhatsApp" button) |
| **Stock per size** | Fill the **UK 4.5 – UK 11** boxes. `0` = shown greyed-out and crossed. When all are 0 the product shows "Sold Out" automatically |
| **Photos** | In *Colours & photos*, add photos (drag & drop or pick from your phone gallery). **Drag to reorder: the first photo is the main one**, and the second shows when a customer hovers over the card |
| **Colours** | Add one entry per colour, each with its own photos. Customers see swatches and the photos switch per colour. Optional per-colour stock if colours differ |
| **Badges** | *New*, *Sale*, *Few Left*. "Sale -X%" appears automatically when you set an **Old price**, and "Few Left" when 3 or fewer pairs remain |
| **Home page** | Tick **Featured** to show it in *New arrivals*, or **Best seller** for *Best sellers* |
| **Condition** | Like New / Excellent / Good (every pair is pre-loved), plus a note describing any wear |

**Photos are automatically converted to WebP, compressed, and centre-cropped to a 1000×1000 square (about 60–100 KB each, quick on mobile data)** when you upload, so you can upload straight from your phone camera.

**Photo guideline:** square (1:1), at least 1000×1000 px, a plain light background, and the same angle and lighting for every product. Suggested set per colour: side view, angled view, close-up detail, sole.

After you press **Save**, the change goes live within about **1 minute** (Netlify rebuilds the site). Refresh the website to see it.

---

## 5. Prices, delivery charges, announcement bar

**Admin → Store settings → Announcement, delivery & contact**

- **Announcement bar text**: the dark strip at the top (leave empty to hide it)
- **Delivery charge** (Rs.): currently **0 = free delivery all over Pakistan**. If you ever add a charge, you can also set **Free delivery above** (Rs.). The order form total, product pages, FAQ and delivery policy all update automatically
- **Delivery time**, **exchange window**, WhatsApp number, phone, email, location, business hours
- **Social links** (Instagram / Facebook / TikTok)
- **Analytics**: paste your **Google Analytics 4 ID** (`G-XXXXXXX`) and/or **Meta Pixel ID**. Tracked events: product views, "Order Now" clicks, orders placed (with value), WhatsApp clicks and searches

---

## 6. Backups

- **Every save is a version in GitHub.** On github.com, open a file and click **History** to see or restore any past version, including deleted products.
- **Full backup:** on your repository page, click **Code → Download ZIP** (do this monthly). That contains every product, photo and setting.
- Netlify also keeps every past deploy. *Deploys → pick an older one → Publish deploy* rolls the whole site back instantly.

---

## 7. Editing without the admin (optional)

Products are plain JSON files in `data/products/`. Copy one, rename it (the file name becomes the web address, e.g. `blue-runner.json` → `/p/blue-runner.html`), edit it and commit. Run `node tools/build-data.js` to regenerate the merged data if you're previewing locally.

**Preview on your computer:** install Node.js, then in this folder run:
```bash
npm start
```
and open http://localhost:3000. Pages must be opened through a local server, not by double-clicking the HTML files.

---

## 8. Features at a glance

- **Built for phones and slow internet**: no intro screen, no animations, no downloaded fonts (it uses the phone's own fonts) and no blur effects, so it runs smoothly on older and budget phones. Pages open straight away. On a slow 3G connection, a first visit is usable in about 3.5 seconds (before: 7–10 s) and downloads about half as much. Phones skip the second "hover" photo on product cards, the home page uses a small 29 KB logo, and tracking scripts load only after the page is shown. Photos and logos stay cached on the phone for 30 days, so repeat visits are near-instant.
- **Simple boot cursor** on computers: a small golden boot image (2 KB) drawn by the browser itself, so it never lags. The tip of the toe is the click point. It switches to the normal text cursor in form fields and is not used on phones. To change it, replace `assets/img/cursor-boot.png` (32×32) and `cursor-boot@2x.png` (64×64), or rebuild them with `node tools/make-cursor.js`.
- **Size filter** (multi-select UK 4.5–11) plus category, type, brand, colour, condition, price range, sort and instant search. Filters stay in the URL, so **Back** keeps them. Mobile gets a slide-up panel.
- **Product page**: gallery with thumbnails, hover zoom, full-screen swipeable lightbox, optional video, colour and size selectors (sold-out sizes crossed out), quantity limited to stock, size-guide popup, specs, sharing (WhatsApp / Facebook / copy link), related and recently viewed.
- **Order flow**: pre-filled form, Pakistani phone validation (03XXXXXXXXX), delivery total, advance-payment notice and checkbox, unique order ID (`TK-YYYYMMDD-XXXX`), double-submit protection, a WhatsApp redirect, and a thank-you screen with "Open WhatsApp again".
- **SEO**: unique titles and descriptions, Open Graph previews per product (`/p/<product>.html`), Product / FAQ / Store structured data, sitemap, robots.txt and favicons.

---

## 9. Things to replace before launch

- [ ] Real product photos and products (the 12 samples use illustrated placeholder shoes)
- [x] Your logo is in place: `assets/img/logo.webp` (full crest: hero, about), `logo-mark.webp` / `logo-mark-sm.webp` (round version: header, footer), `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png` and the share image `og-image.jpg`. To change it later, replace these files with the same names and sizes.
- [ ] Delivery (currently free all over Pakistan), delivery time, exchange days
- [ ] Email, Instagram and Facebook links (TikTok is already set to @thriftkulture.pk)
- [ ] Your brand story (`about.html`).
- [ ] Policy wording in `delivery.html`, `returns.html`, `privacy.html`

---

## 10. WhatsApp AI assistant

An AI assistant (Claude, made by Anthropic) that answers customers on WhatsApp by itself, in English, Roman Urdu or Urdu. It:

- reads your live products, sizes, prices and settings from the website, so admin changes reach it within a minute;
- recommends pairs that are in stock, with links, and explains pre-loved condition, free delivery, advance payment and exchanges;
- takes orders (pair, size, name, phone, city, address), gives an order ID (`TK-YYYYMMDD-XXXX`) and sends the order to your own WhatsApp;
- **hands the chat to you** for payment screenshots, complaints, exchanges, unboxing videos, or anything it is unsure about. It never confirms a payment itself.

It uses the official **WhatsApp Business Platform** from Meta, so your number is not at risk of a ban. Code: `api/whatsapp.mjs` (receives messages) and `api/_lib/bot.mjs` (the assistant's rules, written in plain English in `systemPrompt()`).

### What it costs

- **WhatsApp:** replies to customers who message you first are currently free. Messages you start yourself (promotions) are charged by Meta.
- **AI:** roughly Rs. 5–10 per reply (an estimate; it depends on chat length and product count). You top up credit at console.anthropic.com and can set a monthly limit there.
- **Vercel and Upstash (chat memory):** free plans are enough.

### Set it up (about 1 hour, a computer is easier)

**1. A phone number for the bot.** Use a new SIM. A number used by the bot normally can't also be used in the regular WhatsApp app at the same time. Keep 0330 7167113 for yourself.

**2. Meta (WhatsApp Business Platform)**
1. Go to **developers.facebook.com** → **My Apps** → **Create App** → choose **Business**, and connect it to your Meta Business account (create one at business.facebook.com if asked).
2. Add the **WhatsApp** product. Under **WhatsApp → API Setup**, add the bot's phone number and verify it by SMS.
3. Copy the **Phone number ID** (a long number, not the phone number itself).
4. Make a permanent token: **business.facebook.com → Settings → Users → System users → Add** (Admin), then **Add assets** → your app (full control) → **Generate new token** with the permissions `whatsapp_business_messaging` and `whatsapp_business_management`. Copy it.
5. **App settings → Basic → App secret → Show.** Copy it.

**3. Claude API key.** At **console.anthropic.com**: sign up, add some credit under **Billing**, then **API keys → Create key**. Copy it.

**4. Chat memory.** In Vercel: your project → **Storage → Create → Upstash for Redis** (free) → connect it to the project. This adds the memory keys automatically. Without it the bot still works but forgets chats now and then.

**5. Vercel settings.** Your project → **Settings → Environment Variables**, add each one (all environments), then **Deployments → ⋯ → Redeploy**:

| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | the Claude key from step 3 |
| `WHATSAPP_TOKEN` | the permanent token from step 2.4 |
| `WHATSAPP_PHONE_NUMBER_ID` | the Phone number ID from step 2.3 |
| `WHATSAPP_APP_SECRET` | the App secret from step 2.5 |
| `WHATSAPP_VERIFY_TOKEN` | any password you make up, e.g. `tk-bot-2026` |
| `OWNER_WHATSAPP` | your own number for alerts and commands, e.g. `923307167113` |
| `PAYMENT_DETAILS` | optional: what the bot sends after an order, e.g. `JazzCash 0330 7167113 (Name) or Meezan Bank IBAN PK..`. Leave it out and the bot says a team member will send payment details |
| `SITE_URL` | optional: your site address, e.g. `https://thriftkulture.pk` once you have a domain |

**6. Connect the webhook.** In Meta: **WhatsApp → Configuration → Webhook → Edit**:
- Callback URL: `https://thriftkulture.vercel.app/api/whatsapp`
- Verify token: the same password as `WHATSAPP_VERIFY_TOKEN`
- Tap **Verify and save**, then under **Webhook fields** subscribe to **messages**.

**7. Test.** From your own phone, send "Salam, football boots hain?" to the bot's number. It should answer within a few seconds.

### Talking to customers yourself

Alerts (new orders, hand-overs, and messages from customers you are handling) arrive on your own WhatsApp (`OWNER_WHATSAPP`), from the bot's number. Reply by sending commands **to the bot's number**:

- `#923001234567 Payment mil gayi, kal dispatch ho jayega` → sends that message to the customer. The bot then stays quiet with that customer for 12 hours.
- `#923001234567 bot` → the bot answers that customer again.
- Any other message → shows these commands.

WhatsApp only lets a business message someone who wrote to it in the last 24 hours. So send any message (e.g. "hi") to the bot's number once a day to keep your alerts coming.

### Limits

- It can't see photos or hear voice notes. It asks customers to type, and hands photos that look like payment proof to you.
- It only knows what is on the website and in its rules. To change how it talks or what it says about policies, edit `systemPrompt()` in `api/_lib/bot.mjs` (or ask your developer).
- Always check payments in your own bank or JazzCash app before dispatching.
