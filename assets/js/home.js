/* Home page: fills New Arrivals, Best Sellers, reviews and the Instagram grid */
import { ready, getProducts, getReviews, reviewCard, renderCards, skeletonCards, $, esc, SIZES } from './core.js';

const reviewsEl = $('#home-reviews'), newEl = $('#new-arrivals'), bestEl = $('#best-sellers'), instaEl = $('#insta-grid'), sizeEl = $('#home-sizes');

newEl.innerHTML = skeletonCards(4);
bestEl.innerHTML = skeletonCards(4);

// Quick size picker → shop filtered by size
sizeEl.innerHTML = SIZES.map(s => `<a href="/shop.html?size=${s}" aria-label="Shop UK size ${s}">${s}</a>`).join('');

(async () => {
  const settings = await ready;
  const products = await getProducts();
  const inStock = products.filter(p => !p.soldOut);

  // New & featured: products ticked "Featured" in admin first, then "New", then newest
  const newest = [...inStock].sort((a, b) => (!!b.featured - !!a.featured) || (b.isNew - a.isNew) || String(b.dateAdded).localeCompare(String(a.dateAdded))).slice(0, 4);
  renderCards(newEl, newest);

  // Best sellers: products ticked "Best seller" in admin first, then by sales count
  renderCards(bestEl, [...inStock].sort((a, b) => (!!b.bestSeller - !!a.bestSeller) || (b.sold || 0) - (a.sold || 0)).slice(0, 4));

  // Instagram/social grid (uses product photos until you add real posts)
  const insta = settings.social?.instagram || settings.social?.tiktok || '#';
  instaEl.innerHTML = products.slice(0, 6).map(p =>
    `<a href="${esc(insta)}" target="_blank" rel="noopener" aria-label="View ${esc(p.name)} on our social page"><img src="${esc(p.colours[0].photos[2] || p.image)}" alt="" loading="lazy" width="400" height="400"></a>`
  ).join('');

  // Customer reviews: ones ticked "Show on home page" first, then the newest
  const reviews = await getReviews();
  const top = [...reviews].sort((a, b) => (!!b.featured - !!a.featured) || String(b.date).localeCompare(String(a.date))).slice(0, 3);
  if (top.length) reviewsEl.innerHTML = top.map(reviewCard).join('');
  else reviewsEl.hidden = true;
})();
