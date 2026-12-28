/* MUNDO: transforma um mapa em chão, paredes, trilhos e caminhos. Sem desenho: roda igual no navegador e nos testes. */
import { MAPAS, PEGA } from './mapas.js';
const { sin, cos, max, min, abs, hypot, sqrt, PI, atan2, round, floor } = Math, CEL = 1.5, LISO = .95, FUNDO = 1 - sqrt(1 - LISO * LISO);
export const giroCurto = a => atan2(sin(a), cos(a));
/* altura da rampa curva: t de 0 a 1 */
export const curva = t => (1 - sqrt(1 - (t * LISO) ** 2)) / FUNDO;
const distSeg = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = max(0, min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return [hypot(x - a - u * t, z - b - v * t), t]; };

const S2 = {};
export class Mundo {
  constructor(id) {
    const m = this.m = MAPAS[id]; this.id = id; const R = (x, z, w, d, r, o) => ({ x, z, w: w / 2, d: d / 2, s: sin(r || 0), c: cos(r || 0), r: r || 0, ...o });
    this.S = [...m.caixas.map(o => R(o.x, o.z, o.w, o.d, o.r, { k: 'caixa', h: o.h, e: o.e })), ...m.rampas.map(o => R(o.x, o.z, o.w, o.l, o.r, { k: 'rampa', h: o.h, e: o.e })), ...m.quartos.map(o => R(o.x, o.z, o.w, o.l, o.r, { k: 'quarto', h: o.h })), ...m.quadras.map(q => { const [a, b, c, d] = q.r; return R((a + c) / 2, (b + d) / 2, c - a, d - b, 0, { k: 'caixa', h: 30, e: 'quadra' }); })];
    /* a base de cada peça segue o morro no centro dela */
    for (const s of this.S) s.y0 = m.alt(s.x, s.z);
    this.C = [...m.arvores.map(([x, z]) => [x, z, .3]), ...(m.palmeiras || []).map(([x, z]) => [x, z, .28]), ...m.postes.map(([x, z]) => [x, z, .16]), ...m.redondos.filter(o => o.h).map(o => [o.x, o.z, o.r]), ...m.bancos.flatMap(([x, z, r]) => [-.6, 0, .6].map(k => [x + cos(r) * k, z - sin(r) * k, .3]))];
    this.T = m.trilhos.map(([a, b, c, d, h], i) => { const ya = m.alt(a, b) + h, yb = m.alt(c, d) + h, l = hypot(c - a, d - b); return { i, a: [a, ya, b], b: [c, yb, d], h, l, r: atan2(c - a, d - b) }; });
    this.turbos = m.turbos; this.pontos = m.pontos.map(([nome, x, z]) => ({ nome, x, z })); this.fazLinha(); this.fazGrade(); this.fazLances();
  }
  piso(x, z) { let t = this.m.base; for (const p of this.m.pisos) { if (p.r ? x >= p.r[0] && z >= p.r[1] && x <= p.r[2] && z <= p.r[3] : p.c ? hypot(x - p.c[0], z - p.c[1]) < p.c[2] : this.noCaminho(p, x, z)) t = p.t; } return t; }
  noCaminho(p, x, z) { const q = p.p, n = q.length; for (let i = 0; i < (p.fecha ? n : n - 1); i++) { const a = q[i], b = q[(i + 1) % n]; if (distSeg(x, z, a[0], a[1], b[0], b[1])[0] < p.w / 2) return true; } return false; }
  terra(x, z) { let y = this.m.alt(x, z); for (const [a, b, c, d] of this.m.calc) if (x > a && x < c && z > b && z < d) return y + .13; return y; }
  /* altura de uma peça num ponto do espaço dela (u: lado, v: frente) */
  topo(s, v) { return s.y0 + (s.k === 'caixa' ? s.h : s.k === 'rampa' ? s.h * max(0, min(1, (v + s.d) / (2 * s.d))) : s.h * curva(max(0, min(1, (v + s.d) / (2 * s.d))))); }
  /* o chão mais alto que dá para pisar estando na altura y */
  chao(x, z, y, sai = {}) {
    sai.y = this.terra(x, z); sai.s = null;
    for (const s of this.S) { const dx = x - s.x, dz = z - s.z, u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c; if (abs(u) > s.w || abs(v) > s.d) continue; const h = this.topo(s, v); if (h > sai.y && h <= y + .42) { sai.y = h; sai.s = s; } }
    return sai;
  }
  /* empurra para fora do que é alto demais. Devolve a batida: { nx, nz } ou null */
  bate(p, raio) {
    let nx = 0, nz = 0, bateu = false; const m = this.m, e = this.chao(p.x, p.z, p.y + .1, S2).s; /* em cima de rampa, o platô encostado nela não segura */ if (e && e.k !== 'caixa' && !p.ar) raio = .02;
    for (const s of this.S) { const dx = p.x - s.x, dz = p.z - s.z, u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c, fu = s.w + raio - abs(u), fv = s.d + raio - abs(v); if (fu <= 0 || fv <= 0) continue; const h = this.topo(s, max(-s.d, min(s.d, v))); if (h <= p.y + .42) continue;
      let a = 0, b = 0; if (fu < fv) a = (u > 0 ? 1 : -1) * fu; else b = (v > 0 ? 1 : -1) * fv; const X = a * s.c + b * s.s, Z = -a * s.s + b * s.c; p.x += X; p.z += Z; const l = hypot(X, Z) || 1; nx += X / l; nz += Z / l; bateu = true; }
    for (const [x, z, r] of this.C) { const dx = p.x - x, dz = p.z - z, d = hypot(dx, dz), f = r + raio - d; if (f <= 0) continue; if (p.y > this.m.alt(x, z) + 5) continue; const k = d || 1; p.x += dx / k * f; p.z += dz / k * f; nx += dx / k; nz += dz / k; bateu = true; }
    if (abs(p.x) > m.lx) { nx -= p.x > 0 ? 1 : -1; p.x = max(-m.lx, min(m.lx, p.x)); bateu = true; } if (abs(p.z) > m.lz) { nz -= p.z > 0 ? 1 : -1; p.z = max(-m.lz, min(m.lz, p.z)); bateu = true; }
    if (!bateu) return null; const l = hypot(nx, nz) || 1; return { nx: nx / l, nz: nz / l };
  }
  /* corrimão ao alcance de quem está no ar */
  acha(p, longe) { let melhor = null, md = longe; for (const t of this.T) { const [d, k] = distSeg(p.x, p.z, t.a[0], t.a[2], t.b[0], t.b[2]); if (d > md || k <= .01 || k >= .99) continue; const y = t.a[1] + (t.b[1] - t.a[1]) * k; if (p.y < y - .35 || p.y > y + .6) continue; const c = cos(giroCurto(p.h - t.r)); if (abs(c) < .5) continue; md = d; melhor = { t, k, s: c > 0 ? 1 : -1 }; } return melhor; }

