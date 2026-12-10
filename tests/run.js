// Uso: node tests/run.js            -> roda os testes de regras e simulações do debug.js
//      node tests/run.js hash       -> imprime um resumo determinístico de 60 partidas (para comparar versões)
const path = require('path');
const { loadGame } = require('./load');
const dir = process.argv[3] ? path.resolve(process.argv[3]) : path.join(__dirname, '..', 'js');
const g = loadGame(dir);

async function main() {
  g.seed(12345);
  if (process.argv[2] === 'hash') {
    const crypto = require('crypto');
    g.run(`globalThis.__hash = async function(){
      const out=[];
      for(const [a,b] of [['ini','ini'],['cas','cas'],['pro','pro'],['pro','ini'],['pro','cas'],['cas','ini']]){
        for(let i=0;i<10;i++){__seed(1000+i);const q=await sim(i%2?b:a,i%2?a:b);out.push([a,b,i,q.v,q.t,q.w,q.sc.join('/')].join(','))}
      }
      return out}`, 'hash');
    g.ctx.__seed = n => g.seed(n); g.run('SIM=1','sim');
    const lines = await g.ctx.__hash();
    console.log(lines.join('\n'));
    console.log('HASH', crypto.createHash('md5').update(lines.join('\n')).digest('hex'));
    return;
  }
  let fails = 0;
  await g.ctx.tests(m => { if (m.startsWith('✘') || m.includes('⚠') || m.startsWith('—') || m.includes('Todas') || m.includes('falha')) console.log(m); if (m.startsWith('✘')) fails++; });
  process.exit(fails ? 1 : 0);
}
main();
