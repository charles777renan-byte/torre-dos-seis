import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const VOLTA = Math.PI * 2;

/** Dança das Foices desperta: três luas de lâmina que não caem mais. Rondam você, abrem e fecham, e a cada tantas mortes ceifam a tela. */
export class LuasCeifadoras extends forma(Poder, 'foices') {
  constructor(cena, dados) {
    super(cena, dados);
    this.trilho = this.risco(nitida - 0.02);
    this.foices = Array.from({ length: this.forma.luas }, () => ({ sprite: this.imagem('lua_ceifa', 0, nitida), rastro: [], ativa: true, x: cena.jogador.x, y: cena.jogador.y, tamanho: 1, cortes: 0, ferida: new Map() }));
    Object.assign(this, { a: 0, ceifa: 0, mortos: 0, som: 0 });
  }

  medidor() { return Math.min(1, this.mortos / this.forma.mortos); }

  aoAbater(_e, fonte) { if (fonte === 'foices') this.mortos++; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.som -= dt;
    if (this.ceifa > 0) this.ceifa -= dt;
    else if (this.mortos >= f.mortos && horda.maisProximos(jogador.x, jogador.y, f.longe, 1).length) {
      this.mortos = 0;
      this.ceifa = f.duraCeifa;
      for (const q of this.foices) q.ferida.clear();
      cena.efeitos.tremer(2.5, 200);
      tocar('foices');
    }
    const u = this.ceifa > 0 ? Math.sin((1 - this.ceifa / f.duraCeifa) * Math.PI) : 0;
    this.a += f.giro * (1 + u * 0.9) * dt;
    const perto = f.dentro + (f.fora - f.dentro) * (0.5 - 0.5 * Math.cos(this.relogio * f.respira));
    const raio = (perto + (f.longe - perto) * u) * atributos.area;
    let cortou = false;
    this.foices.forEach((q, i) => {
      const a = this.a + (i / this.foices.length) * VOLTA;
      q.x = jogador.x + Math.cos(a) * raio;
      q.y = jogador.y + Math.sin(a) * raio * 0.9;
      q.cortes = Math.max(0, q.cortes - dt * f.esfria);
      q.tamanho = Math.min(f.maximo, 1 + q.cortes * dados.cresce) + u * 0.4;
      if (q.ferida.size > 150) q.ferida.clear();
      horda.noCirculo(q.x, q.y, f.raio * q.tamanho * atributos.area, (e) => {
        if ((q.ferida.get(e) ?? 0) > this.relogio) return;
        q.ferida.set(e, this.relogio + f.intervalo);
        q.cortes++;
        cortou = true;
        this.ferir(e, n.dano * (u > 0 ? f.ceifa : 1), atributos, jogador.x, jogador.y, 60);
      });
    });
    if (cortou && this.som <= 0) { this.som = 0.5; tocar('foicePega'); }
  }

  desenhar(tempo) {
    const g = this.trilho.clear().setVisible(true);
    const { x, y } = this.cena.jogador;
    for (const q of this.foices) {
      const escala = q.tamanho * (this.areaMinha ?? this.cena.atuais.area);
      lembrar(q.rastro, q.x, q.y, 12);
      fita(g, q.rastro, 9 * escala, [[1, 0x4a0c20], [0.66, 0xb82038], [0.28, 0xd8f4f0]]);
      q.sprite.setVisible(true).setFrame(Math.floor(tempo * 10) % 2).setPosition(Math.round(q.x), Math.round(q.y)).setRotation(Math.atan2(q.y - y, q.x - x)).setScale(escala * 0.9);
    }
  }
}
