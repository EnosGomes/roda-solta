/* BOTS: só produzem a mesma entrada do controle. A dificuldade muda reação, erro e escolhas, nunca as regras. */
import { giroCurto } from './mundo.js';
import { MANOBRAS, COMBOS, ficha, G } from './regras.js';
const { sin, cos, max, min, abs, hypot, sqrt, atan2, floor, PI } = Math, D = (a, b) => hypot(a.x - b.x, a.z - b.z);
export const NIVEIS = {
  facil: { reage: .45, erro: 1.25, vel: .87, ousa: .42, erraTruque: .2, pensa: .32, pausa: .22, turbo: .3, empurra: .25 },
  medio: { reage: .35, erro: 1, vel: .935, ousa: .7, erraTruque: .1, pensa: .25, pausa: .1, turbo: .65, empurra: .5 },
  dificil: { reage: .2, erro: .7, vel: 1, ousa: .93, erraTruque: .035, pensa: .18, pausa: .02, turbo: .95, empurra: .8 }
};
const cabeca = r => ({ t: r() * .3, fase: r() * 6, lado: r() < .5 ? -1 : 1, jeito: r() * 2 - 1, coragem: .85 + r() * .3, rota: [], tr: 0, tp: 1, px: 0, pz: 0, solta: 0, re: 0, lance: null, tl: 0, parado: 0, pulo: 0, fez: -1, vT: 0, zoa: 0, preso: 0, ult: [] });

/* vai até q contornando o que tapa. Devolve o ponto para onde apontar */
function rumoA(p, b, w, q, rnd) { if (w.livre(p, q)) { b.rota = []; return q; } b.tr -= 1 / 60; if (!b.rota.length && b.tr <= 0 || b.tr <= 0 && b.fim && D(b.fim, q) > 2 || b.tr < -3) { b.rota = w.caminho(p, q); b.fim = { x: q.x, z: q.z }; b.tr = .5 + rnd() * .5; } while (b.rota.length > 1 && (D(b.rota[0], p) < 1.5 || w.livre(p, b.rota[1]))) b.rota.shift(); return b.rota[0] || q; }

