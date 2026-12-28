import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from './tracos.js';
import { tocar } from '../sistemas/som.js';

const { nitida, fundo } = CONTRASTE;

/** Vento + Sangue: foices que vão, crescem a cada corte e voltam. Pegá-las adianta o próximo arremesso. */
export class DancaDasFoices extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.foices = Array.from({ length: 6 }, () => ({ sprite: this.imagem('foice_vento', 0, nitida), giro: this.imagem('giro_foice', 0, fundo), rastro: [], pouso: this.imagem('mira', 0, 3.8).setScale(0.45).setAlpha(0.8), ativa: false, ferida: new Map() }));
    this.trilho = this.risco(fundo - 0.01);
  }

  medidor() { return Math.max(0, 1 - Math.max(0, this.espera) / this.dados.recarga); }

  atrativos() { return this.foices.filter((f) => f.ativa && f.volta).map((f) => ({ x: f.px, y: f.py })); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, 40);
      if (alvo) this.lancar(alvo, n, atributos);
    }
    for (const f of this.foices) if (f.ativa) this.voar(f, dt, n, atributos);
  }

  lancar(alvo, n, atributos) {
    const { jogador } = this.cena;
    this.espera = this.dados.recarga * atributos.recarga;
    const base = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    for (let i = 0; i < n.foices; i++) {
      const f = this.foices.find((q) => !q.ativa);
      if (!f) break;
      const a = base + (i - (n.foices - 1) / 2) * 0.75;
      f.ferida.clear();
      Object.assign(f, { ativa: true, volta: false, t: 0, ox: jogador.x, oy: jogador.y, x: jogador.x, y: jogador.y, fx: jogador.x + Math.cos(a) * this.dados.alcance, fy: jogador.y + Math.sin(a) * this.dados.alcance, curva: i % 2 ? -1 : 1, cortes: 0, tamanho: 1 });
      f.rastro.length = 0;
      f.sprite.setVisible(true);
      f.giro.setVisible(true);
    }
    jogador.posar('corte_1', 0.16);
    tocar('foices');
  }

  voar(f, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    f.t += dt / (f.volta ? dados.volta : dados.ida);
    const u = Math.min(1, f.t);
    // Vai rápido e freia; volta devagar e acelera. O arco abre para um lado.
    const k = f.volta ? u * u : 1 - (1 - u) ** 2;
    const [ax, ay, bx, by] = f.volta ? [f.fx, f.fy, f.px, f.py] : [f.ox, f.oy, f.fx, f.fy];
    const arco = Math.sin(k * Math.PI) * 26 * f.curva;
    const d = Math.hypot(bx - ax, by - ay) || 1;
    f.x = ax + (bx - ax) * k - ((by - ay) / d) * arco;
    f.y = ay + (by - ay) * k + ((bx - ax) / d) * arco;
    f.tamanho = Math.min(dados.maximo, 1 + f.cortes * dados.cresce);
    horda.noCirculo(f.x, f.y, dados.raio * f.tamanho * atributos.area, (e) => {
      if ((f.ferida.get(e) ?? 0) > this.relogio) return;
      f.ferida.set(e, this.relogio + dados.intervalo);
      f.cortes++;
      cena.danificar(e, n.dano * atributos.dano, 'foices', f.x, f.y, 40);
    });
    if (f.volta && f.t > 0.72 && Math.hypot(jogador.x - f.x, jogador.y - f.y) < dados.pega) { this.pegar(f); return; }
    if (f.t < 1) return;
    if (f.volta) { this.soltar(f); return; }
    // Ela pousa um pouco adiante: quem segue correndo a encontra, quem fica parada precisa dar um passo.
    const { dir } = jogador;
    const a = jogador.parada ? Math.random() * 6.28 : Math.atan2(dir.y, dir.x) + f.curva * 0.35;
    const salto = jogador.parada ? dados.salto : cena.atuais.velocidade * dados.volta * 0.85;
    Object.assign(f, { volta: true, t: 0, px: jogador.x + Math.cos(a) * salto, py: jogador.y + Math.sin(a) * salto });
  }

  pegar(f) {
    this.provar(1);
    this.espera = Math.min(this.espera, this.dados.tempoDaPega);
    this.cena.efeitos.luz.explode(5, f.x, f.y);
    tocar('foicePega');
    this.soltar(f);
  }

  soltar(f) {
    f.ativa = false;
    f.sprite.setVisible(false);
    f.giro.setVisible(false);
    f.pouso.setVisible(false);
  }

  desenhar(tempo) {
    const g = this.trilho.clear().setVisible(true);
    for (const f of this.foices) {
      if (!f.ativa) continue;
      const escala = f.tamanho * (this.areaMinha ?? this.cena.atuais.area);
      f.sprite.setPosition(Math.round(f.x), Math.round(f.y)).setRotation(tempo * 17 * f.curva).setScale(escala * 0.72).setFlipY(f.curva < 0);
      f.giro.setPosition(Math.round(f.x), Math.round(f.y)).setFrame(Math.floor(tempo * 24) % 3).setScale(escala * 0.62).setFlipX(f.curva < 0);
      lembrar(f.rastro, f.x, f.y, 14);
      fita(g, f.rastro, 5 * f.tamanho, [[1, 0x5c1030], [0.6, 0xc82c40], [0.24, 0xd8f4f0]]);
      f.pouso.setVisible(f.volta).setFrame(Math.floor(tempo * 8) % 4);
      if (f.volta) f.pouso.setPosition(Math.round(f.px), Math.round(f.py));
    }
  }
}
