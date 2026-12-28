import { sortearCartas, sortearNaBigorna, sortearIniciais, sortearTracos, sortearEmblemas, aplicarCarta, levarRecusada, banirCarta, dadosDoPoder, dicaDeFusao } from './cartas.js';
import { gastarSorteio, sortearDeNovo } from './plano.js';
import { ELEMENTOS } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { especiaisDe } from '../dados/especiais.js';
import { criarEspecial } from '../especiais/index.js';
import { sortearReliquias, guardarReliquia, cheia } from './reliquias.js';
import { aceitarPacto, sortearPactos } from './pactos.js';
import { emblemasDevidos, aprenderEmblema } from './emblemas.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { nivelAoAprender, sortearTecnicas, tecnicasDevidas } from './tecnicas.js';
import { caminhosDevidos, cartasDoCaminho } from './caminhos.js';
import { tracosDevidos } from './tracos.js';
import { ganharEnergia, manaDoNivel } from './niveis.js';
import { LIMITE_INIMIGOS } from '../dados/inimigos.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { EVENTOS } from '../dados/eventos.js';
import { pronto } from './despertar.js';
import { tocaPerigo, fimDoPerigo } from './perigo.js';
import { aoTeclar } from './teclado.js';
import { texto } from '../cenas/ui.js';
import { passoNoFirme, passoNoGelo } from './gelo.js';
import { distanciaAoSegmento } from './geometria.js';
import { lavaDaqui, quandoSobe } from './saidaSeca.js';

export const TESTE = new URLSearchParams(window.location.search).has('teste');

const DURACAO_MEDICAO = 60;
const PENSAR = { distraido: 0.35, atento: 0.12 }; // segundos entre duas decisões do robô; o cuidadoso decide a cada quadro
const REACAO = 0.2; // o atento ainda demora isto para mexer o corpo, como uma pessoa
const INSTANTES = [0.03, 0.07, 0.12, 0.3, 0.55, 0.85]; // quando o robô imagina onde vai estar
const PASSO_DA_IDEIA = 1 / 30; // de quanto em quanto ele imagina o corpo deslizando
const RISCO_DA_AGUA = 0.3; // a água do Degelo não fere, mas tira o passo de você
const PUXA_DO_OLHO = 0.03; // por pixel fora do olho: sem isto, longe da borda, todo rumo pareceria igual
const RISCO_DA_LAVA = 6; // pisar nela
const RISCO_DA_MARE = 2.5; // estar onde ela vai subir: basta para sair no aviso, sem atravessar um golpe para isso
const PUXA_DO_SECO = 0.05; // por pixel até o seco
const PES = 6;
const ALCANCE_DO_EMBALO = 80; // a esta distância do gelo soprado, o próximo segundo já pode ser nele

/** Ferramentas ligadas por ?teste=1 no endereço. */
export class ModoTeste {
  constructor(cena) {
    this.cena = cena;
    this.robo = false;
    this.semSurgir = false;
    this.imortal = false;
    this.tempos = [];
    this.medicao = null;
    this.resultado = null;
    this.seguir = false; // true sobe das Ruínas para as Geleiras; 'semFim' não para nunca
    this.semAtropelo = false; // true: ele foge da horda até com a Disparada acesa
    this.semRupturas = false;
    this.rupturas = null; // ids das Rupturas que ele prefere, na ordem
    this.semBigorna = false;
    this.segundas = null; // o mesmo, para as da Bigorna
    this.corpo = { vx: 0, vy: 0, sobra: 0, perde: 0 }; // cópia do herói, para imaginar o gelo
    this.pontos = INSTANTES.map(() => ({ x: 0, y: 0 }));
    window.__jogo = cena;
    this.painel = texto(cena, 6, 240, '', { contorno: true }).setScrollFactor(0).setDepth(100);
    aoTeclar(cena, {
      KeyH: () => this.encher(),
      KeyT: () => { cena.estado.tempo += 60; cena.estado.noAndar += 60; },
      KeyY: () => { for (const c of [...cena.mundo.chefes]) if (!c.e.intocavel) cena.danificar(c.e, c.e.vida * 2, 'badalada', 0, 0, 0); },
      KeyN: () => { cena.niveisPendentes += ganharEnergia(cena.estado, manaDoNivel(cena.estado) - cena.estado.energia); },
      KeyI: () => { this.imortal = !this.imortal; },
      KeyB: () => this.medir(),
      KeyF: () => this.proximaFusao(),
      KeyV: () => this.proximoEvento(),
      KeyC: () => cena.mundo.chamarChefe(),
      KeyX: () => this.proximoEspecial(),
      KeyU: () => this.proximoEmblema(),
      KeyL: () => { cena.reliquiasPendentes++; },
      KeyO: () => { this.indiceLugar = ((this.indiceLugar ?? -1) + 1) % 3; cena.santuarios.criar(['bau', 'fonte', 'altar'][this.indiceLugar]); },
      KeyG: () => { const d = cena.estado.despertar; d.pontos = d.custo; },
      ...Object.fromEntries(ELEMENTOS.map((id, i) => [`Digit${(i + 1) % 10}`, () => this.soCom({ [id]: Math.min(NIVEL_MAX_PODER, (cena.estado.poderes[id] ?? 0) + 1) })])),
    });
  }

