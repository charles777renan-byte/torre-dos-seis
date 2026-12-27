import { INIMIGOS } from '../dados/inimigos.js';
import { APAGAO, CABOS, MONTAGEM } from '../dados/inimigosDaOficina.js';
import { opcoes } from '../sistemas/opcoes.js';
import { TELA } from '../sistemas/tela.js';
import { tocar } from '../sistemas/som.js';

/** O que faz parte só da Oficina: a linha de montagem, as luzes que se apagam e os cabos que sobem. */
export const FAIXAS_DA_OFICINA = {
  montagem: ['Linha de montagem', 'Quebre a prensa: chove cristal e a fila para', 0xffd06a],
  apagao: ['As luzes se apagam', 'As torretas iluminam o caminho. Fuja do rosa', 0xffa050],
};
const BREU = 0.93; // por cima do chão e das esteiras, por baixo da lava, dos cristais e da horda
const TINTAS = [0xffffff, 0x9098b8, 0x434a68]; // perto de você, no fim da sua luz e fora dela
const TINTAS_FORTES = [0xffffff, 0xb8bed4, 0x7c84a4];
const MEIO_CLARO = [330, 190];
const OLHO = 0xffd08a; // o de quem não tem luz própria: dois pontinhos
const LENTES = 90; // as dos autômatos, acesas no escuro
const LADO_DO_BREU = [520, 380]; // metade do tamanho que aparece: cada ponto dele vale dois
const COLUNAS = 4;
const TRECHOS = Math.ceil(TELA.height / CABOS.trecho) + 2;
const CABO = [0, 1, 2, 3].map((i) => `cabo_${i}`); // o pulso sobe por eles
const PE = [0, 1, 2, 3].map((i) => `cabo_pe_${i}`); // a caixa de onde ele sai do chão

/** O escuro com um buraco de luz no meio, em três degraus. */
function pintarBreu(cena) {
  if (!cena.textures?.createCanvas || cena.textures.exists('breu')) return;
  const [l, a] = LADO_DO_BREU;
  const tela = cena.textures.createCanvas('breu', l, a);
  const c = tela.getContext();
  c.fillStyle = '#05060f';
  c.fillRect(0, 0, l, a);
  c.globalCompositeOperation = 'destination-out';
  for (const [raio, alfa] of [[74, 0.3], [59, 0.35], [44, 0.55], [30, 0.7]]) { c.globalAlpha = alfa; c.beginPath(); c.arc(l / 2, a / 2, raio, 0, Math.PI * 2); c.fill(); }
  tela.refresh();
}

export class MomentosDaOficina {
  constructor(momentos) {
    const { cena } = momentos;
    this.momentos = momentos;
    this.cena = cena;
    this.escuro = -1; // segundos desde que a luz caiu; -1 com ela acesa
    this.forca = 0; // de 0 a 1: quanto do escuro já chegou
    this.ligados = false; // os cabos, daqui até o fim do andar
    this.desde = 0;
    this.lugar = { x: 0, y: 0, ux: 0, uy: 1 };
    this.g = cena.add.graphics().setDepth(11.5); // os olhos: por cima da horda e por baixo das magias
    this.halo = cena.add.graphics().setDepth(BREU + 0.01);
    this.breu = null;
    this.lentes = null;
    this.acesas = 0;
    this.trechos = null;
    this.tinta = this.tinta.bind(this);
  }

  // A linha de montagem

  montagem() {
    const { prensas } = this.cena.horda;
    if (prensas.agora) return false;
    const p = this.acharLugar();
    if (!p || !prensas.erguer(p.x, p.y, p.ux, p.uy)) return false;
    this.momentos.avisar(FAIXAS_DA_OFICINA.montagem);
    return true;
  }

