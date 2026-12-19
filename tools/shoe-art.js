// Illustrated placeholder shoes (SVG). Used only to generate sample product images.
// Replace the generated .webp files with real photos when you have them.

function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = pct < 0 ? 0 : 255, p = Math.abs(pct) / 100;
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function laces(points, color) {
  return points.map(([x, y]) =>
    `<path d="M${x - 9} ${y - 5} L${x + 9} ${y + 5}" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`
  ).join('');
}

const SHAPES = {
  sneaker(c) {
    return `
    <path d="M40 262 L364 262 Q367 244 356 236 L48 240 Q38 246 40 262 Z" fill="${c.sole}"/>
    <path d="M38 266 Q36 294 62 295 L338 295 Q366 295 366 272 L364 262 L40 262 Z" fill="${shade(c.sole, -9)}"/>
    <path d="M52 252 L358 250" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 242 L52 178 Q54 156 74 152 L104 150 Q118 150 124 160 Q140 182 172 186 L236 190 Q290 198 330 216 Q358 228 358 240 Z" fill="${c.upper}"/>
    <path d="M290 200 Q330 212 352 228 Q358 236 357 241 L284 241 Q274 220 290 200 Z" fill="${shade(c.upper, 14)}"/>
    <path d="M48 242 L52 192 Q78 194 96 212 Q104 228 100 242 Z" fill="${c.accent}"/>
    <path d="M120 230 Q172 196 232 214 Q262 222 292 206 L288 222 Q258 238 228 230 Q172 216 126 240 Z" fill="${c.accent}"/>
    <path d="M120 160 Q124 130 150 130 L172 134 Q180 152 174 186 Q140 182 124 162 Z" fill="${shade(c.upper, -12)}"/>
    <path d="M56 162 Q70 150 100 152 Q114 154 120 164 Q102 160 82 162 Q66 164 56 174 Z" fill="${c.lining}"/>
    <rect x="44" y="150" width="11" height="28" rx="4" fill="${c.accent}"/>
    ${laces([[152, 180], [174, 186], [196, 190], [218, 193], [240, 196]], c.lace)}
    <path d="M56 236 L60 182 Q62 166 78 162" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="5 5" fill="none"/>
    <path d="M110 236 Q200 222 350 236" stroke="rgba(255,255,255,.3)" stroke-width="2" stroke-dasharray="5 5" fill="none"/>`;
  },
  kids(c) {
    return SHAPES.sneaker(c).replace(/<path d="M\d+ \d+ L\d+ \d+" stroke="[^"]+" stroke-width="5"[^>]*\/>/g, '') + `
    <rect x="140" y="170" width="70" height="18" rx="9" transform="rotate(12 175 179)" fill="${c.accent}"/>
    <rect x="186" y="182" width="66" height="18" rx="9" transform="rotate(12 219 191)" fill="${c.accent}"/>`;
  },
  hightop(c) {
    return `
    <path d="M40 262 L364 262 Q367 244 356 236 L48 240 Q38 246 40 262 Z" fill="${c.sole}"/>
    <path d="M38 266 Q36 294 62 295 L338 295 Q366 295 366 272 L364 262 L40 262 Z" fill="${shade(c.sole, -9)}"/>
    <path d="M52 252 L358 250" stroke="${c.accent}" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 242 L50 116 Q52 96 74 94 L112 94 Q126 96 128 110 Q134 160 172 184 L236 190 Q290 198 330 216 Q358 228 358 240 Z" fill="${c.upper}"/>
    <path d="M290 200 Q330 212 352 228 Q358 236 357 241 L284 241 Q274 220 290 200 Z" fill="${shade(c.upper, 14)}"/>
    <path d="M48 242 L50 180 Q80 186 100 210 Q108 228 104 242 Z" fill="${c.accent}"/>
    <path d="M124 228 Q176 196 236 214 Q264 222 292 206 L288 222 Q258 238 230 230 Q176 216 128 240 Z" fill="${c.accent}"/>
    <path d="M124 104 Q128 76 152 78 L170 82 Q178 120 176 186 Q140 170 130 120 Z" fill="${shade(c.upper, -12)}"/>
    <path d="M54 100 Q70 90 104 92 Q118 94 124 104 Q104 100 84 102 Q66 104 54 116 Z" fill="${c.lining}"/>
    <circle cx="84" cy="150" r="17" fill="${c.accent}"/>
    <text x="84" y="156" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="15" fill="${c.upper}" text-anchor="middle">TK</text>
    ${laces([[140, 118], [148, 138], [158, 156], [174, 172], [196, 182], [218, 188], [238, 192]], c.lace)}
    <path d="M56 236 L56 118 Q58 104 74 102" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="5 5" fill="none"/>`;
  },
  formal(c) {
    return `
    <path d="M44 264 L360 264 Q368 278 352 282 L124 284 L122 296 L62 296 L58 282 Q44 280 44 264 Z" fill="${c.sole}"/>
    <path d="M48 266 Q42 222 60 206 Q92 194 132 200 Q162 196 192 184 Q244 178 292 200 Q342 218 358 244 Q364 258 358 266 Z" fill="${c.upper}"/>
    <path d="M300 204 Q286 236 300 264" stroke="${shade(c.upper, -25)}" stroke-width="3" fill="none"/>
    <path d="M60 206 Q96 196 132 200 Q120 212 122 232 Q90 226 62 236 Z" fill="${shade(c.upper, -10)}"/>
    <path d="M170 192 Q200 182 232 190 Q216 206 186 208 Z" fill="${shade(c.upper, -22)}"/>
    ${laces([[188, 194], [204, 194], [220, 196]], c.lace)}
    <ellipse cx="318" cy="226" rx="30" ry="8" transform="rotate(22 318 226)" fill="#fff" opacity=".22"/>
    <path d="M52 258 L356 258" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="4 4"/>`;
  },
  loafer(c) {
    return `
    <path d="M44 264 L360 264 Q368 278 352 282 L124 284 L122 296 L62 296 L58 282 Q44 280 44 264 Z" fill="${c.sole}"/>
    <path d="M48 266 Q42 222 62 210 Q100 200 150 204 Q200 198 250 196 Q320 206 352 238 Q364 256 358 266 Z" fill="${c.upper}"/>
    <path d="M178 202 Q230 186 290 204 Q284 222 238 224 Q200 222 178 202 Z" fill="${shade(c.upper, 10)}"/>
    <rect x="196" y="204" width="70" height="14" rx="5" fill="${c.accent}"/>
    <rect x="222" y="207" width="18" height="8" rx="4" fill="${shade(c.upper, -30)}"/>
    <ellipse cx="320" cy="230" rx="26" ry="7" transform="rotate(22 320 230)" fill="#fff" opacity=".18"/>
    <path d="M52 258 L356 258" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="4 4"/>`;
  },
  slide(c) {
    return `
    <path d="M40 252 Q40 232 70 232 L330 232 Q366 232 366 256 L366 270 Q366 288 340 288 L66 288 Q40 288 40 270 Z" fill="${c.sole}"/>
    <path d="M44 246 Q60 238 80 238 L330 238 Q356 238 362 250" stroke="${shade(c.sole, 25)}" stroke-width="4" fill="none"/>
    <path d="M140 238 Q156 160 250 162 Q302 164 316 238 Z" fill="${c.upper}"/>
    <path d="M158 210 Q190 186 238 186 Q280 188 296 210 L300 226 Q260 206 230 206 Q190 208 156 228 Z" fill="${c.accent}"/>
    <text x="230" y="226" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="22" fill="${c.upper}" text-anchor="middle">TK</text>`;
  },
  sandal(c) {
    return `
    <path d="M40 256 Q40 242 66 242 L332 242 Q366 242 366 260 L366 270 Q366 284 340 284 L66 284 Q40 284 40 270 Z" fill="${c.sole}"/>
    <path d="M42 256 L364 256" stroke="${shade(c.sole, -20)}" stroke-width="3"/>
    <path d="M60 244 Q56 186 96 176 L112 176 Q130 190 128 244" stroke="${c.upper}" stroke-width="14" fill="none"/>
    <path d="M100 178 Q160 166 200 200" stroke="${c.upper}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <rect x="132" y="168" width="18" height="16" rx="3" fill="${c.accent}"/>
    <path d="M200 244 Q236 186 300 200 Q318 216 320 244" stroke="${c.upper}" stroke-width="16" fill="none"/>
    <path d="M236 244 Q262 212 300 222" stroke="${shade(c.upper, -15)}" stroke-width="12" fill="none"/>`;
  }
};

const BACKGROUNDS = [  // soft studio greys (match the site theme)
  ['#ffffff', '#e9ebe7'],
  ['#f7f9f7', '#e1e7e1'],
  ['#fbfbfa', '#e6e7e3']
];

/** Returns an SVG string. view 1 = side, 2 = angled, 3 = close-up detail. */
function shoeSVG(shape, c, view = 1, size = 800, transparent = false) {
  const [b1, b2] = BACKGROUNDS[(view - 1) % 3];
  let transform = '';
  if (view === 2) transform = 'translate(400 30) scale(-1 1) rotate(-9 200 220)';
  if (view === 3) transform = 'translate(-210 -170) scale(1.75)';
  const bg = transparent ? '' : `<defs><radialGradient id="bg" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></radialGradient></defs><rect width="400" height="400" fill="url(#bg)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 400 400">${bg}
    <g transform="translate(18 -14) scale(0.94)"><g transform="${transform}">
      <ellipse cx="204" cy="300" rx="168" ry="12" fill="rgba(30,43,38,.14)"/>
      ${SHAPES[shape](c)}
    </g></g></svg>`;
}

module.exports = { shoeSVG, shade };