  /** Troca todos os poderes pelos informados. */
  soCom(poderes) {
    this.cena.estado.poderes = { ...poderes };
    this.cena.estado.fusoesFeitas = Object.keys(poderes).filter((id) => FUSOES[id]);
    this.cena.sincronizarPoderes();
  }

  proximaFusao() {
    const prontas = Object.keys(FUSOES);
    this.indice = ((this.indice ?? 14) + 1) % prontas.length; // começa pelas fusões mais novas
    this.soCom({ [prontas[this.indice]]: 1 });
  }

  /** Troca o emblema da partida, um de cada vez. */
  proximoEmblema() {
    const { cena } = this;
    const ids = Object.keys(EMBLEMAS);
    this.indiceEmblema = ((this.indiceEmblema ?? -1) + 1) % ids.length;
    cena.estado.emblemas = {};
    aprenderEmblema(cena.estado, ids[this.indiceEmblema]);
    cena.recalcular();
  }

  /** Troca a habilidade da barra de espaço durante a partida. */
  proximoEspecial() {
    const { cena } = this;
    const ids = especiaisDe(cena.estado.heroi);
    cena.idEspecial = ids[(ids.indexOf(cena.idEspecial) + 1) % ids.length];
    cena.especial.destruir();
    cena.especial = criarEspecial(cena, cena.idEspecial);
    cena.scene.stop('Interface');
    cena.scene.launch('Interface', { jogo: cena });
  }

  proximoEvento(aviso = 3) {
    const ids = Object.keys(EVENTOS);
    this.indiceEvento = ((this.indiceEvento ?? -1) + 1) % ids.length;
    this.cena.mundo.calendario.forcar(ids[this.indiceEvento], this.cena.estado.noAndar, aviso);
  }

  encher() {
    while (this.cena.horda.vagas) this.cena.surgir(this.cena.mundo.sortear());
  }

  /** Mantém 300 inimigos resistentes e mede por 60 segundos. */
  medir(segundos = DURACAO_MEDICAO, poderes = { farol: 3, legiao: 3, coroa: 3, sombra: NIVEL_MAX_PODER }) {
    const { cena } = this;
    this.imortal = true;
    this.soCom(poderes);
    this.resultado = null;
    cena.mundo.calendario.forcar('nevasca', cena.estado.noAndar, 1);
    if (!cena.mundo.chefes.length) cena.mundo.chamarChefe();
    this.medicao = { falta: segundos, tempos: [], minimo: LIMITE_INIMIGOS };
  }

  quadro(delta) {
    const { cena } = this;
    if (this.imortal) cena.estado.vida = cena.atributos.vidaMax;
    this.tempos.push(delta);
    if (this.tempos.length > 60) this.tempos.shift();
    const m = this.medicao;
    if (m) {
      this.encher();
      for (const e of cena.horda.vivos) e.vida = Math.max(e.vida, e.tipo.chefe ? e.vidaMax : 60);
      cena.niveisPendentes = 0;
      cena.estado.energia = 0;
      // Conta depois que a horda chega ao limite.
      m.minimo = Math.min(m.minimo, cena.horda.vivos.length);
      m.tempos.push(cena.game.loop.rawDelta);
      m.falta -= delta / 1000;
      if (m.falta <= 0) {
        const t = m.tempos.sort((a, b) => a - b);
        const soma = t.reduce((s, v) => s + v, 0);
        const piores = t.slice(-Math.ceil(t.length / 100));
        this.resultado = {
          media: (1000 * t.length) / soma,
          piorPorcento: (1000 * piores.length) / piores.reduce((s, v) => s + v, 0),
          quadros: t.length,
          inimigosMin: m.minimo,
        };
        this.medicao = null;
      }
    }
    if ((this.conta = (this.conta ?? 0) + 1) % 15) return;
    const fps = (1000 * this.tempos.length) / this.tempos.reduce((s, v) => s + v, 0);
    const r = this.resultado;
    this.painel.setText([
      `FPS ${fps.toFixed(0)}  inimigos ${cena.horda.vivos.length}  energia ${cena.energia.ativos.length}`,
      `H encher  T +1 min  N nível  I imortal ${this.imortal ? 'sim' : 'não'}  B medir`,
      `1 a 9 e 0 poder  F fusão  U emblema  V evento  C chefe  Y vencer chefe`,
      'X habilidade  G despertar  L relíquia  O santuário',
      [...Object.keys(cena.estado.poderes).map((id) => dadosDoPoder(id).nome), ...Object.keys(cena.estado.emblemas).map((id) => EMBLEMAS[id].nome)].join(', '),
      m ? `medindo... ${Math.ceil(m.falta)} s` : r ? `média ${r.media.toFixed(1)} FPS, pior 1%: ${r.piorPorcento.toFixed(1)}` : '',
    ].join('\n'));
  }

