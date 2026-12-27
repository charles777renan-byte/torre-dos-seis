// Mede o som do jogo durante uma luta em tempo real. Precisa de um clique na página antes, para o navegador liberar o áudio.
const dormir = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** Volume médio e pico de efeitos, música e saída, e o tempo dos quadros, por "seg" segundos. */
export async function medir(m, seg) {
  const nos = { efeitos: m.efeitos, musica: m.recuo ?? m.musica, saida: m.geral };
  const analise = Object.entries(nos).map(([nome, no]) => {
    const a = m.ctx.createAnalyser();
    no.connect(a);
    return { nome, no, a, soma: 0, pico: 0 };
  });
  const b = new Float32Array(2048);
  const quadros = [];
  let antes = performance.now();
  const fim = antes + seg * 1000;
  while (performance.now() < fim) {
    await new Promise((r) => { requestAnimationFrame(r); });
    quadros.push(performance.now() - antes);
    antes = performance.now();
    for (const x of analise) {
      x.a.getFloatTimeDomainData(b);
      for (const v of b) { x.soma += v * v / b.length; x.pico = Math.max(x.pico, Math.abs(v)); }
    }
  }
  for (const x of analise) x.no.disconnect(x.a);
  quadros.sort((x, y) => x - y);
  const saida = Object.fromEntries(analise.map((x) => [x.nome, `${Math.sqrt(x.soma / quadros.length).toFixed(3)} (pico ${x.pico.toFixed(2)})`]));
  return { ...saida, quadroP99: +quadros[Math.floor(quadros.length * 0.99)].toFixed(1), inimigos: globalThis.__jogo.horda.vivos.length };
}

/** Entra numa luta com os poderes dados e a horda cheia. */
export async function lutar(m, poderes, seg = 9) {
  globalThis.__phaser.scene.getScene('Titulo').scene.start('Jogo', { especial: 'badalada' });
  await dormir(1300);
  globalThis.dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1' }));
  await dormir(500);
  const j = globalThis.__jogo;
  j.teste.imortal = true;
  j.estado.poderes = { ...poderes };
  j.estado.tempo = 300;
  j.abrirCartas = () => { j.niveisPendentes = 0; j.reliquiasPendentes = 0; };
  globalThis.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' }));
  await dormir(1500);
  return medir(m, seg);
}