  /** Sobre uma esteira à vista, de preferência uma que corra na sua direção. Num andar sem esteiras, em chão seco, virada para você. */
  acharLugar() {
    const { esteiras, jogador, mare } = this.cena;
    const { perto, longe, voltas, raios, meia } = MONTAGEM;
    const q = this.lugar;
    let melhor = Infinity;
    for (let v = 0; v < voltas; v++) {
      const d = perto + ((longe - perto) * v) / (voltas - 1);
      for (let i = 0; i < raios; i++) {
        const a = (i / raios) * Math.PI * 2;
        let x = jogador.x + Math.cos(a) * d;
        let y = jogador.y + Math.sin(a) * d * 0.72; // a tela é mais larga que alta
        let ux; let uy;
        const p = esteiras?.perto?.(x, y);
        if (p) ({ x, y, ux, uy } = p);
        else if (Math.abs(x - jogador.x) > Math.abs(y - jogador.y)) { ux = x > jogador.x ? -1 : 1; uy = 0; } else { ux = 0; uy = y > jogador.y ? -1 : 1; }
        const dx = jogador.x - x;
        const dy = jogador.y - y;
        const ao = Math.hypot(dx, dy);
        if (ao < perto * 0.8 || Math.abs(dy) > 135 || !this.livre(x, y, ux, uy, meia, mare, esteiras)) continue;
        // Quanto a fila que sai dela passa longe de você; e, se ela corre para o outro lado, bem pior.
        const nota = Math.abs(dx * uy - dy * ux) + (dx * ux + dy * uy < 0 ? 400 : 0) + ao * 0.2;
        if (nota < melhor) { melhor = nota; Object.assign(q, { x, y, ux, uy }); }
      }
    }
    return melhor < Infinity ? q : null;
  }

  /** Nem ela nem a saída ficam na lava, e a saída segue pela mesma esteira. */
  livre(x, y, ux, uy, meia, mare, esteiras) {
    for (const d of [-meia, 0, meia, meia * 2]) {
      if (mare?.ativa && mare.vaiAlagar(x + ux * d, y + uy * d)) return false;
      if (d < 0 || !esteiras?.ativa) continue;
      const p = esteiras.em(x + ux * d, y + uy * d);
      if (!p || p.ux !== ux || p.uy !== uy) return false; // no cruzamento ela viraria
    }
    return true;
  }

  // O apagão

  apagao() {
    if (this.escuro >= 0) return false;
    const { cena } = this;
    this.escuro = 0;
    this.lentes ??= Array.from({ length: LENTES }, () => cena.add.image(0, 0, 'arte', 'automato_luz_0').setDepth(11.5).setVisible(false));
    cena.horda.escuro = this.tinta;
    cena.horda.torretas.cercar(Math.min(APAGAO.torretas, INIMIGOS.torreta.maximo));
    this.momentos.avisar(FAIXAS_DA_OFICINA.apagao);
    tocar('luzApaga');
    return true;
  }

  /** A força volta de uma vez, e a corda de todos os autômatos à vista acaba. É a hora de varrer a sala. */
  acender(comPremio = true) {
    if (this.escuro < 0) return;
    const { cena } = this;
    this.escuro = -1;
    this.forca = 0;
    cena.horda.escuro = null;
    this.breu?.setVisible(false);
    this.halo.clear();
    this.g.clear();
    this.apagarLentes(0);
    if (!comPremio) return;
    tocar('luzAcende');
    cena.horda.automatos.pararEmVolta(cena.jogador.x, cena.jogador.y, MEIO_CLARO[0], APAGAO.corda);
    cena.efeitos.tremer(1.4, 160);
  }

  /** No escuro, a cor de cada um da horda: inteira perto de você, um vulto longe. As torretas brilham. */
  tinta(e) {
    if (e.modulo === this.cena.horda.torretas) return TINTAS[0];
    const { jogador } = this.cena;
    const d = Math.hypot(e.x - jogador.x, e.y - jogador.y);
    return (opcoes.contraste === 2 ? TINTAS_FORTES : TINTAS)[this.forca < 0.5 || d < APAGAO.luz[0] ? 0 : d < APAGAO.luz[1] ? 1 : 2];
  }

  // Os cabos

  /** Daqui até o fim do andar, eles estão lá. */
  cabos() {
    if (this.ligados) return;
    this.ligados = true;
    this.desde = this.cena.estado.tempo;
    this.trechos ??= Array.from({ length: COLUNAS * TRECHOS }, () => this.cena.add.image(0, 0, 'arte', CABO[0]).setDepth(-4.5).setVisible(false));
  }

  // O que o andar chama

  avancar(dt) {
    if (this.escuro < 0) return;
    this.escuro += dt;
    const { dura, some, volta } = APAGAO;
    this.forca = Math.max(0, Math.min(1, this.escuro / some, (dura - this.escuro) / volta));
    if (this.escuro >= dura) this.acender();
  }

  /** O guardião chegou, ou a torre parou: a luz volta, e a prensa desmonta sozinha. Os cabos ficam. */
  parar() {
    this.acender(false);
    this.cena.horda?.prensas?.guardar();
  }

  limpar() {
    this.parar();
    this.ligados = false;
    if (this.trechos) for (const s of this.trechos) s.setVisible(false);
  }

