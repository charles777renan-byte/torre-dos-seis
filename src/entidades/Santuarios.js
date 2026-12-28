import { SANTUARIOS } from '../dados/santuarios.js';
import { minutoDaTorre } from '../sistemas/torre.js';
import { podePactuar } from '../sistemas/pactos.js';
import { MORADORES, PERTENCE } from '../dados/vila.js';
import { pertenceDoAndar } from '../sistemas/vila.js';
import { fonteNaProvacao } from '../sistemas/provacoes.js';
import { carregar, guardarPertence } from '../sistemas/salvamento.js';
import { CONTRASTE } from '../dados/contraste.js';
import { texto } from '../cenas/ui.js';
import { sorteDoDia } from '../sistemas/dia.js';
import { tocar } from '../sistemas/som.js';

const FOLGA_DA_LAVA = 46; // o raio do maior círculo, o do Baú Selado
const ALTO = CONTRASTE.ate; // acima do que o Contraste enfraquece: com a tela cheia é que o objeto mais precisa aparecer

/** Sorteia o tipo pelo peso. */
export function sortearSantuario(sorte = Math.random) {
  const tipos = Object.entries(SANTUARIOS.tipos);
  let alvo = sorte() * tipos.reduce((s, [, t]) => s + t.peso, 0);
  for (const [id, t] of tipos) if ((alvo -= t.peso) < 0) return id;
  return tipos[0][0];
}

/** Lugares que surgem a uma caminhada de Asahi, com recompensa para quem vai até eles. */
export class Santuarios {
  constructor(cena) {
    this.cena = cena;
    this.lista = [];
    this.proximo = SANTUARIOS.primeiro;
    this.semAltar = true; // o deste andar ainda não veio
    this.semPertence = true; // nem o que alguém da Vila perdeu nele
    this.g = cena.add.graphics().setDepth(3);
    this.luz = cena.add.graphics().setDepth(ALTO); // a coluna do objeto perdido passa por cima da horda
  }

  /** O objeto da Vila não ocupa vaga: quem não quiser buscar não perde baú nem fonte. */
  get cabe() { return this.lista.filter((s) => !s.dono).length < SANTUARIOS.limite; }

