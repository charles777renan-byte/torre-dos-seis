import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const TAU = Math.PI * 2;

/** Bando Noturno desperto: quem morre mordido entra para o bando. Cheio, o bando inteiro mergulha de uma vez e volta trazendo vida. */
export class NoiteSemFim extends forma(Poder, 'bando') {
  constructor(cena, dados) {
    super(cena, dados);
    this.lua = this.imagem('lua_noite', 0, 21.2);
    this.morcegos = Array.from({ length: this.forma.lota }, (_, i) => ({ sprite: this.imagem('morcego_rei', 0, nitida), vivo: false, x: 0, y: 0, vx: 0, vy: 0, fase: i * 1.7 }));
    this.nascem = []; // onde caiu quem vai virar morcego
    this.mergulho = null; // { x, y, e, serie, t, golpe }
    Object.assign(this, { sobra: 0, semMorte: 0, folga: 0 });
  }

  get quantos() { return this.morcegos.reduce((s, m) => s + (m.vivo ? 1 : 0), 0); }

  medidor() { return this.quantos / this.forma.lota; }

  aoCurar(_entrou, sobrou) { this.sobra = Math.min(6, this.sobra + sobrou); }

  aoAbater(e, fonte) { if (fonte === 'bando' && this.nascem.length < 12) this.nascem.push(e.x, e.y); }

  nascer(x, y) {
    const m = this.morcegos.find((q) => !q.vivo);
    if (!m) return;
    Object.assign(m, { vivo: true, x, y, vx: 0, vy: -60, golpe: 0.2 + Math.random() * 0.3, busca: 0, alvo: null });
    m.sprite.setVisible(true);
    this.cena.efeitos.sombras.explode(3, x, y);
  }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.folga = Math.min(2, this.folga + dados.curaPorSegundo * dt);
    while (this.nascem.length) { const [x, y] = this.nascem.splice(0, 2); if (!this.mergulho) this.nascer(x, y); }
    const quantos = this.quantos;
    if (quantos < n.morcegos) this.nascer(jogador.x + (Math.random() - 0.5) * 20, jogador.y - 20);
    if (this.sobra >= 1) { this.sobra -= 1; if (!this.mergulho) this.nascer(jogador.x, jogador.y - 20); }
    if ((this.semMorte += dt) >= f.sozinho) { this.semMorte = 0; if (!this.mergulho) this.nascer(jogador.x, jogador.y - 20); } // num duelo não há mortos: a noite traz um de cada vez
    if (this.mergulho) this.rodopiar(this.mergulho, dt, n, atributos);
    else if (quantos >= f.lota) {
      const e = horda.maisDenso(jogador.x, jogador.y, 230, 70);
      if (e) { this.mergulho = { x: e.x, y: e.y, e, serie: e.serie, t: f.dura, golpe: 0.3 }; tocar('sombraPassa', e); tocar('bando'); }
    }
    let vaga = 0;
    for (const m of this.morcegos) if (m.vivo) this.cacar(m, vaga++, dt, n, atributos);
  }

  cacar(m, vaga, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    m.fase += dt;
    m.golpe -= dt;
    const q = this.mergulho;
    const a = (vaga / 9) * TAU + m.fase * 1.3;
    let alvo;
    if (q) { const b = (vaga / f.lota) * TAU * 3 + (f.dura - q.t) * 9; const r = f.raio * (0.25 + 0.75 * ((vaga % 9) / 8)); alvo = { x: q.x + Math.cos(b) * r, y: q.y + Math.sin(b) * r * 0.75 }; }
    else {
      const longe = Math.hypot(jogador.x - m.x, jogador.y - m.y) > dados.alcance + 60;
      if ((m.busca -= dt) <= 0 || !m.alvo?.vivo) { m.busca = 0.5; const perto = longe ? [] : horda.maisProximos(m.x, m.y, 130, 6); m.alvo = perto[Math.floor(Math.random() * perto.length)] ?? null; }
      alvo = m.alvo?.vivo ? m.alvo : { x: jogador.x + Math.cos(a) * 44, y: jogador.y - 10 + Math.sin(a) * 28 };
    }
    const dx = alvo.x - m.x + (q ? 0 : Math.sin(m.fase * 9) * 14);
    const dy = alvo.y - m.y + (q ? 0 : Math.cos(m.fase * 7) * 12);
    const d = Math.hypot(dx, dy) || 1;
    const v = q ? Math.min(420, d * 9) : f.velocidade;
    const vira = Math.min(1, dt * (q ? 12 : 7));
    m.vx += ((dx / d) * v - m.vx) * vira;
    m.vy += ((dy / d) * v - m.vy) * vira;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (q || m.golpe > 0 || !m.alvo?.vivo || Math.hypot(m.alvo.x - m.x, m.alvo.y - m.y) > dados.raio + m.alvo.raio) return;
    m.golpe = dados.ritmo * atributos.recarga;
    m.busca = 0;
    const e = m.alvo;
    efeitos.anim('presas', 6, e.x, e.y - e.sobe - 4, { escala: e.raio > 14 ? 1.1 : 0.7, duracao: 0.3, camada: nitida, eco: false });
    if (this.folga >= 1) { this.folga -= 1; cena.curarPontos(dados.cura); }
    this.ferir(e, n.dano, atributos, m.x, m.y, 20);
  }

  rodopiar(q, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    if (q.e.vivo && q.e.serie === q.serie) { q.x = q.e.x; q.y = q.e.y; }
    const raio = f.raio * atributos.area;
    horda.noCirculo(q.x, q.y, raio, (e) => horda.puxar(e, q.x, q.y, 70, dt));
    if ((q.golpe -= dt) <= 0) {
      q.golpe = f.ritmo;
      efeitos.anim('noite_gira', 6, q.x, q.y, { escala: raio / 78, duracao: 0.32, camada: CONTRASTE.fundo, eco: false });
      horda.noCirculo(q.x, q.y, raio, (e) => this.ferir(e, n.dano * f.mergulho, atributos, q.x, q.y, 0));
    }
    if ((q.t -= dt) > 0) return;
    this.mergulho = null;
    // Os da noite vão embora e deixam a vida que trouxeram; os seus ficam.
    let fica = n.morcegos;
    for (const m of this.morcegos) if (m.vivo && --fica < 0) { m.vivo = false; m.sprite.setVisible(false); efeitos.raio(m.x, m.y, jogador.x, jogador.y - 8, 0xc8283c, 0.2, 1); }
    cena.curarPontos(f.traz * dados.cura);
    tocar('devorar');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.lua.setVisible(true).setFrame(Math.min(4, Math.floor(this.medidor() * 5))).setPosition(Math.round(x), Math.round(y) - 58 + Math.round(Math.sin(tempo * 1.5) * 2));
    for (const m of this.morcegos) if (m.vivo) m.sprite.setPosition(Math.round(m.x), Math.round(m.y - 8)).setFrame(Math.floor(tempo * 14 + m.fase) % 4).setFlipX(m.vx < 0);
  }
}
