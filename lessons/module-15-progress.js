/* Progress is local. The query fallback keeps step links working when a browser
   does not share localStorage between separately opened local HTML files. */
(() => {
  'use strict';
  const storeKey = 'culture-academy:module-15:progress-v1';
  const full = 8191;
  const page = document.body;
  const params = new URLSearchParams(location.search);
  function clean(s) {
    return /^\d{1,4}$/.test(s || '') ? Number(s) & full : 0;
  }
  let mask = clean(params.get('p'));
  try { mask |= clean(localStorage.getItem(storeKey)); } catch {}
  const firstMissing = m => Array.from({length:13}, (_, i) => i+1).find(n => !(m & (1 << (n-1))));
  const lesson = n => n === 1 ? 'module-15.html' : 'module-15-step-' + String(n).padStart(2, '0') + '.html';
  const url = (target, m) => target + (m ? '?p=' + m : '');
  function save() { try { localStorage.setItem(storeKey, String(mask)); } catch {} }
  save();
  if (page.hasAttribute('data-module-quiz')) {
    const quiz = document.getElementById('module-quiz');
    const locked = document.getElementById('quiz-locked');
    if (!quiz || !locked) return;
    if (mask === full) { quiz.hidden = false; locked.hidden = true; }
    else {
      const link = locked.querySelector('a[href$="module-15.html"]');
      if (link) link.href = url(lesson(firstMissing(mask)), mask);
    }
    const back = document.querySelectorAll('a[href="module-15-step-13.html"]');
    for (const link of back) link.href = url(lesson(13), mask);
    return;
  }
  const step = Number(page.dataset.moduleStep);
  if (!Number.isInteger(step) || step < 1 || step > 13) return;
  const status = document.getElementById('module-progress');
  if (status) {
    const total = mask.toString(2).split('1').length-1;
    status.textContent = 'Пройдено: ' + total + ' из 13';
    if (step === 13 && total < 12) status.textContent += '. Сначала завершите пропущенные разделы.';
  }
  for (const link of document.querySelectorAll('a[href]')) {
    const target = link.getAttribute('href');
    if (!/^module-15(?:-step-\d\d)?\.html$/.test(target) && target !== 'module-15-quiz.html') continue;
    if (link.classList.contains('next')) {
      const done = mask | 1 << (step-1);
      const next = step === 13 && done !== full ? lesson(firstMissing(done)) : target;
      link.href = url(next, done);
      if (step === 13 && done !== full) link.firstChild.nodeValue = 'Пройти пропущенный раздел ';
      link.addEventListener('click', () => { mask = done; save(); });
    } else link.href = url(target, mask);
  }
})();