  escolherCartas() {
    const { cena } = this;
    cena.pecasPendentes = 0; // o robô joga com o que levou
    cena.premios.length = 0;
    // Uma build inteira: persegue as fusões da lista, uma de cada vez.
    const proximo = () => { if (this.alvos) this.alvo = this.alvos.find((id) => !cena.estado.fusoesFeitas.includes(id)) ?? null; };
    proximo();
    cena.estado.alvo = this.alvo ?? cena.estado.alvo;
    // "caminhos" diz qual versão de cada magia o robô segue; sem dizer, ele sorteia.
    const versoes = () => { for (const magia of caminhosDevidos(cena.estado)) { const duas = cartasDoCaminho(magia); aplicarCarta(cena.estado, duas.find((c) => c.id === this.caminhos?.[magia]) ?? duas[Math.floor(Math.random() * 2)]); } };
    versoes();
    while (cena.niveisPendentes > 0) {
      cena.resolverNiveis?.(); // níveis sem escolha de verdade se resolvem sozinhos
      if (!(cena.niveisPendentes > 0)) break;
      cena.niveisPendentes--;
      const cartas = this.insistir(sortearCartas(cena.estado));
      const minha = cartas.find((c) => c.tipo === 'fusao' && this.aceita(c.id)) ?? this.preferida(cartas);
      aplicarCarta(cena.estado, minha);
      levarRecusada(cena.estado, cartas, cartas.indexOf(minha)); // Luvas da Outra Mão
      versoes();
      cena.recalcular();
      proximo();
    }
    while (!this.semEmblemas && emblemasDevidos(cena.estado) > 0) { aplicarCarta(cena.estado, sortearEmblemas(cena.estado)[0]); cena.recalcular(); }
    // "tecnicas" escolhe quais o robô pega; uma lista vazia o deixa sem nenhuma.
    while (tecnicasDevidas(cena.estado) > 0) {
      const oferta = sortearTecnicas(cena.estado);
      const quero = this.tecnicas?.find((id) => !cena.estado.tecnicas[id]);
      if (this.tecnicas && !quero) break;
      aplicarCarta(cena.estado, quero ? { tipo: 'tecnica', id: quero, nivel: nivelAoAprender(cena.estado, quero) } : oferta[Math.floor(Math.random() * oferta.length)]);
    }
    // "pactos" diz quais o robô aceita; uma lista vazia recusa todos, e sem lista ele aceita o primeiro.
    // "segundas" diz quais Rupturas o robô prefere na Bigorna, na ordem; sem lista, a primeira que vier.
    for (; cena.bigornasPendentes > 0; cena.bigornasPendentes--) {
      const oferta = sortearNaBigorna(cena.estado);
      const forja = this.segundas?.map((id) => oferta.find((c) => c.id === id)).find(Boolean) ?? oferta[0];
      if (forja) aplicarCarta(cena.estado, forja);
    }
    for (; cena.pactosPendentes > 0; cena.pactosPendentes--) {
      const oferta = sortearPactos(cena.estado);
      const quero = this.pactos ? this.pactos.find((id) => !cena.estado.pactos[id]) : oferta[0]?.id;
      if (quero) { aceitarPacto(cena.estado, quero); cena.recalcular(); }
    }
    while (tracosDevidos(cena.estado) > 0) aplicarCarta(cena.estado, sortearTracos(cena.estado)[0]);
    for (; cena.reliquiasPendentes > 0; cena.reliquiasPendentes--) {
      if (cheia(cena.estado)) continue;
      const oferta = sortearReliquias(cena.estado);
      guardarReliquia(cena.estado, (oferta.find((r) => this.reliquias?.includes(r.id)) ?? oferta[0]).id);
    }
  }

