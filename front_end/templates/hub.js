// Template search, categories and pay ranges. Cards stay visible without scripts.
(() => {
  function payBar(text) {
    const amounts = [...text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)].map(m => Number(m[1].replace(/,/g, '')));
    if (!amounts.length) return null;
    const clamp = value => Math.max(0, Math.min(100, value));
    const left = clamp(((amounts[0] - 40000) / 180000) * 100);
    const bounded = value => Math.max(40000, Math.min(220000, value));
    return {left, width: ((bounded(Math.max(...amounts)) - bounded(amounts[0])) / 180000) * 100};
  }
  if (typeof module !== 'undefined') module.exports = {payBar};
  if (typeof document === 'undefined') return;
  const cards = [...document.querySelectorAll('.tpl2')];
  const input = document.getElementById('templateSearch');
  const buttons = [...document.querySelectorAll('.filters button')];
  let category = 'All';
  for (const card of cards) {
    const pay = card.querySelector('.pay');
    const range = payBar(pay.textContent);
    if (!range) pay.querySelector('i').hidden = true;
    else Object.assign(pay.querySelector('b').style, {left: range.left + '%', width: range.width + '%'});
  }
  const motions = new Map();
  function filter(animate = false) {
    const previous = new Map(cards.filter(card => !card.hidden).map(card => [card, card.getBoundingClientRect()]));
    motions.forEach(motion => motion.cancel());
    motions.clear();
    const query = input.value.trim().toLowerCase();
    for (const card of cards) card.hidden = !(category === 'All' || card.dataset.category === category) || !(card.textContent + ' ' + (card.dataset.skills || '')).toLowerCase().includes(query);
    document.getElementById('templateEmpty').hidden = cards.some(card => !card.hidden);
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Carry surviving cards into their new positions; new matches arrive together.
    cards.filter(card => !card.hidden && card.animate).forEach(card => {
      const before = previous.get(card);
      const after = card.getBoundingClientRect();
      const motion = card.animate(before ? [
        {transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)`},
        {transform: 'none'}
      ] : [{opacity: .35, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}],
      {duration: 240, easing: getComputedStyle(card).getPropertyValue('--ease').trim()});
      motions.set(card, motion);
      motion.onfinish = () => { if (motions.get(card) === motion) motions.delete(card); };
    });
  }
  document.getElementById('templateReset')?.addEventListener('click', () => {
    input.value = '';
    category = 'All';
    buttons.forEach(b => {const on = b.dataset.category === 'All'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));});
    filter();
    input.focus();
  });
  input.addEventListener('input', () => filter());
  buttons.forEach(button => button.addEventListener('click', event => {
    if (category === button.dataset.category) return;
    category = button.dataset.category;
    buttons.forEach(b => {b.classList.toggle('on', b === button); b.setAttribute('aria-pressed', String(b === button));});
    filter(event.detail !== 0);
  }));
})();
