import { Evento } from './Evento.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { tocar } from '../sistemas/som.js';

/** Três rachaduras soltam elites até Asahi ficar sobre elas e fechá-las. */
export class Fendas extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.vinheta = this.bordas('vinheta_escura');
    const { jogador } = cena;
    const giro = Math.random() * Math.PI * 2;
    this.fendas = Array.from({ length: dados.quantidade }, (_, i) => {
      const a = giro + (i / dados.quantidade) * Math.PI * 2;
      const x = Math.round(jogador.x + Math.cos(a) * 200);
      const y = Math.round(jogador.y + Math.sin(a) * 125);
      return {
        x, y, aberta: true, fechada: 0, espera: dados.primeiro + i * 1.5,
        sprite: this.guardar(cena.add.image(x, y, 'fenda', 0).setDepth(1).setScale(0)),
      };
    });
    this.g = this.guardar(cena.add.graphics().setDepth(18));
    this.ativo = false;
  }

  ativar() { this.ativo = true; }

  terminar() { this.ativo = false; }

  alvos() { return this.fendas.filter((f) => f.aberta); }

  avancar(dt) {
    if (!this.ativo) return;
    const { cena, dados } = this;
    const { jogador, estado } = cena;
    for (const f of this.fendas) {
      if (!f.aberta) continue;
      const em = Math.hypot(jogador.x - f.x, (jogador.y - f.y) * 1.2) < dados.raio;
      f.fechada = Math.max(0, f.fechada + (em ? dt : -dt * 0.5));
      if (em && Math.random() < dt * 14) cena.efeitos.sombras.explode(1, f.x + (Math.random() - 0.5) * 50, f.y);
      if (f.fechada >= dados.fechar) {
        f.aberta = false;
        cena.energiaExtra += dados.energia * manaDoNivel(estado);
        cena.curar(dados.cura);
        cena.efeitos.luz.explode(30, f.x, f.y);
        cena.efeitos.anim('anel_luz', 6, f.x, f.y, { escala: 1.6, duracao: 0.4 });
        tocar('fenda', { x: f.x, y: f.y });
        continue;
      }
      f.espera -= dt;
      // Longe demais, a fenda dorme em vez de soltar elites que ninguém vê.
      if (f.espera > 0 || Math.hypot(jogador.x - f.x, jogador.y - f.y) > 460) continue;
      f.espera = dados.ritmo;
      cena.chamarElites(f);
      cena.efeitos.sombras.explode(16, f.x, f.y);
    }
  }

  desenhar(tempo, forca) {
    this.vinheta.setAlpha(forca * 0.5);
    const g = this.g.clear();
    this.fendas.forEach((f, i) => {
      const abre = f.aberta ? forca : Math.max(0, f.sprite.scaleY - 0.12);
      f.sprite.setScale(f.aberta ? Math.min(1, forca * 1.3) : 1, abre).setFrame(Math.floor(tempo * 6 + i) % 4);
      if (!f.aberta || !this.ativo) return;
      g.lineStyle(1, 0xd8a0ff, 0.5).strokeEllipse(f.x, f.y, this.dados.raio * 2, this.dados.raio * 1.66);
      if (f.fechada > 0) g.lineStyle(3, 0xfff2b0, 1).beginPath().arc(f.x, f.y, 24, -Math.PI / 2, -Math.PI / 2 + (f.fechada / this.dados.fechar) * Math.PI * 2).strokePath();
    });
  }
}
