// O pé de um gigante: usado pelos Passos do Rei, no andar 7, e pela Caminhada, na luta.
import { tocar } from '../sistemas/som.js';

/** Os lugares de uma fila de pisadas, na ordem em que caem. A do meio é (x, y); as outras se afastam "lado" do rumo, uma de cada lado. */
export function pontosDasPisadas({ x, y, angulo, pisadas, passo, lado }) {
  const meio = (pisadas - 1) / 2;
  return Array.from({ length: pisadas }, (_, i) => {
    const d = (i - meio) * passo;
    const l = i === meio ? 0 : i % 2 ? lado : -lado;
    return { x: x + Math.cos(angulo) * d - Math.sin(angulo) * l, y: y + Math.sin(angulo) * d + Math.cos(angulo) * l };
  });
}

const alvos = [];
/**
 * O pé toca o chão: comuns perdem "parte" da vida, os broquéis em volta quebram e o chão treme. Você se fere pelo perigo de quem chamou, não aqui.
 * "cratera" traz as medidas do buraco que se abre, ou null. Devolve o buraco, ou null.
 */
export function pisar(cena, x, y, { raio, parte, cratera = null, fonte = 'gigantes' }) {
  alvos.length = 0;
  cena.horda.noCirculo(x, y, raio, (e) => { if (!e.tipo.chefe) alvos.push(e); });
  for (const e of alvos) {
    if (e.broquel > 0) cena.horda.quebrarBroquel?.(e);
    if (!e.elite) cena.danificar(e, e.vidaMax * parte, fonte, x, y, 60, true);
  }
  const { efeitos } = cena;
  efeitos.tremer(2.5, 180);
  efeitos.fagulhas('terra', 9, x, y + 6, 100); // a poeira que o peso levanta
  tocar('passoDoRei', { x, y });
  return cratera ? cena.barreiras.cratera(x, y, cratera) : null;
}

const QUANTAS = 12;
const SOMBRA = 1.1; // segundos antes de cair em que a sombra aparece
const CAI = 0.26; // a queda em si: curta, para o peso se sentir
const FICA = 0.18; // amassada no chão
const SOBE = 0.32;
const DO_ALTO = 250;
const SOLA = 12; // a sola assenta um pouco abaixo do ponto, como os seus pés
const NO_AR = 18.5; // acima dos avisos e abaixo de você

/** As botas que descem do alto, com a sombra que cresce embaixo. Uma piscina só, sem criar nada por quadro. */
export class Botas {
  constructor(cena) {
    this.lista = Array.from({ length: QUANTAS }, () => ({
      viva: false, soSombra: false, x: 0, y: 0, falta: 0,
      sombra: cena.add.image(0, 0, 'sombra_pe').setDepth(-2).setVisible(false),
      bota: cena.add.image(0, 0, 'arte', 'bota_0').setOrigin(0.5, 1).setDepth(NO_AR).setVisible(false),
    }));
  }

  /** Uma bota que toca o chão daqui a "falta" segundos. "esquerda" espelha. Com "soSombra", o pé é de quem já está na tela. */
  descer(x, y, falta, esquerda = false, soSombra = false) {
    const b = this.lista.find((o) => !o.viva);
    if (!b) return;
    Object.assign(b, { viva: true, soSombra, x, y, falta });
    b.bota.setFlipX(esquerda);
    b.sombra.setFlipX(esquerda);
  }

  avancar(dt) {
    for (const b of this.lista) if (b.viva && (b.falta -= dt) < (b.soSombra ? 0 : -FICA - SOBE)) this.recolher(b);
  }

  desenhar(_tempo) {
    for (const b of this.lista) {
      if (!b.viva || b.falta > SOMBRA) continue;
      const { falta: f, bota, sombra } = b;
      const perto = 1 - Math.max(0, f) / SOMBRA;
      const some = f < -FICA ? 1 - (-f - FICA) / SOBE : 1;
      sombra.setPosition(Math.round(b.x), Math.round(b.y + 4)).setScale(0.35 + 0.65 * perto).setAlpha((0.15 + 0.35 * perto) * some).setVisible(true);
      if (b.soSombra || f > CAI) continue;
      // Cai cada vez mais depressa, fica um instante e sobe de volta.
      const alto = f > 0 ? (1 - (1 - f / CAI) ** 2) * DO_ALTO : (1 - some) ** 2 * DO_ALTO;
      bota.setFrame(f <= 0 && f > -FICA ? 'bota_1' : 'bota_0').setPosition(Math.round(b.x), Math.round(b.y + SOLA - alto)).setAlpha(some).setVisible(true);
    }
  }

  recolher(b) {
    b.viva = false;
    b.bota.setVisible(false);
    b.sombra.setVisible(false);
  }

  limpar() { for (const b of this.lista) this.recolher(b); }

  /** O dono se foi de vez: as imagens também. */
  destruir() {
    for (const b of this.lista) { b.bota.destroy(); b.sombra.destroy(); }
    this.lista.length = 0;
  }
}
