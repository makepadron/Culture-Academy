/* Culture Academy progress engine: one shared engine, isolated state per module. */
(() => {
  'use strict';
  const body = document.body;
  const moduleId = Number(body.dataset.moduleId);
  const totalPages = Number(body.dataset.moduleTotal || 15);
  const isQuiz = body.dataset.moduleQuiz === 'true';
  if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 90) return;
  const key = `culture-academy:module-${String(moduleId).padStart(2,'0')}:progress-v2`;
  const fullMask = (1 << totalPages) - 1;
  const params = new URLSearchParams(location.search);
  const validMask = value => {
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 ? (n & fullMask) : 0;
  };
  let mask = 0;
  try { mask = validMask(localStorage.getItem(key)); } catch {}
  mask |= validMask(params.get('p'));
  const lessonUrl = page => page === 1
    ? `module-${String(moduleId).padStart(2,'0')}.html`
    : `module-${String(moduleId).padStart(2,'0')}-step-${String(page).padStart(2,'0')}.html`;
  const withState = (url, state=mask) => `${url}?p=${state}`;
  const save = () => { try { localStorage.setItem(key, String(mask)); } catch {} };
  const firstMissing = value => {
    for (let i=1;i<=totalPages;i++) if (!(value & (1 << (i-1)))) return i;
    return totalPages;
  };
  if (isQuiz) {
    const quiz = document.querySelector('[data-quiz-content]');
    const locked = document.querySelector('[data-quiz-locked]');
    if (mask === fullMask) {
      if (quiz) quiz.hidden = false;
      if (locked) locked.hidden = true;
    } else {
      if (quiz) quiz.hidden = true;
      if (locked) {
        locked.hidden = false;
        const next = firstMissing(mask);
        const link = locked.querySelector('a');
        if (link) link.href = withState(lessonUrl(next));
        const msg = locked.querySelector('[data-lock-message]');
        if (msg) msg.textContent = `Сначала завершите страницу ${next} из ${totalPages}.`;
      }
    }
    return;
  }
  const step = Number(body.dataset.moduleStep);
  if (!Number.isInteger(step) || step < 1 || step > totalPages) return;
  const status = document.getElementById('module-progress');
  const count = value => value.toString(2).replace(/0/g,'').length;
  if (status) status.textContent = `Пройдено: ${count(mask)} из ${totalPages}`;
  for (const link of document.querySelectorAll('.pips a, .end a')) {
    const href = link.getAttribute('href') || '';
    if (!/^module-\d{2}(?:-step-\d{2})?\.html$/.test(href) && !/^module-\d{2}-quiz\.html$/.test(href)) continue;
    const completed = mask | (1 << (step-1));
    let target = href;
    if (link.classList.contains('next')) {
      if (step < totalPages) target = lessonUrl(step+1);
      else if (completed === fullMask) target = `module-${String(moduleId).padStart(2,'0')}-quiz.html`;
      else target = lessonUrl(firstMissing(completed));
    }
    link.href = withState(target, completed);
    link.addEventListener('click', () => {
      mask = completed;
      save();
    }, {once:true});
  }
  save();
})();
