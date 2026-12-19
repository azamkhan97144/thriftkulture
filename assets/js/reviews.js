/* Reviews page: lists the real customer reviews added in the admin (data/reviews.json) */
import { ready, getReviews, reviewCard, $ } from './core.js';

(async () => {
  await ready;
  const reviews = await getReviews();
  if (!reviews.length) { $('#reviews-empty').hidden = false; return; }

  const avg = reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length;
  const full = Math.round(avg);
  const summary = $('#reviews-summary');
  summary.innerHTML = `
    <div class="reviews-summary__score">${avg.toFixed(1)}</div>
    <div><div class="stars" aria-label="${avg.toFixed(1)} out of 5 stars">${'★'.repeat(full)}<span class="stars__off" aria-hidden="true">${'★'.repeat(5 - full)}</span></div>
    <p>From ${reviews.length} customer review${reviews.length === 1 ? '' : 's'}</p></div>`;
  summary.hidden = false;
  summary.parentElement.classList.add('has-summary');
  $('#reviews-list').innerHTML = (reviews.some(r => r.sample) ? '<p class="sample-note">Preview only: these are sample reviews that show how this page will look. Your real customer reviews from the admin replace them on the live website.</p>' : '') + reviews.map(reviewCard).join('');
})();
