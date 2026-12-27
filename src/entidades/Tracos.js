import { TRACOS } from '../dados/tracos.js';
import { analisar } from '../sistemas/tracos.js';
import { tocar } from '../sistemas/som.js';

const POR_QUADRO = 6; // clarões
const SEM_GRUPO = 0.5; // segundos até o Exagero procurar de novo

/** Traços que agem na luta: o Clarão Negro, a Análise, a Sombra Fiel e a explosão do Exagero. */
export class Tracos {
  constructor(cena) {
    this.cena = cena;
    this.claroes = []; // esperam o fim do quadro: uma busca na horda não pode acontecer dentro de outra
    this.esperaDoClarao = 0;
    this.repetem = []; // golpes que a sombra ainda vai dar
    this.queda = null; // onde a explosão vai cair
    this.circulo = cena.add.image(0, 0, 'circulo_exagero', 0).setDepth(4.7).setVisible(false);
  }

  get meus() { return this.cena.estado.tracos; }

  aoTrocarDeAndar() { this.claroes.length = 0; this.repetem.length = 0; this.queda = null; }

  aoFerir(e, valor, fonte, critico, empurrao = 0) {
    const { meus, cena } = this;
    if (meus.analise && analisar(meus, e, fonte)) {
      cena.efeitos.anim('analise_marca', 6, e.x, e.y, { duracao: 0.45, camada: 13, seguir: e, escala: Math.max(1, e.raio / 11) });
      tocar('analise', e);
    }
    if (meus.clarao && critico && this.esperaDoClarao <= 0 && this.claroes.length < POR_QUADRO) {
      this.claroes.push({ x: e.x, y: e.y, serie: e.serie, dano: valor * TRACOS.clarao.parte });
      this.esperaDoClarao = TRACOS.clarao.intervalo;
    }
    // A brasa que o golpe deixa no chão chega sem empurrão, e a sombra não a repete.
    if (meus.sombraFiel && fonte === cena.golpe.dados.id && empurrao > 0) this.repetem.push({ e, serie: e.serie, dano: valor * TRACOS.sombraFiel.parte, t: TRACOS.sombraFiel.atraso });
  }

  /** A explosão procura o maior grupo. Sem ninguém que valha, espera. */
  exagerar() {
    const { cena, meus } = this;
    const { jogador, horda, mundo } = cena;
    const d = TRACOS.exagero;
    meus.exagero.espera = SEM_GRUPO;
    if (this.queda) return;
    const alvo = horda.maisDenso(jogador.x, jogador.y, d.alcance, 60);
    if (!alvo || alvo.intocavel) return; // um chefe que ainda está chegando não vale a explosão
    let quantos = 0;
    horda.noCirculo(alvo.x, alvo.y, d.raio, () => quantos++);
    if (quantos < d.minimo && !mundo.chefes.length) return;
    meus.exagero.espera = d.intervalo;
    this.queda = { x: alvo.x, y: alvo.y, t: 0 };
    tocar('exageroCresce');
  }

  avancar(dt) {
    if (this.esperaDoClarao > 0) this.esperaDoClarao -= dt;
    if (this.claroes.length) this.clarear();
    if (this.repetem.length) this.repetir(dt);
    if (this.queda && (this.queda.t += dt) >= TRACOS.exagero.preparo) this.explodir();
  }

  clarear() {
    const { cena, claroes } = this;
    this.claroes = [];
    const raio = TRACOS.clarao.raio * cena.atuais.area;
    for (const c of claroes) {
      cena.horda.noCirculo(c.x, c.y, raio, (e) => { if (e.serie !== c.serie) cena.danificar(e, c.dano, 'clarao', c.x, c.y, 60, true); });
      cena.efeitos.anim('clarao', 6, c.x, c.y, { escala: raio / 34, duracao: 0.26, camada: 14 });
      tocar('claraoNegro', c);
    }
  }

  /** O vulto aparece uma vez por golpe, do lado de quem apanhou. */
  repetir(dt) {
    const { cena } = this;
    let mostrou = false;
    for (const q of this.repetem) {
      if ((q.t -= dt) > 0 || !q.e.vivo || q.e.serie !== q.serie) continue;
      const { x, y } = q.e;
      if (!mostrou) {
        const lado = cena.jogador.x < x ? -1 : 1;
        cena.efeitos.imagem(x + lado * 16, y, TRACOS.sombraFiel.cor, { quadro: 'corte_1', espelhar: lado > 0, duracao: 0.2, alfa: 0.75 });
        tocar('sombraFiel', q.e);
        mostrou = true;
      }
      cena.efeitos.sombras.explode(2, x, y);
      cena.danificar(q.e, q.dano, 'sombraFiel', x, y, 0, true);
    }
    this.repetem = this.repetem.filter((q) => q.t > 0);
  }

  explodir() {
    const { cena, meus } = this;
    const { x, y } = this.queda;
    const d = TRACOS.exagero;
    this.queda = null;
    const raio = d.raio * cena.atuais.area;
    const dano = (d.dano + d.porNivel * (cena.estado.nivel - 1)) * cena.atuais.dano;
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'exagero', x, y, 340));
    cena.efeitos.anim('exagero', 9, x, y - 20 * (raio / 96), { escala: raio / 96, duracao: 0.7, camada: 15 });
    cena.efeitos.fogo.explode(60, x, y);
    cena.efeitos.tremer(6, 420);
    cena.efeitos.congelar(80);
    if (meus.exagero) meus.exagero.lento = d.lento;
    tocar('exagero');
  }

  desenhar(tempo) {
    const { queda } = this;
    this.circulo.setVisible(Boolean(queda));
    if (!queda) return;
    const f = Math.min(1, queda.t / TRACOS.exagero.preparo);
    this.circulo.setPosition(Math.round(queda.x), Math.round(queda.y)).setScale((TRACOS.exagero.raio * this.cena.atuais.area * (0.35 + 0.65 * Math.sqrt(f))) / 96).setFrame(Math.floor(tempo * 10) % 4);
  }
}
