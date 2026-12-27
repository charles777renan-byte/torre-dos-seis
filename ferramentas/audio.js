// Mede o áudio do jogo sem ouvir: grava em memória e devolve pico, volume médio e quanto tempo levou.
import { SONS } from '../src/dados/sons.js';
import { MUSICA } from '../src/dados/musica.js';
import { montarMesa, tocarVoz, sonsProntos } from '../src/sistemas/som.js';
import { agendarPasso } from '../src/sistemas/musica.js';

export async function gravar(segundos, montar) {
  const ctx = new OfflineAudioContext(2, Math.ceil(segundos * 44100), 44100);
  const m = montarMesa(ctx);
  montar(m);
  const inicio = performance.now();
  const som = await ctx.startRendering();
  const custo = +((performance.now() - inicio) / 10 / segundos).toFixed(2); // % de um núcleo
  const dados = som.getChannelData(0);
  let pico = 0;
  let soma = 0;
  let ruins = 0;
  for (const v of dados) { if (!Number.isFinite(v)) ruins++; pico = Math.max(pico, Math.abs(v)); soma += v * v; }
  return { pico: +pico.toFixed(3), medio: +Math.sqrt(soma / dados.length).toFixed(3), ruins, custo, som };
}

/** Cada som sozinho, passando pela mesa e pelo eco. */
export async function medirSons() {
  const saida = {};
  for (const [nome, [som]] of sonsProntos()) {
    const { pico, medio, ruins } = await gravar(som.duration + 1, (m) => {
      m.efeitos.gain.value = 0.8 ** 1.5;
      tocarVoz(m, SONS[nome], som, { quando: 0.002 });
    });
    saida[nome] = { pico, medio, ruins };
  }
  return saida;
}

export async function medirMusica() {
  const climas = {
    titulo: { cena: 'titulo', perigo: 0 }, calmo: { perigo: 0.2 }, luta: { perigo: 0.6 }, cheio: { perigo: 1 },
    chefe: { perigo: 0.8, chefe: true }, desperta: { perigo: 1, desperta: true, chefe: true },
  };
  for (const id of Object.keys(MUSICA.centros)) climas[id] = { perigo: 0.8, evento: id };
  for (const id of Object.keys(MUSICA.lugares)) climas[id] = { perigo: 0.8, andar: id };
  const saida = {};
  for (const [nome, c] of Object.entries(climas)) {
    const duracao = 60 / (c.chefe ? MUSICA.bpmChefe : MUSICA.bpm) / 4;
    const { pico, medio, ruins, custo } = await gravar(duracao * 128, (m) => {
      m.musica.gain.value = 0.6 ** 1.5;
      for (let n = 0; n < 128; n++) agendarPasso(m, n, n * duracao, duracao, c);
    });
    saida[nome] = { pico, medio, ruins, custo };
  }
  return saida;
}

/** Pior caso: música de chefe com Despertar e um som novo a cada 50 ms, por 10 s. */
export function medirMistura(volume = 1) {
  const nomes = [...sonsProntos().keys()].filter((n) => !SONS[n].volta);
  return gravar(10, (m) => {
    m.musica.gain.value = volume;
    m.efeitos.gain.value = volume;
    const d = 60 / MUSICA.bpmChefe / 4;
    for (let n = 0; n * d < 10; n++) agendarPasso(m, n, n * d, d, { perigo: 1, chefe: true, desperta: true });
    for (let i = 0; i < 200; i++) {
      const nome = nomes[(i * 7) % nomes.length];
      tocarVoz(m, SONS[nome], sonsProntos().get(nome)[0], { quando: i * 0.05, lado: Math.sin(i) * 0.7, longe: 0.3 });
    }
  });
}
