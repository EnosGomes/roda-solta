/* REGRAS: movimento, manobras e os quatro modos. Sem desenho, som nem tela.
   Pessoa, bot e quem joga online passam pelo mesmo lugar: a entrada { x, y, pulo, acao, turbo, zoa }. */
import { Mundo, giroCurto } from './mundo.js';
import { PEGA } from './mapas.js';
const { PI, sin, cos, max, min, abs, hypot, sqrt, floor, round, sign } = Math;
export const PASSO = 1 / 60, G = 14.5, RAIO = .38;
/* cada veículo tem um lado bom e um ruim. max: m/s, ac: arrancada, vira: rad/s, pulo: m/s, mao: velocidade das manobras, trilho: ganho no corrimão */
export const VEICULOS = {
  patins: { nome: 'Patins', bom: 'Arranca rápido e pula alto', ruim: 'Final mais lento', max: 10.7, ac: 9.5, vira: 3.1, pulo: 5.9, mao: 1.05, trilho: 1.3 },
  bicicleta: { nome: 'Bicicleta', bom: 'A mais veloz na reta', ruim: 'Demora para embalar e virar', max: 11.3, ac: 6.4, vira: 2.5, pulo: 5.7, mao: 1.08, trilho: 1.1 },
  patinete: { nome: 'Patinete', bom: 'Bom em tudo', ruim: 'Não é o melhor em nada', max: 10.95, ac: 7.7, vira: 2.75, pulo: 5.65, mao: 1.15, trilho: 1.15 },
  skate: { nome: 'Skate', bom: 'Manobras rápidas e o rei do corrimão', ruim: 'Perde embalo fácil', max: 10.85, ac: 7, vira: 2.7, pulo: 5.7, mao: 1.22, trilho: 1.45 }
};
/* quatro modelos de cada. Mudam pouco, sempre com um lado bom e um ruim. f multiplica os números do veículo */
export const MODELOS = {
  patins: { linha: { nome: 'Em linha', frase: 'Quatro rodas em fila. O de sempre.', f: {} }, quatro: { nome: 'Discoteca', frase: 'Duas e duas, com freio na ponta.', bom: 'Vira mais', ruim: 'Corre menos', f: { vira: 1.08, max: .985 } }, radical: { nome: 'Radical', frase: 'Rodinha pequena e bota dura.', bom: 'Manobra mais', ruim: 'Arranca menos', f: { mao: 1.07, trilho: 1.08, ac: .92 } }, maratona: { nome: 'Maratona', frase: 'Três rodões e muito fôlego.', bom: 'Corre mais', ruim: 'Vira menos', f: { max: 1.02, vira: .92 } } },
  bicicleta: { bmx: { nome: 'BMX', frase: 'Pequena, leve e valente.', f: {} }, montanha: { nome: 'Montanha', frase: 'Pneu gordo e suspensão.', bom: 'Arranca mais', ruim: 'Manobra menos', f: { ac: 1.1, mao: .95 } }, praiana: { nome: 'Praiana', frase: 'Cestinha e paralama. Sem pressa.', bom: 'Vira mais', ruim: 'Corre menos', f: { vira: 1.08, max: .985 } }, chopper: { nome: 'Chopper', frase: 'Guidão lá em cima, banco banana.', bom: 'Corre mais', ruim: 'Vira menos', f: { max: 1.02, vira: .92 } } },
  patinete: { manobra: { nome: 'De manobra', frase: 'Curto, duro e barulhento.', f: {} }, cidade: { nome: 'Rodão', frase: 'Roda grande, passa em tudo.', bom: 'Corre mais', ruim: 'Pula menos', f: { max: 1.02, pulo: .97 } }, madeira: { nome: 'De madeira', frase: 'Feito no quintal, com rolimã.', bom: 'Vira mais', ruim: 'Arranca menos', f: { vira: 1.08, ac: .93 } }, turbinado: { nome: 'Farol alto', frase: 'Parece elétrico. É só no pé.', bom: 'Arranca mais', ruim: 'Manobra menos', f: { ac: 1.1, mao: .95 } } },
  skate: { street: { nome: 'Street', frase: 'O clássico das praças.', f: {} }, longo: { nome: 'Longboard', frase: 'Comprido, feito para descer ladeira.', bom: 'Corre mais', ruim: 'Vira menos', f: { max: 1.025, vira: .9 } }, mini: { nome: 'Mini cruiser', frase: 'De plástico, cabe na mochila.', bom: 'Vira mais', ruim: 'Corre menos', f: { vira: 1.1, max: .985 } }, antigo: { nome: 'Das antigas', frase: 'Largo, com trilho embaixo.', bom: 'Voa no corrimão', ruim: 'Arranca menos', f: { trilho: 1.15, ac: .92 } } }
};
const FICHAS = {}; export function ficha(veic, modelo) { const k = veic + '.' + modelo; return FICHAS[k] ||= (() => { const v = { ...VEICULOS[veic] }, f = (MODELOS[veic][modelo] || Object.values(MODELOS[veic])[0]).f; for (const q in f) v[q] *= f[q]; return v; })(); }
/* de 1 a 10, para as barrinhas da tela */
export const barras = (veic, modelo) => { const v = ficha(veic, modelo), e = (x, a, b) => Math.round(max(1.5, min(10, 2 + (x - a) / (b - a) * 8)) * 10) / 10; return [['Velocidade', e(v.max, 10.4, 11.5)], ['Arrancada', e(v.ac, 5.8, 9.6)], ['Curva', e(v.vira, 2.2, 3.35)], ['Pulo', e(v.pulo, 5.4, 5.95)], ['Manobra', e(v.mao, .98, 1.24)], ['Corrimão', e(v.trilho, 1, 1.66)]]; };
/* manobras: [nome, pontos, segundos, pose]. A posição na lista é a combinação:
   0 Manobra · 1 esquerda · 2 direita · 3 trás · e as mesmas quatro com o Turbo junto */
