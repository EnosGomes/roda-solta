/* CONTROLES: transforma cada aparelho na mesma entrada { x, y, pulo, acao, turbo, zoa }.
   disp: tm teclado (W A S D ou setas) · t1 teclado W A S D · t2 teclado setas · toque · c0 a c3 controles · v1 a v4 celulares · w1 a w4 controles do Wii */
import { padsWii } from './wii.js';
const { max, min, hypot, sign, abs } = Math;
export const teclas = new Set(), toque = { x: 0, y: 0, b: {} };
const JOGO = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Quote', 'Slash', 'Backspace']); const tocadas = new Set();
export function liga(tela, jogando) {
  addEventListener('keydown', e => { if (!jogando() || e.target.matches?.('input')) return; if (JOGO.has(e.code)) e.preventDefault(); teclas.add(e.code); tocadas.add(e.code); }); addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => { teclas.clear(); toque.x = toque.y = 0; toque.b = {}; });
  tela.addEventListener('mousedown', e => { if (jogando() && e.button === 0) { teclas.add('Mouse'); tocadas.add('Mouse'); } }); addEventListener('mouseup', () => teclas.delete('Mouse')); tela.addEventListener('contextmenu', e => e.preventDefault());
}
export const solta = () => { teclas.clear(); tocadas.clear(); };
/* celular ou tablet? TV e computador não contam, mesmo com tela de toque */
export function ehMovel(ua = navigator.userAgent, toques = navigator.maxTouchPoints, grosso = matchMedia('(pointer: coarse)').matches) { if (/TV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|Xbox|PlayStation/i.test(ua)) return false; if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return true; if (/Macintosh/.test(ua) && toques > 1) return true; return grosso && toques > 0; }

/* ================= CONTROLES DE VIDEOGAME =================
   Todos saem daqui na ordem padrão: 0 embaixo, 1 direita, 2 esquerda, 3 cima, 4 e 5 ombros, 6 e 7 gatilhos, 8 select, 9 start, 12 a 15 direcional. */
