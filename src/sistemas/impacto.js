import { ACERTO, BAQUE, MARCAS, MARCAS_GRANDES, PEDACOS, PEDACOS_COMUNS, TONS, elementosDaFonte } from '../dados/impacto.js';
import { opcoes } from './opcoes.js';

const TAU = Math.PI * 2;
const sorte = (de, ate) => de + Math.random() * (ate - de);
const TRANCO = 0.11; // segundos que a tela leva para voltar

/** Tudo o que um golpe deixa ver: o clarão onde acertou, o corpo que cede, os pedaços de quem cai e a marca no chão. Só desenha. */
export class Impacto {
  constructor(cena) {
    this.cena = cena;
    this.relogio = 0;
    this.vez = 0;
    this.noQuadro = 0; // clarões já soltos neste quadro
    this.caidos = 0; // inimigos que caíram neste quadro
    this.brancos = new Float64Array(ACERTO.brancos); // até quando dura cada branco da horda
    this.desvio = { x: 0, y: 0 }; // o tranco da tela, em pixels
    this.tranco = null;
    const imagens = (n, textura, quadro, camada, mais) => Array.from({ length: n }, () => ({ sprite: cena.add.image(0, 0, textura, quadro).setDepth(camada).setVisible(false), t: -1, ...mais }));
    this.acertos = imagens(ACERTO.porQuadro * 12, 'acerto_fogo', 0, 14.7, { dura: 0.2 });
    this.marcas = imagens(36, 'chao_fogo', 0, 0.9, { x: 0, y: 0, raio: 0, dura: 1, elemento: '' });
    this.pedacos = imagens(150, 'arte', 'ponto', 9, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, dura: 1 });
    this.proximo = { acertos: 0, pedacos: 0 };
  }

  pegar(lista) {
    const i = this.proximo[lista];
    this.proximo[lista] = (i + 1) % this[lista].length;
    return this[lista][i];
  }

  /** O golpe entrou em "e", vindo de (ox, oy). */
  acertar(e, valor, fonte, ox, oy, critico) {
    const elementos = fonte === 'uniao' ? [this.cena.uniao.tocando] : elementosDaFonte(fonte);
    const elemento = elementos[this.vez++ % elementos.length];
    e.elemento = elemento;
    if (!e.tipo.chefe) this.acender(e);
    if (!critico && valor < e.vidaMax * ACERTO.minimo && !e.tipo.chefe) return;
    if (!e.tipo.chefe) e.amassa = ACERTO.amassa;
    if (!opcoes.claroes || this.noQuadro >= ACERTO.porQuadro || (!critico && this.relogio < e.proximoClarao)) return;
    this.noQuadro++;
    e.proximoClarao = this.relogio + ACERTO.entre;
    const dx = e.x - ox;
    const dy = e.y - oy;
    const colado = Math.abs(dx) + Math.abs(dy) < 3;
    const angulo = colado ? sorte(0, TAU) : Math.atan2(dy, dx);
    const recuo = colado ? 0 : e.raio * 0.45; // do lado de onde veio o golpe
    const escala = (e.elite || e.tipo.chefe ? 1.25 : 0.85) * (critico ? 1.5 : 1);
    const a = this.pegar('acertos');
    a.t = 0;
    a.dura = critico ? 0.26 : 0.2;
    a.sprite.setTexture(`acerto_${elemento}`, 0).setPosition(Math.round(e.x - Math.cos(angulo) * recuo), Math.round(e.y - 3 - e.sobe * 0.6 - Math.sin(angulo) * recuo))
      .setRotation(angulo).setScale(escala).setVisible(true);
  }

  /** O corpo de um inimigo comum responde ao golpe. O chefe pisca por conta própria, em Jogo.danificar. */
  acender(e) {
    const agora = this.relogio;
    if (agora >= e.proximaCor) { e.aceso = ACERTO.cor; e.proximaCor = agora + ACERTO.corEntre; }
    if (!opcoes.claroes || agora < e.proximoBranco) return;
    const vaga = this.brancos.findIndex((ate) => ate <= agora);
    if (vaga < 0) return;
    this.brancos[vaga] = agora + ACERTO.branco;
    e.brilho = ACERTO.branco;
    e.proximoBranco = agora + ACERTO.brancoEntre;
  }

  /** Quem cai solta pedaços da própria cor, para o lado do golpe. */
  quebrar(e) {
    this.caidos++;
    const cores = PEDACOS[e.tipo.som] ?? PEDACOS_COMUNS;
    const n = e.tipo.chefe ? 30 : e.elite ? 10 : this.caidos > 24 ? 1 : 3;
    const forca = Math.min(1, 150 / (Math.hypot(e.kx, e.ky) || 1));
    for (let i = 0; i < n; i++) this.lascar(cores, e.x, e.y - e.sobe * 0.5, e.tipo.chefe ? 130 : 55, e.kx * forca * 0.7, e.ky * forca * 0.7, e.tipo.chefe || e.elite ? 2 : 1);
  }

  /** Fagulhas da cor do elemento, que saltam e caem no chão. */
  fagulhas(elemento, n, x, y, forca = 70) { for (let i = 0; i < n; i++) this.lascar(TONS[elemento].fagulhas, x, y, forca, 0, 0, 1); }

  lascar(cores, x, y, forca, vx, vy, tamanho) {
    const p = this.pegar('pedacos');
    const a = sorte(0, TAU);
    const v = sorte(0.25, 1) * forca;
    Object.assign(p, { t: 0, dura: sorte(0.6, 1), x, y, z: 4, vx: vx + Math.cos(a) * v, vy: vy + Math.sin(a) * v * 0.7, vz: sorte(0.7, 1.4) * forca });
    p.sprite.setTint(cores[Math.floor(Math.random() * cores.length)]).setScale(Math.random() < 0.35 ? tamanho + 0.5 : tamanho).setVisible(true);
  }

  /** Deixa uma marca. Outra igual, no mesmo lugar, só fica nova de novo. */
  marcar(elemento, x, y, raio) {
    if (raio < 9) return;
    const { jogador } = this.cena;
    if (Math.abs(x - jogador.x) > 380 || Math.abs(y - jogador.y) > 240) return;
    raio = Math.min(raio, 84);
    let livre = null;
    for (const m of this.marcas) {
      if (m.t < 0) { livre ??= m; continue; }
      if (m.elemento !== elemento || Math.hypot(m.x - x, m.y - y) > Math.max(8, Math.max(m.raio, raio) * 0.5)) continue;
      m.t = Math.min(m.t, m.dura * 0.1);
      if (raio <= m.raio) return;
      livre = m;
      break;
    }
    // Sem lugar, sai a que está mais perto do fim.
    const m = livre ?? this.marcas.reduce((a, b) => (b.t / b.dura > a.t / a.dura ? b : a));
    Object.assign(m, { t: 0, dura: MARCAS[elemento], elemento, x, y, raio });
    const grande = raio > 38 && MARCAS_GRANDES.includes(elemento);
    m.sprite.setTexture(grande ? `chao_${elemento}_g` : `chao_${elemento}`, 0).setPosition(Math.round(x), Math.round(y + 3)).setScale(raio / (grande ? 60 : 26)).setFlipX(Math.random() < 0.5).setVisible(true);
  }

  /** A tela cede para o lado do golpe e volta. */
  coice(angulo, pixels) { if (opcoes.tremor) this.tranco = { x: Math.cos(angulo) * pixels, y: Math.sin(angulo) * pixels, t: 0 }; }

  limpar() {
    for (const lista of [this.acertos, this.marcas, this.pedacos]) for (const q of lista) { q.t = -1; q.sprite.setVisible(false); }
    this.tranco = null;
    this.desvio.x = this.desvio.y = 0;
  }

  /** Devolve true quando caiu gente bastante, de uma vez, para o jogo segurar o golpe. */
  avancar(dt) {
    this.relogio += dt;
    const baque = this.caidos >= BAQUE.quedas;
    this.noQuadro = 0;
    this.caidos = 0;
    for (const a of this.acertos) if (a.t >= 0) this.passar(a, dt, 5);
    for (const m of this.marcas) {
      if (m.t < 0) continue;
      if ((m.t += dt) >= m.dura) { m.t = -1; m.sprite.setVisible(false); continue; }
      const f = m.t / m.dura;
      m.sprite.setFrame(m.t < 0.25 ? 0 : f < 0.7 ? 1 : f < 0.88 ? 2 : 3);
    }
    for (const p of this.pedacos) {
      if (p.t < 0) continue;
      if ((p.t += dt) >= p.dura) { p.t = -1; p.sprite.setVisible(false); continue; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vz -= 420 * dt;
      if (p.z > 0) continue;
      p.z = 0;
      p.vz = p.vz < -60 ? p.vz * -0.35 : 0;
      p.vx *= 0.55;
      p.vy *= 0.55;
    }
    const { tranco, desvio } = this;
    if (tranco) {
      const k = Math.max(0, 1 - (tranco.t += dt) / TRANCO);
      desvio.x = tranco.x * k;
      desvio.y = tranco.y * k;
      if (!k) this.tranco = null;
    }
    return baque;
  }

  passar(a, dt, quadros) {
    a.t += dt;
    const q = Math.floor((a.t / a.dura) * quadros);
    if (q >= quadros) { a.t = -1; a.sprite.setVisible(false); } else a.sprite.setFrame(q);
  }

  desenhar() {
    for (const p of this.pedacos) {
      if (p.t < 0) continue;
      const falta = p.dura - p.t;
      p.sprite.setPosition(Math.round(p.x), Math.round(p.y - p.z)).setVisible(falta > 0.2 || Math.floor(falta * 40) % 2 === 0);
    }
  }
}
