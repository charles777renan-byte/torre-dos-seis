import { Tecnica } from './Tecnica.js';
import { PODERES } from '../dados/poderes.js';
import { elementosDaBuild } from '../sistemas/tecnicas.js';
import { misturarCor } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 14;
const TIPOS = 4; // espada, lança, machado e adaga

/** Akari: portais se abrem num arco sobre a cabeça e lançam uma arma cada. Cada elemento da build traz a sua. */
export class ArsenalCeleste extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 1;
    this.armas = Array.from({ length: MAXIMO }, (_, i) => ({ portal: this.imagem('portal_luz', 0, 17), sprite: this.imagem('arma_celeste', i % TIPOS, 17.2), tipo: i % TIPOS, fase: '', t: 0, dx: 0, dy: 0, x: 0, y: 0, ax: 0, ay: 0, alvo: null, serie: 0, angulo: 0, cor: 0 }));
  }

  medidor() { return Math.max(0, 1 - this.espera / this.n.recarga); }

  aoTrocarDeAndar() { for (const q of this.armas) q.fase = ''; }

  agir(dt, n, atributos) {
    for (const q of this.armas) if (q.fase) this.seguir(q, dt, n, atributos);
    if ((this.espera -= dt) > 0) return;
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    const alvos = horda.maisProximos(jogador.x, jogador.y, dados.alcance * atributos.area, MAXIMO).filter((e) => !e.intocavel);
    if (!alvos.length) return;
    this.espera = n.recarga * atributos.recarga;
    this.abrir(alvos, n);
  }

  abrir(alvos, n) {
    const cores = [...elementosDaBuild(this.cena.estado)].map((id) => PODERES[id].cor);
    const quantas = Math.min(MAXIMO, n.armas + cores.length);
    const chefe = alvos.find((e) => e.tipo.chefe);
    for (let i = 0; i < quantas; i++) {
      const q = this.armas[i];
      const f = quantas > 1 ? i / (quantas - 1) : 0.5;
      const a = -Math.PI * (0.08 + 0.84 * f);
      const raio = 38 + (i % 2) * 14;
      const alvo = chefe && i % 2 ? chefe : alvos[i % alvos.length];
      Object.assign(q, { fase: 'abre', t: -i * this.dados.entre, dx: Math.cos(a) * raio * 1.35, dy: Math.sin(a) * raio * 0.9 - 6, alvo, serie: alvo.serie, cor: misturarCor(i < n.armas ? this.dados.cor : cores[i - n.armas], 0xffffff, 0.35) });
    }
    tocar('portalAbre');
  }

  seguir(q, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    q.t += dt;
    if (q.fase === 'abre') {
      q.x = jogador.x + q.dx;
      q.y = jogador.y + q.dy;
      if (q.t < dados.abre) return;
      if (!q.alvo?.vivo || q.alvo.serie !== q.serie) q.alvo = horda.maisProximos(jogador.x, jogador.y, dados.alcance * atributos.area, 1)[0] ?? null;
      if (!q.alvo) { q.fase = ''; return; }
      Object.assign(q, { fase: 'voa', t: 0, px: q.x, py: q.y, ax: q.alvo.x, ay: q.alvo.y, angulo: Math.atan2(q.alvo.y - q.y, q.alvo.x - q.x) });
      tocar('armaVoa', q);
      return;
    }
    if (q.fase === 'voa') {
      const f = Math.min(1, q.t / dados.voo);
      q.x = q.px + (q.ax - q.px) * f;
      q.y = q.py + (q.ay - q.py) * f;
      if (f < 1) return;
      this.ferir(q, n.dano * atributos.dano, dados.raio * atributos.area, dados.empurra);
      cena.efeitos.anim('arma_cai', 5, q.ax, q.ay, { duracao: 0.24, camada: 12.4 });
      tocar('armaCai', q);
      q.fase = this.final ? 'cravada' : '';
      q.t = 0;
      return;
    }
    if (q.t < dados.final.espera) return;
    this.ferir(q, n.dano * dados.final.parte * atributos.dano, dados.final.raio * atributos.area, dados.empurra);
    cena.efeitos.anim('arma_estoura', 6, q.ax, q.ay, { escala: (dados.final.raio * atributos.area) / 32, duracao: 0.3, camada: 12.2 });
    tocar('armaEstoura', q);
    q.fase = '';
  }

  ferir(q, dano, raio, empurra) { this.cena.horda.noCirculo(q.ax, q.ay, raio, (e) => this.cena.danificar(e, dano, 'arsenal', q.ax, q.ay, empurra)); }

  desenhar(tempo) {
    const { abre, final } = this.dados;
    for (const q of this.armas) {
      const portal = q.fase === 'abre' && q.t >= 0;
      q.portal.setVisible(portal || (q.fase === 'voa' && q.t < 0.1));
      if (portal) q.portal.setPosition(Math.round(q.x), Math.round(q.y)).setFrame(q.t < abre / 3 ? 0 : 1 + (Math.floor(tempo * 12) % 3)).setTint(q.cor);
      const mostra = (portal && q.t > abre * 0.4) || q.fase === 'voa' || q.fase === 'cravada';
      q.sprite.setVisible(mostra);
      if (!mostra) continue;
      // Ainda no portal, só a ponta aparece, já virada para o alvo.
      const angulo = portal && q.alvo ? Math.atan2(q.alvo.y - q.y, q.alvo.x - q.x) : q.angulo;
      const treme = q.fase === 'cravada' && q.t > final.espera * 0.5 && Math.floor(tempo * 24) % 2;
      const recuo = q.fase === 'cravada' ? 7 : 0;
      q.sprite.setFrame(q.tipo).setRotation(angulo).setPosition(Math.round((q.fase === 'cravada' ? q.ax : q.x) - Math.cos(angulo) * recuo), Math.round((q.fase === 'cravada' ? q.ay : q.y) - Math.sin(angulo) * recuo)).setTint(treme ? 0xffffff : q.cor);
    }
  }
}
