import { PRATOS } from '../dados/vila.js';
import { comPrato } from '../sistemas/vila.js';
import { tocar } from '../sistemas/som.js';

/** O prato de Berta, na luta. O Mingau não passa por aqui: ele muda a mana de cada nível, em sistemas/niveis.js. */
export class Pratos {
  constructor(cena) {
    this.cena = cena;
    this.onde = null;
  }

  /** Ensopado Forte: o golpe fatal não derruba, uma vez por subida. */
  segurar() {
    const { cena } = this;
    const { estado, atributos, jogador, efeitos } = cena;
    if (!comPrato(estado, 'ensopado') || estado.vila.gasto) return false;
    const d = PRATOS.ensopado;
    estado.vila.gasto = true;
    estado.vida = Math.ceil(atributos.vidaMax * d.vida);
    jogador.invulneravel = d.invulneravel;
    this.onde = { x: jogador.x, y: jogador.y }; // o empurrão espera o fim do golpe
    efeitos.congelar(120);
    cena.desacelerar(0.8, 0.35);
    cena.mundo.avisar('Ensopado Forte', 'Berta manda você ficar de pé. Isso vale uma vez por subida', d.cor, 3);
    tocar('renascer');
    return true;
  }

  avancar() {
    if (!this.onde) return;
    const { x, y } = this.onde;
    const { efeitos, horda } = this.cena;
    const d = PRATOS.ensopado;
    this.onde = null;
    efeitos.anim('anel_luz', 6, x, y, { escala: d.raio / 47, duracao: 0.4, camada: 13 });
    horda.noCirculo(x, y, d.raio, (e) => {
      if (e.tipo.chefe) return;
      const f = (d.empurrao * (1 - e.firmeza)) / (Math.hypot(e.x - x, e.y - y) || 1);
      e.kx = (e.x - x) * f;
      e.ky = (e.y - y) * f;
    });
  }

  /** Torta de Amora: subir a escadaria também cura, além da Fonte. */
  naEscadaria() { if (comPrato(this.cena.estado, 'torta')) this.cena.curar(PRATOS.torta.cura); }
}
