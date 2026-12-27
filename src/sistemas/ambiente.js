import { clima } from './musica.js';
import { tocar, fundo, porEco, borbulhar, mesaAtual } from './som.js';

let espera = 3;
const LAVA_NO_FUNDO = 0.2; // força das bolhas com a maré baixa; cheia, é 1

/** O som do lugar: vento, chuva ou o ar da masmorra ao fundo e, de vez em quando, uma gota ou um pássaro ao longe. */
export function respirar(dt = 0.25) {
  const m = mesaAtual();
  if (!m) return;
  const dentro = clima.cena === 'jogo' && clima.andar;
  if (dentro) porEco(m, clima.andar);
  const volume = clima.abafada ? 0.35 : clima.quieto ? 0.5 : 1;
  fundo(dentro ? `chao_${clima.evento ?? clima.andar}` : null, volume);
  borbulhar(dentro && clima.mare != null ? (LAVA_NO_FUNDO + (1 - LAVA_NO_FUNDO) * clima.mare) * volume : 0);
  if (!dentro || clima.abafada || (espera -= dt) > 0) return;
  espera = 2.5 + Math.random() * 6;
  if (clima.perigo < 0.7 && !clima.chefe && !clima.quieto) tocar(`detalhe_${clima.andar}`, { lado: Math.random() * 1.8 - 0.9 });
}

export function ligarAmbiente() { setInterval(respirar, 250); }
