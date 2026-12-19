// Generates the sample product photos (WebP), hero image, share image and icons.
// Run from the project root:  node tools/generate-placeholders.js
// You do NOT need this once you upload real product photos.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { shoeSVG } = require('./shoe-art');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets/products');
const IMG = path.join(ROOT, 'assets/img');

// Art direction for each sample product colour: shape + palette.
const W = '#FFFFFF', CREAM = '#FFF3E0';
const ART = {
  'tk-001': { shape: 'sneaker', jade: { upper: '#00A86B', accent: '#FFFFFF', sole: W, lace: W, lining: '#FFB347' }, black: { upper: '#1E2B26', accent: '#FF7F50', sole: W, lace: W, lining: '#FF7F50' } },
  'tk-002': { shape: 'hightop', coral: { upper: '#FF7F50', accent: '#0B6E4F', sole: CREAM, lace: W, lining: '#FFB347' }, cream: { upper: '#F3E7D3', accent: '#00A86B', sole: W, lace: W, lining: '#FF7F50' } },
  'tk-003': { shape: 'sneaker', mango: { upper: '#FFB347', accent: '#FFFFFF', sole: W, lace: W, lining: '#FF7F50' } },
  'tk-004': { shape: 'formal', chestnut: { upper: '#7B4A2A', accent: '#7B4A2A', sole: '#3A2414', lace: '#2A1A10' }, black: { upper: '#1B1B1B', accent: '#1B1B1B', sole: '#2B2B2B', lace: '#111111' } },
  'tk-005': { shape: 'slide', jade: { upper: '#00A86B', accent: '#FFF8EE', sole: '#0B6E4F' }, black: { upper: '#222222', accent: '#FFB347', sole: '#3A3A3A' } },
  'tk-006': { shape: 'sandal', tan: { upper: '#C89B6D', accent: '#D4AF37', sole: '#F0E2CC' } },
  'tk-007': { shape: 'sneaker', black: { upper: '#1E2B26', accent: '#FFB347', sole: '#2E3B36', lace: '#FFB347', lining: '#FFB347' } },
  'tk-008': { shape: 'kids', sky: { upper: '#6EC6E8', accent: '#FFB347', sole: W, lace: W, lining: '#FF7F50' } },
  'tk-009': { shape: 'loafer', navy: { upper: '#2C3E66', accent: '#C89B6D', sole: '#3A2414' } },
  'tk-010': { shape: 'sneaker', white: { upper: '#F5F5F0', accent: '#00A86B', sole: '#F1E6C8', lace: '#E8E8E0', lining: '#00A86B' } },
  'tk-011': { shape: 'hightop', lilac: { upper: '#B9A3E3', accent: '#FFFFFF', sole: CREAM, lace: W, lining: '#FFB347' } },
  'tk-012': { shape: 'slide', coral: { upper: '#FF7F50', accent: '#FFF8EE', sole: '#FFB347' } }
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');

  // Render an SVG string into an image file via canvas (webp or png).
  async function render(svg, w, h, type, quality = 0.82) {
    const data = await page.evaluate(async ({ svg, w, h, type, quality }) => {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      return c.toDataURL(type, quality).split(',')[1];
    }, { svg, w, h, type, quality });
    return Buffer.from(data, 'base64');
  }

  // 1) Product photos (3 per colour)
  const dir = path.join(ROOT, 'data/products');
  const products = fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  let count = 0;
  for (const p of products) {
    for (const col of p.colours) {
      for (const [i, photo] of col.photos.entries()) {
        const [, tk, num, key] = path.basename(photo).match(/^(tk)-(\d+)-([a-z]+)-/) || [];
        const art = ART[`${tk}-${num}`];
        if (!art) continue;
        const palette = art[key];
        if (!palette) continue;
        const buf = await render(shoeSVG(art.shape, palette, i + 1, 800), 800, 800, 'image/webp');
        fs.writeFileSync(path.join(ROOT, photo), buf); count++;
      }
    }
  }
  console.log('product photos:', count);

  // 2) Hero shoe (transparent) + intro shoe
  const hero = shoeSVG('sneaker', ART['tk-001'].jade, 1, 900, true);
  fs.writeFileSync(path.join(IMG, 'hero-shoe.webp'), await render(hero, 900, 900, 'image/webp', 0.85));
  fs.writeFileSync(path.join(IMG, 'intro-shoe.svg'), shoeSVG('sneaker', { upper: '#00A86B', accent: '#FFFFFF', sole: '#FFFFFF', lace: '#FFFFFF', lining: '#FFB347' }, 1, 400, true).replace(/\s+/g, ' '));

  // 3) Category tiles
  const cats = { men: ['sneaker', ART['tk-007'].black], women: ['hightop', ART['tk-011'].lilac], unisex: ['hightop', ART['tk-002'].coral], kids: ['kids', ART['tk-008'].sky] };
  for (const [k, [shape, pal]] of Object.entries(cats)) {
    fs.writeFileSync(path.join(IMG, `cat-${k}.webp`), await render(shoeSVG(shape, pal, 1, 600, true), 600, 600, 'image/webp'));
  }

  // 4) Icons
  const mark = fs.readFileSync(path.join(IMG, 'logo-mark.svg'), 'utf8');
  fs.writeFileSync(path.join(IMG, 'apple-touch-icon.png'), await render(mark, 180, 180, 'image/png'));
  fs.writeFileSync(path.join(IMG, 'favicon-32.png'), await render(mark, 32, 32, 'image/png'));
  fs.writeFileSync(path.join(IMG, 'icon-512.png'), await render(mark, 512, 512, 'image/png'));

  // 5) Open Graph share image 1200x630 (rendered as a real page so fonts load)
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await og.setContent(`<html><head><style>
    body{margin:0;width:1200px;height:630px;background:linear-gradient(120deg,#0B6E4F 0%,#00A86B 45%,#FF7F50 85%,#FFB347 100%);font-family:'Arial Black',Arial,sans-serif;color:#FFF8EE;display:flex;align-items:center;overflow:hidden}
    .t{padding-left:80px;width:560px}.m{width:120px;height:120px}h1{font-size:64px;margin:24px 0 8px;letter-spacing:1px}p{font:600 30px Arial,sans-serif;margin:0;opacity:.95}
    .s{position:absolute;right:-40px;top:30px;width:640px;filter:drop-shadow(0 30px 30px rgba(0,0,0,.25))}</style></head>
    <body><div class="t"><div class="m">${mark}</div><h1>THRIFTKULTURE</h1><p>Premium footwear · Order on WhatsApp</p></div>
    <img class="s" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(hero)}"></body></html>`);
  await og.screenshot({ path: path.join(IMG, 'og-image.jpg'), type: 'jpeg', quality: 85 });

  await browser.close();
  console.log('done');
})();
