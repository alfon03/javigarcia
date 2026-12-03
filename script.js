'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// Show a Material Symbol only when the font actually resolves that ligature.
// Otherwise keep the SVG visible; no raw icon names can overflow the layout.
if (document.fonts) {
  const names = [...new Set($$('.mi-glyph').map(e => e.textContent.trim()))];
  document.fonts.load('22px "Material Symbols Rounded"', names.join(' ')).then(f => {
    if (!f.some(x => x.status === 'loaded')) return;
    const probe = document.createElement('span');
    Object.assign(probe.style, { position: 'fixed', visibility: 'hidden', pointerEvents: 'none', whiteSpace: 'nowrap', fontFamily: '"Material Symbols Rounded"', fontSize: '24px', fontWeight: '400', letterSpacing: 'normal', lineHeight: '1', width: 'max-content' });
    document.body.appendChild(probe);
    const supported = new Set();
    for (const name of names) { probe.textContent = name; probe.style.fontFeatureSettings = '"liga" 1'; const glyphWidth = probe.getBoundingClientRect().width; probe.style.fontFeatureSettings = '"liga" 0'; const textWidth = probe.getBoundingClientRect().width; if (glyphWidth >= 12 && glyphWidth <= 27 && textWidth > glyphWidth + 2) supported.add(name); }
    probe.remove();
    $$('.mi-glyph').forEach(e => { if (supported.has(e.textContent.trim())) e.parentElement.classList.add('mi-ready'); });
  }).catch(() => { });
}
const toggle = $('.nav-toggle'), nav = $('#nav');
function closeNav() { if (!nav || !toggle) return; nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menú'); }
if (toggle && nav) { toggle.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }); $$('#nav a').forEach(a => a.addEventListener('click', closeNav)); document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNav() }); const links = $$('#nav a[href^="#"]'); if ('IntersectionObserver' in window) { const obs = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id)); }) }, { rootMargin: '-20% 0px -65% 0px' }); links.forEach(a => { const el = $(a.hash); if (el) obs.observe(el); }); } }
$$('.filter').forEach(b => b.addEventListener('click', () => { $$('.filter').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); }); $$('.food-card').forEach(card => card.hidden = b.dataset.filter !== 'all' && card.dataset.category !== b.dataset.filter); }));
const track = $('#review-track'), prev = $('#prev-review'), next = $('#next-review');
if (track && prev && next) { const reviewStep = () => track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0); const updateReview = () => { prev.disabled = track.scrollLeft < 2; next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 3; }; prev.addEventListener('click', () => track.scrollBy({ left: -reviewStep(), behavior: 'smooth' })); next.addEventListener('click', () => track.scrollBy({ left: reviewStep(), behavior: 'smooth' })); track.addEventListener('scroll', updateReview, { passive: true }); window.addEventListener('resize', updateReview); updateReview(); }
const photos = $$('.gallery-item'), lightbox = $('#lightbox'), lightImg = $('#lightbox-image'), caption = $('#lightbox-caption');
let photoIndex = 0, lastFocus = null;
function showPhoto(i) { photoIndex = (i + photos.length) % photos.length; const p = photos[photoIndex]; if (lightImg) lightImg.src = p.dataset.image; if (lightImg) lightImg.alt = p.dataset.caption; if (caption) caption.textContent = `${photoIndex + 1} / ${photos.length} · ${p.dataset.caption}`; }
if (photos.length && lightbox && lightImg && caption) { photos.forEach((p, i) => p.addEventListener('click', () => { lastFocus = p; showPhoto(i); lightbox.showModal(); document.body.classList.add('no-scroll'); $('.close-light')?.focus(); })); $('.close-light')?.addEventListener('click', () => lightbox.close()); $('.photo-prev')?.addEventListener('click', () => showPhoto(photoIndex - 1)); $('.photo-next')?.addEventListener('click', () => showPhoto(photoIndex + 1)); lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); }); lightbox.addEventListener('close', () => { document.body.classList.remove('no-scroll'); lastFocus?.focus(); }); lightbox.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') showPhoto(photoIndex - 1); if (e.key === 'ArrowRight') showPhoto(photoIndex + 1); }); }
const privacy = $('#privacy'), privacyOpen = $('#privacy-open'), privacyClose = $('.privacy-close');
if (privacy && privacyOpen && privacyClose) { privacyOpen.addEventListener('click', () => privacy.showModal()); privacyClose.addEventListener('click', () => privacy.close()); privacy.addEventListener('click', e => { if (e.target === privacy) privacy.close(); }); }
try { const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Madrid' }).format(new Date())); $$('[data-days]').forEach(x => { if (x.dataset.days.split(',').includes(String(day))) x.classList.add('today'); }); } catch (e) { }
const yearEl = $('#year'); if (yearEl) yearEl.textContent = new Date().getFullYear();

// Carta: selección por categorías, sin buscador.
const menuFilters = $$('.menu-filter'), menuCards = $$('.carta-card');
function setMenu(category) { $('.carta-grid').classList.toggle('single-category', category !== 'all'); menuCards.forEach(card => { card.hidden = category !== 'all' && card.dataset.menuCategory !== category; }); }
menuFilters.forEach(b => b.addEventListener('click', () => { menuFilters.forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); }); setMenu(b.dataset.menuFilter); })); setMenu('all');

// Final accessibility refinements.
document.addEventListener('pointerdown', e => { if (nav?.classList.contains('open') && !e.target.closest('.header')) closeNav(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.activeElement?.closest('#nav') && matchMedia('(max-width:900px)').matches) toggle?.focus(); });
window.matchMedia('(min-width:901px)').addEventListener('change', e => { if (e.matches) closeNav(); });
