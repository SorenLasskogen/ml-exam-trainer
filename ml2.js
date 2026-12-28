/* Algorithms for Day 2: clustering, mixtures, PCA, a small neural network, convolution. */
{
  const d2 = (a, b) => a.reduce((s, v, j) => s + (v - b[j]) ** 2, 0);
  ML.assign = (P, C) => P.map(p => { let b = 0; C.forEach((c, i) => { if (d2(p, c) < d2(p, C[b])) b = i; }); return b; });
  ML.centre = (P, L, C) => C.map((c, k) => { const q = P.filter((_, i) => L[i] === k); return q.length ? c.map((_, j) => ML.mean(q.map(v => v[j]))) : c; });
  ML.inertia = (P, L, C) => P.reduce((s, p, i) => s + d2(p, C[L[i]]), 0);
  ML.pick = (P, k, r) => { const s = new Set; while (s.size < k) s.add(Math.floor(r() * P.length)); return [...s].map(i => [...P[i]]); };
  ML.kmeans = (P, k, r, runs = 10) => { let best = null; for (let t = 0; t < runs; t++) { let C = ML.pick(P, k, r), L = ML.assign(P, C); for (let i = 0; i < 100; i++) { C = ML.centre(P, L, C); const n = ML.assign(P, C); if (n.every((v, j) => v === L[j])) break; L = n; } const I = ML.inertia(P, L, C); if (!best || I < best.I) best = { C, L, I }; } return best; };
  ML.silhouette = (P, L, k) => ML.mean(P.map((p, i) => { const s = Array(k).fill(0), n = Array(k).fill(0); P.forEach((q, j) => { if (i !== j) { s[L[j]] += Math.sqrt(d2(p, q)); n[L[j]]++; } }); if (!n[L[i]]) return 0; const a = s[L[i]] / n[L[i]], b = Math.min(...s.map((v, c) => c !== L[i] && n[c] ? v / n[c] : 1e9)); return (b - a) / Math.max(a, b); }));

  /* Gaussian mixture with full covariance in two dimensions, fitted by EM from a k-means start. */
  ML.g2 = (p, m, S) => { const D = S[0] * S[2] - S[1] ** 2, x = p[0] - m[0], y = p[1] - m[1]; return Math.exp(-.5 * (S[2] * x * x - 2 * S[1] * x * y + S[0] * y * y) / D) / (2 * Math.PI * Math.sqrt(D)); };
  ML.gmm = (P, k, r, it = 200) => {
    const s = ML.kmeans(P, k, r); let R = P.map((_, i) => Array.from({ length: k }, (_, c) => +(s.L[i] === c))), M, S, W;
    for (let t = 0; t <= it; t++) {
      const N = Array.from({ length: k }, (_, c) => R.reduce((a, q) => a + q[c], 0)); W = N.map(v => v / P.length);
      M = N.map((n, c) => [0, 1].map(a => P.reduce((q, p, i) => q + R[i][c] * p[a], 0) / n));
      S = N.map((n, c) => { const o = [1e-6, 0, 1e-6]; P.forEach((p, i) => { const x = p[0] - M[c][0], y = p[1] - M[c][1], w = R[i][c] / n; o[0] += w * x * x; o[1] += w * x * y; o[2] += w * y * y; }); return o; });
      R = P.map(p => { const q = W.map((w, c) => w * ML.g2(p, M[c], S[c])), z = q.reduce((a, b) => a + b); return q.map(v => v / z); });
    }
    return { R, M, S, W };
  };
  /* Average-linkage agglomerative clustering. Returns the merge tree. */
  ML.agglo = P => { let C = P.map((p, i) => ({ id: [i], h: 0 })); while (C.length > 1) { let b = [1e9]; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { let s = 0; for (const u of C[i].id) for (const v of C[j].id) s += Math.sqrt(d2(P[u], P[v])); s /= C[i].id.length * C[j].id.length; if (s < b[0]) b = [s, i, j]; } const [h, i, j] = b, n = { id: [...C[i].id, ...C[j].id], h, a: C[i], b: C[j] }; C = C.filter((_, t) => t !== i && t !== j); C.push(n); } return C[0]; };

  /* PCA by power iteration with deflation. X is an array of rows. */
  ML.pca = (X, d) => {
    const n = X[0].length, mu = X[0].map((_, j) => ML.mean(X.map(r => r[j]))), Z = X.map(r => r.map((v, j) => v - mu[j])), A = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => ML.mean(Z.map(r => r[a] * r[b])))), tot = A.reduce((s, r, i) => s + r[i], 0), V = [], E = [], g = ML.rng(1);
    for (let c = 0; c < d; c++) { let v = Array.from({ length: n }, () => g() - .5), l = 0; for (let t = 0; t < 400; t++) { const w = A.map(r => r.reduce((s, q, j) => s + q * v[j], 0)); for (const u of V) { const p = w.reduce((s, q, j) => s + q * u[j], 0); u.forEach((q, j) => w[j] -= p * q); } l = Math.hypot(...w) || 1e-12; const nv = w.map(q => q / l); const dd = Math.hypot(...nv.map((q, j) => q - v[j])); v = nv; if (dd < 1e-9) break; } V.push(v); E.push(l); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) A[a][b] -= l * v[a] * v[b]; }
    return { mu, V, E, tot, enc: x => V.map(v => v.reduce((s, q, j) => s + q * (x[j] - mu[j]), 0)), dec: z => mu.map((m, j) => z.reduce((s, q, c) => s + q * V[c][j], m)) };
  };

  /* One hidden layer, sigmoid output, binary cross-entropy, trained with Adam on all the data. h = 0 means no hidden layer. */
  ML.net = (h, act, seed) => {
    const r = ML.rng(seed), n = h ? h * 3 + h + 1 : 3, w = Array.from({ length: n }, () => ML.gauss(r) * (h ? .9 : .1)), m = Array(n).fill(0), v = Array(n).fill(0); let t = 0;
    const f = { relu: z => Math.max(0, z), tanh: Math.tanh, none: z => z }[act], df = { relu: z => +(z > 0), tanh: z => 1 - Math.tanh(z) ** 2, none: () => 1 }[act];
    const out = p => { if (!h) return ML.sig(w[0] * p[0] + w[1] * p[1] + w[2]); let s = w[h * 4]; for (let i = 0; i < h; i++) s += w[h * 3 + i] * f(w[i * 3] * p[0] + w[i * 3 + 1] * p[1] + w[i * 3 + 2]); return ML.sig(s); };
    const step = (X, y, lr) => { const g = Array(n).fill(0); X.forEach((p, k) => { const e = (out(p) - y[k]) / X.length; if (!h) { g[0] += e * p[0]; g[1] += e * p[1]; g[2] += e; return; } g[h * 4] += e; for (let i = 0; i < h; i++) { const z = w[i * 3] * p[0] + w[i * 3 + 1] * p[1] + w[i * 3 + 2], b = e * w[h * 3 + i] * df(z); g[h * 3 + i] += e * f(z); g[i * 3] += b * p[0]; g[i * 3 + 1] += b * p[1]; g[i * 3 + 2] += b; } }); t++; for (let i = 0; i < n; i++) { m[i] = .9 * m[i] + .1 * g[i]; v[i] = .999 * v[i] + .001 * g[i] ** 2; w[i] -= lr * (m[i] / (1 - .9 ** t)) / (Math.sqrt(v[i] / (1 - .999 ** t)) + 1e-8); } return g; };
    return { out, step, w, n, loss: (X, y) => ML.logloss(X.map(out), y) };
  };

  /* 2D convolution as CNNs use it (cross-correlation), with stride and zero padding. */
  ML.conv = (I, K, s = 1, p = 0) => { const n = I.length, k = K.length, o = Math.floor((n + 2 * p - k) / s) + 1; return Array.from({ length: o }, (_, a) => Array.from({ length: o }, (_, b) => { let t = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) t += K[i][j] * (I[a * s + i - p]?.[b * s + j - p] ?? 0); return t; })); };
  ML.pool = (I, kind) => Array.from({ length: I.length / 2 }, (_, a) => Array.from({ length: I.length / 2 }, (_, b) => { const q = [I[2 * a][2 * b], I[2 * a][2 * b + 1], I[2 * a + 1][2 * b], I[2 * a + 1][2 * b + 1]]; return kind === 'max' ? Math.max(...q) : ML.mean(q); }));
}
