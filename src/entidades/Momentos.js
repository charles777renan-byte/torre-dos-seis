import { INIMIGOS } from '../dados/inimigos.js';
import { pontoDeSurgimento } from '../sistemas/surgimento.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { danoDaTorre } from '../sistemas/torre.js';
import { tocar } from '../sistemas/som.js';
import { MomentosDoForte } from './MomentosDoForte.js';
import { Ninho } from './Ninho.js';
import { MomentosDoRio } from './MomentosDoRio.js';
import { MomentosDasMinas } from './MomentosDasMinas.js';
import { MomentosDaOficina } from './MomentosDaOficina.js';
import { MomentosDoVulcao } from './MomentosDoVulcao.js';

const ATRASADO = 6; // segundos: um momento que passou há mais que isto se perde, em vez de cair junto com outro
const INSISTE = 8; // quanto um momento que não coube agora fica tentando
const VEIO = { cristais: 8, passo: 26, amplitude: 34, comeca: 54, barra: 0.1, cada: 0.07 };
const FILA = { passo: 22, longe: 330, pontos: 40 };
const CARDUME = { passo: 44, casas: 13, vazias: 2, cada: 0.1, inclina: 0.35 };
const SOMBRA = {
  largura: 56, comprimento: 640, aviso: 1.4, ativo: 0.35, dano: 12, parte: 0.4, inclina: 0.45, folga: 2.6,
  causa: { nome: 'Sombra da Serpente', artigo: 'a' },
};
const QUIETUDE = { escuro: 0.35, ronca: 3 };
const LICAO = 2.2; // vida a mais do primeiro de cada tipo: ele precisa durar o bastante para mostrar o que faz
const ESTREIA = { prazo: 12, vezes: 20, passo: 1.6 }; // quem estreia com faixa: até o gesto dele, ou até este tempo na tela, a vida e o broquel voltam a tantas vezes o normal, e ele vem mais depressa
const GRAOS = 26; // poeira que cai do teto
const FAIXAS = {
  trio: ['Alcateia', 'Eles fecham os lados: mude de rumo no uivo', 0xb8d4e8],
  cardume: ['Cardume', 'Os saltos vêm em fila. Ache o vão', 0x8fe4ff],
  sombra: ['Um vulto sob o gelo', 'Atraia a horda para a rachadura', 0x7ad8e8],
};