export const marca = g => g.virtual ? 'celular' : /xbox|045e|xinput/i.test(g.id) ? 'xbox' : /054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/i.test(g.id) ? 'nintendo' : 'generico'; /* Xbox primeiro: o controle dele também se chama Wireless Controller */
const MARCAS = { ps: 'PlayStation', nintendo: 'Nintendo', xbox: 'Xbox', generico: 'Controle genérico' };
export const FACE = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'], nintendo: ['A', 'B', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+'], generico: ['1', '2', '3', '4', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start'] };
/* quando o navegador não reconhece o controle, ele entrega os botões na ordem da fábrica */
const CRU = { ps: { b: [1, 2, 0, 3], c: [2, 5] }, generico: { b: [2, 1, 3, 0] }, nintendo: { b: [0, 1, 2, 3], c: [2, 3] }, xbox: { b: [0, 1, 2, 3, 4, 5, -1, -1, 6, 7, 9, 10], c: [3, 4], g: [2, 5] } };
let gravados = {}; try { gravados = JSON.parse(localStorage.getItem('roda-solta-botoes')) || {}; } catch {}
export const temMapa = g => !!gravados[g?.id]; export function gravaMapa(id, m) { if (m) gravados[id] = m; else delete gravados[id]; try { localStorage.setItem('roda-solta-botoes', JSON.stringify(gravados)); } catch {} }
const crus = () => { try { return [...navigator.getGamepads?.() || []].filter(g => g && g.connected && g.buttons.length >= 4); } catch { return []; } }, val = (g, i) => { const b = g.buttons[i]; return b ? max(b.value || 0, b.pressed ? 1 : 0) : 0; };
export const virtuais = new Map(); /* celulares: índice 101 a 104 */
function normal(g) {
  const m = marca(g), pad = g.mapping === 'standard', T = pad ? { c: [2, 3] } : CRU[m] || CRU.generico, meu = gravados[g.id], b = [], ax = g.axes;
  for (let i = 0; i < 16; i++) { const r = pad ? i : T.b?.[i] ?? (i < 12 ? i : g.buttons.length >= 16 ? i : -1); b[i] = r < 0 ? 0 : val(g, r); }
  if (T.g) { b[6] = max(0, ax[T.g[0]] || 0); b[7] = max(0, ax[T.g[1]] || 0); }
  if (!pad) { const h = ax[9]; if (h !== undefined && abs(h) <= 1.01 && h !== 0) { const k = Math.round((h + 1) * 3.5); if (abs((h + 1) * 3.5 - k) < .12) { b[12] = +(k === 7 || k < 2); b[15] = +(k > 0 && k < 4); b[13] = +(k > 2 && k < 6); b[14] = +(k > 4); } } else if (m === 'xbox' && ax.length >= 8) { b[14] = +(ax[6] < -.5); b[15] = +(ax[6] > .5); b[12] = +(ax[7] < -.5); b[13] = +(ax[7] > .5); } }
  if (m === 'nintendo') [b[0], b[1]] = [b[1], b[0]];
  let c = T.c || (ax.length >= 6 ? [2, 5] : [2, 3]), cx = ax[c[0]], cy = ax[c[1]];
  if (meu) { for (const k in meu) { const q = meu[k], v = 'b' in q ? val(g, q.b) : max(0, (ax[q.e] - q.z) * q.s); if (k === 'cx') cx = 'e' in q ? (ax[q.e] - q.z) * q.s : 0; else if (k === 'cy') cy = 'e' in q ? (ax[q.e] - q.z) * q.s : 0; else b[k] = v; } }
  return { index: g.index, id: g.id, marca: m, cru: g, axes: [ax[0] || 0, ax[1] || 0, cx || 0, cy || 0], buttons: b.map(value => ({ value })), semCam: cx === undefined };
}
export const pads = () => [...crus().map(normal), ...virtuais.values(), ...padsWii()];
export const nomePad = p => p.virtual || p.wii ? p.id : `${MARCAS[p.marca]} ${p.index + 1}`;
/* o que está apertado agora, para a tela de configurar: { b } botão ou { e, s, z } eixo */
export const cruDe = i => crus().find(g => g.index === i), repouso = i => [...(cruDe(i)?.axes || [])];
export function apertado(i, rep, soEixo) { const g = cruDe(i); if (!g) return null; if (!soEixo) for (let k = 0; k < g.buttons.length; k++) if (val(g, k) > .5) return { b: k }; for (let k = 2; k < g.axes.length; k++) { const v = g.axes[k] - (rep[k] || 0); if (abs(v) > .6) return { e: k, s: sign(v), z: rep[k] || 0 }; } return null; }
/* ================= APARELHOS ================= */
const idx = { c: d => +d[1], v: d => 100 + +d[1], w: d => 200 + +d[1] };
export const padDe = d => idx[d?.[0]] && d[0] !== 't' ? pads().find(p => p.index === idx[d[0]](d)) : null;
const NOMES = { tm: 'Teclado', t1: 'Teclado W A S D', t2: 'Teclado setas', toque: 'Toque na tela' };
export const nomeDisp = d => { if (NOMES[d]) return NOMES[d]; const p = padDe(d); return p ? nomePad(p) : ({ c: 'Controle', v: 'Celular', w: 'Controle do Wii' }[d[0]] + ' ' + (d[0] === 'c' ? +d[1] + 1 : d[1]) + ' (desligado)'); };
export const aparelhos = temToque => [...(temToque ? ['toque'] : []), 'tm', 't1', 't2', ...pads().map(p => p.index > 200 ? 'w' + (p.index - 200) : p.index > 100 ? 'v' + (p.index - 100) : 'c' + p.index)];
const briga = (a, b) => a === b || a === 'tm' && (b === 't1' || b === 't2') || b === 'tm' && (a === 't1' || a === 't2');
export function trocaAparelho(pessoas, quem, novo) { const velho = quem.disp; if (velho === novo) return []; const outras = pessoas.filter(p => p !== quem && p.disp && briga(p.disp, novo)); quem.disp = novo; outras.forEach((o, i) => { o.disp = i || !velho || briga(velho, novo) ? null : velho; }); const m = [quem, ...outras]; for (const p of m) p.espera = true; return m; }
export function treme(d, ms = 150, f = .5) { const p = padDe(d); if (p?.wii) p.wii.treme(ms); else if (p?.virtual) p.treme?.(ms); else try { p?.cru.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f })?.catch?.(() => {}); } catch {} }