  desenhar(tempo) {
    if (this.escuro >= 0) this.escurecer(tempo);
    if (this.ligados) this.subir(tempo);
  }

  escurecer(tempo) {
    const { cena, forca } = this;
    const { jogador, horda } = cena;
    pintarBreu(cena);
    this.breu ??= cena.add.image(0, 0, 'breu').setDepth(BREU).setScale(2);
    // A lâmpada falha uma vez antes de cair: devagar, para não ferir os olhos. Sem clarões, ela só abaixa.
    const falha = opcoes.claroes && this.escuro > 0.2 && this.escuro < 0.36 ? 0.35 : 1;
    this.breu.setPosition(Math.round(jogador.x), Math.round(jogador.y)).setAlpha((opcoes.contraste === 2 ? APAGAO.breuForte : APAGAO.breu) * forca * falha).setVisible(true);
    const g = this.g.clear();
    const halo = this.halo.clear();
    let n = 0;
    if (forca < 0.5) { this.apagarLentes(0); return; }
    const [lx, ly] = MEIO_CLARO;
    for (const e of horda.vivos) {
      if (!e.vivo || e.tipo.chefe || e.quadroFixo || Math.abs(e.x - jogador.x) > lx || Math.abs(e.y - jogador.y) > ly) continue;
      if (e.modulo === horda.torretas) { this.clarearTorreta(halo, e, tempo); continue; }
      if (e.modulo === horda.prensas) continue;
      const y = Math.round(e.y - 3 - e.sobe - e.altura);
      if (e.modulo === horda.automatos) {
        const quadro = n < LENTES && horda.automatos.luz(e);
        if (quadro) this.lentes[n++].setFrame(quadro).setPosition(Math.round(e.x), y).setScale(e.escala).setFlipX(e.sprite.flipX).setVisible(true);
        continue;
      }
      const lado = e.sprite.flipX ? -1 : 1;
      const x = Math.round(e.x) + lado * 2;
      g.fillStyle(OLHO, 0.9).fillRect(x, y - 2, 1, 2).fillRect(x + lado * 3, y - 2, 1, 2);
    }
    this.apagarLentes(n);
  }

  apagarLentes(n) {
    for (let i = n; i < this.acesas; i++) this.lentes[i].setVisible(false);
    this.acesas = n;
  }

  /** Um círculo de luz no chão em volta dela, que cresce enquanto ela carrega. */
  clarearTorreta(g, e, tempo) {
    const r = e.modo === 1 ? 34 + 14 * (1 - e.espera / e.tipo.tiro.aviso) : e.modo === 2 ? 56 : 30 + Math.sin(tempo * 4 + e.serie) * 2;
    g.fillStyle(0xff8a2a, 0.12).fillCircle(e.x, e.y + 4, r * 1.5).fillStyle(0xffb060, 0.16).fillCircle(e.x, e.y + 4, r);
  }

  /** Feixes que correm para o alto da tela, por baixo de tudo. Somem onde há canal ou esteira, como se passassem por dentro do chão. */
  subir(tempo) {
    const { cena, trechos } = this;
    const { mare, esteiras } = cena;
    const { scrollX, scrollY } = cena.cameras.main;
    const { entre, balanca, trecho } = CABOS;
    const primeira = Math.floor(scrollX / entre);
    const alto = Math.floor(scrollY / trecho);
    const aparece = Math.min(1, (tempo - this.desde) / 1.2);
    const quadro = Math.floor(tempo * CABOS.pulsa) & 3;
    let k = 0;
    for (let c = 0; c < COLUNAS; c++) {
      const i = primeira + c;
      const x = i * entre + 40 + ((((i * 53) % 7) + 7) % 7 / 7) * balanca; // cada feixe tem o seu lugar, sempre o mesmo
      let antes = false; // o trecho de baixo aparece?
      for (let j = TRECHOS - 1; j >= 0; j--) {
        const y = (alto + j) * trecho + trecho / 2;
        const s = trechos[k++];
        const some = (mare?.ativa && (mare.vaiAlagar(x, y - 20) || mare.vaiAlagar(x, y + 20) || mare.vaiAlagar(x, y))) || esteiras?.em(x, y - 20) || esteiras?.em(x, y + 20) || esteiras?.em(x, y);
        if (some) { s.setVisible(false); antes = false; continue; }
        s.setFrame((antes || j === TRECHOS - 1 ? CABO : PE)[quadro]).setPosition(Math.round(x), y).setAlpha(aparece).setVisible(true);
        antes = true;
      }
    }
  }
}
