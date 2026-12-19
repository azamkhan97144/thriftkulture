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

---

## 2. Publish the site (free, about 15 minutes)

The site lives in a **GitHub repository** and is hosted by **Netlify**. Every time you save in the admin, Netlify rebuilds and the change is live within about a minute.

1. **Create a free GitHub account** at github.com and a new repository called `thriftkulture`. Upload all of these files to it (on github.com: *Add file → Upload files*, drag the whole folder in).
2. Open `admin/config.yml` and change this line to your username:
   ```yaml
   repo: YOUR-GITHUB-USERNAME/thriftkulture
   ```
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

## 5b. Customer reviews

**Admin → Customer reviews → New Review**

- Add **only real reviews** that customers actually sent you, in their own words. Ask before showing their name; first name and last initial (e.g. "Ahmed R.") is common.
- Fields: name, city, stars (1–5), review text, which shoes they bought, date, and an optional **photo or WhatsApp screenshot**. Screenshots keep their full shape (they are not cropped). **Cover or crop out their phone number first.**
- **Bought from us** shows a "✓ Verified buyer" tag. **Show on home page** puts the review in the home page's top 3; otherwise the newest are shown. **Hide** takes it off the site without deleting it.
- Customers can send reviews easily: the **Reviews** page, the home page and the floating **★ Reviews** button (next to the WhatsApp button) lead to a **"Send your review on WhatsApp"** button that opens WhatsApp with a short ready-made form (name, city, shoes, stars, review, optional photo).
- Tip: a day or two after each delivery, send the customer the link to `/reviews.html` and ask how their pair arrived.
- Until the first review is added, the Reviews page shows a friendly "our first reviews are on their way" message, and the home page shows just the "Send your review" box.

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
- [ ] Your brand story (`about.html`). Add real customer reviews in the admin as they come in (see 5b)
- [ ] Policy wording in `delivery.html`, `returns.html`, `privacy.html`
- [ ] `admin/config.yml` → `repo:` (your GitHub username)