/* uma tabela só: o que lê os botões também escreve a ajuda na tela */
export const ACOES = [['pulo', 'pula'], ['acao', 'manobra'], ['turbo', 'turbo'], ['zoa', 'zoa'], ['tab', 'placar'], ['cam', 'câmera']];
const TEC = {
  tm: { cima: ['KeyW', 'ArrowUp'], baixo: ['KeyS', 'ArrowDown'], esq: ['KeyA', 'ArrowLeft'], dir: ['KeyD', 'ArrowRight'], pulo: ['Space'], acao: ['KeyF', 'KeyJ', 'Mouse', 'Enter'], turbo: ['ShiftLeft', 'ShiftRight'], zoa: ['KeyE'], tab: ['Tab'], cam: ['KeyV'] },
  t1: { cima: ['KeyW'], baixo: ['KeyS'], esq: ['KeyA'], dir: ['KeyD'], pulo: ['Space'], acao: ['KeyF'], turbo: ['ShiftLeft'], zoa: ['KeyE'], tab: ['Tab'], cam: ['KeyV'] },
  t2: { cima: ['ArrowUp'], baixo: ['ArrowDown'], esq: ['ArrowLeft'], dir: ['ArrowRight'], pulo: ['ControlRight', 'Numpad1', 'IntlRo', 'Slash'], acao: ['Enter', 'NumpadEnter', 'Numpad0'], turbo: ['ShiftRight', 'NumpadDecimal'], zoa: ['Quote', 'Numpad2', 'KeyP'], tab: ['Backspace'], cam: ['KeyN', 'Numpad3'] }
};
const NTEC = { tm: { anda: 'W A S D', pulo: 'Espaço', acao: 'F', turbo: 'Shift', zoa: 'E', tab: 'Tab', cam: 'V' }, t1: { anda: 'W A S D', pulo: 'Espaço', acao: 'F', turbo: 'Shift', zoa: 'E', tab: 'Tab', cam: 'V' }, t2: { anda: 'Setas', pulo: 'Ctrl direito', acao: 'Enter', turbo: 'Shift direito', zoa: 'P', tab: 'Backspace', cam: 'N' } };
/* índice do botão de cada ação no controle comum; o gatilho e o de cima valem os dois */
export const BPAD = { pulo: [0], acao: [2, 3], turbo: [7, 1], zoa: [6, 4], tab: [8], cam: [5], pausa: [9] };
export function legenda(d) { if (NTEC[d]) return NTEC[d]; if (!d || d === 'toque' || d[0] === 'v') return null; const p = padDe(d); if (p?.wii) return p.wii.nunchuk ? { anda: 'Alavanca', pulo: 'A', acao: 'B', turbo: 'Z', zoa: 'C', tab: '−', cam: '1' } : { anda: 'Setas (deitado)', pulo: '2', acao: '1', turbo: 'B', zoa: 'A', tab: '−' }; const m = p?.marca || 'xbox', g = gravados[p?.id] || {}, n = a => { const q = g[BPAD[a][0]]; return q ? 'b' in q ? `botão ${q.b + 1}` : 'gatilho' : FACE[m]?.[BPAD[a][0]]; }; return { anda: 'Alavanca', pulo: n('pulo'), acao: n('acao'), turbo: n('turbo'), zoa: n('zoa'), tab: n('tab'), cam: n('cam') }; }
export const tecla = (d, a) => legenda(d)?.[a] || { pulo: 'Pula', acao: 'Manobra', turbo: 'Turbo', zoa: 'Zoar' }[a];

/* teclas de uma manobra: k é a posição na lista (0 a 7), como em COMBOS das regras */
export function teclasCombo(d, k) { const L = legenda(d) || { acao: 'Manobra', turbo: 'Turbo' }, D = d === 'tm' || d === 't1' ? { 1: 'A', 2: 'D', 3: 'S' } : { 1: '←', 2: '→', 3: '↓' }; return [...(k > 3 ? [L.turbo] : []), ...(k % 4 ? [D[k % 4]] : []), L.acao]; }