export const MANOBRAS = {
  patins: [['Mão no patins', 110, .42, 'grab'], ['Espacate', 170, .54, 'espacate'], ['Liu Kang', 190, .56, 'voadora'], ['Mortal', 320, .8, 'mortal'], ['Superman', 260, .72, 'super'], ['Foguete', 230, .6, 'foguete'], ['Parafuso', 420, .9, 'parafuso'], ['Mortal de frente', 380, .86, 'frente']],
  bicicleta: [['Sem as mãos', 110, .42, 'maos'], ['Rabeira', 190, .56, 'rabeira'], ['Giro do guidão', 160, .5, 'guidao'], ['Mortal', 320, .8, 'mortal'], ['Superman', 260, .72, 'super'], ['Can-can', 230, .6, 'cancan'], ['Rabeira dupla', 420, .9, 'rabeira2'], ['Mortal de frente', 380, .86, 'frente']],
  patinete: [['Sem os pés', 130, .46, 'pes'], ['Rabeirada', 170, .52, 'rabeira'], ['Giro do guidão', 160, .5, 'guidao'], ['Mortal', 320, .8, 'mortal'], ['Superman', 260, .72, 'super'], ['Rabeirada dupla', 380, .84, 'rabeira2'], ['Briflip', 420, .88, 'bri'], ['Mortal de frente', 380, .86, 'frente']],
  skate: [['Kickflip', 140, .46, 'kick'], ['Heelflip', 160, .5, 'heel'], ['Shove-it', 170, .5, 'shove'], ['Mortal', 320, .8, 'mortal'], ['Superman', 260, .72, 'super'], ['Indy', 220, .58, 'indy'], ['360 flip', 400, .84, 'tre'], ['Mortal de frente', 380, .86, 'frente']]
};
/* entrada de cada combinação, para os bots e para a ajuda: [lado, trás, turbo] */
export const COMBOS = [[0, 0, 0], [-1, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 1], [1, 0, 1], [0, 1, 1]];
export const combo = i => (i.y < -.45 && abs(i.y) >= abs(i.x) ? 3 : i.x < -.45 ? 1 : i.x > .45 ? 2 : 0) + (i.turbo ? 4 : 0);
export const MODOS = {
  manobras: { nome: 'Manobras', frase: 'Pule, gire e emende combos. Mais pontos no fim, ganha.', tempos: [60, 120, 180], un: 'min', padrao: 120, colunas: [['Pontos', 'pts'], ['Melhor combo', 'melhor'], ['Tombos', 'tombos']] },
  corrida: { nome: 'Corrida', frase: 'Passe por todas as bandeiras. Rampa e manobra enchem o turbo.', tempos: [2, 3, 5], un: 'voltas', padrao: 3, colunas: [['Tempo', 'mostraT'], ['Melhor volta', 'mostraV'], ['Tombos', 'tombos']] },
  entregas: { nome: 'Entregas', frase: 'Pegue a encomenda e leve até a placa. Trombou, derrubou!', tempos: [120, 180, 300], un: 'min', padrao: 180, colunas: [['Pontos', 'pts'], ['Entregas', 'entregou'], ['Derrubou', 'derrubou']] },
  pega: { nome: 'Pega-pega', frase: 'Quem está com o pega corre atrás. Solto, você ganha ponto por segundo.', tempos: [90, 150, 240], un: 'min', padrao: 150, colunas: [['Pontos', 'pts'], ['Pegou', 'pegou'], ['Foi pego', 'foiPego']] }
};
export const NOMES_NIVEL = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };
export function sorteio(s = 1) { return () => { s = s + 0x6D2B79F5 | 0; let a = Math.imul(s ^ s >>> 15, 1 | s); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; }

/* tudo que muda em uma criança. É também o que viaja pela rede e vai para o replay */
export const CAMPOS = { x: 0, y: 0, z: 0, h: 0, v: 0, vy: 0, vG: 0, ar: 0, tAr: 0, giro: 0, soma: 0, volta180: 0, tr: 0, tT: 0, tD: 0, usou: 0, tri: 0, tk: 0, ts: 1, tEsp: 0, turbo: .35, ligado: 0, embalo: 0, caido: 0, prot: 0, empina: 0, cansou: 0, emp: 0, empE: 0, tonto: 0, zoa: 0, raiva: 0, st: 0, ped: 0, bp: 0, ba: 0, bv: 0,
  cb: 0, cm: 0, ct: 0, cn: 0, pts: 0, melhor: 0, tombos: 0, truques: 0, prox: 0, vlt: 0, ln: 0, fimT: 0, mv: 0, iv: 0, contra: 0, pac: 0, entregou: 0, derrubou: 0, pegou: 0, foiPego: 0, imune: 0, travado: 0, lugar: 0 };
const NOMES_C = Object.keys(CAMPOS);
export const novaCrianca = (id, d) => ({ id, nome: 'Criança', visual: 0, veic: 'patinete', modelo: '', bot: false, dono: null, ...CAMPOS, ...d, inp: { x: 0, y: 0, pulo: false, acao: false, turbo: false, zoa: false, volta: false } });
const dentro = (v, a, b) => max(a, min(b, v)), S1 = {};

/* inclinação do chão no sentido (dx, dz) */
function ladeira(w, s, x, z, dx, dz) {
  if (!s) return (w.m.alt(x + dx * .4, z + dz * .4) - w.m.alt(x - dx * .4, z - dz * .4)) / .8; if (s.k === 'caixa') return 0;
  const k = dx * s.s + dz * s.c; if (s.k === 'rampa') return s.h / (2 * s.d) * k; const u = x - s.x, v = z - s.z, t = dentro((u * s.s + v * s.c + s.d) / (2 * s.d), 0, 1), D = 1 - sqrt(1 - .9025); return s.h / (2 * s.d) * .9025 * t / sqrt(1 - .9025 * t * t) / D * k;
}
const nada = () => {};
export function tomba(p, ev = nada) { if (p.caido > 0 || p.prot > 0) return; p.caido = 1.35; p.tombos++; p.tr = 0; p.tri = 0; p.cb = p.cm = p.ct = 0; p.zoa = 0; p.empina = 0; p.v *= .45; ev('tombo', p); }
function soma(p, pts, mult, cod) { p.cb += pts; p.cm = min(10, p.cm + mult); p.ct = 1; if (cod && (cod !== 90 || p.cb < 200)) p.cn = cod; }
/* fecha o combo: vira ponto e turbo */
function fecha(p, ev, modo) { if (!p.cb) return; const n = round(p.cb * max(1, p.cm) / 10) * 10; p.turbo = min(1, p.turbo + min(.75, n / 1600)); p.melhor = max(p.melhor, n); if (modo === 'manobras') p.pts += n; p.cb = p.cm = p.ct = 0; if (n >= 100) ev('combo', p, { q: n }); }

/* um passo de uma criança. mudo: usado para prever no aparelho de quem joga online */
export function anda(p, w, modo, dt, ev = nada) {
  const i = p.inp, V = ficha(p.veic, p.modelo), pulou = i.pulo && !p.bp, agiu = i.acao && !p.ba, faz = p.caido <= 0 && p.travado <= 0; p.bp = i.pulo ? 1 : 0; p.ba = i.acao ? 1 : 0;
  for (const k of ['prot', 'emp', 'empE', 'tonto', 'raiva', 'imune', 'travado', 'embalo', 'tEsp']) if (p[k] > 0) p[k] = max(0, p[k] - dt);
  /* preso: volta para o lugar da pista mais perto, com um segundo de castigo */
  if (i.volta && !p.bv && !p.caido && !p.travado) { const k = w.naLinha(p.x, p.z), q = w.linha[k]; p.x = q[0]; p.z = q[1]; p.y = w.terra(q[0], q[1]); p.h = w.rumo[k]; p.v = p.vy = p.ar = p.tri = p.tr = p.giro = p.cb = p.cm = p.zoa = 0; p.travado = 1; p.prot = 2; ev('voltou', p); } p.bv = i.volta ? 1 : 0;
  if (p.caido > 0) { p.caido -= dt; if (p.caido <= 0) { p.caido = 0; p.prot = 1.2; p.giro = 0; } }
  let x = faz ? dentro(i.x, -1, 1) : 0, y = faz ? dentro(i.y, -1, 1) : 0; if (p.tonto > 0) x *= .4; p.st += (x - p.st) * min(1, dt * 10); p.ped = y;
  p.turbo = min(1, p.turbo + (modo === 'manobras' ? .02 : .035) * dt); const quer = faz && !p.ar && i.turbo && y > .2 && p.turbo > 0 && (p.ligado || p.turbo > .12); if (quer && !p.ligado) ev('turbo', p); if (!p.ar) p.ligado = quer ? 1 : 0; if (quer) p.turbo = max(0, p.turbo - .42 * dt);

  /* ---- no corrimão ---- */
  if (p.tri) {
    const t = w.T[p.tri - 1], m = (t.b[1] - t.a[1]) / t.l * p.ts; p.v = max(3.4, p.v - (m > 0 ? 9 : 5) * m * dt - .25 * dt); p.tk += p.v * p.ts * dt / t.l; p.tAr = 0; p.cb += 150 * V.trilho * dt; p.ct = 1;
    const k = dentro(p.tk, 0, 1); p.x = t.a[0] + (t.b[0] - t.a[0]) * k; p.z = t.a[2] + (t.b[2] - t.a[2]) * k; p.y = t.a[1] + (t.b[1] - t.a[1]) * k; p.h = t.r + (p.ts < 0 ? PI : 0); p.giro *= max(0, 1 - dt * 12);
    if (pulou || p.tk > 1 || p.tk < 0 || !faz) { p.tri = 0; p.ar = 1; p.tAr = 0; p.vy = pulou ? V.pulo * .92 : 1.6; p.tEsp = .35; p.usou = 0; p.soma = 0; ev(pulou ? 'pulo' : 'saiu', p); }
    return;
  }
  const dx = sin(p.h), dz = cos(p.h);
  if (!p.ar) {
    /* ---- no chão ---- */
    w.chao(p.x, p.z, p.y, S1); const s = S1.s, piso = s ? 'liso' : w.piso(p.x, p.z), m = ladeira(w, s, p.x, p.z, dx, dz), c = 1 / sqrt(1 + m * m);
    let topo = V.max * (PEGA[piso] || 1) * (p.embalo > 0 ? 1.38 : p.ligado ? 1.3 : 1); if (p.pega) topo *= 1.05; if (p.pac) topo *= .97; if (p.tonto > 0) topo *= .55;
    /* zoando: quase parado */ const zoando = faz && i.zoa && !i.acao && !i.pulo; if (zoando) { topo *= .35; p.zoa += dt; } else p.zoa = 0;
    if (y > 0 && p.v >= 0) { const q = topo * y; if (p.v < q) p.v = min(q, p.v + V.ac * (p.ligado ? 1.6 : 1) * (.45 + .55 * (1 - p.v / topo)) * dt); }
    else if (y > 0) p.v = min(.1, p.v + 16 * dt); else if (y < 0) p.v = p.v > .1 ? max(0, p.v - 15 * dt * -y) : max(-2.6, p.v - 7 * dt); else p.v = abs(p.v) < .4 * dt ? 0 : p.v - sign(p.v) * min(abs(p.v), 1.1 * dt);
    if (p.v > topo) p.v -= (p.v - topo) * min(1, (piso === 'areia' || piso === 'grama' ? 3 : 1.3) * dt); if (p.caido > 0) p.v *= max(0, 1 - 2.6 * dt);
    if (s?.k !== 'quarto') p.v -= G * .5 * m * c * dt; else p.v -= G * .42 * m * c * dt; if (s && abs(m) > .5 && p.v < .6 && p.v > -2) p.v -= 6 * sign(m) * dt;
    const vira = V.vira * dentro(.35 + abs(p.v) / 4, .4, 1) * (1 - .32 * dentro((abs(p.v) - 6) / 8, 0, 1)); p.h -= x * vira * dt * (p.v < -.2 ? -1 : 1); p.v -= abs(x) * max(0, p.v - 6) * .22 * dt;
    /* girou 180 e caiu certo: o corpo volta para a frente */ p.giro *= max(0, 1 - dt * 9); if (abs(p.giro) < .02) p.giro = 0;
    /* empinar: segura o combo vivo entre uma rampa e outra */
    if (modo === 'manobras') { if (i.acao && faz && p.v > 2.5 && !p.cansou) { p.empina += dt; soma(p, 90 * dt, p.empina - dt <= 0 ? 1 : 0, p.empina - dt <= 0 ? 90 : 0); if (p.empina > 2.2) { p.cansou = 1; p.empina = 0; } } else if (p.empina) { p.empina = 0; p.cansou = 1; } }
    else if (agiu && faz && !p.empE) { p.emp = .32; p.empE = 1; p.zoa = 0; if (p.pega) p.v += 3.2; ev('empurra', p); }
    if (p.cb && !p.empina) { p.ct -= dt; if (p.ct <= 0) fecha(p, ev, modo); }
    if (pulou && faz) { p.ar = 1; p.vy = V.pulo + max(0, p.vG) * .9; p.v *= c; p.tAr = 0; p.usou = 0; p.soma = 0; p.empina = 0; ev('pulo', p); }
    else {
      const vh = p.v * c, vG = p.v * m * c, X = p.x + sin(p.h) * vh * dt, Z = p.z + cos(p.h) * vh * dt, a = w.chao(X, Z, p.y, S1).y, n = ladeira(w, S1.s, X, Z, sin(p.h), cos(p.h)), vN = p.v * n / sqrt(1 + n * n), q = S1.s !== s && s?.k === 'quarto';
      if (q && vG > 3.4) { /* passou da borda do quarto: sobe reto e volta de frente para a rampa */ p.ar = 1; p.vy = vG; p.v = .75; p.h += PI; p.giro = PI; p.volta180 = 1; p.tAr = 0; p.usou = 0; p.soma = 0; ev('voou', p); }
      else { p.x = X; p.z = Z; if (vG > vN + 1.3 || a < p.y - .24) { p.ar = 1; p.vy = max(-1, vG) + (vG > 1 ? .7 : 0); p.v = max(vh, p.v * .86); p.tAr = 0; p.usou = 0; p.soma = 0; ev(vG > 1 ? 'voou' : 'saiu', p); } else p.y = a; }
      p.vG = vG;
    }
    if (!p.ar) for (const [tx, tz, r] of w.turbos) if (p.embalo < .6 && hypot(p.x - tx, p.z - tz) < 1.7 && cos(p.h - r) > .2) { p.embalo = 1.25; p.v = max(p.v, V.max * 1.3); ev('faixa', p); }
  } else {
    /* ---- no ar ---- */
    p.tAr += dt; p.cansou = 0; p.vy -= G * dt; p.y += p.vy * dt; p.x += dx * p.v * dt; p.z += dz * p.v * dt; p.zoa = 0; p.empina = 0;
    if (faz && abs(x) > .35 && p.tAr > .12 && !(p.tr && COMBOS[p.tr - 1][0])) { /* nas manobras de lado, a direção é da manobra e não gira o corpo */ const g = -x * 6.2 * dt; p.giro += g; p.soma += g; p.h -= x * .35 * dt; if (p.volta180) p.volta180 = 2; }
    else { const alvo = p.volta180 === 1 ? 0 : round(p.giro / PI) * PI, d = alvo - p.giro, g = sign(d) * min(abs(d), (p.volta180 === 1 ? 3.4 : 8) * dt); p.giro += g; if (p.volta180 !== 1) p.soma += g; }
    if (faz && agiu && !p.tr) { const d = combo(i), q = MANOBRAS[p.veic][d]; p.tr = d + 1; p.tT = 0; p.tD = q[2] / V.mao; ev('manobra', p); }
    if (p.tr) { p.tT += dt; if (p.tT >= p.tD) { const q = MANOBRAS[p.veic][p.tr - 1], b = 1 << p.tr; soma(p, q[1] * (p.usou & b ? .5 : 1), 1, p.tr); p.usou |= b; p.truques++; p.tr = 0; p.tT = 0; ev('fez', p, { q: q[0] }); } }
    if (!p.tEsp && p.vy < 1.5 && faz && p.v > 1.5) { const t = w.acha(p, p.bot ? .55 : .8); if (t) { if (p.tr && p.tT / p.tD < .6) p.tr = 0; giros(p, ev); p.tri = t.t.i + 1; p.tk = t.k; p.ts = t.s; p.ar = 0; p.tr = 0; p.vy = 0; p.v = max(4.5, p.v); p.volta180 = 0; soma(p, 80 * V.trilho, 1, 80); ev('trilho', p); return; } }
    const a = w.chao(p.x, p.z, p.y - min(0, p.vy) * dt, S1), s = S1.s; if (p.y <= a.y && (p.vy <= 0 || a.y - p.y > .05)) {
      const m = ladeira(w, s, p.x, p.z, dx, dz), c = 1 / sqrt(1 + m * m), torto = abs(giroCurto(p.giro)), mal = min(torto, PI - torto); p.y = a.y; p.ar = 0; p.vG = 0; const queda = -p.vy; p.v = max(0, p.v * c + max(0, -m) * c * queda * .8); if (p.volta180) p.v = max(p.v, queda * .75); p.vy = 0; p.volta180 = 0;
      if (faz && (p.tr && p.tT / p.tD < .78 || mal > (modo === 'manobras' ? .95 : 1.25))) tomba(p, ev);
      else { if (p.tr) { const q = MANOBRAS[p.veic][p.tr - 1]; soma(p, q[1] * .6, 1, p.tr); p.truques++; p.tr = 0; } giros(p, ev); p.giro = torto > PI / 2 ? giroCurto(p.giro) : 0; if (p.tAr > .75) soma(p, 60, 0, 0); if (p.cb) p.ct = modo === 'manobras' ? 1.15 : .15; ev('pousou', p, { f: dentro(queda / 9, 0, 1) }); }
    }
  }
  const b = w.bate(p, RAIO); if (b) { const q = -(sin(p.h) * b.nx + cos(p.h) * b.nz) * sign(p.v || 1); if (q > .12) { const forte = abs(p.v) * q; if (q > .72) { p.v *= -.22; if (forte > 5) ev('bateu', p, { f: min(1, forte / 11) }); } else { /* raspou: escorrega pela parede */ const tx = -b.nz, tz = b.nx, k = sin(p.h) * tx + cos(p.h) * tz >= 0 ? 1 : -1, al = Math.atan2(tx * k, tz * k); p.h += giroCurto(al - p.h) * min(1, dt * 9); p.v *= 1 - .9 * dt * (1 + q * 2); } } }
}
function giros(p, ev) { const n = floor((abs(p.soma) + .5) / PI); p.soma = 0; if (n) { soma(p, 90 * n * (1 + n * .15), 1, 100 + min(6, n)); ev('giro', p, { q: n }); } }
/* nome do que acabou de entrar no combo */
export const nomeLance = (p, c) => c > 100 ? `Giro ${(c - 100) * 180}` : c === 90 ? 'Empinando' : c === 80 ? 'Corrimão' : c ? MANOBRAS[p.veic][c - 1]?.[0] || '' : '';

/* ================= partida ================= */
export const TOTAL = 6;
export class Partida {
  /* op: { mapa, modo, tempo, nivel, semente }, turma: [{ nome, visual, veic, bot, ... }] */
  constructor(op, turma, mundo) {
    this.op = op; this.w = mundo || new Mundo(op.mapa); this.modo = op.modo; this.rnd = sorteio(op.semente || 1); this.t = 0; this.conta = 3.6; this.resta = op.modo === 'corrida' ? 0 : op.tempo; this.fase = 'conta'; this.pac = []; this.pegador = -1; this.ev = []; this.fila = 0; this.seq = 0;
    this.ps = turma.map((d, i) => novaCrianca(i, d)); const [x, z, h] = this.w.m.nasce; this.ps.forEach((p, i) => {
      if (this.modo === 'corrida') { const l = (i % 2 ? 1 : -1) * 1.3, q = (i >> 1) * 1.9 + (i % 2) * .8; p.x = x - sin(h) * q + cos(h) * l; p.z = z - cos(h) * q - sin(h) * l; p.h = h; }
      else { const L = this.w.linha, k = floor(i / turma.length * L.length); p.x = L[k][0]; p.z = L[k][1]; p.h = this.w.rumo[k]; } p.y = this.w.chao(p.x, p.z, 50, S1).y; if (S1.s?.e === 'quadra') p.y = this.w.terra(p.x, p.z); p.ln = this.w.naLinha(p.x, p.z); });
    if (this.modo === 'corrida') { const c = this.w.m.pista[0]; this.cps = [...this.w.m.cps, [c[0], c[1], 9]]; }
    if (this.modo === 'entregas') for (let k = 0; k < max(2, round(turma.length / 2)); k++) this.pac.push(this.novoPac());
    if (this.modo === 'pega') { this.pegador = floor(this.rnd() * this.ps.length); this.ps[this.pegador].pega = true; } this.lugares();
  }
  avisa = (n, p, d) => { this.ev.push({ n, i: p ? p.id : -1, ...d }); };
  /* pacote: em q (quem leva) ou parado em x, z. d: ponto de destino */
  novoPac() { const P = this.w.pontos, usados = this.pac.map(k => k?.o); let o, d, n = 0; do o = floor(this.rnd() * P.length); while (usados.includes(o) && n++ < 20); n = 0; do d = floor(this.rnd() * P.length); while ((d === o || hypot(P[d].x - P[o].x, P[d].z - P[o].z) < 28) && n++ < 40); return { x: P[o].x, z: P[o].z, o, d, q: -1, e: .4, v: round((10 + hypot(P[d].x - P[o].x, P[d].z - P[o].z) / 5) / 5) * 5 }; }
  passo(dt) {
    if (this.fase === 'fim') return; const { ps, w, modo } = this;
    if (this.fase === 'conta') { const a = Math.ceil(this.conta - .6); this.conta -= dt; const b = Math.ceil(this.conta - .6); if (b !== a) this.avisa('conta', null, { k: b }); if (this.conta <= .6) { this.fase = 'vale'; } return; }
    if (this.conta > 0) this.conta -= dt; this.t += dt;
    for (const p of ps) { if (p.fimT) { p.inp.y = 0; p.inp.x = 0; p.inp.pulo = p.inp.acao = p.inp.turbo = false; if (p.v > 0) p.v = max(0, p.v - 3 * dt); } anda(p, w, modo, dt, this.avisa); }
    this.encontros(dt); this[modo](dt); this.lugares();
    if (modo !== 'corrida') { const a = this.resta; this.resta = max(0, this.resta - dt); if (a > 30 && this.resta <= 30) this.avisa('acabando'); if (Math.ceil(a) !== Math.ceil(this.resta) && this.resta < 5 && this.resta > 0) this.avisa('tique'); if (this.resta <= 0) this.acaba(); }
  }
  acaba() { for (const p of this.ps) if (this.modo === 'manobras' && p.cb) { p.pts += round(p.cb * max(1, p.cm) / 10) * 10; p.cb = 0; } this.fase = 'fim'; this.lugares(); this.avisa('fim'); }
  encontros() {
    const { ps, modo } = this; for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], b = ps[j], dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (d > .8 || abs(a.y - b.y) > 1.1 || a.tri || b.tri || a.caido || b.caido || !d) continue; const f = (.8 - d) * .4; a.x -= dx / d * f; a.z -= dz / d * f; b.x += dx / d * f; b.z += dz / d * f; }
    if (modo !== 'manobras') for (const p of ps) if (p.emp > 0) for (const o of ps) { if (o === p || o.caido || o.prot || o.tonto || o.fimT) continue; const dx = o.x - p.x, dz = o.z - p.z, d = hypot(dx, dz); if (d > 1.75 || abs(o.y - p.y) > 1.2 || (dx * sin(p.h) + dz * cos(p.h)) / (d || 1) < -.25) continue;
      if (modo === 'pega') { if (p.pega) this.passaPega(p, o); continue; } o.tonto = .75; o.v *= .5; p.emp = 0; this.avisa('trombou', o, { de: p.id }); if (o.pac) { this.larga(o); p.derrubou++; if (modo === 'entregas') p.pts += 5; } }
    /* provocação: até dois bots por perto perdem a cabeça */
    for (const p of ps) if (p.zoa > 0) { if (p.zoa < .02) this.avisa('zoou', p); if (floor(p.zoa) !== floor(p.zoa - PASSO)) ps.filter(d => d.bot && d !== p && hypot(d.x - p.x, d.z - p.z) < 11 && !d.caido).slice(0, 2).forEach(d => { if (!d.raiva) this.avisa('raiva', d); d.raiva = 2.4; d.raivaDe = p.id; }); }
  }
  manobras() {}
  corrida(dt) {
    const { cps, ps, w } = this, N = this.op.tempo; let faltam = 0; for (const p of ps) {
      if (p.fimT) continue; faltam++; const c = cps[p.prox], d = hypot(p.x - c[0], p.z - c[1]); p.ln = w.naLinha(p.x, p.z, p.ln);
      if (d < c[2]) { p.prox++; this.avisa('bandeira', p); if (p.prox >= cps.length) { p.prox = 0; p.vlt++; const t = this.t - p.iv; p.iv = this.t; p.mv = p.mv ? min(p.mv, t) : t; if (p.vlt >= N) { p.fimT = this.t; faltam--; this.avisa('chegou', p, { k: ps.filter(q => q.fimT).length }); if (!this.fila) this.fila = this.t; } else this.avisa('volta', p, { k: p.vlt, t }); } }
      const r = w.rumo[p.ln], errado = p.v > 3 && !p.ar && cos(p.h - r) < -.5; p.contra = errado ? p.contra + dt : 0;
    }
    /* depois que o primeiro chega, os outros têm 25 segundos. Se só faltam bots, acaba logo */
    if (this.fila) { const gente = ps.some(p => !p.bot && !p.fimT), lim = gente ? 25 : 6; if (!faltam || this.t > this.fila + 25 || !gente && this.t > max(...ps.filter(p => !p.bot).map(p => p.fimT), this.fila) + lim) this.acaba(); } this.resta = this.fila ? max(0, 25 - (this.t - this.fila)) : 0; if (this.t > 600) this.acaba();
  }
  entregas(dt) {
    const { ps, pac, w } = this; pac.forEach((k, n) => { if (k.e > 0) k.e -= dt; if (k.q >= 0) { const p = ps[k.q], d = w.pontos[k.d]; if (p.caido > 1.2) return this.larga(p); if (hypot(p.x - d.x, p.z - d.z) < 2.8) { p.pac = 0; p.entregou++; p.pts += k.v; this.avisa('entregou', p, { v: k.v, d: k.d }); pac[n] = null; pac[n] = this.novoPac(); } return; }
      if (k.e > 0) return; for (const p of ps) if (!p.pac && !p.caido && !p.tonto && hypot(p.x - k.x, p.z - k.z) < 1.7 && p.y < w.terra(k.x, k.z) + 2.2) { k.q = p.id; p.pac = n + 1; this.avisa('pegouPac', p, { d: k.d }); break; } });
  }
  larga(p) { const k = this.pac[p.pac - 1]; p.pac = 0; if (!k) return; k.q = -1; k.e = .7; const x = p.x - sin(p.h) * 1.2, z = p.z - cos(p.h) * 1.2, l = this.w.livreEm(x, z); k.x = l ? x : p.x; k.z = l ? z : p.z; this.avisa('caiuPac', p); }
  pega(dt) {
    const { ps } = this, c = ps[this.pegador]; for (const p of ps) if (p !== c) { const a = floor(p.pts); p.pts += dt; if (floor(p.pts / 10) > floor(a / 10)) this.avisa('dez', p); }
    if (c && !c.travado && !c.caido) for (const o of ps) if (o !== c && !o.imune && hypot(o.x - c.x, o.z - c.z) < 1.15 && abs(o.y - c.y) < 1) { this.passaPega(c, o); break; }
  }
  passaPega(a, o) { if (o.imune || a.travado || !a.pega) return; a.pega = false; a.imune = 3; a.pegou++; a.pts += 5; o.pega = true; o.foiPego++; o.travado = 1.3; o.v *= .2; o.tri = 0; o.cb = o.cm = 0; a.emp = 0; this.pegador = o.id; this.avisa('pegou', a, { o: o.id }); }
  /* menor é melhor, na corrida; maior é melhor, no resto */
  nota(p) { if (this.modo !== 'corrida') return [floor(p.pts), p.melhor && this.modo === 'manobras' ? p.melhor : p.entregou || p.pegou, -p.tombos]; if (p.fimT) return [1e6 - p.fimT, 0, 0]; const c = this.cps[p.prox], a = this.cps[(p.prox + this.cps.length - 1) % this.cps.length]; return [p.vlt * 100 + p.prox + 1 - min(1, hypot(p.x - c[0], p.z - c[1]) / (hypot(a[0] - c[0], a[1] - c[1]) + 10)), 0, 0]; }
  frente(a, b) { const x = this.nota(a), y = this.nota(b); return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; }
  lugares() { const n = this.ps.map(p => this.nota(p)); this.ps.forEach((p, i) => { let l = 1; for (let j = 0; j < n.length; j++) if (j !== i && (n[j][0] - n[i][0] || n[j][1] - n[i][1] || n[j][2] - n[i][2]) > 0) l++; p.lugar = l; }); }
  /* para onde a seta da pessoa aponta */
  alvo(p) {
    if (this.modo === 'corrida' && !p.fimT) { const c = this.cps[p.prox]; return { x: c[0], z: c[1], t: 'bandeira' }; }
    if (this.modo === 'entregas') { if (p.pac) { const d = this.w.pontos[this.pac[p.pac - 1]?.d]; return d && { x: d.x, z: d.z, t: 'destino', nome: d.nome }; } let m = null, md = 1e9; for (const k of this.pac) { if (k.q >= 0) continue; const d = hypot(k.x - p.x, k.z - p.z); if (d < md) { md = d; m = k; } } return m && { x: m.x, z: m.z, t: 'pacote' }; }
    if (this.modo === 'pega') { if (p.pega) { let m = null, md = 1e9; for (const o of this.ps) { if (o === p || o.imune) continue; const d = hypot(o.x - p.x, o.z - p.z); if (d < md) { md = d; m = o; } } return m && { x: m.x, z: m.z, t: 'vitima' }; } const c = this.ps[this.pegador]; return c && { x: c.x, z: c.z, t: 'pegador' }; } return null;
  }
  /* ---- foto: a partida inteira em números, para a rede e para o replay ---- */
  foto() { const r = v => round(v * 1000) / 1000; return { t: r(this.t), c: r(this.conta), r: r(this.resta), f: this.fase, g: this.pegador, q: r(this.fila), k: this.pac.map(k => [r(k.x), r(k.z), k.o, k.d, k.q, r(k.e), k.v]), p: this.ps.map(p => NOMES_C.map(n => r(p[n]))), b: this.ps.map(p => p.bot ? 1 : 0) }; }
  poe(f) { this.t = f.t; this.conta = f.c; this.resta = f.r; this.fase = f.f; this.pegador = f.g; this.fila = f.q; this.pac = f.k.map(k => ({ x: k[0], z: k[1], o: k[2], d: k[3], q: k[4], e: k[5], v: k[6] })); f.p.forEach((l, i) => this.poeUma(this.ps[i], l)); this.ps.forEach((p, i) => { p.pega = i === f.g; if (f.b) p.bot = !!f.b[i]; }); }
  poeUma(p, l) { NOMES_C.forEach((n, k) => { p[n] = l[k]; }); }
}
/* desenha entre duas fotos */
const LISOS = ['x', 'y', 'z', 'v', 'vy', 'tT', 'zoa', 'caido', 'empina', 'st', 'tk', 'emp', 'cb', 'turbo'].map(n => NOMES_C.indexOf(n)), GIROS = ['h', 'giro'].map(n => NOMES_C.indexOf(n)), ITR = NOMES_C.indexOf('tr'), ITT = NOMES_C.indexOf('tT');
export function entre(a, b, k) { if (!b || k <= 0) return a; return { ...a, t: a.t + (b.t - a.t) * k, p: a.p.map((l, i) => { const m = b.p[i], r = l.slice(); if (!m || hypot(m[0] - l[0], m[2] - l[2]) > 3) return r; for (const n of LISOS) if (n !== ITT || l[ITR] === m[ITR]) r[n] = l[n] + (m[n] - l[n]) * k; for (const n of GIROS) r[n] = l[n] + giroCurto(m[n] - l[n]) * k; return r; }) }; }
