import { DANO_POR_NIVEL, GRAU_MAXIMO, nivelDoGolpe } from '../dados/golpes.js';
import { CONTRASTE } from '../dados/contraste.js';
import { CONJUNTOS } from '../dados/equipamentos.js';
import { grausAdiante } from '../sistemas/equipamentos.js';
import { tocar } from '../sistemas/som.js';

const RASTRO = 0.3; // segundos que o risco da arma fica no ar
const PELO_BARRIL = 2; // com um barril aceso ao alcance, o descanso passa tantas vezes mais depressa

/** Base dos golpes corpo a corpo: grau, dano e a sequência de batidas. */
export class Golpe {
  constructor(cena, dados) {
    this.cena = cena;
    this.dados = dados;
    this.espera = 0.6;
    this.batida = -1; // qual da sequência vem agora; -1 é descanso
    this.t = 0;
    this.grau = this.grauDeAgora;
  }

  get grauDeAgora() { const { estado } = this.cena; return nivelDoGolpe(estado.nivel, grausAdiante(estado)); }

  /** Com duas peças do herói, o último grau bate mais forte. */
  get doConjunto() { const { estado } = this.cena; return this.grau === GRAU_MAXIMO && grausAdiante(estado) ? 1 + CONJUNTOS[estado.heroi].noUltimo : 1; }

  get n() { return this.dados.niveis[this.grau - 1]; }

  forca(dano) { return dano * (1 + this.cena.estado.equipamento.golpe) * (1 + DANO_POR_NIVEL * (this.cena.estado.nivel - 1)) * this.cena.atuais.dano * this.doConjunto; }

  /** Até onde alguém chama o golpe. */
  alcance(_atributos) { return 0; }

  /** Quantas batidas tem a sequência. */
  get quantas() { return 1; }

  /** Quanto o descanso passa mais depressa. */
  pressa() { return 1; }

  avancar(dt, atributos) {
    const { cena } = this;
    this.evoluir();
    if (this.batida < 0) {
      this.espera -= dt * this.pressa() * (this.barril(this.alcance(atributos)) ? PELO_BARRIL : 1);
      if (this.espera > 0 || !this.alvo(this.alcance(atributos))) return;
      this.batida = 0;
      this.t = 0;
      this.espera = this.n.recarga * atributos.recarga;
    }
    if ((this.t -= dt) > 0) return;
    this.t = this.dados.intervalo;
    this.bater(this.batida, this.n, atributos, cena.jogador);
    this.batida = this.batida + 1 >= this.quantas ? -1 : this.batida + 1;
  }

  /** Um barril aceso chama o golpe antes de todos: é a chance de chutá-lo. */
  barril(alcance) { const { jogador, horda } = this.cena; return horda.barris?.lista.length ? horda.barris.paraChutar(jogador.x, jogador.y, alcance) : null; }

  alvo(alcance) { const { jogador, horda } = this.cena; return this.barril(alcance) ?? horda.maisProximos(jogador.x, jogador.y, alcance, 1)[0]; }

  /** O grau acompanha o nível. A faixa só conta se nada mais importante estiver nela. */
  evoluir() {
    const { cena, dados } = this;
    const grau = this.grauDeAgora;
    if (grau === this.grau) return;
    this.grau = grau;
    const { x, y } = cena.jogador;
    cena.efeitos.anim('anel_luz', 6, x, y, { escala: 1.8, duracao: 0.4, camada: 19 });
    cena.efeitos.luz.explode(18, x, y);
    if (!cena.mundo.mensagem) cena.mundo.avisar(`${dados.nome} ${grau}`, dados.ganhos[grau - 2], dados.cor, 2.6);
    tocar('golpeSobe');
  }

  /** O rastro da arma vai até onde o golpe alcança. É fino, e por isso o contraste não o apaga. */
  riscar(textura, x, y, dados) {
    const { efeitos, jogador } = this.cena;
    efeitos.anim(textura, 6, x, y, { duracao: RASTRO, camada: CONTRASTE.nitida, seguir: jogador, ...dados });
  }

  bater(_batida, _n, _atributos, _jogador) {}
}
