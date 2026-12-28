/* Small, dependency-free versions of the algorithms the lessons show. Everything on the page is computed here, live. */
(function (root) {
  const ML = {};
  ML.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  ML.gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  ML.mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  ML.mse = (p, y) => ML.mean(p.map((v, i) => (v - y[i]) ** 2));
  ML.range = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));

  /* Solve A x = b by Gaussian elimination with pivoting. */
  ML.solve = (A, b) => {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c] || 1e-12;
      for (let r = c + 1; r < n; r++) { const f = M[r][c] / d; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
    }
    const x = Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / (M[r][r] || 1e-12); }
    return x;
  };

  /* Least squares, X without intercept column. alpha is a ridge penalty on the weights, never on the intercept. */
  ML.ols = (X, y, alpha = 0) => {
    const Z = X.map(r => [1, ...r]), n = Z[0].length;
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Z.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i ? alpha : 0)));
    return ML.solve(A, Array.from({ length: n }, (_, i) => Z.reduce((s, r, k) => s + r[i] * y[k], 0)));
  };
  ML.lin = (w, r) => w[0] + r.reduce((s, v, i) => s + v * w[i + 1], 0);

  /* Polynomial least squares. A Chebyshev basis spans the same polynomials and stays numerically stable. */
  const cheb = (x, d, a) => { const t = x / a, o = [t]; let p = 1, q = t; for (let k = 2; k <= d; k++) { [p, q] = [q, 2 * t * q - p]; o.push(q); } return o; };
  ML.poly = (x, y, d, a = 3) => { const w = ML.ols(x.map(v => cheb(v, d, a)), y); return v => ML.lin(w, cheb(v, d, a)); };

  ML.quad = x => 0.5 * x * x + x + 2;
  ML.quadData = (seed, m, noise = 1) => { const r = ML.rng(seed), x = Array.from({ length: m }, () => -3 + 6 * r()), y = x.map(v => ML.quad(v) + noise * ML.gauss(r)); return { x, y }; };

  ML.folds = (n, k) => Array.from({ length: n }, (_, i) => Math.floor(i * k / n));
  ML.cv = (x, y, d, k) => { const f = ML.folds(x.length, k); return Array.from({ length: k }, (_, j) => { const tr = f.map((v, i) => v !== j ? i : -1).filter(i => i >= 0), va = f.map((v, i) => v === j ? i : -1).filter(i => i >= 0); const g = ML.poly(tr.map(i => x[i]), tr.map(i => y[i]), d); return ML.mse(va.map(i => g(x[i])), va.map(i => y[i])); }); };

  ML.biasVar = (d, sets, grid) => {
    const P = sets.map(s => { const g = ML.poly(s.x, s.y, d); return grid.map(g); });
    const avg = grid.map((_, i) => ML.mean(P.map(p => p[i])));
    return { curves: P, avg, bias2: ML.mean(avg.map((v, i) => (v - ML.quad(grid[i])) ** 2)), variance: ML.mean(grid.map((_, i) => ML.mean(P.map(p => (p[i] - avg[i]) ** 2)))) };
  };

  ML.standardise = X => { const n = X[0].length, mu = [], sd = []; for (let j = 0; j < n; j++) { const c = X.map(r => r[j]); mu[j] = ML.mean(c); sd[j] = Math.sqrt(ML.mean(c.map(v => (v - mu[j]) ** 2))) || 1; } return { Z: X.map(r => r.map((v, j) => (v - mu[j]) / sd[j])), mu, sd }; };
  /* Lasso: MSE + 2 alpha sum|w|, by coordinate descent on standardised features (same optimum as scikit-learn's Lasso). */
  ML.lasso = (X, y, alpha) => {
    const m = X.length, n = X[0].length, b = ML.mean(y), w = Array(n).fill(0), r = y.map(v => v - b);
    for (let it = 0; it < 400; it++) for (let j = 0; j < n; j++) {
      let rho = 0, z = 0; for (let i = 0; i < m; i++) { rho += X[i][j] * (r[i] + X[i][j] * w[j]); z += X[i][j] ** 2; }
      rho /= m; z /= m; const nw = Math.sign(rho) * Math.max(0, Math.abs(rho) - alpha) / z, d = nw - w[j];
      if (d) { for (let i = 0; i < m; i++) r[i] -= d * X[i][j]; w[j] = nw; }
    }
    return [b, ...w];
  };

  ML.sig = t => 1 / (1 + Math.exp(-t));
  ML.logloss = (p, y) => -ML.mean(p.map((v, i) => Math.log(Math.min(1 - 1e-12, Math.max(1e-12, y[i] ? v : 1 - v)))));
  /* One-feature logistic regression by Newton's method, with a whisper of L2 so it always converges. */
  ML.logit1 = (x, y, l2 = 1e-3) => { let a = 0, b = 0; for (let it = 0; it < 60; it++) { let g0 = 0, g1 = l2 * b, h0 = 1e-9, h1 = l2, hc = 0; x.forEach((v, i) => { const p = ML.sig(a + b * v), q = p * (1 - p); g0 += p - y[i]; g1 += (p - y[i]) * v; h0 += q; h1 += q * v * v; hc += q * v; }); const D = h0 * h1 - hc * hc || 1e-9; a -= (h1 * g0 - hc * g1) / D; b -= (h0 * g1 - hc * g0) / D; } return [a, b]; };
  ML.softmax = s => { const m = Math.max(...s), e = s.map(v => Math.exp(v - m)), t = e.reduce((a, b) => a + b); return e.map(v => v / t); };

  ML.knn = (P, x, y, k) => { const d = P.map(p => [(p[0] - x) ** 2 + (p[1] - y) ** 2, p[2]]).sort((a, b) => a[0] - b[0]).slice(0, k); return d.reduce((s, v) => s + v[1], 0) / d.length; };

  ML.counts = (s, y, t) => { let tp = 0, fp = 0, fn = 0, tn = 0; s.forEach((v, i) => { if (v >= t) y[i] ? tp++ : fp++; else y[i] ? fn++ : tn++; }); return { tp, fp, fn, tn }; };
  ML.scores = c => { const P = c.tp + c.fp ? c.tp / (c.tp + c.fp) : NaN, R = c.tp + c.fn ? c.tp / (c.tp + c.fn) : NaN; return { precision: P, recall: R, f1: 2 * c.tp / (2 * c.tp + c.fp + c.fn), fpr: c.fp / (c.fp + c.tn), accuracy: (c.tp + c.tn) / (c.tp + c.fp + c.fn + c.tn) }; };
  ML.auc = (s, y) => { let n = 0, w = 0; s.forEach((a, i) => { if (y[i]) s.forEach((b, j) => { if (!y[j]) { n++; w += a > b ? 1 : a === b ? .5 : 0; } }); }); return w / n; };

  /* Soft-margin SVM by SMO, always moving the pair that violates the optimality conditions most. y is -1 or 1. */
  ML.svm = (X, y, C, K) => {
    const n = X.length, a = Array(n).fill(0), G = Array(n).fill(-1), Q = X.map(p => X.map(q => K(p, q)));
    for (let it = 0; it < 60000; it++) {
      let i = -1, j = -1, hi = -1e99, lo = 1e99;
      for (let t = 0; t < n; t++) { const v = -y[t] * G[t]; if ((y[t] > 0 ? a[t] < C : a[t] > 0) && v > hi) { hi = v; i = t; } if ((y[t] > 0 ? a[t] > 0 : a[t] < C) && v < lo) { lo = v; j = t; } }
      if (hi - lo < 1e-4) break;
      let d = (hi - lo) / Math.max(1e-12, Q[i][i] + Q[j][j] - 2 * Q[i][j]);
      d = Math.min(d, y[i] > 0 ? C - a[i] : a[i], y[j] > 0 ? a[j] : C - a[j]);
      a[i] += y[i] * d; a[j] -= y[j] * d;
      for (let t = 0; t < n; t++) G[t] += y[t] * d * (Q[t][i] - Q[t][j]);
    }
    let up = 1e99, dn = -1e99, s = 0, c = 0;
    for (let t = 0; t < n; t++) { const v = -y[t] * G[t]; if (a[t] > 1e-6 && a[t] < C - 1e-6) { s += v; c++; } if (y[t] > 0 ? a[t] < C : a[t] > 0) dn = Math.max(dn, v); if (y[t] > 0 ? a[t] > 0 : a[t] < C) up = Math.min(up, v); }
    const b = c ? s / c : (up + dn) / 2;
    return { a, b, f: p => X.reduce((s, q, t) => a[t] > 1e-9 ? s + a[t] * y[t] * K(q, p) : s, b), sv: a.map((v, i) => v > 1e-6 ? i : -1).filter(i => i >= 0) };
  };
  ML.kLin = (p, q) => p[0] * q[0] + p[1] * q[1];
  ML.kRbf = g => (p, q) => Math.exp(-g * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2));

  ML.npdf = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

  /* One-feature regression tree: each split minimises the summed squared error. */
  ML.tree = (x, y, depth, min = 1) => {
    const build = (idx, d) => {
      const v = ML.mean(idx.map(i => y[i])); if (!d || idx.length < 2 * min) return { v };
      idx = [...idx].sort((a, b) => x[a] - x[b]); const n = idx.length; let L = 0, T = idx.reduce((s, i) => s + y[i], 0), best = -1e99, at = -1;
      for (let k = 1; k < n; k++) { L += y[idx[k - 1]]; if (k < min || n - k < min || x[idx[k]] === x[idx[k - 1]]) continue; const g = L * L / k + (T - L) ** 2 / (n - k); if (g > best) { best = g; at = k; } }
      if (at < 0 || best - T * T / n < 1e-12) return { v };
      return { t: (x[idx[at - 1]] + x[idx[at]]) / 2, l: build(idx.slice(0, at), d - 1), r: build(idx.slice(at), d - 1) };
    };
    const root = build(x.map((_, i) => i), depth), f = q => { let n = root; while (n.t !== undefined) n = q <= n.t ? n.l : n.r; return n.v; };
    f.leaves = (function c(n) { return n.t === undefined ? 1 : c(n.l) + c(n.r); })(root); f.root = root; return f;
  };
  ML.forest = (x, y, n, seed, depth = 20) => { const r = ML.rng(seed), T = Array.from({ length: n }, () => { const s = x.map(() => Math.floor(r() * x.length)); return ML.tree(s.map(i => x[i]), s.map(i => y[i]), depth); }); const f = q => ML.mean(T.map(t => t(q))); f.trees = T; return f; };
  ML.boost = (x, y, n, lr, depth = 2) => { const b = ML.mean(y), T = []; let p = y.map(() => b), res = y.map(v => v - b); const hist = [res]; for (let k = 0; k < n; k++) { const t = ML.tree(x, res, depth); T.push(t); p = p.map((v, i) => v + lr * t(x[i])); res = y.map((v, i) => v - p[i]); hist.push(res); } const f = q => T.reduce((s, t) => s + lr * t(q), b); f.res = hist; f.trees = T; return f; };

  /* k-fold cross-validated R2 of least squares on the chosen columns. */
  ML.cvR2 = (X, y, cols, k = 5) => { const f = ML.folds(y.length, k); return ML.mean(Array.from({ length: k }, (_, j) => { const tr = [], va = []; f.forEach((v, i) => (v === j ? va : tr).push(i)); const w = ML.ols(tr.map(i => cols.map(c => X[i][c])), tr.map(i => y[i])), m = ML.mean(va.map(i => y[i])); return 1 - va.reduce((s, i) => s + (y[i] - ML.lin(w, cols.map(c => X[i][c]))) ** 2, 0) / va.reduce((s, i) => s + (y[i] - m) ** 2, 0); })); };

  root.ML = ML; if (typeof module !== 'undefined') module.exports = ML;
})(typeof window !== 'undefined' ? window : globalThis);
