# Builds a self-contained preview copy (relative paths) into preview-build/.
# Only used to show the site inside a Claude preview page; not needed for hosting.
import json, os, re, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'preview-build')
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(os.path.join(ROOT, 'assets'), os.path.join(OUT, 'assets'))
os.makedirs(os.path.join(OUT, 'data'))
for f in ['products.json', 'settings.json', 'reviews.json']:
    shutil.copy(os.path.join(ROOT, 'data', f), os.path.join(OUT, 'data', f))

# Preview only: 10 clearly tagged SAMPLE reviews so the reviews layout can be seen.
# They are never written to the real site's data/reviews.json.
SAMPLES = [
  ("Customer A.", "Lahore", 5, "Got my boots in 3 days. Condition was exactly like the photos, studs barely used. Played my first match in them on Sunday.", "Jade Runner Low", "2026-12-17", "assets/products/tk-001-black-2.webp"),
  ("Customer B.", "Karachi", 5, "Was nervous about paying in advance, but they sent tracking the same day and kept me updated on WhatsApp. Shoes arrived well packed.", "Night Shift Runner", "2026-12-16", None),
  ("Customer C.", "Islamabad", 4, "Good pair for the price. A small mark on the heel that was already mentioned in the description, so no surprises.", "Heritage Oxford", "2026-12-15", None),
  ("Customer D.", "Faisalabad", 5, "Size guide was spot on. Ordered UK 8 and the fit is perfect.", "Sunrise High Top", "2026-12-14", "assets/products/tk-002-coral-1.webp"),
  ("Customer E.", "Multan", 5, "Quick replies on WhatsApp. Asked for extra photos before ordering and they sent them within minutes.", "Mango Court Classic", "2026-12-12", None),
  ("Customer F.", "Peshawar", 4, "Delivery took 5 days to my area but the shoes were clean and smelled fresh. Will order again.", "Weekend Loafer", "2026-12-10", None),
  ("Customer G.", "Rawalpindi", 5, "Bought slides for my brother. He loves them. Packaging felt premium.", "Cloud Slide", "2026-12-08", None),
  ("Customer H.", "Hyderabad", 5, "Exchanged for a bigger size without any hassle. Honest people.", "Pastel Dream High", "2026-12-06", None),
  ("Customer I.", "Sialkot", 5, "Football boots in really good shape. Better than buying new at double the price.", "Vintage Court '92", "2026-12-04", "assets/products/tk-010-white-1.webp"),
  ("Customer J.", "Quetta", 4, "Took a while to reach Quetta but they kept me informed. Shoes as described.", "Coastline Sandal", "2026-12-02", None),
]
samples = [{"id": f"sample-{i+1}", "name": n, "city": c, "rating": r, "text": t, "product": p, "date": d, "photo": ph, "verified": False, "featured": i < 3, "sample": True}
           for i, (n, c, r, t, p, d, ph) in enumerate(SAMPLES)]
json.dump({"_note": "PREVIEW ONLY sample reviews", "reviews": samples}, open(os.path.join(OUT, 'data/reviews.json'), 'w'), indent=1, ensure_ascii=False)

ABS = re.compile(r'''(["'`(]|, )/(?=assets/|data/|p/|[a-z0-9-]+\.html)''')
def rel(t):
    t = ABS.sub(r'\1', t)
    return t.replace('href="/"', 'href="index.html"').replace('from "assets/', 'from "./assets/')

pages = [f for f in os.listdir(ROOT) if f.endswith('.html')]
for f in pages:
    html = rel(open(os.path.join(ROOT, f)).read())
    if f == 'index.html':
        html = html.replace('</title>', '</title>\n  <meta name="claude:search" content="Preview of the THRIFTKULTURE footwear store website, a premium sneaker shop in jade green and sunrise coral. Browse shoes, filter by UK size, open a product and place an order that opens WhatsApp. Looks like a modern streetwear e-commerce site.">', 1)
    open(os.path.join(OUT, f), 'w').write(html)

products = json.load(open(os.path.join(ROOT, 'data/products.json')))['products']
tpl = open(os.path.join(OUT, 'product.html')).read()
for p in products:
    open(os.path.join(OUT, f"p-{p['id']}.html"), 'w').write(tpl.replace('<body', f'<body data-product-id="{p["id"]}"', 1))

for dirpath, _, files in os.walk(os.path.join(OUT, 'assets/js')):
    for f in files:
        fp = os.path.join(dirpath, f); t = rel(open(fp).read())
        t = t.replace("p.url = `p/${encodeURIComponent(p.id)}.html`;", "p.url = `p-${encodeURIComponent(p.id)}.html`;")
        t = t.replace("['/', 'Home']", "['index.html', 'Home']")
        t = t.replace("const active = href.replace(/\\.html$/, '') === here;",
                      "const file = location.pathname.split('/').pop() || 'index.html';\n          const active = href === file;")
        open(fp, 'w').write(t)
# Stylesheet lives in assets/css/, so /assets/img/x becomes ../img/x
css = os.path.join(OUT, 'assets/css/style.css')
t = open(css).read().replace('url(/assets/', 'url(../')
open(css, 'w').write(t)
print('preview built:', len(os.listdir(OUT)), 'entries')