  /** Quem persegue uma fusão bane poderes que ocupariam o lugar dela e sorteia de novo quando o par não vem. */
  insistir(cartas) {
    const { estado } = this.cena;
    if (!this.alvo || estado.fusoesFeitas.includes(this.alvo)) return cartas;
    const { par } = FUSOES[this.alvo];
    const veio = () => cartas.some((c) => c.id === this.alvo || par.includes(c.id));
    for (let i = 0; i < cartas.length && !veio(); i++) if (cartas[i].tipo === 'poder' && !estado.poderes[cartas[i].id]) banirCarta(estado, cartas, i);
    if (!veio() && gastarSorteio(estado)) cartas = sortearDeNovo(estado);
    return cartas;
  }

  /** Quem persegue uma fusão recusa as que gastariam um dos dois elementos dela. */
  aceita(id) {
    const { alvo } = this;
    if (!alvo || id === alvo || this.cena.estado.fusoesFeitas.includes(alvo)) return true;
    return !FUSOES[id].par.some((e) => FUSOES[alvo].par.includes(e));
  }

  /** O robô procura o par que funde e depois foca no que já tem. */
  preferida(cartas) {
    const { poderes, fusoesFeitas } = this.cena.estado;
    // Com uma fusão como alvo, os dois elementos dela vêm antes de tudo.
    if (this.alvo && !fusoesFeitas.includes(this.alvo)) {
      const meta = cartas.find((c) => c.tipo === 'poder' && FUSOES[this.alvo].par.includes(c.id));
      if (meta) return meta;
      cartas = cartas.filter((c) => c.tipo !== 'fusao' || this.aceita(c.id));
    }
    // Build com poucos poderes: outros novos só entram se não houver mais nada.
    if (this.somente) { const servem = cartas.filter((c) => c.tipo !== 'poder' || poderes[c.id] || this.somente.includes(c.id)); if (servem.length) cartas = servem; }
    if (this.semRupturas) { const servem = cartas.filter((c) => c.tipo !== 'ruptura'); if (servem.length) cartas = servem; }
    const querida = this.rupturas?.map((id) => cartas.find((c) => c.tipo === 'ruptura' && c.id === id)).find(Boolean);
    if (querida) return querida;
    const notas = cartas.map((c) => (c.tipo === 'ruptura' ? 4 : c.tipo === 'poder' ? (poderes[c.id] ? 3 + poderes[c.id] * 0.1 : dicaDeFusao(c, this.cena.estado)?.pronta ? 5 : 1.5) : c.tipo === 'amuleto' ? 2 : 0));
    return cartas[notas.indexOf(Math.max(...notas))];
  }

  /** Simula em velocidade máxima. Estilos: cuidadoso, distraido (reage tarde) ou parado. */
  simular(segundos, estilo = 'cuidadoso', dt = 1 / 60) {
    const { cena } = this;
    this.robo = true;
    this.ordens = [];
    this.indo = { x: 0, y: 0 };
    if (!Object.keys(cena.estado.poderes).length) aplicarCarta(cena.estado, sortearIniciais()[0]);
    const marcos = [];
    let espera = 0;
    let proximo = Math.floor(cena.estado.tempo / 30) + 1;
    const fim = cena.estado.tempo + segundos;
    while (cena.estado.tempo < fim && cena.morrendo < 0 && !cena.venceu) {
      espera -= dt;
      if (espera <= 0 && estilo !== 'parado') { this.pilotar(estilo); espera = PENSAR[estilo] ?? 0; if (estilo === 'atento') this.demorar(cena.estado.tempo); }
      if (estilo === 'atento') this.agir(cena.estado.tempo);
      cena.avancar(dt);
      const s = cena.estado;
      if (s.tempo / 30 >= proximo) { proximo++; marcos.push({ t: Math.round(s.tempo), nivel: s.nivel, vida: Math.round(s.vida), abates: s.abates, inimigos: cena.horda.vivos.length, chefes: s.chefes, fusoes: s.fusoesFeitas.length }); }
    }
    this.robo = false;
    return { fim: Math.round(cena.estado.tempo), morreu: cena.morrendo >= 0, venceu: cena.venceu, andar: cena.estado.andar, nivel: cena.estado.nivel, abates: cena.estado.abates, fusoes: cena.estado.fusoesFeitas, marcos };
  }

