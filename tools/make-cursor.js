/* Builds the simple boot cursor images (assets/img/cursor-boot.png and @2x)
   from the golden boot drawing. Run once: node tools/make-cursor.js (needs Playwright). */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 27">
<defs><linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#E0B24A"/><stop offset="1" stop-color="#8A5A12"/></linearGradient></defs>
<g stroke="#0b0905" stroke-linejoin="round">
<path d="M7 22.5l.6 3h2.8l.6-3M12.5 22.5l.6 3h2.8l.6-3M23.5 22.5l.6 3h2.8l.6-3M29.5 22.5l.6 3h2.8l.6-3" fill="url(#g)" stroke-width="1"/>
<path d="M3 20.5h33.5c1.2 0 1.6 2.5 0 2.5H4.2c-1.4 0-1.8-2.5-1.2-2.5z" fill="#0b0905" stroke-width="1"/>
<path d="M4 6.5C6 5 9 5 11.5 8L18 10.2C24 11 30 13 34.5 16.2 38.5 18.5 38.3 21 35.5 21H4.5C2.6 21 2 18 2.6 14.5 3 11 3 8 4 6.5z" fill="url(#g)" stroke-width="1.3"/>
<path d="M13.6 10.4l1.2-2.2M16.6 11.3l1.2-2.2M19.6 12l1.2-2.1M22.6 12.6l1.2-2" fill="none" stroke-width="1.3" stroke-linecap="round"/>
<path d="M5 17.5C12 18.5 22 16 30 17.5" fill="none" stroke-width="1" stroke-linecap="round"/></g>
<path d="M5 9.5C5.5 8 7.5 7.4 9.5 8.8" fill="none" stroke="#FFF8DC" stroke-width=".9" stroke-linecap="round" opacity=".8"/></svg>`;
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage();
  const out = await pg.evaluate(async (svg) => {
    const img = new Image(); img.src = 'data:image/svg+xml;base64,' + btoa(svg); await img.decode();
    const draw = (S) => {
      const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
      const k = S / 32;
      // toe (svg ~38,19) ends at the top-left corner: mirror, tilt toe up, keep it inside the 32px box
      x.translate(4 * k, 4 * k); x.rotate(40 * Math.PI / 180); x.scale(-1, 1);
      const w = 30 * k, h = w * 27 / 40;
      x.translate(-w * 38 / 40, -h * 18.5 / 27);
      x.drawImage(img, 0, 0, w, h);
      return c.toDataURL('image/png');
    };
    return [draw(32), draw(64)];
  }, svg);
  const dir = path.join(__dirname, '..', 'assets', 'img');
  fs.writeFileSync(path.join(dir, 'cursor-boot.png'), Buffer.from(out[0].split(',')[1], 'base64'));
  fs.writeFileSync(path.join(dir, 'cursor-boot@2x.png'), Buffer.from(out[1].split(',')[1], 'base64'));
  await b.close(); console.log('cursor images written');
})();
