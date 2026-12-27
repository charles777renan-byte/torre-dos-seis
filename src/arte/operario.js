// Tarefa separada que desenha, enquanto o jogo abre, as famílias de quadros e depois o chão de cada andar.
import { montarFolha } from './folhas.js';
import { PISOS } from './pisos.js';
import { pontosDoGelo } from './gelo.js';
import { mascaraDoGelo } from '../sistemas/gelo.js';
import { camadasDaLava } from './lava.js';
import { pontosDaForja } from './efeitosDaForja.js';
import { RELEVOS, mapaDaLava } from '../sistemas/lava.js';

self.onmessage = ({ data }) => {
  for (const id of data) { const f = montarFolha(id); self.postMessage(f, [f.px.buffer]); }
  const forja = pontosDaForja(); self.postMessage({ forja }, forja.map((f) => f.px.buffer));
  for (const [piso, { desenho }] of Object.entries(PISOS)) { const m = desenho(); self.postMessage({ piso, m }, [m.buffer]); }
  for (const gelo of ['trilhos', 'ilhas', 'fossos']) {
    const mascara = mascaraDoGelo(gelo); if (!mascara) continue;
    const px = pontosDoGelo(gelo, mascara); self.postMessage({ gelo, px, mascara }, [px.buffer]);
  }
  for (const lava of Object.keys(RELEVOS)) {
    const camadas = camadasDaLava(lava); const mapa = mapaDaLava(lava); const { leito, niveis, brasas, contorno, contornoMaior } = camadas;
    self.postMessage({ lava, camadas, mapa }, [leito, brasas, contorno, ...(contornoMaior ? [contornoMaior] : []), ...niveis].map((l) => l.buffer));
  }
  self.close();
};