  /** O atento decide agora, mas o corpo só obedece depois do tempo de reação de uma pessoa. */
  demorar(agora) {
    const { dir } = this.cena.jogador;
    this.ordens.push({ quando: agora + REACAO, x: dir.x, y: dir.y });
    dir.x = this.indo.x;
    dir.y = this.indo.y;
  }

  agir(agora) {
    while (this.ordens.length && this.ordens[0].quando <= agora) this.indo = this.ordens.shift();
    this.cena.jogador.dir.x = this.indo.x;
    this.cena.jogador.dir.y = this.indo.y;
  }

  /** Quanto dói estar em (x, y) daqui a "daqui" segundos. Só conta o que já está avisado na tela. */
  risco(x, y, daqui) {
    const { perigos, projeteis, mundo, chao } = this.cena;
    let r = chao?.temAgua && chao.em(x, y + 6) === 'agua' ? RISCO_DA_AGUA : 0;
    if (this.cena.mare?.ativa) r += this.riscoDaLava(x, y, daqui);
    for (const p of perigos.lista) {
      const t = p.t + daqui;
      if (p.t < 0 || !(p.dano || p.fraca) || t > fimDoPerigo(p)) continue;
      // Antes do disparo, estar dentro pesa mais quanto mais perto ele está.
      if (!tocaPerigo(p, t, x, y, 9)) continue;
      // O anel que anda ainda vai sair do lugar. O parado é o Olho: o lado de fora já está marcado, e o seguro é o meio.
      if (p.parado) r += Math.max(0, Math.hypot(x - p.x, y - p.y) - (p.r0 - p.espessura / 2)) * PUXA_DO_OLHO;
      r += t >= p.aviso ? 12 : p.forma === 'anel' && !p.parado ? 0 : 3 + 5 * (t / p.aviso);
    }
    for (const p of projeteis.ativos) if (!p.nosso && Math.hypot(p.x + p.vx * daqui - x, p.y + p.vy * daqui - y) < 15) r += 6;
    if (this.cena.rastros?.em(x, y + PES, 5, true)) r += 7;
    if (this.cena.momentos?.dasMinas?.fere(x, y, daqui)) r += 12;
    for (const c of mundo.chefes) if (!this.seguroEncostar(c) && Math.hypot(c.e.x - x, c.e.y - y) < c.e.raio + 18) r += 6;
    return r;
  }

  /** A lava que já está ali, e a que o aviso mostra. O robô só foge do que uma pessoa veria: o contorno rosa. */
  riscoDaLava(x, y, daqui) {
    const { mare } = this.cena;
    if (mare.emLava(x, y + PES)) return RISCO_DA_LAVA;
    if (mare.fase !== 'aviso' && mare.fase !== 'sobe') return 0;
    const fundo = mare.fundura(x, y + PES);
    return fundo ? (lavaDaqui(mare, x, y, daqui, quandoSobe(mare)) ? RISCO_DA_LAVA : RISCO_DA_MARE) + fundo * PUXA_DO_SECO : 0;
  }

  /** O distraído não vê golpe nenhum chegar, mas ninguém anda para dentro da lava sem querer. */
  lavaAFrente(fx, fy) {
    const { jogador, atuais, mare } = this.cena;
    if (!mare?.ativa) return false;
    const m = Math.hypot(fx, fy) || 1;
    return [0, 0.2, 0.45].some((t) => this.riscoDaLava(jogador.x + (fx / m) * atuais.velocidade * t, jogador.y + (fy / m) * atuais.velocidade * t, t) > 0);
  }

  /** O Rei e o Dragão não ferem com o corpo enquanto avisam um golpe nem depois de cair. Os outros chefes, o robô evita sempre. */
  seguroEncostar(c) { return Boolean(c.dados?.manso && c.e.manso > 0); }

  /** O robô está no gelo, ou perto o bastante para entrar nele? No resto do mundo o corpo obedece na hora. */
  get escorregadio() { return Boolean(this.cena.chao?.tipo || this.cena.jogador.noGelo || this.sopradoPerto); }

  /** No Ninho o mapa é todo firme, mas o que foi soprado vira gelo: as estradas e o leque do Dragão. */
  get sopradoPerto() {
    const { chao, jogador: { x, y } } = this.cena;
    if (!chao?.estradas) return false;
    const { leque, agora } = chao;
    if (chao.temLeque && Math.hypot(x - leque.x, y - leque.y) < leque.raio + ALCANCE_DO_EMBALO) return true;
    for (const p of chao.estradas) if (p.ate > agora && distanciaAoSegmento(x, y, p.x, p.y, p.x2, p.y2) < p.largura / 2 + ALCANCE_DO_EMBALO) return true;
    return false;
  }

