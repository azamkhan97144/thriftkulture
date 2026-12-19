# Builds a self-contained preview copy (relative paths) into preview-build/.
# Only used to show the site inside a Claude preview page; not needed for hosting.
import json, os, re, shutil
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'preview-build')
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(os.path.join(ROOT, 'assets'), os.path.join(OUT, 'assets'))
os.makedirs(os.path.join(OUT, 'data'))
for f in ['products.json', 'settings.json']:
    shutil.copy(os.path.join(ROOT, 'data', f), os.path.join(OUT, 'data', f))
s = json.load(open(os.path.join(OUT, 'data/settings.json')))
s['announcement'] = 'Preview with sample products and placeholder photos · Free delivery on orders above Rs. 10,000'
json.dump(s, open(os.path.join(OUT, 'data/settings.json'), 'w'), indent=2, ensure_ascii=False)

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