export function pensa(p, P, nivel, dt) {
  const { w, modo, rnd } = P, n = NIVEIS[nivel] || NIVEIS.medio, b = p.ia ||= cabeca(rnd), i = p.inp, erro = n.erro * (p.raiva > 0 ? 1.6 : 1); b.fase += dt; b.t -= dt; const decide = b.t <= 0; if (decide) b.t = n.pensa * (.7 + rnd() * .6);
  i.pulo = false; i.acao = false; i.turbo = false; i.zoa = false; i.volta = false; i.x = 0; i.y = 0; if (P.fase !== 'vale' || p.fimT || p.caido > 0) { b.re = 0; return; }
  if ((b.re += dt) < n.reage * 1.2 * b.coragem) return;
  let g = null, vel = 1, reto = false, larg = 0;
  /* ---- no ar: manobra que cabe no tempo que falta ---- */
  if (p.ar) {
    if (p.tr) return; const chao = w.chao(p.x + sin(p.h) * p.v * .5, p.z + cos(p.h) * p.v * .5, p.y + .5, {}).y, falta = (p.vy + sqrt(max(0, p.vy * p.vy + 2 * G * max(0, p.y - chao)))) / G;
    if (b.voo !== 1) { b.voo = 1; b.quer = rnd() < n.ousa * (modo === 'manobras' ? 1 : .55) && !(b.lance?.k === 'trilho' && b.fase2); b.gira = rnd() < n.ousa * .45 && modo === 'manobras' ? (rnd() < .5 ? -1 : 1) : 0; b.tG = 0; }
    if (b.gira && falta > .42) { i.x = b.gira; b.tG += dt; } if (b.quer && p.tAr > .08 && !p.tr) { const M = MANOBRAS[p.veic], mao = ficha(p.veic, p.modelo).mao, folga = rnd() < n.erraTruque ? 1.45 : .94, ok = [0, 1, 2, 3, 4, 5, 6, 7].filter(k => M[k][2] / mao < falta * folga && !(p.usou & 1 << k + 1) && !(b.gira && COMBOS[k][0])); if (!ok.length) return; const k = rnd() < n.ousa ? ok.reduce((a, c) => M[c][1] > M[a][1] ? c : a) : ok[floor(rnd() * ok.length)]; i.acao = !p.ba; if (i.acao) { const [l, t, u] = COMBOS[k]; i.x = l; i.y = t ? -1 : 0; i.turbo = !!u; if (rnd() < 1 - n.ousa * .75) b.quer = false; } } return;
  } b.voo = 0;
  if (p.tri) { b.fase2 = 0; b.lance = null; b.tl = 0; if (p.tk > .93 && p.ts > 0 || p.tk < .07 && p.ts < 0) i.pulo = !p.bp && rnd() < .5; return; }
  const zangado = p.raiva > 0 && P.ps[p.raivaDe];
  if (modo === 'corrida') {
    /* segue a linha, um pouco para o lado de cada um, olhando à frente */
    const L = w.linha, N = L.length, v = 5 + p.v * .55, q = (p.ln + Math.round(v / 1.5)) % N, r = w.rumo[q]; larg = (b.jeito * 1.3 + sin(b.fase * .35) * .9 * erro); g = { x: L[q][0] + cos(r) * larg, z: L[q][1] - sin(r) * larg }; if (!w.livre(p, g)) g = rumoA(p, b, w, { x: L[q][0], z: L[q][1] }, rnd);
    const c = P.cps[p.prox]; if (hypot(c[0] - p.x, c[1] - p.z) < 13 && cos(atan2(c[0] - p.x, c[1] - p.z) - w.rumo[p.ln]) < .1) g = { x: c[0], z: c[1] };
    const curva = abs(giroCurto(w.rumo[(q + 5) % N] - p.h)); reto = curva < .35; vel = curva > 1.1 ? .78 : 1; if (decide && !p.empE) for (const o of P.ps) if (o !== p && D(o, p) < 1.7 && !o.fimT && rnd() < n.empurra * .35) i.acao = !p.ba; if (zangado && D(zangado, p) < 5) g = zangado;
  } else if (modo === 'manobras') {
    b.tl += dt; if (!b.lance || b.tl > 9) { const ls = w.lances.map(l => ({ l, n: hypot(l.x - p.x, l.z - p.z) * (.7 + rnd() * .7) + (b.ult.includes(l) ? 60 : 0) + abs(giroCurto(atan2(l.x - p.x, l.z - p.z) - p.h)) * 4 + abs(giroCurto(l.r - atan2(l.x - p.x, l.z - p.z))) * 4 - (l.k === 'quarto' ? 6 : 0) + (l.k === 'trilho' && rnd() > n.ousa ? 25 : 0) })).sort((a, c) => a.n - c.n); b.lance = ls[0]?.l; b.ult.push(b.lance); if (b.ult.length > 4) b.ult.shift(); b.fase2 = 0; b.tl = 0; b.pulou = 0; }
    const l = b.lance; if (!l) return; if (!b.fase2) { g = rumoA(p, b, w, l, rnd); if (D(l, p) < 2.6) { b.fase2 = 1; b.tl = 5; b.de = (rnd() - .5) * erro * .35; } }
    else { const ao = (l.mx - p.x) * sin(l.r) + (l.mz - p.z) * cos(l.r); if (ao > 0) { const q = min(ao, 3.2); g = { x: l.mx - sin(l.r) * (ao - q) + cos(l.r) * b.de, z: l.mz - cos(l.r) * (ao - q) - sin(l.r) * b.de }; } else g = { x: p.x + sin(l.r) * 4, z: p.z + cos(l.r) * 4 }; reto = true; if (abs(giroCurto(atan2(g.x - p.x, g.z - p.z) - p.h)) > .8) vel = .45; if (l.k === 'trilho' && ao < p.v * .3 && ao > -1 && cos(p.h - l.r) > .85) { if (!b.pulou) { i.pulo = true; b.pulou = 1; } } if (ao < -4 || D(p, { x: l.fx, z: l.fz }) < 2) { b.lance = null; b.pulou = 0; } } if (!b.fase2) b.pulou = 0;
    if (p.cb > 0 && p.v > 3 && rnd() < n.ousa) i.acao = p.empina > 0 && p.empina < 2.6 || !p.ba; if (zangado) { g = zangado; b.lance = null; }
  } else {
    if (decide || !b.meta) b.meta = modo === 'entregas' ? metaEntrega(p, P, b, n, rnd) : metaPega(p, P, b, n, rnd); let q = b.meta; if (zangado && !p.pac && !p.pega) q = zangado; g = rumoA(p, b, w, q, rnd); const d = D(p, g); if (b.rota.length && d < 6) vel = .8; if (d < 3.5 && abs(giroCurto(atan2(g.x - p.x, g.z - p.z) - p.h)) > .7) vel = .45;
    const alvo = modo === 'pega' ? p.pega && P.ps.find(o => o !== p && !o.imune && D(o, p) < 2.1) : P.ps.find(o => o !== p && D(o, p) < 1.7 && (o.pac || zangado === o)); if (alvo && !p.empE && decide && rnd() < n.empurra) i.acao = !p.ba; reto = d > 14;
  }
  if (!g) return;
  /* ---- volante: o erro passeia devagar ---- */
  const er = (sin(b.fase * 1.1) * .06 + sin(b.fase * 2.7 + b.jeito * 3) * .035) * erro, dif = giroCurto(atan2(g.x - p.x, g.z - p.z) - p.h) + er; i.x = max(-1, min(1, -dif * 2.6)); const a = abs(dif); i.y = n.vel * b.coragem ** .15 * vel * (a > 1.5 ? .35 : a > .9 ? .62 : 1); if (a > 1.6 && p.v > 4) i.y = -.3;
  if (reto && a < .25 && p.turbo > .4 && rnd() < n.turbo * dt * 2.2) b.vT = .6 + rnd() * .9; if (b.vT > 0) { b.vT -= dt; i.turbo = a < .5; }
  /* criança se distrai, e às vezes zoa */
  if (b.parado > 0) { b.parado -= dt; i.y *= .3; } else if (decide && rnd() < n.pausa * .045) b.parado = .3 + rnd() * .7; if (b.zoa > 0) { b.zoa -= dt; i.zoa = true; if (P.ps.some(o => o.pega && D(o, p) < 7) || p.pega) b.zoa = 0; }
  /* preso há um segundo: ré para o outro lado e refaz o caminho */
  if ((b.tp -= dt) <= 0) { if (abs(i.y) > .3 && hypot(p.x - b.px, p.z - b.pz) < .45 && !(b.zoa > 0)) { b.solta = 1 + rnd() * .7; b.lado = -b.lado; b.rota = []; b.tr = 0; b.lance = null; if (++b.preso > 4) { i.volta = true; b.preso = 0; } } else if (hypot(p.x - b.px, p.z - b.pz) > 3) b.preso = 0; b.px = p.x; b.pz = p.z; b.tp = 1; } if (b.solta > 0) { b.solta -= dt; i.y = -1; i.x = a > .35 ? Math.sign(dif) : b.lado; i.turbo = false; }
}
/* provoca de vez em quando, depois de se dar bem. O jogo chama com o que aconteceu */
export function bots(P, nivel, ligaZoa, dt) { for (const e of P.ev) if (ligaZoa && ['pegou', 'entregou', 'combo', 'trombou'].includes(e.n)) { const p = P.ps[e.n === 'trombou' ? e.de : e.i]; if (p?.bot && p.ia && P.rnd() < .13) p.ia.zoa = 1 + P.rnd(); } for (const p of P.ps) if (p.bot) pensa(p, P, nivel, dt); }

