import { Chefe } from './Chefe.js';
import { ATAQUES_DE_EVENTO } from '../dados/chefes.js';
import { EVENTOS } from '../dados/eventos.js';
import { PODERES } from '../dados/poderes.js';
import { COR } from '../arte/paleta.js';
import { nomesDaPose } from '../arte/chefes.js';
import { lugarDoVidro } from '../arte/espelho.js';
import { elementosDoReflexo } from '../sistemas/reflexo.js';
import { tocar } from '../sistemas/som.js';

const { PI, cos, sin, floor, min, max, hypot } = Math;
const TAU = PI * 2;
const VAO = 20; // as faixas começam fora do corpo dele, para não cobrir o vidro
const FRIO = 0x7cacff; // a cor de quem está do outro lado
const GELADO = 0xb4dcec; // o vidro, quando o golpe é dele mesmo
const PASSO_A_FRENTE = 15; // quanto a cópia sai do vidro ao golpear

/** O espelho que aprende: copia os elementos que mais feriram na partida e o evento do andar. */
export class Reflexo extends Chefe {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.elementos = elementosDoReflexo(cena.estado);
    this.agenda = []; // golpes que só miram depois: { falta, faz }
    this.rastro = []; // por onde você passou, do mais antigo ao mais novo
    if (!this.e) return;
    const magia = { aviso: nomesDaPose(this.id, 'magia_aviso'), golpe: nomesDaPose(this.id, 'magia') };
    for (const m of [...this.elementos, 'absorvido']) this.poses[m] = magia;
    this.brilho = cena.add.image(0, 0, 'arte', 'reflexo_brilho_magia_0').setVisible(false);
    this.copia = cena.add.image(0, 0, cena.folha, cena.quadro('parada_0')).setTint(FRIO).setVisible(false);
  }

  /** O corpo e os perigos ficam na cor de sempre: a do evento aparece só no vidro. */
  get corDoEvento() { return null; }

  convergencia(nome) {
    const nomes = this.elementos.map((e) => PODERES[e].elemento);
    const lista = nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0];
    return `Absorve o evento ${nome}${lista ? ` e copia ${lista}` : ''}`;
  }

  /** O ataque do evento entra em Chefe.atacar. */
  opcoes() { return [...super.opcoes(), ...this.elementos]; }

  medidas(id) {
    const { absorvido, magias } = this.dados;
    if (id !== 'absorvido') return magias[id] ?? this.dados[id] ?? this.dados.estilhacos;
    const n = { ...ATAQUES_DE_EVENTO[this.evento], ...absorvido[this.evento] };
    return { ...n, aviso: n.aviso * absorvido.folga };
  }

  /** Mira em você errando um pouco para um dos lados: assim sempre há uma saída mais perto que a outra. */
  alvo(erro = this.dados.erro) {
    const { e, cena: { jogador } } = this;
    const a = this.anguloDaHeroina();
    const l = erro * (0.6 + Math.random() * 0.4) * (Math.random() < 0.5 ? -1 : 1);
    const x = jogador.x - sin(a) * l;
    const y = jogador.y + cos(a) * l;
    return { x, y, angulo: Math.atan2(y - e.y, x - e.x), d: hypot(x - e.x, y - e.y) };
  }

  /** O mesmo erro para as formas que miram o centro exato, como as do evento: cada faixa escorrega de lado e os círculos vão juntos. */
  comErro(atacar) {
    const { jogador } = this.cena;
    const { x, y } = this.alvo(this.dados.erro * 1.6);
    this.erro = { x: x - jogador.x, y: y - jogador.y };
    atacar();
    this.erro = null;
  }

  perigo(p) {
    if (!this.erro) return super.perigo(p);
    let { x: dx, y: dy } = this.erro;
    if (p.forma === 'faixa') {
      const a = Math.atan2(p.y2 - p.y, p.x2 - p.x);
      const l = Math.random() < 0.5 ? -this.dados.erro : this.dados.erro;
      dx = -sin(a) * l;
      dy = cos(a) * l;
    }
    return super.perigo({ ...p, x: p.x + dx, y: p.y + dy, x2: p.x2 + dx, y2: p.y2 + dy });
  }

  livre() { return !this.agenda.length && this.limpo; }

  avancar(dt) {
    const { jogador } = this.cena;
    this.rastro.push({ x: jogador.x, y: jogador.y, t: this.relogio });
    while (this.rastro[0].t < this.relogio - this.dados.magias.tempo.lembra) this.rastro.shift();
    this.andamento.descanso = this.parteDaVida < this.dados.pressa.vida ? this.dados.pressa.descanso : 1;
    super.avancar(dt);
    if (this.chegando > 0) { this.agenda.length = 0; return; } // foi buscar você: o golpe que faltava se perde
    for (const a of this.agenda) a.falta -= dt;
    while (this.agenda[0]?.falta <= 0) this.agenda.shift().faz();
  }

  // Ataques do próprio vidro

  estilhacos() {
    this.leque(this.alvo().angulo);
    this.parar(this.dados.estilhacos.aviso + 0.45);
  }

  /** Extra da segunda volta: o segundo leque cai no meio dos vãos do primeiro. */
  cruzado() {
    const n = this.dados.estilhacos;
    const { intervalo } = this.dados.cruzado;
    const a = this.alvo().angulo;
    this.leque(a);
    this.leque(a + n.abertura / (n.quantidade - 1), intervalo);
    this.parar(n.aviso + intervalo + 0.4);
  }

  leque(angulo, atraso = 0) {
    const n = this.dados.estilhacos;
    for (let i = 0; i < n.quantidade; i++) this.risco(angulo + (i / (n.quantidade - 1) - 0.5) * 2 * n.abertura, n, atraso);
  }

  /** Uma faixa presa ao espelho. */
  risco(angulo, n, atraso = 0) {
    const { x, y } = this.e;
    this.perigo({ forma: 'faixa', x: x + cos(angulo) * VAO, y: y + sin(angulo) * VAO, x2: x + cos(angulo) * n.comprimento, y2: y + sin(angulo) * n.comprimento, largura: n.largura, aviso: n.aviso, atraso, dano: n.dano });
  }

  circulo(x, y, n, resto = {}) { return this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, dano: n.dano, ...resto }); }

  // Um método por elemento copiado

  /** Explosões que caminham do espelho até você. */
  fogo() {
    const { e, cena: { efeitos } } = this;
    const n = this.medidas('fogo');
    const { x, y } = this.alvo();
    for (let i = 1; i <= n.quantidade; i++) {
      const f = i / n.quantidade;
      this.circulo(e.x + (x - e.x) * f, e.y + (y - e.y) * f, n, { atraso: (i - 1) * n.intervalo, aoDisparar: (p) => { efeitos.pedacos.explode(6, p.x, p.y); efeitos.tremer(1.5, 90); } });
    }
    this.parar(n.aviso + n.quantidade * n.intervalo + 0.2);
  }

  gelo() {
    const n = this.medidas('gelo');
    const giro = Math.random() * TAU;
    for (let i = 0; i < n.quantidade; i++) this.risco(giro + (i / n.quantidade) * TAU, n);
    this.parar(n.aviso + 0.4);
  }

  /** Três traços, cada um mirado só quando aparece. */
  raio() {
    const n = this.medidas('raio');
    this.zigueZague(n);
    for (let i = 1; i < n.quantidade; i++) this.agenda.push({ falta: i * n.intervalo, faz: () => this.zigueZague(n) });
    this.parar(n.aviso + (n.quantidade - 1) * n.intervalo + 0.3);
  }

  zigueZague(n) {
    const { e, cena: { efeitos } } = this;
    const { angulo: a, d } = this.alvo(n.desvio);
    const lado = Math.random() < 0.5 ? n.dobra : -n.dobra;
    const fim = d + n.sobra;
    const dobras = Math.round((fim - VAO) / n.trecho);
    const pontos = Array.from({ length: dobras + 1 }, (_, i) => [VAO + (i / dobras) * (fim - VAO), i ? (i % 2 ? lado : -lado) : 0]).map(([c, l]) => [e.x + cos(a) * c - sin(a) * l, e.y + sin(a) * c + cos(a) * l]);
    for (let i = 1; i < pontos.length; i++) {
      const [[x, y], [x2, y2]] = [pontos[i - 1], pontos[i]];
      this.perigo({ forma: 'faixa', x, y, x2, y2, largura: n.largura, aviso: n.aviso, dano: n.dano, aoDisparar: () => efeitos.raio(x, y, x2, y2, COR.perigo, 0.2) });
    }
  }

  vento() {
    const { x, y } = this.e;
    const n = this.medidas('vento');
    const a = this.alvo().angulo;
    for (const angulo of [a, a + PI]) this.perigo({ forma: 'leque', x, y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, dano: n.dano });
    this.parar(n.aviso + 0.4);
  }

  /** Um cerco com uma abertura; depois o meio também cai. */
  sombra() {
    const { efeitos } = this.cena;
    const { x, y } = this.alvo();
    const n = this.medidas('sombra');
    const giro = Math.random() * TAU;
    for (let i = 0; i < n.quantidade; i++) {
      const a = giro + (i / n.lugares) * TAU;
      this.circulo(x + cos(a) * n.distancia, y + sin(a) * n.distancia, n, { aoDisparar: (p) => efeitos.sombras.explode(3, p.x, p.y) });
    }
    this.circulo(x, y, n, { raio: n.raioDoCentro, atraso: n.centro, aoDisparar: () => efeitos.sombras.explode(12, x, y) });
    this.parar(n.aviso + n.centro + 0.3);
  }

  /** Uma faixa larga em você e outra atravessada: sobram os quatro cantos. */
  luz() {
    const { x, y } = this.cena.jogador;
    const n = this.medidas('luz');
    const angulo = this.anguloDaHeroina() + PI / 8; // um pouco torta, para não atravessar o vidro
    this.comErro(() => [0, PI / 2].forEach((quarto, i) => {
      const a = angulo + quarto;
      const cx = (cos(a) * n.comprimento) / 2;
      const cy = (sin(a) * n.comprimento) / 2;
      this.perigo({ forma: 'faixa', x: x - cx, y: y - cy, x2: x + cx, y2: y + cy, largura: n.largura, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano });
    }));
    this.parar(n.aviso + n.intervalo + 0.3);
  }

  /** Duas fileiras de colunas abrem um corredor até você. No fim, o corredor também desaba. */
  terra() {
    const { e, cena: { efeitos } } = this;
    const n = this.medidas('terra');
    const { angulo: a, d } = this.alvo();
    const passo = max(n.raio * 1.5, (d + 30) / n.quantidade);
    const coluna = (c, l, atraso) => this.circulo(e.x + cos(a) * c - sin(a) * l, e.y + sin(a) * c + cos(a) * l, n, { atraso, aoDisparar: (p) => { efeitos.pedacos.explode(4, p.x, p.y); efeitos.tremer(1.5, 90); } });
    const fim = (n.quantidade - 1) * n.intervalo + n.fecha;
    for (let i = 0; i < n.quantidade; i++) {
      for (const lado of [-1, 1]) coluna((i + 1) * passo, lado * n.corredor, i * n.intervalo);
      coluna((i + 1) * passo, 0, fim + i * n.intervalo);
    }
    this.parar(n.aviso + fim + n.quantidade * n.intervalo);
  }

  agua() {
    const { x, y } = this.e;
    const n = this.medidas('agua');
    this.circulo(x, y, n);
    this.perigo({
      forma: 'anel', x, y, r0: 10, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha, aviso: n.aviso, dano: n.dano,
      angulo: this.anguloDaHeroina() + (Math.random() * 2 - 1) * n.desvio, ativo: (n.alcance - 10) / n.velocidade,
    });
    this.parar(n.aviso + 0.6);
  }

  sangue() {
    const n = this.medidas('sangue');
    this.circulo(this.e.x, this.e.y, n, { aoDisparar: () => this.cena.efeitos.tremer(3, 200) });
    this.parar(n.aviso + 0.4);
  }

  /** O chão repete o seu caminho, na mesma ordem. */
  tempo() {
    const n = this.medidas('tempo');
    const { rastro } = this;
    for (let i = 0; i < n.quantidade; i++) {
      const p = rastro[floor((i / (n.quantidade - 1)) * (rastro.length - 1))] ?? this.cena.jogador;
      this.circulo(p.x, p.y, n, { atraso: i * n.intervalo });
    }
    this.parar(n.aviso + n.quantidade * n.intervalo + 0.2);
  }

  /** O evento do andar. Na Nevasca, um floco de seis braços no lugar dos projéteis, porque eles demorariam a sumir. */
  absorvido() {
    const { folga } = this.dados.absorvido;
    if (this.evento !== 'nevasca') {
      this.andamento.aviso = folga;
      this.comErro(() => super.absorvido());
      this.andamento.aviso = 1;
      return;
    }
    const { x, y } = this.e;
    const n = this.medidas('absorvido');
    const giro = Math.random() * TAU;
    for (let i = 0; i < n.bracos; i++) {
      const a = giro + (i / n.bracos) * TAU;
      this.risco(a, n);
      for (const lado of [-PI / 3, PI / 3]) {
        const o = { x: x + cos(a) * n.galhoEm, y: y + sin(a) * n.galhoEm };
        this.perigo({ forma: 'faixa', ...o, x2: o.x + cos(a + lado) * n.galho, y2: o.y + sin(a + lado) * n.galho, largura: n.largura * 0.7, aviso: n.aviso, dano: n.dano });
      }
    }
    this.parar(n.aviso + 0.4);
  }

  // O que se vê no vidro

  corDoGolpe() {
    const id = this.ultimo;
    return id === 'absorvido' ? EVENTOS[this.evento].cor : PODERES[id]?.cor ?? GELADO;
  }

  desenhar() {
    const { e, copia, brilho } = this;
    if (!copia) return;
    const vidro = lugarDoVidro(e.quadro);
    const aqui = e.vivo && this.chegando <= 0 && vidro;
    const golpeando = aqui && this.ocupado > 0 && Boolean(e.quadroFixo); // o corpo entra na pose um quadro depois de o golpe começar
    copia.setVisible(Boolean(aqui));
    brilho.setVisible(Boolean(golpeando));
    if (!aqui) return;
    const { sprite: s } = e;
    const aviso = max(0.7, this.medidas(this.ultimo)?.aviso ?? 0.8);
    const t = this.tempoDePose - aviso;
    const saiu = golpeando && t >= 0;
    const { jogador } = this.cena;
    const lado = s.flipX ? -1 : 1;
    // O brilho enche durante o aviso, estoura no golpe e fica aceso enquanto ainda houver o que cair.
    if (golpeando) {
      const forca = t < 0 ? 0.4 + 0.45 * (1 + t / aviso) + 0.08 * sin(this.tempoDePose * 18) : max(0.45, 1 - t * 2);
      brilho.setFrame(e.quadro.replace('reflexo_', 'reflexo_brilho_')).setPosition(s.x, s.y).setFlipX(s.flipX).setTint(this.corDoGolpe()).setAlpha(min(1, forca)).setDepth(s.depth + 1e-4);
    }
    const olhaEsquerda = saiu ? s.flipX : jogador.olhar > 0; // parado, ele olha para o lado contrário ao seu
    const x = Math.round(s.x + vidro.x * lado + (olhaEsquerda ? 1 : -1) + (saiu ? PASSO_A_FRENTE * lado : 0));
    copia.setFrame(this.cena.quadro(this.poseDaCopia(golpeando, t))).setPosition(x, Math.round(s.y + vidro.y - 16 + (saiu ? 3 : 0))).setFlipX(olhaEsquerda).setDepth(s.depth + 2e-4);
    if (saiu) copia.setCrop();
    else {
      // Só o que cabe no vidro aparece. O recorte vale na tela, então desfaz o deslocamento da cópia.
      const meia = 16 * vidro.l;
      const meio = 38 + s.x + vidro.x * lado - x;
      copia.setCrop(olhaEsquerda ? 76 - meio - meia : meio - meia, 0, meia * 2, 53);
    }
  }

  poseDaCopia(golpeando, t) {
    const { relogio, cena: { jogador } } = this;
    if (!golpeando) return jogador.parada ? `parada_${floor(relogio * 6) % 6}` : `corre_${floor(jogador.passos) % 8}`;
    if (t < 0) return `carga_${floor(relogio * 9) % 4}`;
    if (this.dados[this.ultimo] && this.ultimo !== 'absorvido') return ['desce_0', 'desce_1', 'corte_1'][min(2, floor(t / 0.06))];
    return `magia_${min(3, floor(t / 0.08))}`;
  }

  cair() {
    this.agenda.length = 0;
    this.copia?.destroy();
    this.brilho?.destroy();
    this.copia = this.brilho = null;
    super.cair();
    this.cena.efeitos.pedacos.explode(24, this.e.x, this.e.y);
  }
}
