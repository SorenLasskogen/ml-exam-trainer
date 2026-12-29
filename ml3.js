/* Algorithms for the detection and audio figures. */
{
  /* Boxes are [x1, y1, x2, y2]. */
  ML.inter = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  ML.area = a => (a[2] - a[0]) * (a[3] - a[1]);
  ML.iou = (a, b) => { const i = ML.inter(a, b); return i / (ML.area(a) + ML.area(b) - i); };
  /* Non-maximum suppression. Returns 'weak', 'dup' or 'keep' for each box. */
  ML.nms = (B, conf, lim) => { const R = B.map(b => b.s < conf ? 'weak' : ''), kept = []; B.map((_, i) => i).filter(i => !R[i]).sort((i, j) => B[j].s - B[i].s).forEach(i => { if (kept.some(j => ML.iou(B[i].b, B[j].b) > lim)) R[i] = 'dup'; else { R[i] = 'keep'; kept.push(i); } }); return R; };
  /* Radix-2 FFT magnitudes for the first half of the spectrum. */
  ML.fft = x => { const n = x.length, re = Float64Array.from(x), im = new Float64Array(n); for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; } } for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len; for (let i = 0; i < n; i += len) for (let k = 0; k < len / 2; k++) { const c = Math.cos(a * k), s = Math.sin(a * k), p = i + k, q = p + len / 2, u = re[q] * c - im[q] * s, v = re[q] * s + im[q] * c; re[q] = re[p] - u; im[q] = im[p] - v; re[p] += u; im[p] += v; } } return Array.from({ length: n / 2 }, (_, i) => Math.hypot(re[i], im[i])); };
  ML.stft = (x, N) => { const out = [], w = Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)); for (let s = 0; s + N <= x.length; s += N / 2) out.push(ML.fft(w.map((v, i) => v * x[s + i])).map(v => v / N)); return out; };
  ML.mel = f => 2595 * Math.log10(1 + f / 700); ML.unmel = m => 700 * (10 ** (m / 2595) - 1);
}
