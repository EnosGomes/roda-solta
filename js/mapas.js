/* MAPAS: os quatro lugares, só em números. A física (mundo.js), os bots e o desenho (cenario.js) leem daqui.
   Medidas em metros. x cresce para o leste, z para o norte, y para cima. Giro r: a frente da peça é (sen r, cos r).
   pisos: pintados em ordem, o último ganha. r: retângulo [x0,z0,x1,z1], c: círculo [x,z,raio], p: caminho com largura w
   calc: calçada, um degrau de 13 cm que dá para subir.   quadras: bloco fechado com casas em volta
   caixas: { x, z, w, d, h, r }   rampas: sobe no sentido de r   quartos: rampa curva que joga para cima
   trilhos: [x1, z1, x2, z2, altura]   pista: caminho da corrida, fechado   cps: pontos de passagem [x, z, raio] */
const { PI, max, min } = Math, suave = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); }, L = PI / 2;
export const plano = () => 0;

export const MAPAS = {
  praca: {
    nome: 'Praça da Pista', frase: 'Rampa, corrimão e piso lisinho no meio do parque.', lx: 56, lz: 40, alt: plano, base: 'grama', ceu: 'dia',
    pisos: [
      { t: 'cimento', p: [[-10, -31], [20, -32], [42, -27], [49, -10], [43, 4], [49, 18], [38, 31], [10, 28], [-14, 34], [-38, 30], [-49, 14], [-43, 0], [-50, -14], [-38, -30]], w: 7.4, fecha: 1, cor: 'ciclovia' },
      { t: 'cimento', p: [[-46, 0], [46, 4]], w: 5 }, { t: 'cimento', p: [[0, -31], [0, 31]], w: 5 }, { t: 'cimento', p: [[-30, -30], [-20, -12]], w: 3.4 }, { t: 'cimento', p: [[30, 30], [20, 12]], w: 3.4 },
      { t: 'cimento', c: [-37, 0, 7.5] }, { t: 'liso', r: [-29, -16, 29, 16] }
    ],
    calc: [], quadras: [],
    caixas: [{ x: 0, z: 0, w: 5, d: 6, h: 1.1, r: 0, e: 'pista' }, { x: 27.3, z: 0, w: 2.6, d: 20, h: 2.3, r: 0, e: 'pista' }, { x: -27.3, z: 0, w: 2.6, d: 20, h: 2.3, r: 0, e: 'pista' }, { x: -10, z: 11.5, w: 9, d: 1.1, h: .5, r: 0, e: 'borda' }, { x: 12, z: -11.5, w: 9, d: 1.1, h: .5, r: 0, e: 'borda' }],
    rampas: [{ x: -4.7, z: 0, w: 6, l: 4.4, h: 1.1, r: L, e: 'pista' }, { x: 4.7, z: 0, w: 6, l: 4.4, h: 1.1, r: -L, e: 'pista' }, { x: 45, z: -5, w: 3.4, l: 2.8, h: .8, r: -.5, e: 'madeira' }, { x: -46.6, z: 6.5, w: 3.4, l: 2.8, h: .8, r: -2.75, e: 'madeira' }, { x: 0, z: 30.6, w: 3.2, l: 2.8, h: .8, r: -L + .2, e: 'madeira' }],
    quartos: [{ x: 24.3, z: 0, w: 20, l: 3.4, h: 2.3, r: L }, { x: -24.3, z: 0, w: 20, l: 3.4, h: 2.3, r: -L }],
    trilhos: [[-5, -7.5, 5, -7.5, .55], [-4, 7.5, 4, 7.5, .45], [-14.4, 12.05, -5.6, 12.05, .52], [-14.4, 10.95, -5.6, 10.95, .52], [7.6, -10.95, 16.4, -10.95, .52], [7.6, -12.05, 16.4, -12.05, .52], [-31, -34.4, -21, -34.8, .55]],
    turbos: [[12, -31.6, L], [47, 13, .1], [-24, 32.2, -L], [-47, -8, PI - .1]],
    pista: [[-10, -31], [20, -32], [42, -27], [49, -10], [43, 4], [49, 18], [38, 31], [10, 28], [-14, 34], [-38, 30], [-49, 14], [-43, 0], [-50, -14], [-38, -30]],
    cps: [[20, -32, 9], [48, -14, 10], [48, 16, 10], [10, 28, 9], [-38, 30, 10], [-44, 1, 10], [-42, -27, 10]],
    pontos: [['Chafariz', -37, 5], ['Coreto', 38, -14], ['Parquinho', -20, 25], ['Quiosque do Gelinho', 24, 26], ['Portão da Praça', 0, -31], ['Horta', 40, 26], ['Pista', 12, 4], ['Banco da Dona Zefa', -36, -20]],
    nasce: [-14, -31, L], arvores: [[-40, -10], [-31, -20], [-24, -24], [-12, -23], [10, -23], [22, -24], [34, -18], [40, -3], [36, 12], [30, 20], [16, 21], [-10, 21], [-26, 20], [-34, 14], [-54, 28], [-54, 5], [-54, -28], [53, 30], [53, 4], [54, -24], [28, -37], [2, -37], [-20, -38], [-24, 38], [4, 36], [26, 37]], postes: [[-29.6, -17], [29.6, -17], [-29.6, 17], [29.6, 17], [4, -26], [4, 25], [-30, 36], [44, 24], [44, -31]],
    redondos: [{ x: -37, z: 0, r: 2.6, h: 1, e: 'chafariz' }, { x: 38, z: -9, r: 3, h: 9, e: 'coreto' }, { x: 24, z: 22.6, r: 1.9, h: 4, e: 'quiosque' }], bancos: [[-36, -23, 0], [-26, 17.6, 0], [18, 17.6, 0], [-41.6, 5, L], [33, -15, -2.4]], fora: { z: [46, -46] }
  },
  praia: {
    nome: 'Calçadão da Praia', frase: 'Onda de pedrinha no chão, areia que atola e brisa no rosto.', lx: 76, lz: 27, alt: plano, base: 'pedrinha', ceu: 'dia', mar: -26,
    pisos: [
      { t: 'areia', r: [-90, -40, 90, -8] }, { t: 'pedrinha', r: [-90, -8, 90, 6] }, { t: 'asfalto', r: [-90, 8, 90, 21] }, { t: 'cimento', r: [-90, 21, 90, 40] }, { t: 'grama', r: [-60, 6, -34, 8] }, { t: 'grama', r: [-26, 6, 26, 8] }, { t: 'grama', r: [34, 6, 60, 8] }, { t: 'cimento', r: [60, 5, 90, 21] }, { t: 'cimento', r: [-90, 5, -60, 21] },
      { t: 'tabua', p: [[-26, -5], [-14, -11], [-2, -16.5], [18, -16.5], [31, -9], [38, -5]], w: 5 }, { t: 'liso', r: [40, -25, 64, -11] }, { t: 'tabua', p: [[52, -12], [52, -6]], w: 4 }, { t: 'tabua', p: [[-52, -7], [-52, -20]], w: 3 }
    ],
    calc: [], quadras: [],
    caixas: [{ x: -6, z: -4.6, w: 3.6, d: 3.6, h: 3.4, r: 0, e: 'quiosque' }, { x: 8, z: 1.6, w: 3.6, d: 3.6, h: 3.4, r: 0, e: 'quiosque' }, { x: 22, z: -4, w: 3.6, d: 3.6, h: 3.4, r: 0, e: 'quiosque' }, { x: 65.2, z: -18, w: 2.4, d: 12, h: 2, r: 0, e: 'pista' }, { x: 38.8, z: -18, w: 2.4, d: 12, h: 2, r: 0, e: 'pista' }, { x: 52, z: -18, w: 3, d: 5, h: .9, r: 0, e: 'pista' }, { x: -46, z: 4.6, w: 10, d: .9, h: .5, r: 0, e: 'borda' }, { x: 46, z: 4.6, w: 10, d: .9, h: .5, r: 0, e: 'borda' }, { x: -52, z: -22, w: 3.4, d: 3.4, h: 4.2, r: 0, e: 'salvavidas' }],
    rampas: [{ x: 48.7, z: -18, w: 5, l: 3.6, h: .9, r: L, e: 'pista' }, { x: 55.3, z: -18, w: 5, l: 3.6, h: .9, r: -L, e: 'pista' }, { x: 8, z: -16.5, w: 3.4, l: 3, h: .85, r: L, e: 'madeira' }, { x: -30, z: 17, w: 3.4, l: 3, h: .85, r: -L, e: 'madeira' }, { x: 30, z: 11.5, w: 3.4, l: 3, h: .85, r: -L, e: 'madeira' }, { x: -40, z: -14, w: 6, l: 4, h: 1.2, r: L, e: 'areia' }, { x: -20, z: -21, w: 6, l: 4, h: 1.2, r: L, e: 'areia' }],
    quartos: [{ x: 62.4, z: -18, w: 12, l: 3.2, h: 2, r: L }, { x: 41.6, z: -18, w: 12, l: 3.2, h: 2, r: -L }],
    trilhos: [[-50.9, 4.15, -41.1, 4.15, .52], [41.1, 4.15, 50.9, 4.15, .52], [-34, -7.2, -24, -7.2, .6], [-4, -18.6, 6, -18.6, .55], [8, 18.6, -4, 18.6, .5]],
    turbos: [[-42, -2, L], [16, -16.5, L], [48, 15, -L], [-14, 14, -L]],
    pista: [[-54, -1], [-30, -3], [-14, -11], [-2, -16.5], [18, -16.5], [31, -9], [46, -1], [62, 0], [70, 7], [63, 15], [40, 16], [20, 11], [0, 17], [-20, 12], [-40, 17], [-61, 15], [-70, 7], [-64, 0]],
    cps: [[-30, -3, 9], [8, -9, 15], [46, -1, 9], [69, 8, 10], [40, 16, 9], [0, 15, 9], [-40, 16, 9], [-69, 7, 10]],
    pontos: [['Posto do Salva-vidas', -52, -17], ['Quiosque do Coco', -6, -1.4], ['Quiosque da Tapioca', 22, -.6], ['Ponto de Ônibus', -20, 22.5], ['Hotel Maré', 40, 22.5], ['Pista da Areia', 52, -13], ['Barraca do Milho', -66, -3], ['Feirinha', 67, 12]],
    nasce: [-58, -1, L], arvores: [], palmeiras: [[-60, -9], [-44, -9.6], [-36, 7], [-24, 7], [-12, 7], [0, 7], [12, 7], [24, 7], [36, 7], [48, 7], [-48, 7], [60, -9], [70, -9.5], [-16, -22], [14, -22], [30, -20], [-66, -14]], postes: [[-56, 6.4], [-30, 6.4], [-6, 6.4], [18, 6.4], [42, 6.4], [58, 6.4], [-66, -7], [32, -13]],
    redondos: [], bancos: [[-38, 5, PI], [-18, 5, PI], [30, 5, PI]], fora: { z: [31] }
  },
  bairro: {
    nome: 'Bairro da Rua 27', frase: 'Rua fechada, vizinho na janela e um terreno cheio de morrinho.', lx: 57, lz: 39, alt: plano, base: 'asfalto', ceu: 'tarde',
    pisos: [{ t: 'cimento', r: [-90, 36.5, 90, 60] }, { t: 'cimento', r: [-90, -60, 90, -36.5] }, { t: 'cimento', r: [54.5, -60, 90, 60] }, { t: 'cimento', r: [-90, -60, -54.5, 60] }, { t: 'terra', r: [4.5, -11, 45.5, 11] }, { t: 'grama', r: [-45.5, 12, -30, 27.5] }, { t: 'tabua', p: [[-47, 14], [-32, 29]], w: 3.6 }],
    calc: [[-45.5, 4.5, -4.5, 12], [-30, 12, -4.5, 27.5], [-45.5, -27.5, -4.5, -4.5], [4.5, 11, 45.5, 27.5], [4.5, -27.5, 45.5, -11]],
    quadras: [{ r: [-28, 7, -7, 25], l: 'NSLO' }, { r: [-43, 7, -28, 11], l: '' }, { r: [-43, -25, -27, -7], l: 'NSO' }, { r: [-23, -25, -7, -7], l: 'NSL' }, { r: [7, 14, 43, 25], l: 'N' }, { r: [7, -25, 43, -14], l: 'S' }],
    caixas: [{ x: 18, z: 0, w: 3, d: 5, h: 1.2, r: 0, e: 'terra' }, { x: 41.5, z: 8.6, w: 6, d: 2.4, h: 2, r: 0, e: 'pista' }, { x: 12, z: 11.9, w: 8, d: .8, h: .62, r: 0, e: 'borda' }, { x: 35, z: 29.4, w: 2, d: 4.2, h: 1.5, r: L, e: 'carro', cor: '#2f7fc4' }, { x: -20, z: -29.2, w: 2, d: 4.2, h: 1.5, r: L, e: 'carro', cor: '#d8352a' }, { x: 3, z: -18, w: 2, d: 4.2, h: 1.5, r: 0, e: 'carro', cor: '#e3b657' }, { x: -47.2, z: -14, w: 2, d: 4.2, h: 1.5, r: 0, e: 'carro', cor: '#7fb0a6' }],
    rampas: [{ x: 14.7, z: 0, w: 5, l: 3.6, h: 1.2, r: L, e: 'terra' }, { x: 21.3, z: 0, w: 5, l: 3.6, h: 1.2, r: -L, e: 'terra' }, { x: 33, z: -3, w: 4.4, l: 3.4, h: 1, r: -L, e: 'terra' }, { x: 29, z: 5.4, w: 4.4, l: 3.4, h: 1, r: L, e: 'terra' }, { x: 20, z: 32.4, w: 3.4, l: 3, h: .85, r: L, e: 'madeira' }, { x: -50.6, z: 2, w: 3.4, l: 3, h: .85, r: 0, e: 'madeira' }, { x: -24, z: -32, w: 3.4, l: 3, h: .85, r: -L, e: 'madeira' }, { x: -39, z: 21, w: 3.4, l: 3, h: .85, r: L / 2, e: 'madeira' }],
    quartos: [{ x: 41.5, z: 5.8, w: 6, l: 3.2, h: 2, r: 0 }],
    trilhos: [[8.1, 11.55, 15.9, 11.55, .64], [-25, 34.6, -13, 34.6, .5], [-14, 1.9, -24, 1.9, .5], [52.6, -14, 52.6, -4, .5]],
    turbos: [[4, 32, L], [50, 14, PI], [0, -18, PI], [-50, -18, 0]],
    pista: [[-20, 32], [12, 32], [41, 32], [50, 25], [50, 7], [42, 0], [24, -.4], [8, 0], [0, -7], [0, -24], [-7, -32], [-24, -32], [-42, -32], [-50, -25], [-50, -4], [-50, 22], [-42, 32]],
    cps: [[14, 32, 8], [48, 27, 10], [44, 2, 9], [10, 0, 9], [0, -20, 8], [-28, -32, 8], [-50, -20, 9], [-49, 8, 8], [-34, 30, 11]],
    pontos: [['Mercearia', -18, 5.9], ['Casa da Vó', 24, 28], ['Oficina do Beto', -12, -28.4], ['Terreno', 28, -8], ['Casa do Caju', -48, -2], ['Padaria', 52, -20], ['Pracinha', -34, 17], ['Banca de Jornal', 52, 18]],
    nasce: [-22, 32, L], arvores: [[-43.6, 25.8], [-36, 13.6], [-31.4, 25.6], [38, -9], [8, 8.6]], postes: [[-29, 28.4], [2.4, 28.4], [28, 28.4], [-5.2, -5.2], [-46.4, -28.4], [6, -28.4], [46.4, -10], [-46.6, 5.2]], redondos: [{ x: -18, z: 13, r: .1, h: 0, e: 'nada' }], bancos: [[-42, 14, L], [-38, 26.4, PI]], fora: { z: [43, -43], x: [61, -61] }
  },
  ladeira: {
    nome: 'Ladeiras do Alto', frase: 'Desce voando, sobe suando. No meio, uma escadaria com corrimão.', lx: 57, lz: 39, alt: (x, z) => 9 * suave((z + 27) / 52), base: 'pedra', ceu: 'tarde',
    pisos: [{ t: 'cimento', r: [-90, 36.5, 90, 60] }, { t: 'cimento', r: [-90, -60, 90, -36.5] }, { t: 'cimento', r: [54.5, -60, 90, 60] }, { t: 'cimento', r: [-90, -60, -54.5, 60] }, { t: 'escada', r: [-4.5, -27, 4.5, 25] }, { t: 'pedrinha', r: [14, 9, 45.5, 27.5] }, { t: 'cimento', r: [-45.5, -2, -4.5, 4] }],
    calc: [[-45.5, 4, -4.5, 27.5], [-45.5, -27.5, -4.5, -2], [4.5, -27.5, 45.5, 9], [4.5, 9, 14, 27.5]],
    quadras: [{ r: [-43, 6, -7, 25], l: 'NSLO' }, { r: [-43, -25, -7, -4], l: 'NSLO' }, { r: [7, -25, 43, 7], l: 'SLO' }, { r: [7, 9, 13, 25], l: '' }],
    caixas: [{ x: 34, z: -29.4, w: 2, d: 4.2, h: 1.5, r: L, e: 'carro', cor: '#1f5b8f' }, { x: -20, z: 29.2, w: 2, d: 4.2, h: 1.5, r: L, e: 'carro', cor: '#c9702e' }, { x: 30, z: 18, w: 3.4, d: 3.4, h: 1, r: .785, e: 'pista' }],
    rampas: [{ x: 27.7, z: 20.3, w: 3.4, l: 3, h: 1, r: 2.356, e: 'pista' }, { x: 32.3, z: 15.7, w: 3.4, l: 3, h: 1, r: -.785, e: 'pista' }, { x: 50, z: 6, w: 3.6, l: 3, h: .7, r: PI, e: 'madeira' }, { x: 49, z: -14, w: 3.6, l: 3, h: .7, r: PI, e: 'madeira' }, { x: 24, z: -32, w: 3.4, l: 3, h: .85, r: -L, e: 'madeira' }, { x: -26, z: -32.6, w: 3.4, l: 3, h: .85, r: -L, e: 'madeira' }, { x: -20, z: 33.6, w: 3.4, l: 3, h: .85, r: L, e: 'madeira' }],
    quartos: [],
    trilhos: [[-2.6, 24, -2.6, 4, .75], [2.6, 22, 2.6, 2, .75], [-2.6, 0, -2.6, -20, .75], [2.6, -3, 2.6, -23, .75], [20, 26.6, 34, 26.6, .5], [-12, 1, -26, 1, .5]],
    turbos: [[-50, -14, 0], [-50, 6, 0], [6, 32, L], [-4, -32, -L]],
    pista: [[-24, 32], [8, 32], [40, 32.4], [50, 25], [50, 6], [49, -10], [50, -25], [41, -32], [12, -32], [-14, -32], [-41, -32.4], [-50, -25], [-50, 0], [-50, 24], [-42, 32]],
    cps: [[8, 32, 9], [44, 25, 14], [50, 0, 8], [46, -29, 10], [10, -32, 9], [-26, -32, 9], [-49, -10, 13], [-50, 16, 8], [-44, 31, 9]],
    pontos: [['Igreja do Alto', 24, 24], ['Mirante', 0, 34.5], ['Pé da Escadaria', 0, -30], ['Beco das Artes', -26, 1], ['Casa Amarela', -48, -10], ['Ateliê', 47.6, 0], ['Feira de Baixo', 40, -28.6], ['Museu', -40, 28.4]],
    nasce: [-26, 32, L], arvores: [[18, 11], [42, 11.4], [42, 25]], postes: [[-5.3, 28.4], [5.3, -28.4], [46.4, 28.6], [-46.4, -10], [-46.4, 15], [46.4, -10], [-24, -28.4], [16, 28.4], [-30, 28.4]], redondos: [], bancos: [[22, 10, 0], [36, 10, 0]], fora: { z: [43, -43], x: [61, -61], igreja: [28, 50] }
  }
};
export const ORDEM = ['praca', 'praia', 'bairro', 'ladeira'];
/* piso que segura: multiplica a velocidade máxima */
export const PEGA = { asfalto: 1, cimento: 1, liso: 1.03, pedrinha: 1, pedra: .97, tabua: 1, terra: .9, grama: .74, areia: .52, escada: .8 };
