import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const PEDRA = 0xa8a294;

const { nitida } = CONTRASTE;

/** Terra + Tempo: séculos passam para os mais próximos. Viram estátuas, travam a passagem e desabam. */
export class EraDePedra extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.estatuas = [];
    this.quedas = [];
    this.rachas = Array.from({ length: dados.limite }, () => this.imagem('racha', 0, 11.4));
  }

  medidor() { return Math.min(1, this.estatuas.length / this.dados.limite); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if ((this.espera -= dt) <= 0) {
      const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance * atributos.area, 40);
      const chefe = perto.find((e) => e.tipo.chefe);
      const novos = perto.filter((e) => !e.tipo.chefe && !e.suspenso).slice(0, Math.min(n.estatuas, dados.limite - this.estatuas.length));
      if (novos.length || chefe) {
        this.espera = dados.recarga * atributos.recarga;
        efeitos.anim('estratos', 7, jogador.x, jogador.y, { escala: (dados.alcance * atributos.area) / 86, duracao: 0.6, camada: 4.4, eco: false });
        tocar('eraDePedra');
        novos.forEach((e, i) => {
          if (!horda.suspender(e)) return;
          e.cor = PEDRA;
          e.pedra = true;
          this.provar(1);
          e.quadroFixo = e.quadro || null;
          this.estatuas.push({ e, serie: e.serie, x: e.x, y: e.y, t: dados.dura * atributos.efeitos + i * dados.entre });
        });
        // Um chefe não vira pedra, mas os anos pesam nele.
        if (chefe) { horda.prender(chefe, dados.dura); this.quedas.push({ x: chefe.x, y: chefe.y, e: chefe }); }
      }
    }
    for (let i = this.estatuas.length - 1; i >= 0; i--) {
      const s = this.estatuas[i];
      const mesma = s.e.vivo && s.e.serie === s.serie;
      if (mesma && (s.t -= dt) > 0) { this.barrar(s); continue; }
      this.estatuas.splice(i, 1);
      if (mesma) this.despedrar(s.e);
      this.quedas.push({ x: s.x, y: s.y, e: mesma ? s.e : null });
    }
    for (const q of this.quedas.splice(0)) this.desabar(q, n, atributos);
  }

  desenhar() {
    this.rachas.forEach((r, i) => {
      const s = this.estatuas[i];
      r.setVisible(Boolean(s));
      if (s) r.setPosition(s.e.sprite.x, s.e.sprite.y + 2).setScale(s.e.raio > 9 ? 1.6 : 1).setFlipX(i % 2 === 0);
    });
  }

  /** Ninguém atravessa uma estátua. */
  barrar(s) {
    const { horda } = this.cena;
    horda.noCirculo(s.x, s.y, this.dados.corpo, (e) => {
      if (e === s.e || e.suspenso) return;
      const dx = e.x - s.x;
      const dy = e.y - s.y;
      const d = Math.hypot(dx, dy) || 1;
      const falta = this.dados.corpo + e.raio - d;
      if (falta > 0) horda.deslocar(e, (dx / d) * falta, (dy / d) * falta);
    });
  }

  despedrar(e) {
    e.cor = null;
    e.pedra = false;
    e.quadroFixo = null;
    this.cena.horda.soltar(e);
  }

  desabar({ x, y, e: dona }, n, atributos) {
    const { cena, dados } = this;
    const raio = n.raio * atributos.area;
    const vira = Math.random() < 0.5 ? -1 : 1; // metade cai para cada lado
    cena.efeitos.anim('desabe', 6, x, y - 14 * (raio / 40), { escala: raio / 40, duracao: 0.44, camada: nitida, eco: false, inverter: vira < 0 });
    cena.efeitos.pedacos.explode(7, x, y);
    tocar('desaba', { x, y });
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, n.dano * (e === dona ? dados.propria : 1) * atributos.dano, 'eraDePedra', x, y, 70));
  }

  destruir() {
    for (const s of this.estatuas) if (s.e.serie === s.serie) this.despedrar(s.e);
    super.destruir();
  }
}
