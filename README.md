# Buraco Canastra

Jogo de Buraco (4 jogadores, 2 duplas, 2 baralhos, 2 mortos) para navegador, com bots em 3 níveis.

## Como abrir
Contra bots: abra `index.html` no navegador (não precisa de servidor nem de instalação).
Online com amigos: veja **Modo online** abaixo.
As fontes do título vêm do Google Fonts, então é preciso internet para vê-las; sem internet o jogo usa fontes do sistema.

## Estrutura
- `index.html`: estrutura da página e ordem de carregamento dos scripts
- `css/style.css`: estilos do jogo
- `css/menu.css`: estilos do menu inicial
- `css/results.css`: cenário de resultados e arte da recompensa
- `css/theme.css`: tema dos menus e telas (fonte, cores e logo; fica por último e não afeta a mesa de jogo)
- `css/screens.css`: loja, Mesa, entrada, modais e estilo das cartas personalizadas
- `js/core.js`: utilitários e estado global
- `js/rules.js`: regras (jogos, canastras, compra, descarte, morto, pontuação, fim de partida)
- `js/ai.js`: bots Iniciante, Casual e Profissional
- `js/ui.js`: cartas, renderização, animações e cliques do jogador
- `js/menu.js`: menu, idioma (PT/EN), histórico e placar da série
- `js/shop.js`: loja, itens equipados (Mesa) e dinheiro do jogo
- `js/results.js`: cenário de resultados no fim da queda (pontos, jogos, estatísticas, recompensa)
- `js/audio.js`: sons sintetizados (Web Audio) e vibração, com opções em Configurações
- `js/screens.js`: primeira entrada, ranking, guia e configurações
- `js/debug.js`: menu de debug, testes diretos e simulações
- `assets/`: fundo e sons próprios (opcionais)
- `js/assets.js`: carrega `assets/background.*`
- `js/online.js`: modo online no navegador (lobby, sala, espelho do estado do servidor)
- `css/online.css`: estilos da sala online
- `windows/`: app .NET para Windows que embute o jogo (veja `windows/BuracoCanastra/README.md`)
- `tests/`: testes e medições de bots que rodam no Node (`run.js`, `level.js`, `load.js`)
- `server/server.js`: servidor Node (arquivos do jogo + salas por WebSocket); roda `js/rules.js` e `js/ai.js` de verdade
- `js/main.js`: ligação dos eventos e início do jogo (carrega por último)

Os scripts são clássicos (sem módulos) e compartilham as mesmas variáveis globais. A ordem em `index.html` importa.

## Fundo e sons próprios
Coloque arquivos em `assets/` e recarregue: `assets/background.mp4` (ou .webm, .jpg, .png, .webp, .gif) troca o fundo do menu, e `assets/sounds/<nome>.mp3` (ou .ogg, .wav) troca cada som. O que não existir continua com o fundo Vice e os sons sintetizados. Lista de nomes em `assets/LEIA-ME.txt`.

## Modo online
Requer Node 18 ou mais novo.
1. `cd server && npm install` (só na primeira vez)
2. `npm start` e abra `http://localhost:3000`
3. **Jogar Online → Criar sala**, passe o código (ou **Copiar convite**) para os amigos. Cada um escolhe o lugar; vagas vazias viram bots. Duplas: A = lugares 1 e 3, B = lugares 2 e 4.

Regras e bots rodam no servidor (o cliente só mostra a mesa e envia as jogadas). Quem cai da partida é substituído por um bot até voltar (recarregar a página volta para a mesma sala). Para jogar pela internet, publique a pasta inteira em qualquer hospedagem Node (Render, Railway, Fly.io) com comando `node server/server.js`; a variável `PORT` é respeitada. Se abrir o `index.html` direto do disco, informe o endereço do servidor em **Servidor** na tela da sala.

## Testes
Em **Configurações**, o botão **Testes** roda as verificações das regras e simulações completas de partidas entre bots, e mostra o log na tela.

Também dá para rodar fora do navegador, com Node 18+ (sem instalar nada):
- `node tests/run.js`: as mesmas verificações de regras e simulações, com sementes fixas (sai com erro se algo falhar)
- `node tests/level.js 2000 pro cas`: mede quanto um nível vence do outro (nível A, nível B, número de partidas)

## Próximos passos
- Online: ranking global, tempo limite por jogada e salas públicas.
- Tornar instalável (PWA) e publicar (Netlify, Vercel ou GitHub Pages).
- Limpar o `style.css`, que ainda tem regras sobrepostas de ajustes antigos.