function metaEntrega(p, P, b, n, rnd) {
  if (p.pac) { const d = P.w.pontos[P.pac[p.pac - 1].d]; return { x: d.x, z: d.z }; } let m = null, md = 1e9; P.pac.forEach((k, j) => { let q = k.q < 0 ? { x: k.x, z: k.z } : null; const o = P.ps[k.q]; if (o) q = { x: o.x + sin(o.h) * o.v * .4, z: o.z + cos(o.h) * o.v * .4 }; let d = D(p, q) + (o ? 22 / b.coragem : 0); /* se outro está bem mais perto, deixa */ for (const c of P.ps) if (c !== p && !c.pac && D(c, q) < D(p, q) - 4) d += 14; if (b.qual === j) d -= 6; if (d < md) { md = d; m = q; m.j = j; } }); if (m) b.qual = m.j; return m || { x: 0, z: 0 };
}
function metaPega(p, P, b, n, rnd) {
  const c = P.ps[P.pegador]; if (p.pega) { let m = null, md = 1e9; for (const o of P.ps) { if (o === p || o.imune) continue; const d = D(o, p) * (o.id === b.quem ? .75 : 1); if (d < md) { md = d; m = o; } } if (!m) return { x: 0, z: 0 }; b.quem = m.id; const T = min(1, D(m, p) / 12) * (1.4 - n.erro * .7); return { x: m.x + sin(m.h) * m.v * T, z: m.z + cos(m.h) * m.v * T }; }
  /* fugir: um ponto da pista ou da praça longe do pegador e para o lado contrário */
  const d = D(c, p); if (b.fuga && D(b.fuga, p) > 5 && d > 9 / n.erro) return b.fuga; let m = null, mn = -1e9; for (let k = 0; k < 9; k++) { const q = k < 6 ? P.w.linha[floor(rnd() * P.w.linha.length)] : (o => [o.x, o.z])(P.w.pontos[floor(rnd() * P.w.pontos.length)]), Q = { x: q[0], z: q[1] }, dq = D(Q, p); if (dq < 8) continue; const lado = -((Q.x - p.x) * (c.x - p.x) + (Q.z - p.z) * (c.z - p.z)) / (dq * (d || 1)), nota = D(Q, c) + lado * 30 - dq * .35 + rnd() * 12 * n.erro; if (nota > mn) { mn = nota; m = Q; } } return b.fuga = m || { x: -p.x, z: -p.z };
}