  /* ---- a linha da corrida: um ponto a cada metro e meio ---- */
  fazLinha() {
    const P = this.m.pista, n = P.length, L = [], cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < n; i++) { const [a, b, c, d] = [P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n]], q = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / .5); for (let k = 0; k < q; k++) L.push([cr(a[0], b[0], c[0], d[0], k / q), cr(a[1], b[1], c[1], d[1], k / q)]); }
    const S = [L[0]]; let r = 0; for (let i = 1; i <= L.length; i++) { const a = L[i - 1], b = L[i % L.length]; r += hypot(b[0] - a[0], b[1] - a[1]); if (r >= 1.5) { S.push(b); r = 0; } } this.linha = S; this.volta = S.length * 1.5; this.rumo = S.map((a, i) => { const b = S[(i + 2) % S.length]; return atan2(b[0] - a[0], b[1] - a[1]); });
  }
  /* índice da linha mais perto, procurando em volta do último */
  naLinha(x, z, i0 = -1, volta = 14) { const L = this.linha, n = L.length; let m = 0, md = 1e9; if (i0 < 0) for (let i = 0; i < n; i++) { const d = hypot(L[i][0] - x, L[i][1] - z); if (d < md) { md = d; m = i; } } else for (let k = -volta; k <= volta * 2; k++) { const i = (i0 + k + n) % n, d = hypot(L[i][0] - x, L[i][1] - z); if (d < md) { md = d; m = i; } } return m; }

  /* ---- grade para os bots acharem caminho ---- */
  fazGrade() {
    const { lx, lz } = this.m, W = this.gw = Math.ceil(lx * 2 / CEL) + 1, H = this.gh = Math.ceil(lz * 2 / CEL) + 1; this.g = new Uint8Array(W * H); this.custo = new Float32Array(W * H).fill(1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i * CEL - lx, z = j * CEL - lz, q = j * W + i, y = this.terra(x, z); let b = 0; for (const s of this.S) { const dx = x - s.x, dz = z - s.z, u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c; if (abs(u) < s.w + .95 && abs(v) < s.d + .95 && s.y0 + s.h > y + .4) b = 1; } for (const [cx, cz, r] of this.C) if (hypot(cx - x, cz - z) < r + .8) b = 1; for (const t of this.T) if (distSeg(x, z, t.a[0], t.a[2], t.b[0], t.b[2])[0] < .5) this.custo[q] = 1.6; this.g[q] = b; const p = this.piso(x, z); this.custo[q] *= 1 / (PEGA[p] || 1) ** 1.5; }
  }
  cel(x, z) { const i = max(0, min(this.gw - 1, round((x + this.m.lx) / CEL))), j = max(0, min(this.gh - 1, round((z + this.m.lz) / CEL))); return j * this.gw + i; }
  livreEm(x, z) { return !this.g[this.cel(x, z)]; }
  livre(a, b) { const d = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .7); for (let i = min(2, n - 1); i < n; i++) if (this.g[this.cel(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)]) return false; return true; }
  perto(q) { if (!this.g[q]) return q; const W = this.gw; for (let r = 1; r < 8; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (max(abs(i), abs(j)) !== r) continue; const x = q % W + i, z = floor(q / W) + j; if (x >= 0 && z >= 0 && x < W && z < this.gh && !this.g[z * W + x]) return z * W + x; } return q; }
  /* A*: devolve os pontos por onde passar */
  caminho(a, b) {
    const W = this.gw, H = this.gh, N = W * H, de = this.perto(this.cel(a.x, a.z)), ate = this.perto(this.cel(b.x, b.z)); this.F ||= { g: new Float32Array(N), v: new Int32Array(N), s: new Int32Array(N), f: new Int32Array(N), n: 0 }; const { g, v, s, f: fechado } = this.F, n = ++this.F.n, tx = ate % W, tz = floor(ate / W), heap = [], hq = [];
    const poe = (q, f) => { let i = heap.length; heap.push(f); hq.push(q); while (i) { const p = i - 1 >> 1; if (heap[p] <= f) break; heap[i] = heap[p]; hq[i] = hq[p]; i = p; } heap[i] = f; hq[i] = q; }, tira = () => { const q = hq[0], f = heap.pop(), u = hq.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1] < heap[c]) c++; if (heap[c] >= f) break; heap[i] = heap[c]; hq[i] = hq[c]; i = c; } heap[i] = f; hq[i] = u; } return q; };
    g[de] = 0; v[de] = -1; s[de] = n; poe(de, 0); let passos = 0; while (heap.length && passos++ < 9000) { const q = tira(); if (q === ate) break; if (fechado[q] === n) continue; fechado[q] = n; const x = q % W, z = floor(q / W); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { if (!i && !j) continue; const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const k = Z * W + X; if (this.g[k] || i && j && (this.g[z * W + X] || this.g[Z * W + x])) continue; const c = g[q] + (i && j ? 1.414 : 1) * this.custo[k]; if (s[k] === n && c >= g[k]) continue; s[k] = n; g[k] = c; v[k] = q; poe(k, c + hypot(X - tx, Z - tz) * .95); } }
    if (s[ate] !== n) return []; const r = []; for (let q = ate; q >= 0 && r.length < 400; q = v[q]) r.push({ x: q % W * CEL - this.m.lx, z: floor(q / W) * CEL - this.m.lz }); r.reverse(); /* estica o barbante */ const f = [r[0]]; let i = 0; while (i < r.length - 1) { let k = min(r.length - 1, i + 14); while (k > i + 1 && !this.livre(r[i], r[k])) k--; f.push(r[k]); i = k; } return f.slice(1);
  }
  /* lances: de onde embalar, onde mirar e o que tem lá. É assim que os bots acham rampa e corrimão */
  fazLances() {
    this.lances = []; const cabe = (x, z) => abs(x) < this.m.lx - 1 && abs(z) < this.m.lz - 1 && this.livreEm(x, z);
    for (const s of this.S) if (s.k !== 'caixa') { const f = s.k === 'quarto' ? 11 : 9, n = s.w > 5 ? [-.6, 0, .6] : [0]; for (const u of n) { const X = s.x + s.c * u * s.w, Z = s.z - s.s * u * s.w; for (const q of [f, f - 3]) { const x = X - s.s * (s.d + q), z = Z - s.c * (s.d + q); if (!cabe(x, z)) continue; this.lances.push({ k: s.k, x, z, ax: X, az: Z, r: s.r, fx: X + s.s * (s.d + 2), fz: Z + s.c * (s.d + 2), mx: X - s.s * s.d, mz: Z - s.c * s.d }); break; } } }
    for (const t of this.T) for (const [A, B, r] of [[t.a, t.b, t.r], [t.b, t.a, t.r + PI]]) { if (A[1] < B[1] - .5) continue; const x = A[0] - sin(r) * 9, z = A[2] - cos(r) * 9; if (cabe(x, z)) this.lances.push({ k: 'trilho', x, z, ax: A[0] - sin(r) * 2, az: A[2] - cos(r) * 2, r, fx: B[0] + sin(r) * 3, fz: B[2] + cos(r) * 3, mx: A[0], mz: A[2], t: t.i }); }
  }
}