  /** Enche this.pontos com os lugares por onde o corpo passa se apertar (dx, dy): no gelo, o embalo conta. */
  imaginar(dx, dy, v) {
    const { jogador, chao } = this.cena;
    const { pontos, corpo } = this;
    if (!this.escorregadio) {
      for (let k = 0; k < INSTANTES.length; k++) { pontos[k].x = jogador.x + dx * v * INSTANTES[k]; pontos[k].y = jogador.y + dy * v * INSTANTES[k]; }
      return;
    }
    corpo.vx = jogador.vx;
    corpo.vy = jogador.vy;
    corpo.sobra = jogador.sobra;
    corpo.perde = jogador.perde;
    const { levado } = jogador;
    const { travada } = jogador.disparada;
    let { x, y } = jogador;
    let t = 0;
    for (let k = 0; k < INSTANTES.length; k++) {
      while (t < INSTANTES[k] - 0.01) {
        if (chao.em(x, y + 6) === 'gelo') passoNoGelo(corpo, dx, dy, v, PASSO_DA_IDEIA, travada);
        else passoNoFirme(corpo, dx, dy, v, PASSO_DA_IDEIA);
        x += (corpo.vx + levado.x) * PASSO_DA_IDEIA;
        y += (corpo.vy + levado.y) * PASSO_DA_IDEIA;
        t += PASSO_DA_IDEIA;
      }
      pontos[k].x = x;
      pontos[k].y = y;
    }
  }

  /** Com a Disparada acesa, uma pessoa procura os comuns em vez de fugir deles. Na última faísca ela já pensa em sair. */
  podeAtropelar(e) { const { disparada } = this.cena.jogador; return !this.semAtropelo && disparada.acesa && disparada.faiscas > 1 && !e.elite && !e.tipo.chefe; }

  /** O comum mais perto que ainda dá para atropelar sem dar meia-volta: virar demais apagaria a Disparada. */
  pinoPerto() {
    const { jogador, horda } = this.cena;
    if (!jogador.disparada.acesa) return null;
    let melhor = null;
    let menor = 130;
    for (const e of horda.vivos) {
      const dx = e.x - jogador.x;
      const dy = e.y - jogador.y;
      const d = Math.hypot(dx, dy);
      if (d < menor && dx * jogador.vx + dy * jogador.vy > 0 && this.podeAtropelar(e)) { menor = d; melhor = e; }
    }
    return melhor;
  }

  /** Escolhe, entre 8 direções e ficar parado, a que combina com o desejo (fx, fy) e evita perigos. */
  desviar(fx, fy) {
    const { jogador, horda, atuais } = this.cena;
    const v = atuais.velocidade;
    let melhor = -Infinity;
    for (let i = 0; i <= 8; i++) {
      const dx = i === 8 ? 0 : Math.cos((i * Math.PI) / 4);
      const dy = i === 8 ? 0 : Math.sin((i * Math.PI) / 4);
      let nota = dx * fx + dy * fy;
      this.imaginar(dx, dy, v);
      for (let k = 0; k < INSTANTES.length; k++) {
        const { x, y } = this.pontos[k];
        nota -= this.risco(x, y, INSTANTES[k]);
        for (const e of horda.vivos) if (Math.abs(e.x - x) < 18 && Math.abs(e.y - y) < 18) nota -= this.podeAtropelar(e) ? 0 : 1.2;
      }
      if (nota > melhor) { melhor = nota; jogador.dir.x = dx; jogador.dir.y = dy; }
    }
  }

