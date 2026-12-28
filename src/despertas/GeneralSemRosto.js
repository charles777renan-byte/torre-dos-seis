import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Legião Voltaica desperta: um general gigante some e surge no meio da horda, girando a alabarda. O vulto repete o golpe onde ele estava. */
export class GeneralSemRosto extends forma(Poder, 'legiao') {
  constructor(cena, dados) {
    super(cena, dados);
    this.vultos = Array.from({ length: 8 }, () => ({ sprite: this.imagem('general_raio', 1, 11.5).setOrigin(0.5, 0.86).setAlpha(0.5), t: -1, x: 0, y: 0 }));
    this.general = { sprite: this.imagem('general_raio', 0, 11.6).setOrigin(0.5, 0.86), vivo: false, x: 0, y: 0 };
    this.soldados = [this.general]; // a marca da fusão pergunta por eles
    Object.assign(this, { espera: 0.3, descanso: 0, golpe: -1, feitos: 0, vira: false, pose: 0 });
  }

  medidor() { return this.feitos / this.forma.cada; }

  aoAbater() { this.espera -= this.forma.adianta; }

  avancar(dt, n, atributos) {
    const { cena, forma: f, general: s } = this;
    const { jogador, horda } = cena;
    if (!s.vivo) { Object.assign(s, { vivo: true, x: jogador.x + 30, y: jogador.y - 10 }); s.sprite.setVisible(true); cena.aliados.push(s); }
    this.espera -= dt;
    this.descanso -= dt;
    this.pose -= dt;
    for (const v of this.vultos) if (v.t >= 0 && (v.t -= dt) < 0) { v.sprite.setVisible(false); this.girar(v.x, v.y, v.parte, n, atributos); }
    if (this.golpe >= 0 && (this.golpe -= dt) < 0) {
      this.pose = 0.25;
      this.girar(s.x, s.y, 1, n, atributos);
      if (++this.feitos >= f.cada) this.cercar();
    }
    if (this.espera <= 0 && this.descanso <= 0 && this.golpe < 0) this.surgir(horda, jogador, n, atributos);
  }

  surgir(horda, jogador, n, atributos) {
    const { cena, forma: f, general: s } = this;
    // De preferência num grupo diferente do último.
    const perto = horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 50);
    if (!perto.length) { this.espera = 0.2; if (Math.hypot(s.x - jogador.x, s.y - jogador.y) > 200) Object.assign(s, { x: jogador.x + 30, y: jogador.y - 10 }); return; }
    const longe = perto.filter((e) => Math.hypot(e.x - s.x, e.y - s.y) > 70);
    const lista = longe.length ? longe : perto;
    let alvo = lista[0];
    let maior = -1;
    for (let k = 0; k < lista.length; k += Math.max(1, Math.floor(lista.length / 8))) {
      let c = 0;
      horda.noCirculo(lista[k].x, lista[k].y, 55, (e) => { c += e.tipo.chefe ? 8 : 1; });
      if (c > maior) { maior = c; alvo = lista[k]; }
    }
    this.espera = f.recarga * atributos.recarga;
    this.descanso = f.minimo;
    this.deixarVulto(s.x, s.y, f.vulto, f.parteVulto);
    cena.efeitos.sombras.explode(8, s.x, s.y);
    cena.efeitos.raio(s.x, s.y - 16, alvo.x, alvo.y - 16, 0xb070ff, 0.22, 3, true);
    const [x, y] = [s.x, s.y];
    horda.naFaixa(x, y, alvo.x, alvo.y, this.dados.largura * 1.4 * atributos.area, (e) => { horda.prender(e, n.trava); this.ferir(e, n.dano * f.caminho, atributos, x, y, 0); });
    this.vira = alvo.x < jogador.x;
    s.x = alvo.x;
    s.y = alvo.y;
    this.golpe = f.avisa;
    tocar('legiao');
  }

  deixarVulto(x, y, t, parte) {
    const v = this.vultos.find((q) => q.t < 0);
    if (!v) return;
    Object.assign(v, { x, y, t, parte });
    v.sprite.setVisible(true).setFlipX(this.vira);
  }

  /** Farto de golpes, seis vultos fecham uma roda em volta dele e giram um depois do outro. */
  cercar() {
    const { forma: f, general: s } = this;
    this.feitos = 0;
    for (let i = 0; i < f.cerco; i++) {
      const a = (i / f.cerco) * Math.PI * 2;
      this.deixarVulto(s.x + Math.cos(a) * f.longe, s.y + Math.sin(a) * f.longe * 0.8, 0.12 + i * 0.07, 0.8);
    }
    this.descanso = 0.6;
    tocar('sombraPassa', s);
  }

  girar(x, y, parte, n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos } = cena;
    const raio = f.raio * atributos.area * (parte < 1 ? 0.85 : 1);
    efeitos.anim('alabarda_gira', 6, x, y - 6, { escala: raio / 74, duracao: 0.32, camada: parte < 1 ? fundo : nitida, eco: false, inverter: this.vira });
    if (parte === 1) efeitos.tremer(2.5, 110);
    horda.noCirculo(x, y, raio, (e) => { horda.prender(e, n.trava * 0.6); this.ferir(e, n.dano * parte, atributos, x, y, 50); });
  }

  desenhar(tempo) {
    const { general: s } = this;
    for (const v of this.vultos) if (v.t >= 0) v.sprite.setFrame(1).setPosition(Math.round(v.x), Math.round(v.y) + 14).setTint(Math.floor(tempo * 16) % 2 ? 0x8a5ae0 : 0xd8b0ff);
    if (!s.vivo) return;
    const quadro = this.golpe >= 0 ? 2 : this.pose > 0 ? 3 : Math.floor(tempo * 3) % 2;
    s.sprite.setFrame(quadro).setPosition(Math.round(s.x), Math.round(s.y) + 14).setFlipX(this.vira).setDepth(s.y > this.cena.jogador.y ? 20.3 : 11.6)
      .setAlpha(Math.hypot(s.x - this.cena.jogador.x, s.y - 20 - this.cena.jogador.y) < 44 ? 0.6 : 1);
  }

  destruir() {
    const { aliados } = this.cena;
    if (this.general.vivo) aliados.splice(aliados.indexOf(this.general), 1);
    super.destruir();
  }
}
