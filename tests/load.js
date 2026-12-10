// Carrega os scripts do jogo (core, rules, ai, debug) num ambiente Node, sem navegador.
// Math.random é substituído por um gerador com semente, então cada partida é reproduzível.
const fs = require('fs'), path = require('path'), vm = require('vm');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadGame(jsDir) {
  const lvl = { value: 'cas' };
  const ctx = vm.createContext({
    document: { querySelector: () => lvl },
    setTimeout, console,
    render: () => {}, hist: () => {}, earn: () => {},
  });
  const run = (code, name) => vm.runInContext(code, ctx, { filename: name });
  for (const f of ['core.js', 'rules.js', 'ai.js', 'debug.js']) {
    run(fs.readFileSync(path.join(jsDir, f), 'utf8'), f);
  }
  run('var SER={tot:[0,0]};', 'pre');
  return {
    ctx, lvl, run,
    seed(n) { const r = mulberry32(n); ctx.__rnd = r; run('Math.random=__rnd', 'seed'); },
  };
}
module.exports = { loadGame };
