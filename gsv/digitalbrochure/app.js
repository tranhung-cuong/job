const menu = document.querySelector('#main-nav');
const menuButton = document.querySelector('#menu-toggle');
menuButton.addEventListener('click', () => {
  const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(expanded));
  menu.classList.toggle('is-open', expanded);
});
const searchButton = document.querySelector('#search-toggle');
const searchForm = document.querySelector('#search-form');
searchButton.addEventListener('click', () => {
  searchForm.hidden = !searchForm.hidden;
  searchButton.setAttribute('aria-expanded', String(!searchForm.hidden));
  if (!searchForm.hidden) document.querySelector('#search-input').focus();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  searchForm.hidden = true;
  searchButton.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  document.querySelector('.language').open = false;
});
document.querySelectorAll('[data-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    const visible = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(visible));
    document.querySelectorAll('[data-series="' + button.dataset.toggle + '"]').forEach(series => {
      series.classList.toggle('series-hidden', !visible);
      if (visible) revealSeries(series);
    });
  });
});
document.querySelector('#print-button')?.addEventListener('click', () => window.print());
document.querySelector('#back-top').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});

document.querySelectorAll('[data-storage-toggle]').forEach(checkbox => {
  checkbox.addEventListener('change', () => {
    const series = document.querySelector('[data-series="' + checkbox.dataset.storageToggle + '"]');
    series.classList.toggle('storage-hidden', !checkbox.checked);
    if (checkbox.checked) revealSeries(series);
  });
});

// Reveal through an SVG clipping window so the original dash patterns stay intact.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const seriesReveals = new WeakMap();
let revealId = 0;

function revealSeries(series, delay = 0) {
  const previous = seriesReveals.get(series);
  if (previous) previous.animation.cancel();
  if (reducedMotion.matches || getComputedStyle(series).display === 'none') return;

  let state = previous;
  if (!state) {
    const svg = series.ownerSVGElement;
    const namespace = 'http://www.w3.org/2000/svg';
    const clip = document.createElementNS(namespace, 'clipPath');
    const rect = document.createElementNS(namespace, 'rect');
    const box = svg.viewBox.baseVal;
    clip.id = 'line-reveal-' + revealId++;
    clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
    rect.setAttribute('x', box.x - 10);
    rect.setAttribute('y', box.y - 10);
    rect.setAttribute('width', box.width + 20);
    rect.setAttribute('height', box.height + 20);
    clip.append(rect);
    let defs = svg.querySelector('defs');
    if (!defs) {
      defs = document.createElementNS(namespace, 'defs');
      svg.prepend(defs);
    }
    defs.append(clip);
    series.style.clipPath = 'url(#' + clip.id + ')';
    state = { rect, animation: null };
  }

  state.animation = state.rect.animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: 1250, delay, easing: 'cubic-bezier(.22,.65,.25,1)', fill: 'backwards' }
  );
  seriesReveals.set(series, state);
}

if ('IntersectionObserver' in window) {
  const chartObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const series = entry.target.querySelectorAll('[data-series]');
      series.forEach((line, index) => revealSeries(line, index * 130));
      chartObserver.unobserve(entry.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.chart-scroll > svg, .charge-chart > svg, .wide-chart > svg').forEach(svg => chartObserver.observe(svg));
}

function finishLineAnimations() {
  document.querySelectorAll('[data-series]').forEach(series => {
    const state = seriesReveals.get(series);
    if (state) state.animation.cancel();
  });
}
reducedMotion.addEventListener('change', finishLineAnimations);
window.addEventListener('beforeprint', finishLineAnimations);
