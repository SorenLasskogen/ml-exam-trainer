/* Routing, quizzes, speaking practice and saved progress. */
{
  const main = document.getElementById('main'), L = window.LESSONS, KEY = 'ml-exam-trainer-progress-1';
  const DAYS = window.DAYS, root = document.documentElement;
  /* Progress lives only in this browser's localStorage. Nothing is sent anywhere. */
  let st = { q: {}, s: {} };
  try { st = { q: {}, s: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const allQ = () => L.flatMap(l => l.quiz.map(q => ({ ...q, l }))), allS = () => L.flatMap(l => l.say.map((s, i) => ({ id: l.id + i, q: s[0], a: s[1], l })));
  const status = l => { const n = l.quiz.filter(q => st.q[q.id]).length, k = l.quiz.filter(q => st.q[q.id]?.[0]).length; return n ? `${k} of ${l.quiz.length} right` : `about ${l.mins} min`; };
  const paintStatus = () => main.querySelectorAll('[data-st]').forEach(e => e.textContent = status(L.find(l => l.id === e.dataset.st)));

  function quiz(box, qs, tag) {
    qs.forEach(q => { const d = U.el('div', 'q', `<p>${esc(q.q)}</p>`), o = U.el('div', 'o'), w = U.el('p', 'why'); w.setAttribute('aria-live', 'polite'); let done = false;
      shuffle(q.o).forEach(t => U.btn(o, esc(t), b => { if (done) return; done = true; const ok = t === q.o[0]; st.q[q.id] = [ok ? 1 : 0, Date.now()]; save(); o.querySelectorAll('button').forEach(x => { if (x.textContent === q.o[0]) x.classList.add('yes'); else if (x === b) x.classList.add('no'); x.disabled = x !== b && x.textContent !== q.o[0]; }); w.innerHTML = `<b>${ok ? 'Correct.' : 'Not this time. The answer is “' + esc(q.o[0]) + '”.'}</b> ${esc(q.why)}`; box.dispatchEvent(new Event('answered')); }));
      d.append(o, w); d.append(U.el('small', '', (q.src ? `Based on Microsoft’s quiz ${q.src}` : 'Written for this site') + (tag ? `. Lesson: <a href="#${q.l.id}">${q.l.title}</a>` : ''))); box.append(d); });
  }
  const LV = ['Not yet', 'Shaky', 'Got it'];
  function speak(box, items, tag) {
    items.forEach(s => { const d = U.el('div', 'sp', `<details><summary>${esc(s.q)}</summary><p>${esc(s.a)}</p></details>`), r = U.row(d); const p = () => r.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', st.s[s.id]?.[0] === i)); LV.forEach((t, i) => U.btn(r, t, () => { st.s[s.id] = [i, Date.now()]; save(); p(); })); p(); if (tag) d.append(U.el('small', 'sm', `Lesson: <a href="#${s.l.id}">${s.l.title}</a>`)); box.append(d); });
  }

  function home() {
    main.innerHTML = `<header class="band sun"><div class="in hero"><div><h1>Learn machine learning by playing with it</h1><p>Move the slider. You are looking at one of the most important ideas in machine learning: a model should learn the pattern, not the noise.</p><div class="row"><a class="btn main" href="#${(L.find(l => !l.quiz.some(q => st.q[q.id])) || L[0]).id}">${Object.keys(st.q).length ? 'Continue' : 'Start Day 1'}</a><a class="btn" href="#practice">Practise</a></div></div><div class="fig" data-viz="hero"></div></div></header>
    <section class="band"><div class="in">${DAYS.map(d => { const ls = L.filter(l => l.day === d.n); return `<div class="day"><div><h2>Day ${d.n}</h2><p>${d.t}</p></div><ul class="les">${ls.map(l => `<li><a href="#${l.id}"><b>${l.title}</b><span>${l.idea}</span><span class="st" data-st="${l.id}">${status(l)}</span></a></li>`).join('')}</ul></div>`; }).join('')}</div></section>
    <section class="band" style="background:var(--soft)"><div class="in"><h2>How to use a lesson</h2><div class="cards"><div><b>Play first</b><p>Guess what will happen, then try the task under “Try this”. Open “Why?” to check your explanation. Point at an underlined bold word, or tap it, to see what it means.</p></div><div><b>Say it out loud</b><p>Practise as if it were an oral exam. Answer each speaking question before you open the model answer.</p></div><div><b>Use the six points</b><p>Learning style and type, model, data and code, loss, metric, limitation. They give every answer the same clear order.</p></div><div><b>Then the quiz</b><p>Some questions are based on Microsoft’s free machine learning courses. Wrong answers come back under Practise.</p></div></div><p class="sm">The figures run small, real versions of the algorithms on simulated data. Your progress is saved only in this browser. Clearing the browser’s site data removes it.</p></div></section>`;
  }
  /* External pages open in a new tab, so the lesson and the figures stay as they are. */
  document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="http"]'); if (a) { a.target = '_blank'; a.rel = 'noopener'; } }, true);
  const more = ls => ls ? `<p class="more"><b>Read more</b>${ls.map(([u, t]) => `<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</p>` : '';
  function lesson(l) {
    const i = L.indexOf(l), nx = L[i + 1], pv = L[i - 1];
    main.innerHTML = `<header class="band sun"><div class="in"><h1>${l.title}</h1><p style="font-size:21px;max-width:46ch;margin:16px 0 8px">${l.idea}</p><p style="margin:0">Day ${l.day}, about ${l.mins} minutes.</p></div></header>
    <section class="band"><div class="in">${l.parts.map((p, n) => `<div class="part${p.viz ? '' : ' wide'}"><div><h2>${p.h}</h2>${p.p}${EXAMPLES[l.id]?.[n] ? `<div class="ex"><b class="exh">Example</b>${EXAMPLES[l.id][n]}</div>` : ''}${p.tri ? `<div class="try"><b>Try this</b><ul>${p.tri.map((t, k) => `<li>${t}${WHY[p.viz]?.[k] ? `<details class="because"><summary>Why?</summary><p>${WHY[p.viz][k]}</p></details>` : ''}</li>`).join('')}</ul></div>` : ''}${more(LINKS[l.id]?.[n])}</div>${p.viz ? `<div class="fig" data-viz="${p.viz}"></div>` : ''}</div>`).join('')}</div></section>
    <section class="band sun"><div class="in"><h2>Your answer in six points</h2><dl class="exam">${l.exam.map(e => `<div><dt>${e[0]}</dt><dd>${e[1]}</dd></div>`).join('')}</dl></div></section>
    <section class="band"><div class="in"><h2>Say it out loud</h2><p>Answer first, then open the question to compare.</p><div id="sp"></div></div></section>
    <section class="band" style="background:var(--soft)"><div class="in"><h2>Quiz</h2><div id="qz"></div><p id="sc" aria-live="polite" style="font-weight:700"></p><div class="foot">${pv ? `<a class="btn" href="#${pv.id}">Back: ${pv.title}</a>` : '<span></span>'}${nx ? `<a class="btn main" href="#${nx.id}">Next: ${nx.title}</a>` : `<a class="btn main" href="#practice">Practise everything</a>`}</div></div></section>`;
    terms(l);
    speak(main.querySelector('#sp'), l.say.map((s, k) => ({ id: l.id + k, q: s[0], a: s[1] })));
    const qb = main.querySelector('#qz'); let n = 0; quiz(qb, l.quiz); qb.addEventListener('answered', () => { if (++n === l.quiz.length) main.querySelector('#sc').textContent = `You have ${l.quiz.filter(q => st.q[q.id][0]).length} of ${l.quiz.length} right.`; });
  }
  /* Bold words with an entry in terms.js show an explanation on hover, keyboard focus or tap. */
  const tip = U.el('div', 'tip'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.append(tip);
  let tipOn = null, tipT = 0;
  const hideTip = () => { clearTimeout(tipT); if (tipOn) tipOn.removeAttribute('aria-describedby'); tipOn = null; tip.hidden = true; };
  const showTip = b => {
    clearTimeout(tipT); if (tipOn === b) return; hideTip(); tipOn = b; tip.textContent = b.dataset.tip; tip.hidden = false; b.setAttribute('aria-describedby', 'tip');
    const r = b.getClientRects()[0], w = tip.offsetWidth, h = tip.offsetHeight, vw = root.clientWidth, up = r.top - h - 10 > 60;
    tip.style.left = Math.max(12, Math.min(r.left, vw - w - 12)) + scrollX + 'px'; tip.style.top = (up ? r.top - h - 6 : b.getBoundingClientRect().bottom + 6) + scrollY + 'px';
  };
  const later = (f, ms) => { clearTimeout(tipT); tipT = setTimeout(f, ms); };
  const terms = l => main.querySelectorAll('.part b').forEach(b => {
    if (b.closest('.fig, .more') || b.matches('.exh, .try > b')) return;
    const k = b.textContent.trim().toLowerCase().replace(/:$/, ''), t = TERMS[l.id + '/' + k] || TERMS[k]; if (!t) return;
    b.className = 'term'; b.tabIndex = 0; b.dataset.tip = t;
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') later(() => showTip(b), 120); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(hideTip, 200); });
    b.addEventListener('focus', () => showTip(b)); b.addEventListener('blur', hideTip); b.addEventListener('click', () => showTip(b));
  });
  tip.addEventListener('pointerenter', () => clearTimeout(tipT)); tip.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(hideTip, 200); });
  addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); }); addEventListener('resize', hideTip);
  document.addEventListener('pointerdown', e => { if (tipOn && !e.target.closest('.term, .tip')) hideTip(); });
  let tick = 0;
  function practice() {
    main.innerHTML = `<header class="band sun"><div class="in hero" style="align-items:start"><div><h1>Practise</h1><p>Give yourself about five minutes for each question. Draw one, start the clock and talk.</p></div><div class="fig"><p id="oq" style="font-size:23px;font-weight:700;line-height:1.3;min-height:3.9em;margin:0"></p><div class="timer" id="ot">5:00</div><div class="row" id="ob"></div><p id="oa" hidden></p></div></div></header>
    <section class="band"><div class="in"><h2>Mixed quiz</h2><p id="qi"></p><div class="row" id="qb"></div><div id="qz"></div></div></section>
    <section class="band" style="background:var(--soft)"><div class="in"><h2>Speaking questions to repeat</h2><p id="si"></p><div id="sp"></div></div></section>`;
    const $ = i => main.querySelector('#' + i), S = allS(); let cur, left = 300;
    const show = () => $('ot').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, stop = () => { clearInterval(tick); tick = 0; go.textContent = 'Start the clock'; };
    const draw = () => { const w = shuffle(S).sort((a, b) => (st.s[a.id]?.[0] ?? 0) - (st.s[b.id]?.[0] ?? 0)).slice(0, Math.max(5, Math.ceil(S.length / 2))).filter(s => s.id !== cur?.id); cur = w[Math.floor(Math.random() * w.length)]; $('oq').textContent = cur.q; $('oa').hidden = true; left = 300; show(); };
    const go = U.btn($('ob'), 'Start the clock', () => { if (tick) return stop(); go.textContent = 'Pause'; const end = Date.now() + left * 1000; tick = setInterval(() => { left = Math.max(0, Math.round((end - Date.now()) / 1000)); if (!$('ot')) return clearInterval(tick); show(); if (!left) stop(); }, 250); }, 'main');
    U.btn($('ob'), 'Show a model answer', () => { $('oa').textContent = cur.a; $('oa').hidden = false; }); U.btn($('ob'), 'Another question', () => { stop(); draw(); }); draw();
    const wrong = () => allQ().filter(q => st.q[q.id]?.[0] === 0); const run = qs => { $('qz').innerHTML = ''; quiz($('qz'), qs, true); };
    U.btn($('qb'), 'Ten random questions', () => run(shuffle(allQ()).slice(0, 10)), 'main'); const wb = U.btn($('qb'), '', () => run(shuffle(wrong()))); const pw = () => { const n = wrong().length; wb.textContent = `Repeat what I got wrong (${n})`; wb.disabled = !n; $('qi').textContent = `${allQ().filter(q => st.q[q.id]?.[0]).length} of ${allQ().length} questions answered correctly so far.`; }; pw(); $('qz').addEventListener('answered', pw);
    const weak = S.filter(s => st.s[s.id] && st.s[s.id][0] < 2); $('si').textContent = weak.length ? 'You marked these as “Not yet” or “Shaky”.' : 'Nothing here yet. Mark a speaking question in a lesson as “Not yet” or “Shaky” and it will show up here.'; speak($('sp'), weak, true);
  }
  let at = null;
  const route = () => { hideTip(); const h = location.hash.slice(1), l = L.find(x => x.id === h), k = l ? h : h === 'practice' ? h : 'home'; clearInterval(tick); tick = 0; l ? lesson(l) : k === 'practice' ? practice() : home(); U.mount(main); if (at !== null) { scrollTo(0, 0); main.focus({ preventScroll: true }); } at = k; };
  addEventListener('hashchange', route); route();

  /* Light and dark mode. Without a choice, the page follows the device. Canvas figures listen for "modechange". */
  const mb = document.getElementById('mode'), dark = () => getComputedStyle(root).colorScheme === 'dark' || (getComputedStyle(root).colorScheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  const MOON = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>', SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const paintMode = () => { const d = dark(); mb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d ? SUN : MOON}</svg>`; mb.title = d ? 'Switch to light mode' : 'Switch to dark mode'; mb.setAttribute('aria-label', mb.title); document.dispatchEvent(new Event('modechange')); };
  mb.addEventListener('click', () => { const m = dark() ? 'light' : 'dark'; root.dataset.mode = m; try { localStorage.setItem('ml-exam-trainer-mode', m); } catch (e) {} paintMode(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintMode); new MutationObserver(paintMode).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); paintMode();
}
