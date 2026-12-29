/* Interactive figures: regression, classification and the classic models. */
{
  const { slider, btn, seg, row, read, say, key, chart, curve, f2, pct, el, VIZ } = U;

  /* Sort the scenario: learning styles */
  VIZ.styles = r => {
    const S = [
      ['Predict a flat’s price from size and location, using past sales', 'r', 'You have past prices to learn from, and the answer is a number.'],
      ['Decide whether an email is spam, using emails people have marked', 'c', 'You have marked examples, and the answer is a category.'],
      ['Group motion-capture poses that look alike, with no names for them', 'u', 'Nobody told you the groups. Finding them is clustering.'],
      ['Teach a game character to walk by rewarding forward movement', 'rl', 'It learns from rewards for its actions, not from labelled answers.'],
      ['Squeeze 50 audio features into 2 so you can plot the sounds', 'u', 'No labels are involved. This is dimensionality reduction.'],
      ['Recognise which of ten digits is in an image, from labelled images', 'c', 'Labelled examples, ten possible categories.'],
      ['Predict how many bikes will be rented tomorrow, from earlier days and their weather', 'r', 'Labelled examples, and the answer sits on a number scale.'],
      ['Flag strange card payments after seeing mostly normal ones', 'u', 'Learning what normal looks like and flagging the rest is anomaly detection.']];
    const N = { r: 'Regression', c: 'Classification', u: 'Unsupervised', rl: 'Reinforcement' }; let i = 0, ok = 0, done = false;
    const card = el('div', 'scene'), bs = row(r.appendChild(card) && r), out = say(r);
    const nx = btn(r, 'Next one', () => { i++; if (i >= S.length) { card.innerHTML = `<b>${ok} of ${S.length} right first time</b>`; out('Regression and classification are both supervised. The clue is always the same: what does the training data contain?'); bs.hidden = true; nx.textContent = 'Start again'; i = -1; ok = 0; return; } bs.hidden = false; nx.textContent = 'Next one'; show(); });
    const show = () => { done = false; card.innerHTML = `<small>${i + 1} of ${S.length}</small><b>${S[i][0]}</b>`; out('What kind of learning is this?'); bs.querySelectorAll('button').forEach(b => b.className = 'btn'); nx.disabled = true; };
    Object.keys(N).forEach(k => btn(bs, N[k], b => { if (nx.disabled === false) return; const right = k === S[i][1]; if (!done && right) ok++; done = true; b.classList.add(right ? 'yes' : 'no'); if (right) { out('Yes. ' + S[i][2]); nx.disabled = false; } else out('Not quite. Ask what the training data contains, then try again.'); }));
    show();
  };

  /* Model complexity against error */
  const tr = ML.quadData(1, 20), va = ML.quadData(101, 60);
  const E = ML.range(1, 12, 12).map(d => { const g = ML.poly(tr.x, tr.y, d); return { d, g, tr: ML.mse(tr.x.map(g), tr.y), va: ML.mse(va.x.map(g), va.y) }; });
  const fitChart = (r, get, h) => chart(r, { h, label: 'Data points with the fitted curve', xd: [-3, 3], yd: [-2, 12], xl: 'x', yl: 'y', draw: c => va.x.map((v, i) => c.dot(v, va.y[i], 'ring', 3.5)).join('') + c.path(curve(get().g, -3, 3, 240), 'l-ink') + tr.x.map((v, i) => c.dot(v, tr.y[i], 'f-a', 5.5)).join('') });
  VIZ.hero = r => {
    let d = 2; const ch = fitChart(r, () => E[d - 1], W => Math.max(250, Math.min(400, W * .62))), rd = read(r), s = say(r);
    const up = () => { const e = E[d - 1]; ch.draw(); rd([['error on data it has seen', f2(e.tr)], ['error on new data', f2(e.va)]]); s(d < 2 ? 'Too simple. A straight line misses the bend, so both errors are high.' : d < 4 ? 'About right. The curve follows the pattern and ignores the noise.' : 'Too flexible. It chases single points, so new data surprises it.'); };
    slider(r, { label: 'How flexible may the curve be?', min: 1, max: 12, val: 2, fmt: v => 'degree ' + v, on: v => { d = v; up(); } }); up();
  };
  VIZ.fit = r => {
    let d = 1; key(r, [['f-a', '20 training points'], ['ring', '60 new points (validation)'], ['l-ink', 'the model']]);
    const ch = fitChart(r, () => E[d - 1], 270);
    slider(r, { label: 'Polynomial degree', min: 1, max: 12, val: 1, on: v => { d = v; up(); } });
    const rd = read(r); key(r, [['l-a', 'training error'], ['l-b', 'validation error']]);
    const ec = chart(r, { h: 190, label: 'Training and validation error for each degree', xd: [1, 12], yd: [0, 7], xt: [1, 2, 4, 6, 8, 10, 12], xl: 'polynomial degree', yl: 'mean squared error', draw: c => c.path(E.map(e => [e.d, e.tr]), 'l-a') + c.path(E.map(e => [e.d, e.va]), 'l-b') + c.line(d, 0, d, 7, 'mark') + c.dot(d, E[d - 1].tr, 'f-a') + c.dot(d, E[d - 1].va, 'f-b') });
    const up = () => { ch.draw(); ec.draw(); const e = E[d - 1]; rd([['training error', f2(e.tr)], ['validation error', f2(e.va)], ['gap', f2(e.va - e.tr)]]); }; up();
  };

  /* k-fold cross-validation */
  VIZ.kfold = r => {
    let k = 5, d = 2; const D = ML.quadData(1, 40); const g = el('div', 'folds'); r.append(g);
    slider(r, { label: 'Number of folds, k', min: 2, max: 10, val: 5, on: v => { k = v; up(); } });
    slider(r, { label: 'Polynomial degree being tested', min: 1, max: 6, val: 2, on: v => { d = v; up(); } });
    const rd = read(r), s = say(r);
    const up = () => { const sc = ML.cv(D.x, D.y, d, k), m = ML.mean(sc), sd = Math.sqrt(ML.mean(sc.map(v => (v - m) ** 2)));
      g.innerHTML = sc.map((v, i) => `<div><span>Round ${i + 1}</span><div class="bar">${Array.from({ length: k }, (_, j) => `<i class="${j === i ? 'v' : ''}"></i>`).join('')}</div><b>${f2(v)}</b></div>`).join('');
      rd([['average error', f2(m)], ['spread between folds', '± ' + f2(sd)], ['models trained', k]]); s('Every point is used for validation exactly once. The average is your score, and the spread tells you how much to trust it.'); }; up();
  };

  /* Drag the line, see the squares */
  VIZ.squares = r => {
    const P0 = [[1, 2.2], [2, 2.6], [3.2, 4.4], [4.3, 4.1], [5.4, 6.3], [6.6, 6.1], [7.8, 8.2], [9, 8.1]]; let P = P0.map(p => [...p]), a = 5, b = 0;
    const ch = chart(r, { h: W => Math.min(400, Math.max(280, W * .72)), label: 'Points, a line and the squared error of each point', xd: [0, 10], yd: [0, 11], xl: 'feature', yl: 'target', drag: { points: () => P, move: (i, x, y) => { P[i] = [x, y]; up(); } },
      draw: c => P.map(p => { const q = a + b * p[0], s = Math.abs(c.y(p[1]) - c.y(q)), left = q > p[1]; return `<rect class="sq" ${c.clip} x="${left ? c.x(p[0]) - s : c.x(p[0])}" y="${Math.min(c.y(p[1]), c.y(q))}" width="${s}" height="${s}"/>` + c.line(p[0], p[1], p[0], q, 'l-b thin'); }).join('') + c.path([[0, a], [10, a + 10 * b]], 'l-ink') + P.map(p => c.dot(p[0], p[1], 'f-a', 7)).join('') });
    const sa = slider(r, { label: 'Intercept θ₀', min: -4, max: 10, step: .1, val: a, fmt: v => v.toFixed(1), on: v => { a = v; up(); } }), sb = slider(r, { label: 'Slope θ₁', min: -1, max: 2, step: .02, val: b, fmt: v => v.toFixed(2), on: v => { b = v; up(); } });
    const best = () => ML.ols(P.map(p => [p[0]]), P.map(p => p[1])); const bs = row(r), rd = read(r);
    const snap = () => { [a, b] = best(); sa.set(a); sb.set(b); up(); };
    btn(bs, 'Find the best line', snap, 'main'); btn(bs, 'Make one point an outlier', () => { P[7] = [9, .6]; up(); }); btn(bs, 'Reset', () => { P = P0.map(p => [...p]); a = 5; b = 0; sa.set(a); sb.set(b); up(); });
    const up = () => { ch.draw(); const w = best(), y = P.map(p => p[1]), e = P.map(p => a + b * p[0]); rd([['mean squared error', f2(ML.mse(e, y))], ['mean absolute error', f2(ML.mean(e.map((v, i) => Math.abs(v - y[i]))))], ['lowest possible MSE', f2(ML.mse(P.map(p => ML.lin(w, [p[0]])), y))]]); }; up();
  };

  /* Gradient descent in one dimension */
  VIZ.bowl = r => {
    const J = t => (t - 3) ** 2 + 1, dJ = t => 2 * (t - 3); let lr = .1, T = [-2], tm = 0;
    const ch = chart(r, { h: 280, label: 'A cost curve with the steps of gradient descent', xd: [-4, 10], yd: [0, 40], xl: 'parameter θ', yl: 'cost', draw: c => c.path(curve(J, -4, 10), 'l-ink') + c.path(T.slice(-40).map(t => [t, J(t)]), 'l-b thin') + T.slice(-40).map((t, i, A) => i === A.length - 1 ? '' : `<g ${c.clip}>${c.dot(t, J(t), 'f-b fade', 4)}</g>`).join('') + (Math.abs(T.at(-1) - 3) < 7 ? c.dot(T.at(-1), J(T.at(-1)), 'f-b', 8) : '') });
    slider(r, { label: 'Learning rate η', min: .01, max: 1.1, step: .01, val: .1, fmt: v => v.toFixed(2), on: v => { lr = v; reset(); } });
    const bs = row(r), rd = read(r), s = say(r);
    const step = () => { if (Math.abs(T.at(-1)) < 1e6) T.push(T.at(-1) - lr * dJ(T.at(-1))); up(); };
    const stop = () => { clearInterval(tm); tm = 0; };
    const reset = () => { stop(); T = [-2]; up(); };
    btn(bs, 'Take one step', step, 'main'); btn(bs, 'Take 20 steps', () => { stop(); let n = 0; tm = setInterval(() => { if (!r.isConnected || ++n > 20) return stop(); step(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 130); }); btn(bs, 'Start over', reset);
    const up = () => { ch.draw(); const t = T.at(-1); rd([['steps taken', T.length - 1], ['θ now (best is 3)', f2(t)], ['slope here', f2(dJ(t))]]); s(T.length < 2 ? 'You start at θ = −2. Downhill is to the right.' : lr > 1 ? 'Diverging. Each jump lands higher on the other side of the valley.' : lr === 1 ? 'Stuck. It jumps between the same two points, at the same height, forever.' : lr > .5 ? 'It overshoots and zigzags, but still closes in.' : lr < .04 ? 'Safe but slow. It needs a lot of steps.' : Math.abs(t - 3) < .05 ? 'Arrived. The slope is almost zero, so the steps have become tiny.' : 'Steps shrink as the slope flattens.'); }; up();
  };

  /* Contours: scaling, and batch against stochastic */
  VIZ.contour = r => {
    const rn = ML.rng(4), n = 40, z1 = Array.from({ length: n }, () => ML.gauss(rn)), z2 = Array.from({ length: n }, () => ML.gauss(rn)), nz = Array.from({ length: n }, () => .5 * ML.gauss(rn)); let sc = false, mode = 'batch';
    const run = () => { const k = sc ? 1 : 4, X = z1.map((v, i) => [v, z2[i] * k]), y = X.map((q, i) => 3 * q[0] + 2 * q[1] / k * 1 + nz[i]);
      const A = [0, 1].map(a => [0, 1].map(b => ML.mean(X.map(q => q[a] * q[b])))), B = [0, 1].map(a => ML.mean(X.map((q, i) => q[a] * y[i]))), w = ML.solve(A, B);
      const R = ML.rng(12), P = [[-.6, sc ? -.6 : 2.6]]; let lr = sc ? .1 : .04; const N = mode === 'batch' ? 40 : 160;
      for (let t = 0; t < N; t++) { const p = P.at(-1), id = mode === 'batch' ? X.map((_, i) => i) : mode === 'mini' ? Array.from({ length: 8 }, () => Math.floor(R() * n)) : [Math.floor(R() * n)]; const e = mode === 'batch' ? lr : lr * (sc ? .5 : .14); const g = [0, 1].map(a => 2 * ML.mean(id.map(i => (X[i][0] * p[0] + X[i][1] * p[1] - y[i]) * X[i][a]))); P.push([p[0] - e * g[0], p[1] - e * g[1]]); }
      return { A, w, P }; };
    let S = run();
    const ch = chart(r, { h: W => Math.min(380, W * .75), label: 'Contour lines of the cost with the path of gradient descent', xd: [-1, 6], yd: () => sc ? [-1, 4.5] : [-2.2, 3.2], xl: 'weight of feature 1', yl: 'weight of feature 2', draw: c => {
      const [[a, b], [, d]] = S.A, T = a + d, D = Math.sqrt((a - d) ** 2 / 4 + b * b), l1 = T / 2 + D, l2 = T / 2 - D, th = Math.atan2(l1 - a, b || 1e-9); let g = '';
      for (const L of [.2, .8, 2, 4, 7, 11, 16, 24]) { const u = Math.sqrt(L / l1), v = Math.sqrt(L / l2), pts = []; for (let i = 0; i <= 80; i++) { const q = i / 80 * 2 * Math.PI, e = u * Math.cos(q), f = v * Math.sin(q); pts.push([S.w[0] + e * Math.cos(th) - f * Math.sin(th), S.w[1] + e * Math.sin(th) + f * Math.cos(th)]); } g += c.path(pts, 'cont'); }
      return g + c.path(S.P, 'l-b') + S.P.filter((_, i) => mode === 'batch' || i % 4 === 0).map(p => `<g ${c.clip}>${c.dot(p[0], p[1], 'f-b', 2.6)}</g>`).join('') + c.dot(...S.w, 'f-a', 7) + c.text(...S.w, 'lowest cost', 'lab', 'start', 11, 4) + c.dot(...S.P[0], 'f-b', 6); } });
    const bs = row(r); seg(bs, 'Feature scaling', [[false, 'Unscaled'], [true, 'Scaled']], sc, v => { sc = v; up(); }); seg(bs, 'Data used per step', [['batch', 'All data'], ['mini', 'Mini-batch'], ['sgd', 'One point']], mode, v => { mode = v; up(); });
    const s = say(r); const up = () => { S = run(); ch.draw(); s((sc ? 'With equal scales the bowl is nearly round, so downhill points almost straight at the minimum. ' : 'Feature 2 is four times larger, so the bowl is a long narrow valley. The path gets into the valley quickly, then moves slowly along the bottom. ') + (mode === 'batch' ? 'Using all the data gives the true downhill direction every time, but each step is expensive.' : (mode === 'mini' ? 'A mini-batch of 8 wobbles a little, and each step is cheap.' : sc ? 'One point at a time is cheap and noisy. It wanders around the minimum and never quite settles.' : 'One point at a time is cheap and noisy. After 160 small steps it is still on its way.') + ' (Smaller learning rate and more steps than with all data.)')); }; up();
  };

  /* Bias and variance over many training sets */
  VIZ.biasvar = r => {
    const sets = Array.from({ length: 40 }, (_, i) => ML.quadData(500 + i, 25)), grid = ML.range(-2.5, 2.5, 60), B = ML.range(1, 7, 7).map(d => ML.biasVar(d, sets, grid)); let d = 1;
    key(r, [['l-a thin', 'one model per training set'], ['l-b', 'their average'], ['l-ink dash', 'the truth']]);
    const ch = chart(r, { h: 290, label: 'Forty models trained on forty different samples', xd: [-2.5, 2.5], yd: [-1, 9], xl: 'x', yl: 'y', draw: c => B[d - 1].curves.map(q => c.path(q.map((v, i) => [grid[i], v]), 'l-a faint')).join('') + c.path(curve(ML.quad, -2.5, 2.5), 'l-ink dash') + c.path(B[d - 1].avg.map((v, i) => [grid[i], v]), 'l-b') });
    slider(r, { label: 'Polynomial degree', min: 1, max: 7, val: 1, on: v => { d = v; up(); } }); const rd = read(r), s = say(r);
    const up = () => { ch.draw(); const b = B[d - 1]; rd([['bias²', f2(b.bias2)], ['variance', f2(b.variance)], ['bias² + variance', f2(b.bias2 + b.variance)]]); s(d === 1 ? 'High bias. The lines all miss the bend in the same way. They also tilt a little with each sample, so variance is not at its lowest here.' : d < 4 ? 'Low bias, low variance. The models agree, and on average they are right.' : d === 4 ? 'Bias is still low, but variance is creeping up.' : 'High variance. The average is still close in the middle, but any single model depends heavily on which sample it saw, especially at the ends.'); }; up();
  };

  /* Ridge and lasso weights */
  VIZ.shrink = r => {
    const rn = ML.rng(21), n = 30, X0 = Array.from({ length: n }, () => { const a = ML.gauss(rn), z = [a, ML.gauss(rn), .8 * a + .6 * ML.gauss(rn)]; for (let i = 0; i < 5; i++) z.push(ML.gauss(rn)); return z; }), y = X0.map(q => 3 * q[0] - 2 * q[1] + 1.5 * ML.gauss(rn)), S = ML.standardise(X0), X = S.Z, rv = ML.rng(77), V0 = Array.from({ length: 1000 }, () => { const a = ML.gauss(rv), z = [a, ML.gauss(rv), .8 * a + .6 * ML.gauss(rv)]; for (let i = 0; i < 5; i++) z.push(ML.gauss(rv)); return z; }), yv = V0.map(q => 3 * q[0] - 2 * q[1] + 1.5 * ML.gauss(rv)), V = V0.map(q => q.map((v, j) => (v - S.mu[j]) / S.sd[j])); let t = 0, kind = 'ridge';
    const al = () => t === 0 ? 0 : kind === 'ridge' ? 10 ** (t / 25 - 1) : 10 ** (t / 40 - 2);
    const W = () => kind === 'ridge' ? ML.ols(X, y, al()) : al() ? ML.lasso(X, y, al()) : ML.ols(X, y);
    const base = ML.ols(X, y); let w = base;
    const bs = row(r); seg(bs, 'Penalty', [['ridge', 'Ridge (L2)'], ['lasso', 'Lasso (L1)']], kind, v => { kind = v; up(); });
    const ch = chart(r, { h: 300, label: 'The weight of each feature', xd: [0, 8], yd: [-3, 4], xl: 'feature (only 1 and 2 truly matter; 3 is similar to 1)', yl: 'weight', xt: ML.range(.5, 7.5, 8), xf: v => v + .5, draw: c => c.line(0, 0, 8, 0, 'axis') + w.slice(1).map((v, i) => c.rect(i + .2, 0, i + .8, base[i + 1], 'ghost') + c.rect(i + .25, 0, i + .75, v, i < 2 ? 'f-a' : 'f-b') + (Math.abs(v) < 1e-9 ? c.text(i + .5, 0, '0', 'lab strong', 'middle', 0, -8) : '')).join('') });
    slider(r, { label: 'Penalty strength α', min: 0, max: 100, val: 0, fmt: () => { const a = al(); return a === 0 ? '0 (plain least squares)' : a.toPrecision(2) * 1; }, on: v => { t = v; up(); } }); key(r, [['f-a', 'useful feature'], ['f-b', 'feature with no effect of its own'], ['ghost', 'weight without a penalty']]); const rd = read(r);
    const up = () => { w = W(); ch.draw(); const o = r.querySelector('output'), a = al(); o.textContent = a === 0 ? '0 (plain least squares)' : +a.toPrecision(2); rd([['weights exactly zero', w.slice(1).filter(v => Math.abs(v) < 1e-9).length + ' of 8'], ['total size of weights', f2(w.slice(1).reduce((s, v) => s + Math.abs(v), 0))], ['training error', f2(ML.mse(X.map(q => ML.lin(w, q)), y))], ['error on new data', f2(ML.mse(V.map(q => ML.lin(w, q)), yv))]]); }; up();
  };

  /* k nearest neighbours */
  VIZ.knn = r => {
    const rn = ML.rng(8), P0 = []; for (let i = 0; i < 44; i++) { const c = i % 2; P0.push([5 + (c ? 1.5 : -1.5) + 1.5 * ML.gauss(rn), 5 + (c ? 1 : -1) + 1.6 * ML.gauss(rn), c]); } let P = P0.filter(p => p[0] > .2 && p[0] < 9.8 && p[1] > .2 && p[1] < 9.8), n0 = P.length, k = 1, add = 1;
    const ch = chart(r, { h: W => Math.min(400, W * .8), label: 'Two classes of points and the area each class would win', xd: [0, 10], yd: [0, 10], xl: null, yl: null, tap: (x, y) => { P.push([x, y, add]); up(); }, draw: c => { let g = ''; const n = 38; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = ML.knn(P, (i + .5) / n * 10, (j + .5) / n * 10, k); g += c.rect(i / n * 10, j / n * 10, (i + 1) / n * 10, (j + 1) / n * 10, p > .5 ? 'z-b' : 'z-a'); } return g + P.map(p => p[2] ? `<rect class="f-b pt" x="${c.x(p[0]) - 5}" y="${c.y(p[1]) - 5}" width="10" height="10"/>` : c.dot(p[0], p[1], 'f-a pt', 5.5)).join(''); } });
    slider(r, { label: 'Neighbours that vote, k', min: 1, max: 31, step: 2, val: 1, on: v => { k = v; up(); } }); const bs = row(r); seg(bs, 'Point to add', [[0, 'Add circles'], [1, 'Add squares']], add, v => add = v); btn(bs, 'Remove added points', () => { P = P.slice(0, n0); up(); }); const rd = read(r), s = say(r);
    const up = () => { ch.draw(); rd([['correct on its own training points', pct(ML.mean(P.map(p => (ML.knn(P, p[0], p[1], k) > .5) === !!p[2] ? 1 : 0)))], ['points stored', P.length]]); s(k === 1 ? 'With k = 1 every point is its own nearest neighbour, so training accuracy is perfect. That is memorising, not learning.' : k < 9 ? 'A few neighbours vote, so a single odd point matters less.' : 'Many neighbours vote, so the border is smooth. Push k too far and local detail disappears.'); }; up();
  };

  /* Logistic regression and log loss */
  VIZ.logistic = r => {
    const rn = ML.rng(30), x = [], y = []; for (let i = 0; i < 36; i++) { const c = i % 2; x.push(Math.max(.1, Math.min(2.9, (c ? 2 : 1.2) + .33 * ML.gauss(rn)))); y.push(c); } let a = 0, k = 1;
    const best = ML.logit1(x, y), p = v => ML.sig(k * (v - 1.5 + a));
    key(r, [['f-a', 'class 0'], ['f-b', 'class 1'], ['l-ink', 'predicted probability of class 1']]);
    const ch = chart(r, { h: 290, label: 'An S-shaped probability curve through two classes', xd: [0, 3], yd: [-.08, 1.08], yt: [0, .5, 1], xl: 'petal width in cm (simulated flowers)', yl: 'probability', draw: c => { const b = 1.5 - a; return x.map((v, i) => c.line(v, y[i], v, p(v), 'l-b hair')).join('') + (k > .01 ? c.line(b, -.08, b, 1.08, 'mark') : '') + c.path(curve(p, 0, 3), 'l-ink') + x.map((v, i) => c.dot(v, y[i], y[i] ? 'f-b' : 'f-a', 5)).join(''); } });
    const s1 = slider(r, { label: 'Steepness (weight)', min: 0, max: 20, step: .1, val: 1, fmt: v => v.toFixed(1), on: v => { k = v; up(); } }), s2 = slider(r, { label: 'Boundary position', min: .3, max: 2.7, step: .01, val: 1.5, fmt: v => v.toFixed(2) + ' cm', on: v => { a = 1.5 - v; up(); } }); const bs = row(r);
    btn(bs, 'Train it', () => { k = best[1]; a = 1.5 + best[0] / best[1]; s1.set(k); s2.set(1.5 - a); up(); }, 'main'); const rd = read(r), s = say(r);
    const up = () => { ch.draw(); const q = x.map(p); rd([['log loss', f2(ML.logloss(q, y))], ['accuracy at 50%', pct(ML.mean(q.map((v, i) => (v >= .5) === !!y[i] ? 1 : 0)))], ['lowest log loss', f2(ML.logloss(x.map(v => ML.sig(best[0] + best[1] * v)), y))]]); s('Make it too steep and accuracy barely moves, but log loss climbs, because the few mistakes are now made with great confidence.'); }; up();
  };
  VIZ.softmax = r => {
    const N = ['setosa', 'versicolor', 'virginica'], S = [1, 2, .5], g = el('div', 'hb'); r.append(g); N.forEach((n, i) => slider(r, { label: 'Score for ' + n, min: -4, max: 6, step: .1, val: S[i], fmt: v => v.toFixed(1), on: v => { S[i] = v; up(); } })); const s = say(r);
    const up = () => { const p = ML.softmax(S), b = p.indexOf(Math.max(...p)); g.innerHTML = p.map((v, i) => `<div><span>${N[i]}</span><div><i style="width:${v * 100}%"></i></div><b>${(v * 100).toFixed(0)}%</b></div>`).join(''); s(`Predicts <b>${N[b]}</b>. If the flower really is versicolor, the cross-entropy loss is −ln(${p[1].toPrecision(3)}) ≈ <b>${f2(-Math.log(p[1]))}</b>.`); }; up();
  };

  /* Threshold, confusion matrix, ROC and PR */
  VIZ.threshold = r => {
    let t = 0, pos = 30, S, Y; const N = 400;
    const make = () => { const rn = ML.rng(77), np = Math.round(N * pos / 100); S = []; Y = []; for (let i = 0; i < N; i++) { const c = i < np ? 1 : 0; S.push((c ? 1.1 : -1.1) + 1.1 * ML.gauss(rn)); Y.push(c); } }; make();
    key(r, [['f-a', 'really negative'], ['f-b', 'really positive']]);
    const ch = chart(r, { h: 230, label: 'Scores of the two classes with a movable threshold', xd: [-4.5, 4.5], yd: [0, 1], xl: 'score from the classifier', yl: null, m: { l: 12 }, draw: c => { const B = 30, h = [Array(B).fill(0), Array(B).fill(0)]; S.forEach((v, i) => { const b = Math.max(0, Math.min(B - 1, Math.floor((v + 4.5) / 9 * B))); h[Y[i]][b]++; }); const mx = Math.max(...h[0].map((v, i) => v + h[1][i])); let g = c.rect(t, 0, 4.5, 1, 'zone'); for (let b = 0; b < B; b++) { const x0 = -4.5 + b * 9 / B, x1 = x0 + 9 / B, u = h[0][b] / mx * .86, v = h[1][b] / mx * .86; g += c.rect(x0 + .02, 0, x1 - .02, u, 'f-a') + c.rect(x0 + .02, u, x1 - .02, u + v, 'f-b'); } return g + c.line(t, 0, t, 1, 'l-ink') + c.text(t, 1, 'called positive →', 'lab', t > 1.8 ? 'end' : 'start', t > 1.8 ? -8 : 8, 12); } });
    slider(r, { label: 'Decision threshold', min: -4, max: 4, step: .1, val: 0, fmt: v => v.toFixed(1), on: v => { t = v; up(); } });
    slider(r, { label: 'How common is the positive class?', min: 2, max: 50, val: 30, fmt: v => v + ' in 100', on: v => { pos = v; make(); up(); } });
    const cm = el('div', 'cm'); r.append(cm); const rd = read(r); const two = row(r, 'two');
    const cur = () => { const T = [99, ...[...S].sort((a, b) => b - a)], np = Y.reduce((a, b) => a + b); return T.map(v => { const c = ML.counts(S, Y, v); return { ...ML.scores(c), p: c.tp + c.fp ? c.tp / (c.tp + c.fp) : 1, r: c.tp / np }; }); }; let C;
    const roc = chart(two, { h: 210, label: 'ROC curve', xd: [0, 1], yd: [0, 1], xt: [0, .5, 1], yt: [0, .5, 1], xl: 'false positive rate', yl: 'ROC: recall', draw: c => { const q = ML.scores(ML.counts(S, Y, t)); return c.line(0, 0, 1, 1, 'mark') + c.path(C.map(v => [v.fpr, v.r]), 'l-ink') + c.dot(q.fpr, q.recall, 'f-b', 7); } });
    const pr = chart(two, { h: 210, label: 'Precision-recall curve', xd: [0, 1], yd: [0, 1], xt: [0, .5, 1], yt: [0, .5, 1], xl: 'recall', yl: 'PR: precision', draw: c => { const q = ML.scores(ML.counts(S, Y, t)); return c.path(C.slice(1).map(v => [v.r, v.p]), 'l-ink') + (Number.isFinite(q.precision) ? c.dot(q.recall, q.precision, 'f-b', 7) : ''); } }); const s = say(r); let lp = -1, auc = 0;
    const up = () => { if (lp !== pos) { C = cur(); auc = ML.auc(S, Y); lp = pos; } ch.draw(); const c = ML.counts(S, Y, t), q = ML.scores(c); cm.innerHTML = `<span></span><span>Said negative</span><span>Said positive</span><span>Really negative</span><div><b>${c.tn}</b>true negatives</div><div class="bad"><b>${c.fp}</b>false alarms (FP)</div><span>Really positive</span><div class="bad"><b>${c.fn}</b>missed (FN)</div><div><b>${c.tp}</b>true positives</div>`; rd([['precision', pct(q.precision)], ['recall', pct(q.recall)], ['F1', f2(q.f1)], ['accuracy', pct(q.accuracy)]]); roc.draw(); pr.draw(); s(`ROC AUC is ${f2(auc)}. Always answering “negative” would score ${pct(1 - ML.mean(Y))} accuracy here and find nobody.`); }; up();
  };

  /* SVM */
  VIZ.svm = r => {
    const rn = ML.rng(5), A = [], ya = []; for (let i = 0; i < 30; i++) { const c = i % 2 ? 1 : -1; A.push([5 + c * 1.5 + ML.gauss(rn), 5 + c * 1.2 + ML.gauss(rn)]); ya.push(c); } const B = [], yb = []; for (let i = 0; i < 44; i++) { const c = i % 2 ? 1 : -1, q = 2 * Math.PI * rn(), d = c > 0 ? 1.5 * Math.sqrt(rn()) : 2.9 + 1.2 * rn(); B.push([5 + d * Math.cos(q), 5 + d * Math.sin(q)]); yb.push(c); }
    let data = 'a', ker = 'lin', lc = 0, lg = -.5, m; const X = () => data === 'a' ? A : B, y = () => data === 'a' ? ya : yb;
    const bs = row(r); seg(bs, 'Data', [['a', 'Two clouds'], ['b', 'A ring']], data, v => { data = v; up(); }); seg(bs, 'Kernel', [['lin', 'Linear'], ['rbf', 'RBF']], ker, v => { ker = v; up(); });
    const ch = chart(r, { h: W => Math.min(400, W * .8), label: 'SVM boundary, margin and support vectors', xd: [0, 10], yd: [0, 10], xl: null, yl: null, draw: c => { let g = ''; const n = 44; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const f = m.f([(i + .5) / n * 10, (j + .5) / n * 10]); g += c.rect(i / n * 10, j / n * 10, (i + 1) / n * 10, (j + 1) / n * 10, Math.abs(f) < 1 ? 'z-m' : f > 0 ? 'z-b' : 'z-a'); }
      if (ker === 'lin') { const w = [0, 0]; X().forEach((p, i) => { w[0] += m.a[i] * y()[i] * p[0]; w[1] += m.a[i] * y()[i] * p[1]; }); if (Math.hypot(...w) > 1e-4) for (const k of [-1, 0, 1]) { const Y = x => (k - m.b - w[0] * x) / (w[1] || 1e-9); g += c.path([[-50, Y(-50)], [60, Y(60)]], k ? 'l-ink dash thin' : 'l-ink'); } }
      else { /* trace f = 0 with marching squares */ const G = 70, v = Array.from({ length: G + 1 }, (_, i) => Array.from({ length: G + 1 }, (_, j) => m.f([i / G * 10, j / G * 10]))); let d = ''; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], z = []; q.forEach((p, k) => { const u = q[(k + 1) % 4], a = v[p[0]][p[1]], b = v[u[0]][u[1]]; if (a > 0 !== b > 0) { const s = a / (a - b); z.push([(p[0] + s * (u[0] - p[0])) / G * 10, (p[1] + s * (u[1] - p[1])) / G * 10]); } }); for (let k = 0; k + 1 < z.length; k += 2) d += `M${c.x(z[k][0]).toFixed(1)} ${c.y(z[k][1]).toFixed(1)}L${c.x(z[k + 1][0]).toFixed(1)} ${c.y(z[k + 1][1]).toFixed(1)}`; } g += `<path class="l-ink" d="${d}"/>`; }
      return g + X().map((p, i) => (m.sv.includes(i) ? `<circle class="halo" cx="${c.x(p[0])}" cy="${c.y(p[1])}" r="11"/>` : '') + (y()[i] > 0 ? `<rect class="f-b pt" x="${c.x(p[0]) - 5}" y="${c.y(p[1]) - 5}" width="10" height="10"/>` : c.dot(p[0], p[1], 'f-a pt', 5.5))).join(''); } });
    slider(r, { label: 'C, the price of breaking the margin', min: -2, max: 2, step: .25, val: 0, fmt: v => +(10 ** v).toPrecision(2), on: v => { lc = v; up(); } }); const gs = slider(r, { label: 'γ, how local each point’s influence is (RBF)', min: -2, max: 1.5, step: .25, val: -.5, fmt: v => +(10 ** v).toPrecision(2), on: v => { lg = v; up(); } });
    key(r, [['halo', 'support vector'], ['z-m', 'inside the margin, where the model is unsure']]); const rd = read(r);
    const up = () => { gs.box.hidden = ker === 'lin'; m = ML.svm(X(), y(), 10 ** lc, ker === 'lin' ? ML.kLin : ML.kRbf(10 ** lg)); ch.draw(); rd([['support vectors', m.sv.length + ' of ' + X().length], ['training points on the wrong side', X().filter((p, i) => m.f(p) * y()[i] <= 0).length]]); }; up();
  };

  /* Bayes with one feature, then naive Bayes with words */
  VIZ.bayes = r => {
    let pr = 50, x = 172; const A = [166, 7], B = [180, 7]; key(r, [['l-a', 'group A: prior × likelihood'], ['l-b', 'group B: prior × likelihood']]);
    const j = (v, g, p) => p * ML.npdf(v, ...g);
    const ch = chart(r, { h: 260, label: 'Two bell curves scaled by how common each class is', xd: [145, 200], yd: [0, .058], xl: 'height in cm (invented groups)', yl: null, draw: c => c.path([[145, 0], ...curve(v => j(v, A, 1 - pr / 100), 145, 200), [200, 0]], 'l-a wash') + c.path([[145, 0], ...curve(v => j(v, B, pr / 100), 145, 200), [200, 0]], 'l-b wash') + c.line(x, 0, x, .058, 'l-ink thin') + c.dot(x, j(x, A, 1 - pr / 100), 'f-a', 6) + c.dot(x, j(x, B, pr / 100), 'f-b', 6) });
    slider(r, { label: 'The person’s height', min: 150, max: 195, val: 172, fmt: v => v + ' cm', on: v => { x = v; up(); } }); slider(r, { label: 'How common is group B? (the prior)', min: 1, max: 99, val: 50, fmt: v => v + '%', on: v => { pr = v; up(); } }); const g = el('div', 'hb'); r.append(g); const s = say(r);
    const up = () => { ch.draw(); const a = j(x, A, 1 - pr / 100), b = j(x, B, pr / 100), p = b / (a + b); g.innerHTML = [['group A', 1 - p], ['group B', p]].map(([n, v]) => `<div><span>${n}</span><div><i style="width:${v * 100}%"></i></div><b>${Math.round(v * 100)}%</b></div>`).join(''); s(Math.abs(p - .5) < 1e-9 ? `A tie. Both curves are equally tall at ${x} cm.` : `Bayes picks <b>group ${p > .5 ? 'B' : 'A'}</b>, the taller of the two curves at ${x} cm.`); }; up();
  };
  VIZ.words = r => {
    const W = [['winner', .4, .02], ['free', .5, .1], ['prize', .3, .01], ['meeting', .02, .3], ['thesis', .01, .1]], on = new Set(['free']); const bs = row(r); W.forEach(w => { const b = btn(bs, w[0], () => { on.has(w[0]) ? on.delete(w[0]) : on.add(w[0]); up(); }, 'chip'); b.dataset.w = w[0]; }); const t = el('div', 'scroll'); r.append(t); const g = el('div', 'hb'); r.append(g); const s = say(r);
    const up = () => { bs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', on.has(b.dataset.w))); let S = .3, H = .7; const R = [['prior: how common', .3, .7]]; W.filter(w => on.has(w[0])).forEach(w => { S *= w[1]; H *= w[2]; R.push([`contains “${w[0]}”`, w[1], w[2]]); }); const p = S / (S + H); t.innerHTML = `<table><thead><tr><th>Multiply</th><th>if spam</th><th>if not spam</th></tr></thead><tbody>${R.map(q => `<tr><td>${q[0]}</td><td>× ${q[1]}</td><td>× ${q[2]}</td></tr>`).join('')}<tr class="sum"><td>Result</td><td>${S.toPrecision(2)}</td><td>${H.toPrecision(2)}</td></tr></tbody></table>`; g.innerHTML = `<div><span>spam</span><div><i style="width:${p * 100}%"></i></div><b>${p > .995 && p < 1 ? '>99' : p < .005 ? '<1' : Math.round(p * 100)}%</b></div>`; s('The word probabilities are invented for this example. For simplicity it uses only the words present.'); }; up();
  };

  /* Trees, forests, boosting on one feature */
  VIZ.trees = r => {
    const rn = ML.rng(9), f = v => Math.sin(v) + v * .25, x = Array.from({ length: 40 }, () => rn() * 10), y = x.map(v => f(v) + .35 * ML.gauss(rn)), vx = Array.from({ length: 200 }, () => rn() * 10), vy = vx.map(v => f(v) + .35 * ML.gauss(rn));
    let mode = 'tree', dep = 1, nt = 1, nb = 0, lr = .3, m; const bs = row(r); seg(bs, 'Model', [['tree', 'One tree'], ['forest', 'Random forest'], ['boost', 'Boosting']], mode, v => { mode = v; up(); }); key(r, [['f-a', 'training data'], ['l-b', 'prediction'], ['l-ink dash', 'true pattern']]);
    const ch = chart(r, { h: 280, label: 'Training data with the model’s step-shaped prediction', xd: [0, 10], yd: [-1.5, 4.2], xl: 'feature', yl: 'target', draw: c => (mode === 'forest' ? m.trees.slice(0, 12).map(t => c.path(curve(t, 0, 10, 400), 'l-b faint')).join('') : '') + c.path(curve(f, 0, 10), 'l-ink dash thin') + x.map((v, i) => c.dot(v, y[i], 'f-a', 4.5)).join('') + c.path(curve(m, 0, 10, 500), 'l-b') });
    const a = slider(r, { label: 'Tree depth (questions in a row)', min: 1, max: 10, val: 1, on: v => { dep = v; up(); } }), b = slider(r, { label: 'Number of trees', min: 1, max: 100, val: 1, on: v => { nt = v; up(); } }), c1 = slider(r, { label: 'Boosting rounds', min: 0, max: 150, val: 0, on: v => { nb = v; up(); } }), c2 = slider(r, { label: 'Learning rate', min: .05, max: 1, step: .05, val: .3, fmt: v => v.toFixed(2), on: v => { lr = v; up(); } });
    const rt = el('div'); r.append(rt); const rc = chart(rt, { h: 150, label: 'What boosting still gets wrong', xd: [0, 10], yd: [-2.6, 2.6], xl: null, yl: 'errors left for the next tree', m: { l: 44 }, draw: c => mode !== 'boost' ? '' : c.line(0, 0, 10, 0, 'axis') + x.map((v, i) => c.line(v, 0, v, m.res.at(-1)[i], 'l-a thin') + c.dot(v, m.res.at(-1)[i], 'f-a', 3)).join('') }); const rd = read(r), s = say(r);
    const up = () => { a.box.hidden = mode !== 'tree'; b.box.hidden = mode !== 'forest'; c1.box.hidden = c2.box.hidden = rt.hidden = mode !== 'boost'; m = mode === 'tree' ? ML.tree(x, y, dep) : mode === 'forest' ? ML.forest(x, y, nt, 3) : ML.boost(x, y, nb, lr); ch.draw(); rc.draw(); rd([['training error', f2(ML.mse(x.map(m), y))], ['error on new data', f2(ML.mse(vx.map(m), vy))]]);
      s(mode === 'tree' ? (dep === 1 ? 'One question, two answers. Each side predicts its average.' : dep < 6 ? 'More questions, finer steps.' : 'Almost every point has its own leaf. Training error heads to zero while new data gets worse.') : mode === 'forest' ? 'Faint lines are single trees, each grown on its own random resample. They overfit in different ways, so their average is calmer. With one feature there is nothing to choose between at a split, so this shows only the resampling half of a random forest.' : nb === 0 ? 'Round 0 predicts the average for everyone. Add rounds to see each new tree fit the errors that are left.' : 'Each small tree is trained on the errors below, then a fraction of it is added. Watch the errors shrink, then check whether new data still benefits.'); }; up();
  };

  /* Forward feature selection */
  VIZ.forward = r => {
    const rn = ML.rng(4), n = 60, N = ['income', 'distance to sea', 'rooms', 'building age', 'house number', 'postman’s height'], X = Array.from({ length: n }, () => { const a = ML.gauss(rn); return [a, ML.gauss(rn), .85 * a + .53 * ML.gauss(rn), ML.gauss(rn), ML.gauss(rn), ML.gauss(rn)]; }), y = X.map(q => 2.6 * q[0] - 1.5 * q[1] + .8 * q[3] + 1.2 * ML.gauss(rn));
    let ch = [], sc = 0, end = false; const g = el('div', 'hb wide'), hd = el('p', 'say'); r.append(hd, g); const bs = row(r), s = say(r);
    const cand = () => N.map((_, i) => ch.includes(i) ? null : ML.cvR2(X, y, [...ch, i]));
    btn(bs, 'Add the best feature', () => { const c = cand(), b = c.reduce((q, v, i) => v !== null && (q < 0 || v > c[q]) ? i : q, -1); if (b < 0) return; if (c[b] <= sc + .005) { end = true; } else { ch.push(b); sc = c[b]; } up(); }, 'main'); btn(bs, 'Start over', () => { ch = []; sc = 0; end = false; up(); });
    const up = () => { const c = cand(); hd.innerHTML = `Chosen so far: <b>${ch.length ? ch.map(i => N[i]).join(', ') : 'nothing'}</b>. Score: <b>${f2(sc)}</b>`; g.innerHTML = c.map((v, i) => `<div class="${v === null ? 'in' : ''}"><span>${N[i]}</span><div><i style="width:${Math.max(0, v === null ? 0 : v) * 100}%"></i></div><b>${v === null ? 'in' : f2(v)}</b></div>`).join(''); s(end ? 'Stop. No remaining feature improves the cross-validated score by more than 0.005.' : 'Each bar is the cross-validated R² you would get by adding that feature to the ones already chosen.'); }; up();
  };
}