/** O que cada andar guarda para uma hora certa: cristais em fila, a primeira alcateia, o cardume, a sombra e a quietude. */
export class Momentos {
  constructor(cena) {
    this.cena = cena;
    this.lista = [];
    this.proximo = 0;
    this.quieto = false; // a música baixa e a torre espera o guardião
    this.pendente = null; // o que não coube e ainda tenta
    this.tenta = 0;
    this.fio = Array.from({ length: VEIO.cristais }, () => ({ x: 0, y: 0 })); // cristais que ainda vão aparecer, um a um
    this.postos = VEIO.cristais;
    this.semFio = 0;
    this.passagens = 0;
    this.semSombra = 0;
    this.intervalo = 0;
    this.nado = { x: 0, y: 0, angulo: 0, t: -1 };
    // O fundo do lago é quase tão escuro quanto ela: uma cópia maior e clara, por baixo, acende o contorno.
    this.contorno = cena.add.image(0, 0, 'sombra_serpente').setDepth(-8.75).setScale(1.05, 1.22).setTint(0x7ad8e8).setTintMode(Phaser.TintModes.FILL).setVisible(false);
    this.vulto = cena.add.image(0, 0, 'sombra_serpente').setDepth(-8.7).setVisible(false);
    this.poeira = cena.add.graphics().setDepth(21);
    this.ronco = 0;
    this.calma = null;
    this.livre = true;
    this.estreia = { e: null, serie: 0, falta: 0 };
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.elite && !e.tipo.chefe) this.alvos.push(e); };
    this.passar = this.passar.bind(this);
    this.doForte = new MomentosDoForte(this);
    this.doNinho = new Ninho(this);
    this.doRio = new MomentosDoRio(this);
    this.dasMinas = new MomentosDasMinas(this);
    this.daOficina = new MomentosDaOficina(this);
    this.doVulcao = new MomentosDoVulcao(this);
  }

  /** O Mundo chama isto enquanto ainda está nascendo: aqui não se pode ler cena.mundo. */
  entrarNoAndar(andar) {
    this.limpar();
    this.doNinho.entrarNoAndar(andar);
    this.lista = (andar.momentos ?? []).filter((m) => m.tipo !== 'ninho').sort((a, b) => a.em - b.em);
    this.proximo = 0;
  }

  /** Leva o relógio para um segundo do andar: o que viria antes não acontece. A quietude é um estado, então vale desde já. */
  pular(segundo) {
    this.proximo = 0;
    this.parar();
    this.sumir();
    this.doForte.limpar();
    this.doNinho.limpar();
    this.doRio.limpar();
    this.dasMinas.limpar();
    this.daOficina.limpar();
    this.doVulcao.limpar();
    this.acalmar(null);
    if (this.cena.buracos) this.cena.buracos.fechado = false; // voltar no tempo abre os buracos outra vez
    while (this.lista[this.proximo]?.em < segundo) {
      const m = this.lista[this.proximo++];
      if (m.tipo === 'quietude') this.acalmar(m); else if (m.tipo === 'cabos') this.cabos();
    }
  }

  /** Nada mais começa. A quietude continua, e a sombra que já está passando termina de passar, porque o aviso dela está no chão. */
  parar() {
    this.pendente = null;
    this.postos = VEIO.cristais;
    this.passagens = 0;
    this.soltarEstreia();
    this.doForte.parar();
    this.doNinho.parar();
    this.doRio.parar();
    this.dasMinas.parar();
    this.daOficina.parar();
    this.doVulcao.parar();
  }

  sumir() {
    this.nado.t = -1;
    this.vulto.setVisible(false);
    this.contorno.setVisible(false);
  }

  limpar() {
    this.parar();
    this.sumir();
    this.doForte.limpar();
    this.doNinho.limpar();
    this.doRio.limpar();
    this.dasMinas.limpar();
    this.daOficina.limpar();
    this.doVulcao.limpar();
    this.acalmar(null);
    this.lista = [];
    this.proximo = 0;
  }

  avancar(dt) {
    const { cena } = this;
    const { mundo, estado } = cena;
    if (this.nado.t >= 0) this.nadar(dt);
    this.doForte.avancar(dt);
    this.doNinho.avancar(dt);
    this.doRio.avancar(dt);
    this.dasMinas.avancar(dt);
    this.daOficina.avancar(dt);
    this.doVulcao.avancar(dt);
    if (this.estreia.e) this.segurarEstreia(dt);
    if (mundo.chefes.length || mundo.vencido) {
      if (this.calma) this.acalmar(null);
      this.parar();
      return;
    }
    const livre = !cena.teste?.semSurgir;
    while (this.lista[this.proximo]?.em <= estado.noAndar) {
      const m = this.lista[this.proximo++];
      if (m.tipo === 'quietude') this.acalmar(m);
      else if (m.tipo === 'cabos') this.cabos(); // também para quem voltou ao andar no meio dele
      else if (livre && estado.noAndar - m.em <= ATRASADO) this.agir(m);
    }
    // A torre parou: o que estava em curso para junto. O que a sala de testes pedir depois disso acontece.
    if (!livre && this.livre) this.parar();
    this.livre = livre;
    if (this.pendente) this.insistir(dt);
    if (this.postos < VEIO.cristais) this.soltarFio(dt);
    if (this.passagens > 0 && (this.semSombra -= dt) <= 0) this.assombrar();
    if (this.calma?.ronco && (this.ronco -= dt) <= 0) this.roncar();
  }

  agir(m) {
    if (this[m.tipo]?.(m) === false) { this.pendente = m; this.falta = INSISTE; this.tenta = 0; }
  }

  insistir(dt) {
    if ((this.falta -= dt) <= 0) { this.pendente = null; return; }
    if ((this.tenta -= dt) > 0) return;
    this.tenta = 0.3;
    if (this[this.pendente.tipo](this.pendente) !== false) this.pendente = null;
  }

  avisar([titulo, texto, cor]) { this.cena.mundo.avisar(titulo, texto, cor, 3); }

  get dano() { return danoDaTorre(this.cena.estado); }

  /** Cristais em fila: mostram um caminho bom sobre o gelo. */
  veio({ forma, dica }) {
    const { chao, jogador } = this.cena;
    const linha = forma === 's' ? [] : chao?.linhaDeGelo(jogador.x, jogador.y, VEIO.cristais, VEIO.passo) ?? [];
    if (linha.length < VEIO.cristais) this.curvaEmS();
    else linha.forEach((p, i) => { this.fio[i].x = p.x; this.fio[i].y = p.y; });
    this.postos = 0;
    this.semFio = 0;
    if (dica) this.cena.dicas?.mostrar(dica);
  }

  /** Um S à sua frente, para onde houver mais gelo. */
  curvaEmS() {
    const { chao, jogador } = this.cena;
    const base = jogador.dir.x || jogador.dir.y ? Math.atan2(jogador.dir.y, jogador.dir.x) : 0;
    let melhor = -1;
    let rumo = base;
    for (let i = 0; i < 8; i++) {
      const a = base + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * (Math.PI / 4);
      let gelo = 0;
      for (let k = 0; k < 6; k++) if (chao?.em(jogador.x + Math.cos(a) * (60 + k * 32), jogador.y + Math.sin(a) * (60 + k * 32)) === 'gelo') gelo++;
      if (gelo > melhor) { melhor = gelo; rumo = a; }
    }
    this.fio.forEach((p, i) => {
      const frente = VEIO.comeca + i * VEIO.passo * 0.8;
      const lado = VEIO.amplitude * Math.sin((i / (VEIO.cristais - 1)) * Math.PI * 2);
      p.x = jogador.x + Math.cos(rumo) * frente - Math.sin(rumo) * lado;
      p.y = jogador.y + Math.sin(rumo) * frente + Math.cos(rumo) * lado;
    });
  }

  /** Um cristal de cada vez, para o olho seguir o caminho. */
  soltarFio(dt) {
    if ((this.semFio -= dt) > 0) return;
    this.semFio = VEIO.cada;
    const { cena } = this;
    const p = this.fio[this.postos++];
    cena.energia.soltar(p.x, p.y, (VEIO.barra * manaDoNivel(cena.estado)) / VEIO.cristais);
    cena.efeitos.fagulhas?.('gelo', 2, p.x, p.y, 45);
  }

  /** Uma fila que vem pelo trilho, de fora da tela até você: os primeiros pinos. */
  fila({ id, quantos }) {
    const { cena } = this;
    const { x, y } = cena.jogador;
    const linha = cena.chao?.linhaDeGelo(x, y, FILA.pontos, FILA.passo) ?? [];
    let de = linha.findIndex((p) => Math.abs(p.x - x) > FILA.longe || Math.abs(p.y - y) > 200);
    const reta = de < 0 || linha.length - de < quantos ? pontoDeSurgimento(x, y, 0, 0) : null;
    if (reta && INIMIGOS[id].eixos) Object.assign(reta, cena.horda.automatos.deOnde(x, y)); // eles só andam reto: vêm pela sua rua
    if (reta) de = 0;
    const d = reta ? Math.hypot(reta.x - x, reta.y - y) : 1;
    for (let i = 0; i < quantos; i++) {
      const p = reta ? { x: reta.x + ((reta.x - x) / d) * i * FILA.passo, y: reta.y + ((reta.y - y) / d) * i * FILA.passo } : linha[de + i];
      const e = cena.surgir(id, 1, p);
      if (!e) return;
      e.velocidade = INIMIGOS[id].velocidade; // todos no mesmo passo, para a fila não se desmanchar
    }
  }

  trio({ elite = false, faixa = false }) {
    const { cena } = this;
    if (!cena.horda.cabe('lobo')) return false;
    const { x, y, dir } = cena.jogador;
    cena.surgirGrupo('lobo', faixa ? LICAO : 1, pontoDeSurgimento(x, y, dir.x, dir.y), elite);
    if (faixa) this.avisar(FAIXAS.trio);
  }

  /** Um só, para mostrar o que faz: com mais vida ou, se vem com a faixa da ficha dele, de pé até fazer o gesto. "com" traz comuns já feridos em volta. */
  solo({ id, faixa = false, com = 0 }) {
    const { cena } = this;
    if (INIMIGOS[id].buraco) return cena.buracos.pedir(id);
    const e = cena.horda.cabe(id) && cena.surgir(id, faixa ? 1 : LICAO);
    if (!e) return false;
    for (let i = 0; i < com; i++) {
      const a = (i / com) * Math.PI * 2;
      const o = cena.surgir(cena.mundo.andar.massa, 1, { x: e.x + Math.cos(a) * 40, y: e.y + Math.sin(a) * 40 });
      if (o) o.vida *= 0.5;
    }
    if (faixa) {
      this.avisar(INIMIGOS[id].faixa);
      this.soltarEstreia();
      Object.assign(this.estreia, { e, serie: e.serie, falta: ESTREIA.prazo });
      Object.assign(e, { estreia: true, firmeza: 1 });
      e.velocidade *= ESTREIA.passo;
      this.encher(e, ESTREIA.vezes);
    }
    return true;
  }

  /** Só a faixa de quem já está por toda parte: o gesto dele é cair, e um de pé não o mostraria. */
  faixa({ id }) { this.avisar(INIMIGOS[id].faixa); }

  /** A faixa diz o que ele faz: nada o derruba, o prende nem o empurra antes de ele fazer uma vez. O tempo só conta com ele na tela. */
  segurarEstreia(dt) {
    const { estreia, estreia: { e }, cena: { jogador } } = this;
    if (e.vivo && e.serie === estreia.serie && e.modo !== e.tipo.mostra) {
      if (Math.abs(e.x - jogador.x) < 320 && Math.abs(e.y - jogador.y) < 180) estreia.falta -= dt;
      if (estreia.falta > 0) { this.encher(e, ESTREIA.vezes); return; }
    }
    this.soltarEstreia();
  }

  encher(e, vezes) {
    e.vida = e.vidaMax * vezes;
    if (e.broquel > 0) e.broquel = e.broquelMax * vezes;
  }

  /** Daqui em diante ele é um comum, com a vida inteira. */
  soltarEstreia() {
    const { e, serie } = this.estreia;
    this.estreia.e = null;
    if (!e?.vivo || e.serie !== serie) return;
    this.encher(e, 1);
    Object.assign(e, { estreia: false, firmeza: e.quebrado && e.tipo.rebites ? e.tipo.rebites.solto : e.tipo.firmeza }); // sem o escudo, o Cavaleiro de Cinza é leve
    e.velocidade /= ESTREIA.passo; // dividir, e não repor: a sombra no alto também mexe no passo
  }

  // As cenas de cada andar moram em módulos próprios.
  fileira(m) { return this.doForte.fileira(m); }

  passos(m) { return this.doForte.passos(m); }

  muralha(m) { return this.doForte.muralha(m); }

  voo(m) { return this.doNinho.voo(m); }

  ritual(m) { return this.doNinho.ritual(m); }

  vazante(m) { return this.doRio.vazante(m); }

  cerca(m) { return this.doRio.cerca(m); }

  vagonete(m) { return this.dasMinas.vagonete(m); }

  trem(m) { return this.dasMinas.trem(m); }

  montinhos(m) { return this.dasMinas.montinhos(m); }

  montagem(m) { return this.daOficina.montagem(m); }

  apagao(m) { return this.daOficina.apagao(m); }

  cabos(m) { return this.daOficina.cabos(m); }

  rastilho(m) { return this.doVulcao.rastilho(m); }

  ponte(m) { return this.doVulcao.ponte(m); }

  ilha(m) { return this.doVulcao.ilha(m); }

  /** Uma linha de saltos que cruza você, de ponta a ponta, com um vão. */
  cardume() {
    const { cena } = this;
    const { x, y } = cena.jogador;
    const a = (Math.random() * 2 - 1) * CARDUME.inclina + (Math.random() < 0.5 ? Math.PI : 0);
    const meio = (CARDUME.casas - 1) / 2;
    // O vão nunca é a sua casa, mas fica perto: a duas ou três delas.
    const vao = Math.random() < 0.5 ? meio - 3 - Math.floor(Math.random() * 2) : meio + 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < CARDUME.casas; i++) {
      if (i >= vao && i < vao + CARDUME.vazias) continue;
      const d = (i - meio) * CARDUME.passo;
      const px = x + Math.cos(a) * d;
      const py = y + Math.sin(a) * d;
      if (cena.chao?.em(px, py) === 'gelo') cena.buracos.abrir(px, py, i * CARDUME.cada, 'peixe', 1, true);
    }
    this.avisar(FAIXAS.cardume);
  }

  sombra({ vezes, intervalo }) {
    this.passagens = vezes;
    this.intervalo = intervalo;
    this.semSombra = SOMBRA.folga; // a faixa aparece antes da primeira
    this.avisar(FAIXAS.sombra);
  }

  /** A Serpente nada por baixo de onde você está, e o gelo racha atrás dela. */
  assombrar() {
    const { cena, nado } = this;
    this.passagens--;
    this.semSombra = this.intervalo;
    const { x, y } = cena.jogador;
    const a = (Math.random() * 2 - 1) * SOMBRA.inclina + (Math.random() < 0.5 ? Math.PI : 0);
    const cx = (Math.cos(a) * SOMBRA.comprimento) / 2;
    const cy = (Math.sin(a) * SOMBRA.comprimento) / 2;
    Object.assign(nado, { x, y, angulo: a, t: 0 });
    cena.perigos.criar({ forma: 'faixa', x: x - cx, y: y - cy, x2: x + cx, y2: y + cy, largura: SOMBRA.largura, aviso: SOMBRA.aviso, ativo: SOMBRA.ativo, dano: SOMBRA.dano * this.dano, causa: SOMBRA.causa, aoDisparar: this.passar });
    tocar('sombraPassa', nado);
  }

  passar(p) {
    const { cena, alvos } = this;
    alvos.length = 0;
    cena.horda.naFaixa(p.x, p.y, p.x2, p.y2, p.largura, this.guardarAlvo);
    for (const e of alvos) cena.danificar(e, e.vidaMax * SOMBRA.parte, 'lago', e.x, e.y, 0, true);
    for (let i = 0; i < 12; i++) cena.efeitos.fagulhas?.('gelo', 2, p.x + ((p.x2 - p.x) * (i + 0.5)) / 12, p.y + ((p.y2 - p.y) * (i + 0.5)) / 12);
    for (let i = 0; i < 6; i++) cena.efeitos.marcar?.('gelo', p.x + ((p.x2 - p.x) * (i + 0.5)) / 6, p.y + ((p.y2 - p.y) * (i + 0.5)) / 6, 18); // o gelo fica riscado
    cena.efeitos.tremer(2.5, 200);
  }

  nadar(dt) {
    const { nado } = this;
    nado.t += dt;
    if (nado.t >= SOMBRA.aviso + SOMBRA.ativo) this.sumir();
  }

  /** Antes do guardião, a torre se cala. null desfaz. */
  acalmar(m) {
    const { chao, buracos } = this.cena;
    if (!m && !this.calma) return;
    this.calma = m;
    this.quieto = Boolean(m);
    this.ronco = 0.6;
    chao?.escurecer(m ? QUIETUDE.escuro : 0);
    if (m?.fecha) buracos?.fechar();
    if (!m) this.poeira.clear();
  }

  roncar() {
    const { cena } = this;
    this.ronco = QUIETUDE.ronca;
    if (this.calma.ronco === 'passos') tocar('passoLonge'); else tocar('roncoUrso');
    cena.efeitos.tremer(1.2, 450);
  }

  desenhar(tempo) {
    this.doForte.desenhar(tempo);
    this.doNinho.desenhar(tempo);
    this.doRio.desenhar(tempo);
    this.dasMinas.desenhar(tempo);
    this.daOficina.desenhar(tempo);
    if (this.nado.t >= 0) {
      const { x, y, angulo, t } = this.nado;
      const p = t / (SOMBRA.aviso + SOMBRA.ativo);
      const d = (p - 0.5) * (SOMBRA.comprimento + 200);
      const vx = Math.round(x + Math.cos(angulo) * d);
      const vy = Math.round(y + Math.sin(angulo) * d);
      const alfa = Math.min(1, p * 6, (1 - p) * 6);
      this.contorno.setPosition(vx, vy).setRotation(angulo).setAlpha(alfa * (0.6 + 0.15 * Math.sin(tempo * 9))).setVisible(true);
      this.vulto.setPosition(vx, vy).setRotation(angulo).setAlpha(alfa).setVisible(true);
    }
    if (this.calma?.poeira) this.empoeirar(tempo);
  }

  /** Grãos que caem do teto e somem ao tocar o chão. Cada um repete a sua queda num lugar novo. */
  empoeirar(tempo) {
    const g = this.poeira.clear();
    const { scrollX, scrollY } = this.cena.cameras.main;
    for (let i = 0; i < GRAOS; i++) {
      const volta = tempo * (0.55 + (i % 5) * 0.09) + i * 0.37;
      const n = Math.floor(volta);
      const p = volta - n;
      const sx = ((i * 97 + n * 211) % 640 + 640) % 640;
      const sy = ((i * 53 + n * 137) % 300 + 300) % 300 + 40;
      const x = Math.round(scrollX + sx + Math.sin(p * 6 + i) * 3);
      const y = Math.round(scrollY + sy - (1 - p) * (1 - p * 0.3) * 90);
      g.fillStyle(i % 3 ? 0xb4c4dc : 0xe4eefc, Math.min(0.75, p * 4, (1 - p) * 5)).fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 2 : 3);
    }
  }
}