const morta = (x, y) => { const l = hypot(x, y); if (l < .2) return [0, 0]; const k = min(1, (l - .2) / .75) / l; return [x * k, y * k]; };
/* j: { disp, inp, espera }. Enche j.inp, j.tab, j.cam e j.pausa */
export function le(j) {
  const i = j.inp, b = { pulo: 0, acao: 0, turbo: 0, zoa: 0, tab: 0, cam: 0, pausa: 0 }; let x = 0, y = 0; j.sumiu = false;
  if (TEC[j.disp]) { const t = TEC[j.disp], v = a => t[a].some(c => teclas.has(c) || tocadas.has(c)) ? 1 : 0; x = v('dir') - v('esq'); y = v('cima') - v('baixo'); for (const a in b) if (t[a]) b[a] = v(a); }
  else if (j.disp === 'toque') { x = toque.x; y = -toque.y; for (const a in b) b[a] = toque.b[a] ? 1 : 0; if (abs(x) > .3 && y > -.5 && y < .35) y = .55; }
  else if (j.disp) { const p = padDe(j.disp); j.sumiu = !p; if (p?.wii) { const w = p.wii, k = n => w.aperta(n); if (w.nunchuk) { [x, y] = morta(w.nunchuk.x, w.nunchuk.y); b.pulo = k('a'); b.acao = k('b'); b.turbo = w.nunchuk.z; b.zoa = w.nunchuk.c; b.cam = k('um') || k('dois'); } else { /* deitado, as setas giram */ y = k('dir') - k('esq'); x = k('baixo') - k('cima'); b.pulo = k('dois'); b.acao = k('um'); b.turbo = k('b'); b.zoa = k('a'); } b.tab = k('menos'); b.pausa = k('mais'); } else if (p) { const v = n => (p.buttons[n]?.value || 0) > .35; [x, y] = morta(p.axes[0], p.axes[1]); y = -y; x = max(-1, min(1, x + v(15) - v(14))); y = max(-1, min(1, y + v(12) - v(13))); if (y > .5) y = min(1, y * 1.25); for (const a in b) b[a] = BPAD[a].some(v) ? 1 : 0; } }
  if (j.espera) { if (Object.values(b).some(Boolean)) for (const a in b) b[a] = 0; else j.espera = false; }
  i.x = x; i.y = y; for (const a of ['pulo', 'acao', 'turbo', 'zoa']) i[a] = !!b[a]; j.tab = !!b.tab; j.camAntes = j.camBt; j.camBt = !!b.cam; j.pausaAntes = j.pausaBt; j.pausaBt = !!b.pausa;
}
/* toque muito rápido de tecla vale por um quadro, mesmo se soltou antes */
export const fimDoQuadro = () => tocadas.clear();
export function ligaToque(el) {
  const vara = el.querySelector('.vara'), pino = vara.firstElementChild; let id = null, ox = 0, oy = 0; const dedos = new Map(), pinta = () => { for (const b of el.querySelectorAll('button')) b.classList.toggle('on', !!toque.b[b.dataset.b]); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('button')?.dataset.b; try { el.setPointerCapture(e.pointerId); } catch {} if (b) { toque.b[b] = true; dedos.set(e.pointerId, b); pinta(); } else if (id === null && e.clientX < innerWidth * .5) { id = e.pointerId; ox = e.clientX; oy = e.clientY; vara.style.cssText = `left:${ox}px;top:${oy}px;bottom:auto;margin:-64px 0 0 -64px;opacity:1`; } });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) { let x = (e.clientX - ox) / 50, y = (e.clientY - oy) / 50; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } toque.x = abs(x) < .14 ? 0 : x; toque.y = abs(y) < .14 ? 0 : y; pino.style.transform = `translate(${x * 38}px,${y * 38}px)`; } else if (dedos.has(e.pointerId)) { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#toque button')?.dataset.b, a = dedos.get(e.pointerId); if (b && b !== a) { toque.b[a] = false; toque.b[b] = true; dedos.set(e.pointerId, b); pinta(); } } });
  const fim = e => { if (e.pointerId === id) { id = null; toque.x = toque.y = 0; pino.style.transform = ''; vara.style.cssText = ''; } else { const b = dedos.get(e.pointerId); if (b) toque.b[b] = false; dedos.delete(e.pointerId); pinta(); } }; el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
}
