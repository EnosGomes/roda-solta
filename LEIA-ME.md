# Roda Solta

Patins, bicicleta, patinete e skate em 3D, no navegador. Quatro modos (Manobras, Corrida, Entregas e Pega-pega), quatro mapas, tela dividida para 1 a 4 pessoas, bots, loja, garagem para montar o veículo, replay e salas online diretas entre aparelhos.

- **Rodar no computador:** `npx --yes http-server . -p 8000 -c-1` e abrir `http://localhost:8000`.
- **Testar o online sozinho:** abrir duas abas com `?canal=1` no fim do endereço. As abas conversam sem internet.
- **Simular partidas de bots:** `node testes/simula.mjs 12`. Mostra o equilíbrio dos níveis, dos veículos e se algum bot travou.
- **Publicar:** GitHub Pages, ramo principal, pasta raiz. Não tem etapa de montagem nem servidor.

| Arquivo | O que tem |
|---|---|
| `js/mapas.js` | Os quatro mapas, só em números: rampas, corrimões, pista e pontos de entrega |
| `js/mundo.js` | Chão, paredes e caminhos |
| `js/regras.js` | Movimento, veículos, modelos (`MODELOS`), as 8 manobras de cada um (`MANOBRAS`) e as combinações (`COMBOS`) |
| `js/veiculos.js` | Desenho dos 16 modelos, rodas, cores e adesivos |
| `img/mapas/` | Fotos dos mapas para a tela Partida |
| `js/bots.js` | O que os bots decidem |
| `js/cenario.js`, `js/figura.js`, `js/luz.js` | Desenho |
| `js/jogo.js` | Laço do jogo, câmera, replay e fim |
| `js/telas.js`, `js/hud.js` | Menus, garagem, lista de manobras e o que aparece na partida |
| `js/online.js`, `js/rede.js` | Salas. Mudou regra ou mensagem? Some 1 em `VERSAO` no `online.js` |
| `js/cofre.js` | Loja e moedas |
| `js/base/` | Peças comuns aos jogos da Rua 27 |
| `js/wii.js`, `js/wii-teste.js` | Controle do Wii, igual aos outros jogos |

Bibliotecas em `js/lib`: three.js, PeerJS e qrcode-generator (licença MIT). Fontes Bungee e Barlow Semi Condensed (licença OFL).
