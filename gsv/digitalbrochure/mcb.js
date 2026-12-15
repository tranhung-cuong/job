const picker = document.querySelector('#chapter-picker');
const chapterLinks = [...document.querySelectorAll('.chapter-menu a')];
const currentTopic = document.querySelector('#current-topic');
function showChapter(link) {
  chapterLinks.forEach(item => {
    if (item === link) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
  const number = link.querySelector('span').textContent;
  const title = link.querySelector('strong').textContent;
  currentTopic.replaceChildren(Object.assign(document.createElement('b'), {textContent: number}), document.createTextNode(title));
}
chapterLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  const target = document.querySelector(link.getAttribute('href'));
  picker.open = false;
  history.replaceState(null, '', link.getAttribute('href'));
  target.scrollIntoView({behavior: 'instant', block: 'start'});
  showChapter(link);
  picker.querySelector('summary').focus({preventScroll:true});
}));
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && picker.open) { picker.open = false; picker.querySelector('summary').focus({preventScroll:true}); }
});
let chapterFramePending = false;
function syncChapterPosition() {
  chapterFramePending = false;
  let active = chapterLinks[0];
  chapterLinks.forEach(link => {
    const section = document.querySelector(link.getAttribute('href'));
    if (section.getBoundingClientRect().top <= Math.max(200, window.innerHeight * 0.4)) active = link;
  });
  if (active && !active.hasAttribute('aria-current')) showChapter(active);
}
window.addEventListener('scroll', () => {
  if (!chapterFramePending) { chapterFramePending = true; requestAnimationFrame(syncChapterPosition); }
}, {passive:true});
window.addEventListener('load', syncChapterPosition);
document.querySelectorAll('[role="tablist"]').forEach(tablist => {
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  function activate(tab, focus) {
    tabs.forEach(button => {
      const selected = button === tab;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
      document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab, false));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      activate(tabs[target], true);
    });
  });
});
const legacyChapter = location.hash.match(/^#chapter-(\d+)$/);
if (legacyChapter) location.replace('#section-' + legacyChapter[1]);

// FAQ: five questions per page, preserving source order and answers.
const faqItems = [...document.querySelectorAll('#section-6 .faq-item')];
const faqPrevious = document.querySelector('#faq-prev');
const faqNext = document.querySelector('#faq-next');
const faqRange = document.querySelector('#faq-range');
const faqPageLabel = document.querySelector('#faq-page');
const faqPageSize = 5;
const faqPageCount = Math.ceil(faqItems.length / faqPageSize);
let faqPage = 0;
function renderFaqPage(moveToList = false) {
  const start = faqPage * faqPageSize;
  const end = Math.min(start + faqPageSize, faqItems.length);
  faqItems.forEach((item, index) => {
    item.hidden = index < start || index >= end;
    if (item.hidden) item.open = false;
  });
  faqPrevious.disabled = faqPage === 0;
  faqNext.disabled = faqPage === faqPageCount - 1;
  faqRange.textContent = `Câu ${String(start + 1).padStart(2, '0')}–${String(end).padStart(2, '0')} / ${faqItems.length}`;
  faqPageLabel.textContent = `${faqPage + 1} / ${faqPageCount}`;
  faqPageLabel.setAttribute('aria-label', `Trang ${faqPage + 1} trên ${faqPageCount}`);
  if (moveToList) {
    faqItems[start].querySelector('summary').focus({ preventScroll: true });
    document.querySelector('#section-6').scrollIntoView({ behavior: 'instant', block: 'start' });
  }
}
faqPrevious.addEventListener('click', () => {
  if (faqPage === 0) return;
  faqPage--;
  renderFaqPage(true);
});
faqNext.addEventListener('click', () => {
  if (faqPage >= faqPageCount - 1) return;
  faqPage++;
  renderFaqPage(true);
});
renderFaqPage();

// Line controls operate within their own chart, preserving source dash patterns.
document.querySelectorAll('[data-mcb-toggle]').forEach((input,index)=>{const chart=input.closest('[data-chart]'); input.addEventListener('change',()=>{const labels=[...chart.querySelectorAll('[data-mcb-toggle]')];const series=chart.querySelectorAll('[data-series]')[labels.indexOf(input)];if(series){series.style.display=input.checked?'':'none';if(input.checked)revealSeries(series);}});});
