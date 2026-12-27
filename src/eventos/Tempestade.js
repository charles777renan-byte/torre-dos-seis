import { Evento } from './Evento.js';
import { danoDaTorre } from '../sistemas/torre.js';
import { tocar } from '../sistemas/som.js';
import { opcoes } from '../sistemas/opcoes.js';
import { TELA } from '../sistemas/tela.js';

const CAUSA = { artigo: 'um', nome: 'raio da Tempestade' };

/** Chuva e raios marcados no chão. Ferem Asahi e também a horda. */
export class Tempestade extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.chuva = this.clima('chuva', 25);
    this.vinheta = this.bordas('vinheta_escura');
    const { width, height } = TELA;
    this.clarao = this.guardar(cena.add.rectangle(0, 0, width, height, 0xdcecff).setOrigin(0).setScrollFactor(0).setDepth(27).setAlpha(0));
    this.espera = 0;
    this.luz = 0;
    this.ativo = false;
  }

  ativar() { this.ativo = true; }

  terminar() { this.ativo = false; }

  avancar(dt) {
    this.luz = Math.max(0, this.luz - dt * 2.2);
    if (!this.ativo || (this.espera -= dt) > 0) return;
    this.espera = this.dados.ritmo;
    const { jogador, perigos, estado } = this.cena;
    // Um em cada três mira onde Asahi está; os outros caem em volta.
    const mira = Math.random() < 0.34;
    const a = Math.random() * Math.PI * 2;
    const d = mira ? Math.random() * 14 : 55 + Math.random() * 130;
    perigos.criar({
      forma: 'circulo', x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d * 0.8, raio: this.dados.raio,
      aviso: this.dados.aviso, ativo: 0.1, dano: this.dados.dano * danoDaTorre(estado), causa: CAUSA, cor: 0xffe14a,
      aoDisparar: (p) => this.cair(p),
    });
  }

  cair(p) {
    const { cena, dados } = this;
    cena.efeitos.raio(p.x + 26, p.y - 230, p.x, p.y, 0xffe14a, 0.2);
    cena.efeitos.raio(p.x - 12, p.y - 230, p.x, p.y, 0xbfe6ff, 0.14);
    cena.efeitos.luz.explode(8, p.x, p.y);
    cena.efeitos.tremer(2, 110);
    if (this.luz <= 0) this.luz = 1;
    tocar('trovao', { x: p.x, y: p.y });
    cena.horda.noCirculo(p.x, p.y, dados.raio, (e) => {
      if (e.tipo.chefe) cena.danificar(e, e.vidaMax * dados.danoNoChefe, 'tempestade', p.x, p.y, 0);
      else if (e.elite) e.sobrecarga = dados.sobrecarga;
      else { e.escudo = false; e.broquel = 0; cena.danificar(e, e.vida, 'tempestade', p.x, p.y, 120); }
    });
  }

  desenhar(tempo, forca) {
    const { scrollX, scrollY } = this.cena.cameras.main;
    this.chuva.setAlpha(forca * 0.65).setTilePosition(Math.round(scrollX + tempo * 150), Math.round(scrollY - tempo * 520));
    this.vinheta.setAlpha(forca * 0.6);
    this.clarao.setAlpha(opcoes.claroes ? this.luz * this.luz * 0.2 : 0);
  }
}
