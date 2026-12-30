import { EraDePedra } from '../poderes/EraDePedra.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;
const PEDRA = 0xa8a294;

/** Era de Pedra desperta: a cabeça da Medusa varre a horda com o olhar. Quando fecha os olhos, todas as estátuas se partem juntas. */
export class OlharDaMedusa extends forma(EraDePedra, 'eraDePedra') {
  constructor(cena, dados) {
    super(cena, dados);
    this.luz = this.risco(fundo);
    this.cabeca = this.imagem('medusa', 0, 21.2);
    Object.assign(this, { a: 0, t: 0, folego: 0, tique: 0, busca: 0, alvo: null, fechado: 0.4 });
  }

  medidor() { return Math.min(1, Math.max(this.estatuas.length / this.forma.limite, this.t / this.forma.olha)); }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.estatuas = this.estatuas.filter((s) => s.e.vivo && s.e.serie === s.serie);
    if ((this.fechado -= dt) > 0) return;
    this.alcance = f.alcance * Math.min(1.35, atributos.area);
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo || this.alvo.suspenso) { this.busca = 0.45; this.alvo = this.procurar(jogador, horda); }
    if (this.alvo) {
      const erro = Math.atan2(this.alvo.y - jogador.y, this.alvo.x - jogador.x) - this.a;
      this.a += Math.max(-f.giro * dt, Math.min(f.giro * dt, Math.atan2(Math.sin(erro), Math.cos(erro))));
    }
    this.folego = Math.min(3, this.folego + (f.porSegundo * dt) / atributos.recarga);
    const fere = (this.tique -= dt) <= 0;
    if (fere) this.tique = f.ritmo * atributos.recarga;
    let viu = false;
    horda.noLeque(jogador.x, jogador.y, this.alcance, this.a, f.abre, (e) => {
      viu = true;
      if (fere) this.ferir(e, n.dano * f.parteOlhar, atributos, jogador.x, jogador.y, 0);
      if (e.tipo.chefe) { horda.prender(e, 0.5); return; }
      if (this.folego < 1 || this.estatuas.length >= f.limite || !horda.suspender(e)) return;
      this.folego--;
      e.cor = PEDRA;
      e.pedra = true;
      e.quadroFixo = e.quadro || null;
      this.estatuas.push({ e, serie: e.serie, x: e.x, y: e.y });
      if (this.estatuas.length % 6 === 1) tocar('eraDePedra');
    });
    if (viu || this.estatuas.length) this.t += dt / atributos.recarga;
    if (this.t >= f.olha || this.estatuas.length >= f.limite) this.quebrar(n, atributos);
  }

  /** Quem ainda não virou pedra. */
  procurar(jogador, horda) {
    const livres = horda.maisProximos(jogador.x, jogador.y, this.alcance ?? 170, 30).filter((e) => !e.suspenso);
    return livres[Math.floor(livres.length / 3)] ?? null;
  }

  quebrar(n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos, jogador } = cena;
    const raio = f.raio * atributos.area;
    const pancadas = new Map();
    const chefe = horda.maisProximos(jogador.x, jogador.y, this.alcance, 40).find((e) => e.tipo.chefe);
    if (chefe) pancadas.set(chefe, 3); // um chefe não vira pedra, mas racha
    this.estatuas.forEach((s, i) => {
      this.despedrar(s.e);
      if (i < 9) efeitos.anim('estatua_parte', 6, s.x, s.y - 6, { escala: raio / 36, duracao: 0.4, camada: nitida, eco: false, inverter: i % 2 === 0 });
      horda.noCirculo(s.x, s.y, raio, (e) => pancadas.set(e, Math.min(4, (pancadas.get(e) ?? 0) + (e === s.e ? 1.5 : 1))));
    });
    this.estatuas = [];
    for (const [e, v] of pancadas) this.ferir(e, n.dano * f.quebra * (0.5 + 0.5 * v), atributos, jogador.x, jogador.y, 60);
    efeitos.pedacos.explode(14, jogador.x + Math.cos(this.a) * 90, jogador.y + Math.sin(this.a) * 90);
    efeitos.tremer(4, 220);
    tocar('desaba');
    this.t = 0;
    this.fechado = f.fecha * atributos.recarga;
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    const { x, y } = this.cena.jogador;
    const aberto = this.fechado <= 0;
    const g = this.luz.clear().setVisible(aberto);
    const vira = Math.cos(this.a) < 0;
    this.cabeca.setVisible(true).setFrame(aberto ? Math.floor(tempo * 7) % 3 : 3).setPosition(Math.round(x), Math.round(y) - 60 + Math.round(Math.sin(tempo * 2) * 2)).setFlipX(vira);
    if (!aberto || !this.alcance) return;
    const { abre } = this.forma;
    const ponto = (a, r) => [x + Math.cos(a) * r, y - 6 + Math.sin(a) * r];
    // O olhar: um leque de listras que correm para fora.
    for (let i = 0; i < 9; i++) {
      const a = this.a - abre + (i / 8) * abre * 2;
      const borda = i === 0 || i === 8;
      for (let r = 22 + ((tempo * 160 + i * 23) % 26); r < this.alcance; r += 26) {
        const [px, py] = ponto(a, r);
        const [qx, qy] = ponto(a, Math.min(this.alcance, r + (borda ? 20 : 11)));
        g.lineStyle(borda ? 3 : 2, borda ? 0xe8ff9a : 0x9ad06a, borda ? 1 : 0.8).beginPath().moveTo(px, py).lineTo(qx, qy).strokePath();
      }
    }
    for (const lado of [-1, 1]) for (let r = this.alcance - 3; r <= this.alcance; r += 3) {
      const [px, py] = ponto(this.a, r);
      const [qx, qy] = ponto(this.a + lado * abre, r);
      g.lineStyle(2, 0xe8ff9a, 1).beginPath().moveTo(px, py).lineTo(qx, qy).strokePath();
    }
  }
}