  avancar(dt) {
    const { cena } = this;
    const { noAndar } = cena.estado;
    if (noAndar >= this.proximo && !cena.mundo.vencido) {
      this.proximo = Math.max(this.proximo + SANTUARIOS.ritmo, noAndar + 1);
      if (this.cabe) this.criar(sortearSantuario(sorteDoDia(cena.estado, 'santuario')));
    }
    if (this.semAltar && noAndar >= SANTUARIOS.altar && !cena.mundo.vencido && this.cabe) {
      this.semAltar = false;
      if (podePactuar(cena.estado)) this.criar('altar');
    }
    if (this.semPertence && noAndar >= PERTENCE.aos && !cena.mundo.vencido) {
      this.semPertence = false;
      const dono = cena.teste ? null : pertenceDoAndar(carregar().vila, cena.estado.andar, cena.estado.id);
      if (dono) this.criarPertence(dono);
    }
    const { x, y } = cena.jogador;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const s = this.lista[i];
      s.t += dt;
      const dentro = Math.hypot(s.x - x, s.y - y) <= s.dados.raio;
      const acabou = s.dono ? dentro && this.pegar(s) : s.id === 'bau' ? this.romper(s, dt, dentro) : dentro && (s.id === 'altar' ? this.invocar(s) : this.beber(s));
      // Quem já começou a romper o selo não perde o baú pela metade.
      if (acabou || (!s.dono && s.t > SANTUARIOS.vida && !dentro && !(s.feito > 0))) this.retirar(i);
    }
  }

  criar(id, ponto = null) {
    const { jogador } = this.cena;
    const dados = SANTUARIOS.tipos[id];
    const p = ponto ?? this.sortearPonto(jogador);
    const s = { id, dados, x: p.x, y: p.y, t: 0, feito: 0, avisou: false };
    s.sprite = this.cena.add.image(Math.round(p.x), Math.round(p.y) - 10, 'arte', `santuario_${id}`).setDepth(9.5);
    this.lista.push(s);
    tocar(id === 'altar' ? 'altar' : 'santuario', { x: s.x, y: s.y });
    this.cena.dicas?.mostrar(id === 'altar' ? 'altar' : 'santuario');
    return s;
  }

  /** O que alguém da Vila perdeu neste andar. Ele não tem pressa: espera até você subir. */
  criarPertence(dono) {
    const m = MORADORES[dono];
    const p = this.sortearPonto(this.cena.jogador, PERTENCE);
    const s = { id: 'pertence', dono, dados: { ...PERTENCE, ...PERTENCE.cerco, nome: m.objeto }, x: p.x, y: p.y, t: 0, feito: 0 };
    s.sprite = this.cena.add.image(Math.round(p.x), Math.round(p.y), 'arte', m.icone).setDepth(ALTO + 0.1);
    s.rotulo = texto(this.cena, Math.round(p.x), Math.round(p.y) - 34, m.objeto, { origem: 0.5, contorno: true, cor: PERTENCE.cor }).setDepth(ALTO + 0.2);
    this.lista.push(s);
    tocar('santuario', { x: s.x, y: s.y });
    this.cena.dicas?.mostrar('pertence');
    return s;
  }

  /** Encostar já guarda, no progresso e na hora. A horda reage com um cerco pequeno. */
  pegar(s) {
    const { cena } = this;
    const m = MORADORES[s.dono];
    const n = cena.teste ? 0 : guardarPertence(s.dono, cena.estado.andar, cena.estado.id);
    if (n) (cena.estado.vila.achados ??= []).push(s.dono);
    cena.mundo.avisar(s.dados.nome, cena.teste ? 'Numa subida de verdade, isto ficaria guardado' : n >= m.pede ? `Era o que faltava. ${m.nome} já ${m.varios ? 'podem' : 'pode'} voltar para a Vila` : `${n} de ${m.pede}. Fica com você, mesmo se a subida acabar`, PERTENCE.cor, PERTENCE.aviso);
    cena.efeitos.anim('anel_luz', 6, s.x, s.y, { escala: 2, duracao: 0.45, camada: 13 });
    cena.efeitos.luz.explode(24, s.x, s.y);
    tocar('pertence');
    this.cercar(s);
    return true;
  }

  /** No lago, um santuário só nasce no meio de uma ilha: ninguém rompe um selo escorregando. */
  sortearPonto(jogador, distancia = SANTUARIOS) {
    const { chao } = this.cena;
    const { mare } = this.cena;
    if (mare?.ativa) return this.pontoSeco(mare, jogador, distancia);
    const p = this.pontoPerto(jogador, distancia);
    if (chao?.tipo !== 'ilhas') return p;
    for (let i = 0; i < 6; i++) {
      const o = i ? this.pontoPerto(jogador, distancia) : p;
      const ilha = chao.ilhaPerto(o.x, o.y);
      if (ilha && !this.lista.some((s) => Math.hypot(s.x - ilha.x, s.y - ilha.y) < 60)) return { x: ilha.x, y: ilha.y };
    }
    return p;
  }

  /** Na Forja, ele nasce onde a lava nunca chega, com o círculo inteiro no seco. De preferência, sem um rio no meio do caminho. */
  pontoSeco(mare, jogador, distancia) {
    let melhor = null;
    let menor = Infinity;
    for (let i = 0; i < 12 && menor > 0; i++) {
      const o = this.pontoPerto(jogador, distancia);
      const p = mare.secoPerto(o.x, o.y, 90, FOLGA_DA_LAVA, true) ?? mare.secoPerto(o.x, o.y, 160, 20, true);
      const lava = p ? mare.lavaNoCaminho(jogador.x, jogador.y, p.x, p.y) : Infinity;
      if (lava < menor && !this.lista.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < 60)) { melhor = p; menor = lava; }
    }
    return melhor ?? mare.secoPerto(jogador.x, jogador.y, 300, 20, true) ?? this.pontoPerto(jogador, distancia);
  }

  pontoPerto(jogador, { perto, longe } = SANTUARIOS) {
    // À frente de quem anda; para qualquer lado se Asahi estiver parada.
    const a = jogador.parada ? Math.random() * Math.PI * 2 : Math.atan2(jogador.dir.y, jogador.dir.x) + (Math.random() - 0.5) * 2.4;
    const d = perto + Math.random() * (longe - perto);
    return { x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d };
  }

  romper(s, dt, dentro) {
    const { cena } = this;
    const d = s.dados;
    if (!dentro) { s.feito = Math.max(0, s.feito - dt * d.perda); return false; }
    if (!s.avisou) {
      s.avisou = true;
      this.cercar(s);
      tocar('selando');
    }
    s.feito += dt;
    if (s.feito < d.tempo) return false;
    cena.reliquiasPendentes++;
    cena.estado.conta.baus++;
    cena.efeitos.anim('anel_luz', 6, s.x, s.y, { escala: 2.4, duracao: 0.45, camada: 13 });
    cena.efeitos.luz.explode(24, s.x, s.y);
    tocar('bauAberto');
    return true;
  }

  /** O selo se rompendo atrai a horda de todos os lados. */
  cercar(s) {
    const d = s.dados;
    const { cena } = this;
    if (cena.mundo.vencido) return;
    const n = Math.min(d.cercoMaximo, Math.round(d.cerco + d.cercoPorMinuto * minutoDaTorre(cena.estado)));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      cena.surgir(cena.mundo.andar.massa, 1, { x: s.x + Math.cos(a) * d.distancia * 1.35, y: s.y + Math.sin(a) * d.distancia });
    }
  }

  beber(s) {
    const { cena } = this;
    cena.curar(s.dados.cura * fonteNaProvacao(cena.estado), true);
    cena.energia.atrairTudo();
    cena.efeitos.anim('anel_luz', 6, s.x, s.y, { escala: 1.6, duracao: 0.4, camada: 13 });
    tocar('fonte');
    return true;
  }

  /** O altar mostra dois pactos. Aceito ou recusado, ele se apaga. */
  invocar(s) {
    const { cena } = this;
    if (podePactuar(cena.estado)) cena.pactosPendentes++;
    cena.efeitos.anim('anel_luz', 6, s.x, s.y, { escala: 1.8, duracao: 0.4, camada: 13 });
    return true;
  }

  /** Andar novo: os santuários do anterior ficam para trás. */
  reiniciar() {
    while (this.lista.length) this.retirar(0);
    this.proximo = SANTUARIOS.primeiro;
    this.semAltar = true;
    this.semPertence = true;
  }

  retirar(i) {
    this.lista[i].sprite.destroy();
    this.lista[i].rotulo?.destroy();
    this.lista.splice(i, 1);
  }

  /** O objeto perdido: um brilho no chão e uma coluna de luz, para achar no meio da horda. */
  brilhar(s, tempo) {
    const { cor } = s.dados;
    const x = Math.round(s.x);
    const y = Math.round(s.y);
    const nasce = Math.min(1, s.t / 0.5);
    const pulsa = 1 + Math.sin(tempo * 3) * 0.08;
    for (const [r, a] of [[26, 0.1], [19, 0.16], [12, 0.24]]) this.g.fillStyle(cor, a * nasce).fillEllipse(x, y + 9, r * 2 * pulsa, r * pulsa);
    this.luz.fillStyle(cor, 0.2 * nasce).fillRect(x - 7, y - 74, 14, 80).fillRect(x - 3, y - 74, 6, 80);
    for (const [r, a] of [[13, 0.16], [9, 0.22]]) this.luz.fillStyle(0x0d0b1c, a * 2 * nasce).fillCircle(x, y, r); // o halo separa o objeto de quem estiver embaixo
    s.sprite.setY(y + Math.round(Math.sin(tempo * 2.4) * 1.5));
  }

  desenhar(tempo) {
    const g = this.g.clear();
    this.luz.clear();
    for (const s of this.lista) {
      if (s.dono) { this.brilhar(s, tempo); continue; }
      const { raio, cor, tempo: total } = s.dados;
      const pisca = s.t > SANTUARIOS.vida - 6 && !(s.feito > 0) && Math.floor(tempo * 6) % 2;
      s.sprite.setAlpha(pisca ? 0.4 : 1).setY(Math.round(s.y) - 10);
      g.fillStyle(cor, 0.1).fillCircle(s.x, s.y, raio);
      g.lineStyle(1, cor, pisca ? 0.3 : 0.8).strokeCircle(s.x, s.y, raio);
      if (!total || s.feito <= 0) continue;
      g.lineStyle(4, cor, 1).beginPath().arc(s.x, s.y, raio - 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, s.feito / total)).strokePath();
    }
  }
}
