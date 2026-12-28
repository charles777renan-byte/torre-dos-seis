import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Dívida de Sangue desperta: correntes marcam quem está por perto e anotam o dano que cada um sofre. A balança cobra tudo de uma vez. */
export class BalancaDeSangue extends forma(Poder, 'divida') {
  constructor(cena, dados) {
    super(cena, dados);
    this.elos = this.risco(fundo);
    this.balanca = this.imagem('balanca_sangue', 1, 21.2);
    this.bloco = this.imagem('peso_sangue', 0, nitida).setOrigin(0.5, 0.92);
    this.selo = this.imagem('selo_divida', 0, 9.3);
    this.contas = new Map(); // serie -> { e, conta }
    Object.assign(this, { espera: 1, seguro: 0, devendo: 0, t: 0, folego: 0, cobra: null });
  }

  medidor() { return Math.min(1, this.t / this.forma.cada); }

  /** O acordo com você continua: por 4 s nenhum golpe custa vida, e a conta agora é menor. */
  amortecer(dano) {
    if (this.seguro <= 0 || dano <= 0) return dano;
    this.devendo += dano;
    this.cena.efeitos.luz.explode(6, this.cena.jogador.x, this.cena.jogador.y);
    tocar('dividaSegura');
    return 0;
  }

  aoFerir(e, dano, fonte) {
    const c = fonte !== 'divida' && this.contas.get(e.serie);
    if (c) c.conta += dano * this.forma.anota;
  }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (this.seguro > 0 && (this.seguro -= dt) <= 0) { cena.pagarVida(this.devendo * f.paga, 0.05); }
    if (this.seguro <= 0 && this.espera <= 0 && horda.maisProximos(jogador.x, jogador.y, n.raio, 1).length) {
      Object.assign(this, { seguro: dados.dura, devendo: 0, espera: dados.recarga * atributos.recarga + dados.dura });
      tocar('divida');
    }
    if (this.cobra) { if ((this.cobra.t -= dt) <= 0) this.pesar(n, atributos); return; }
    for (const [s, c] of this.contas) if (!c.e.vivo || c.e.serie !== s || Math.hypot(c.e.x - jogador.x, c.e.y - jogador.y) > f.alcance * atributos.area * 1.7) this.contas.delete(s);
    this.folego = Math.min(3, this.folego + f.porSegundo * dt);
    horda.noCirculo(jogador.x, jogador.y, f.alcance * atributos.area, (e) => {
      if (this.folego < 1 || this.contas.size >= f.marcados || this.contas.has(e.serie)) return;
      this.folego--;
      this.contas.set(e.serie, { e, conta: 0 });
    });
    if (!this.contas.size) return;
    if ((this.t += dt / atributos.recarga) < f.cada) return;
    // O peso cai em quem mais deve.
    let maior = null;
    for (const { e } of this.contas.values()) if (!maior || e.vida > maior.vida) maior = e;
    this.t = 0;
    this.cobra = { t: f.cai, e: maior, serie: maior.serie, x: maior.x, y: maior.y };
    tocar('dividaCobra');
  }

  pesar(n, atributos) {
    const { cena, forma: f, cobra: q } = this;
    const { jogador, horda, efeitos } = cena;
    this.cobra = null;
    this.solta = 0.3;
    this.onde = q;
    if (q.e.vivo && q.e.serie === q.serie) { q.x = q.e.x; q.y = q.e.y; }
    let pagaram = 0;
    let i = 0;
    for (const [s, { e, conta }] of this.contas) {
      if (!e.vivo || e.serie !== s) continue;
      pagaram++;
      if (i++ < 14) efeitos.anim('conta_paga', 6, e.x, e.y - 6, { duracao: 0.36, camada: nitida, eco: false });
      // A conta já vem com a sua força: aqui ela entra crua, com um teto.
      this.ferir(e, n.dano * f.parte + Math.min(n.dano * f.teto, conta / Math.max(0.01, atributos.dano * f.forca)), atributos, jogador.x, jogador.y, 40);
    }
    this.contas.clear();
    const raio = f.raioPeso * atributos.area;
    efeitos.anim('peso_cai', 6, q.x, q.y, { escala: raio / 72, duracao: 0.46, camada: 9, eco: false });
    efeitos.tremer(5, 240);
    tocar('desaba', q);
    horda.noCirculo(q.x, q.y, raio, (e) => { horda.tontear(e, 0.8); this.ferir(e, n.dano * f.peso, atributos, q.x, q.y, 90); });
    cena.curarPontos(pagaram * f.cura);
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    if (this.solta > 0) this.solta -= 1 / 60;
    const g = this.elos.clear().setVisible(true);
    const cobrando = Boolean(this.cobra);
    const seguro = this.seguro > 0;
    this.selo.setVisible(seguro);
    if (seguro) this.selo.setPosition(Math.round(x), Math.round(y)).setScale(0.55).setFrame(Math.floor(tempo * 8) % 2).setAlpha(this.seguro < 1 && Math.floor(tempo * 12) % 2 ? 0.4 : 0.9).setRotation(tempo * 0.35);
    // Correntes: elo sim, elo não, presas num selo em cada devedor.
    for (const [s, { e }] of this.contas) {
      if (!e.vivo || e.serie !== s) continue;
      const [ex, ey] = [e.x, e.y - e.sobe];
      const d = Math.hypot(ex - x, ey - y);
      const elos = Math.floor(d / 7);
      for (let i = 2; i < elos; i++) {
        const k = i / elos;
        const px = Math.round(x + (ex - x) * k);
        const py = Math.round(y + (ey - y) * k + Math.sin(k * Math.PI) * (cobrando ? 0 : 7));
        if (i % 2) g.fillStyle(cobrando ? 0xfff2b0 : 0xe8483c, 1).fillRect(px - 2, py - 2, 4, 4).fillStyle(0x4a0c14, 1).fillRect(px - 1, py - 1, 2, 2);
        else g.fillStyle(cobrando ? 0xffd35c : 0xa81c2c, 1).fillRect(px - 1, py - 1, 3, 3);
      }
      const r = cobrando ? 6 : 4;
      g.fillStyle(0x2a0810, 1).fillRect(Math.round(ex) - r - 1, Math.round(ey) - 1, r * 2 + 2, 3).fillRect(Math.round(ex) - 1, Math.round(ey) - r - 1, 3, r * 2 + 2).fillStyle(0xffd35c, 1).fillRect(Math.round(ex) - r, Math.round(ey), r * 2 + 1, 1).fillRect(Math.round(ex), Math.round(ey) - r, 1, r * 2 + 1);
    }
    const pende = cobrando ? 2 : this.medidor() > 0.5 ? 1 : 0;
    this.balanca.setVisible(true).setFrame(pende).setPosition(Math.round(x), Math.round(y) - 58 + Math.round(Math.sin(tempo * 2) * 2));
    const q = this.cobra ?? (this.solta > 0 ? this.onde : null);
    this.bloco.setVisible(Boolean(q));
    if (q) this.bloco.setPosition(Math.round(q.x), Math.round(q.y) + 12 - (cobrando ? Math.round((q.t / this.forma.cai) ** 0.7 * 170) : 0));
  }
}