  /** Dentro do Bloco Eterno, uma pessoa mira nos grupos e só estoura no fim, ou quando já pegou bastante gente. */
  deslizar() {
    const { cena } = this;
    const { jogador, horda, especial, mundo } = cena;
    const alvo = mundo.chefes[0]?.e ?? horda.maisDenso(jogador.x, jogador.y, 170);
    const d = alvo ? Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y) : 0;
    if (d > 12) { jogador.dir.x = (alvo.x - jogador.x) / d; jogador.dir.y = (alvo.y - jogador.y) / d; }
    if (especial.falta < 0.25 || especial.juntos >= especial.dados.contaAte) cena.usarEspecial();
  }

  /** O Contragolpe só serve com um golpe chegando: a pessoa espera encostarem, ou o aviso no chão se encher. O resto sai no aperto. */
  usarHabilidade(aperto, estilo) {
    const { especial, jogador, horda } = this.cena;
    if (!especial?.dados?.guarda) { if (aperto) this.cena.usarEspecial(); return; }
    if (especial.usos <= 0 || jogador.invulneravel > 0.1) return;
    const encosta = horda.vivos.some((e) => !e.manso && Math.hypot(e.x - jogador.x, e.y - jogador.y) < e.raio + (estilo === 'atento' ? 16 : 11));
    if (encosta || this.risco(jogador.x, jogador.y, 0.2) >= 6) this.cena.usarEspecial();
  }

  /** No Circuito Fechado: dá a volta em torno do chefe ou de onde há mais gente, até o fio se cruzar. */
  circular() {
    const { jogador, mundo, horda } = this.cena;
    const alvo = mundo.chefes[0]?.e;
    if (!this.meio) {
      const m = alvo && Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y) < 170 ? alvo : horda.maisDenso(jogador.x, jogador.y, 130, 50) ?? jogador;
      this.meio = m === alvo ? alvo : { x: m.x, y: m.y, raio: 0 };
    }
    const raio = 46 + (this.meio.raio ?? 0);
    const [dx, dy] = [jogador.x - this.meio.x, jogador.y - this.meio.y];
    const d = Math.hypot(dx, dy) || 1;
    const puxa = Math.max(-1, Math.min(1, (raio - d) / 22)); // longe do anel, primeiro chega nele
    const [fx, fy] = [-dy / d + (dx / d) * puxa * 1.4, dx / d + (dy / d) * puxa * 1.4];
    const m = Math.hypot(fx, fy) || 1;
    const passo = this.cena.atuais.velocidade / m;
    // A volta pede coragem: ele só larga o círculo se o próximo passo dá num golpe avisado.
    if ([0.12, 0.3].some((t) => this.risco(jogador.x + fx * passo * t, jogador.y + fy * passo * t, t) >= 5)) { this.desviar(fx * 3, fy * 3); return; }
    jogador.dir.x = fx / m;
    jogador.dir.y = fy / m;
  }

  pilotar(estilo) {
    const { estado, mundo } = this.cena;
    if (this.cena.especial?.dentro) { this.deslizar(); return; }
    if (this.cena.especial?.emCircuito && estilo !== 'distraido') { this.circular(); return; }
    this.meio = null;
    if (pronto(estado.despertar) && (mundo.chefes.length || this.cena.horda.vivos.length > 60)) this.cena.despertar();
    const visao = estilo === 'distraido' ? 45 : 90;
    const { jogador, horda, energia } = this.cena;
    let fx = 0;
    let fy = 0;
    let perto = 0;
    for (const e of horda.vivos) {
      const dx = jogador.x - e.x;
      const dy = jogador.y - e.y;
      const d = Math.hypot(dx, dy);
      if (d < visao) { const f = ((visao - d) / visao / (d + 1)) * (this.podeAtropelar(e) ? 0 : 1); fx += dx * f * 3; fy += dy * f * 3; if (d < 45) perto++; }
    }
    const pino = estilo === 'distraido' ? null : this.pinoPerto();
    if (pino) { const d = Math.hypot(pino.x - jogador.x, pino.y - jogador.y) || 1; fx += ((pino.x - jogador.x) / d) * 1.5; fy += ((pino.y - jogador.y) / d) * 1.5; }
    // Uma pessoa usa a habilidade quando a horda chega perto ou o chefe está ao alcance, sem esperar que encostem.
    const cerco = estilo === 'atento' ? horda.vivos.reduce((n, e) => n + (Math.hypot(jogador.x - e.x, jogador.y - e.y) < 100 ? 1 + (e.tipo.chefe ? 8 : 0) : 0), 0) : 0;
    const aperto = perto >= 5 || cerco >= 8;
    let melhor = null;
    let dm = 1e9;
    const { mare } = this.cena;
    for (const c of energia.ativos) {
      if (mare?.ativa && mare.emLava(c.x, c.y + PES)) continue; // espera a lava baixar
      const d = (c.x - jogador.x) ** 2 + (c.y - jogador.y) ** 2;
      if (d < dm) { dm = d; melhor = c; }
    }
    for (const id in this.cena.poderes) {
      for (const c of this.cena.poderes[id].atrativos()) {
        const d = ((c.x - jogador.x) ** 2 + (c.y - jogador.y) ** 2) * 0.4;
        if (d < dm && d < 6000) { dm = d; melhor = c; }
      }
    }
    if (melhor) { const d = Math.sqrt((melhor.x - jogador.x) ** 2 + (melhor.y - jogador.y) ** 2) || 1; fx += (melhor.x - jogador.x) / d; fy += (melhor.y - jogador.y) / d; }
    // O cuidadoso fecha fendas por perto e se aproxima do chefe.
    const fenda = estilo !== 'distraido' && mundo.ativo ? mundo.evento.alvos().sort((a, b) => Math.hypot(a.x - jogador.x, a.y - jogador.y) - Math.hypot(b.x - jogador.x, b.y - jogador.y))[0] : null;
    const chefe = mundo.chefes[0]?.e;
    // Com pouca vida procura a fonte; os baús, quando não há chefe nem evento perigoso por perto.
    const lugar = this.cena.bigorna?.espera && !this.semBigorna ? this.cena.bigorna : !this.semSantuario && !chefe ? this.cena.santuarios.lista.find((s) => (s.id === 'fonte' ? estado.vida < this.cena.atributos.vidaMax * 0.8 : s.id === 'altar' ? !this.pactos || this.pactos.length > 0 : !cheia(estado))) : null;
    const { escadaria, bigorna } = this.cena;
    if (escadaria.aberta && !(bigorna?.espera && !this.semBigorna)) {
      // Escolhe o prêmio pela vida e depois sobe.
      const p = escadaria.escolha ? escadaria : escadaria.premios[estado.vida < this.cena.atributos.vidaMax * 0.6 ? 'fonte' : 'bau'];
      const d = Math.hypot(p.x - jogador.x, p.y - jogador.y) || 1;
      jogador.dir.x = (p.x - jogador.x) / d;
      jogador.dir.y = (p.y - jogador.y) / d;
      if (mare?.ativa) this.desviar(jogador.dir.x * 3, jogador.dir.y * 3); // contorna os poços que sobraram
      return;
    }
    if (lugar && !fenda) { const d = Math.hypot(lugar.x - jogador.x, lugar.y - jogador.y); const s = d > 25 ? 1.4 : 0; fx = fx * 0.8 + ((lugar.x - jogador.x) / (d || 1)) * s; fy = fy * 0.8 + ((lugar.y - jogador.y) / (d || 1)) * s; }
    if (!this.semEsquiva && perto >= (estilo === 'distraido' ? 7 : 4)) this.cena.esquivar();
    if (fenda) { const d = Math.hypot(fenda.x - jogador.x, fenda.y - jogador.y); fx = fx * 0.6 + (d > 12 ? (fenda.x - jogador.x) / d : 0) * 1.6; fy = fy * 0.6 + (d > 12 ? (fenda.y - jogador.y) / d : 0) * 1.6; }
    else if (chefe) { const d = Math.hypot(chefe.x - jogador.x, chefe.y - jogador.y); const s = horda.isca === chefe ? (d > 60 ? 2 : 0) : d > 110 ? 0.9 : d < 75 ? -0.9 : 0; /* o ovo da Fênix pede pressa */ fx += ((chefe.x - jogador.x) / d) * s; fy += ((chefe.y - jogador.y) / d) * s; }
    // Com um poder que pede calma, planta os pés dois terços do tempo, se não houver aperto.
    if (perto < 14 && !fenda && Math.floor(estado.tempo / 2.5) % 3 && Object.values(this.cena.poderes).some((p) => p.pedeParada)) {
      fx = 0;
      fy = 0;
      // No gelo, plantar os pés ainda leva alguns passos adiante.
      const { x, y } = jogador.noGelo ? jogador.onde(0.2) : jogador;
      if (estilo !== 'distraido' && ![0.1, 0.35, 0.7].some((t) => this.risco(x, y, t))) { jogador.dir.x = 0; jogador.dir.y = 0; this.usarHabilidade(aperto, estilo); return; }
    }
    if (estilo === 'distraido' ? this.lavaAFrente(fx, fy) : this.cena.perigos.lista.length || this.cena.projeteis.ativos.length || chefe || this.cena.chao?.temAgua || mare?.ativa) {
      this.desviar(fx, fy);
      this.usarHabilidade(aperto, estilo);
      return;
    }
    const m = Math.hypot(fx, fy);
    jogador.dir.x = m > 0.1 ? fx / m : 0;
    jogador.dir.y = m > 0.1 ? fy / m : 0;
    this.usarHabilidade(aperto, estilo);
  }
}
