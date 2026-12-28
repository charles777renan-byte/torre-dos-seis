import { REGRAS_DAS_MARCAS as R, tipoDoInimigo } from '../dados/marcas.js';
import { FUSOES } from '../dados/fusoes.js';
import { tocar } from '../sistemas/som.js';
import { FICHAS } from '../marcas/index.js';
import { JEITOS, desfazer } from '../marcas/jeitos.js';

/** Quanto um golpe da fusão pode encher a barra. As que batem de tempos em tempos enchem mais por golpe, mas nunca com menos de dois. */
const passoDe = (id) => Math.min(R.barra / 2, Math.max(R.passoDaBarra, 1.5 * (FUSOES[id]?.recarga ?? FUSOES[id]?.niveis?.[0].recarga ?? 0)));

const { min, max, hypot, round, floor, sin, cos } = Math;
const LINHAS = ['moles', 'bichos', 'gente', 'duros', 'guardioes'];

/**
 * O que cada fusão deixa em quem ela acerta. A marca é uma só por inimigo e age conforme o tipo dele; nos guardiões, cada fusão enche a sua barra.
 * O golpe e a queda só anotam: quem procura vizinhos ou fere espera a vez em "avancar", fora das buscas da horda.
 * O dano das marcas sai de uma verba, que é uma parte do que a própria fusão causou. Assim a marca nunca passa dela.
 */
export class Marcas {
  constructor(cena) {
    this.cena = cena;
    this.verba = {}; // por fusão: quanto as marcas dela ainda podem ferir
    this.somado = {}; // por fusão: quanto já feriram, para as medidas
    this.agindo = false; // o golpe de agora saiu de uma marca: a queda que ele causar não solta outra
    this.fila = [];
    this.adiados = [];
    this.zonas = [];
    this.ecos = [];
    this.fios = [];
    this.imagens = []; // reaproveitadas pelas zonas e pelos ecos
    this.sinais = [];
    this.sinaisEmUso = 0;
    this.vagas = { comeco: R.comecos, queda: R.quedas };
    this.curou = 0;
    this.traco = null;
    this.anteparo = null; // { ate, segura }
    this.sofreuEm = this.curouEm = -1; // quando você levou o último golpe e se curou pela última vez
    this.revide = null; // a zona que espera o guardião acertar você
    this.contas = { comeco: 0, queda: 0, golpe: 0, guardiao: 0 };
    this.contexto = { id: null, base: 0, solto: false };
  }

  get id() { return this.contexto.id; }
  get cor() { return FUSOES[this.contexto.id]?.cor ?? 0xffffff; }
  get agora() { return this.cena.estado.tempo; }
  /** A fusão que deixou a marca, para as que mexem nela. */
  get poder() { return this.cena.poderes[this.contexto.id]; }

  // ---------- O que a cena avisa ----------

  /** Um golpe de "fonte" entrou. "valor" é a força dele e "efetivo", o que saiu da vida. */
  aoFerir(e, valor, efetivo, fonte, ardendo) {
    const ficha = FICHAS[fonte];
    const { agora } = this;
    if (e.marca && !ardendo && e.marcaAte > agora) FICHAS[e.marca][tipoDoInimigo(e.tipo)]?.apanha?.(this.sob(e.marca, e.marcaDano), e, valor, fonte);
    if (!ficha || this.agindo) return;
    this.verba[fonte] = min((this.verba[fonte] ?? 0) + efetivo * R.parte, valor * R.cofre);
    if (e.tipo.chefe) { this.encher(e, fonte, efetivo); return; } // o guardião guarda a parte dele na própria barra
    if (ardendo && e.marca !== fonte) return;
    if (e.marca !== fonte) { e.marca = fonte; e.marcaMem = null; }
    e.marcaAte = agora + R.dura;
    if (ardendo) return;
    e.marcaDano = valor;
    if (agora < e.marcaPronta || !ficha[tipoDoInimigo(e.tipo)]?.marca) return;
    e.marcaPronta = agora + R.descanso;
    this.fila.push({ gancho: 'marca', e, serie: e.serie, id: fonte, base: valor });
  }

  aoAbater(e) {
    for (const c of this.cena.mundo?.chefes ?? []) if (c.e?.barras && hypot(c.e.x - e.x, c.e.y - e.y) < 170) for (const b of c.e.barras.values()) b.mortes++;
    if (this.agindo || !e.marca || e.marcaAte < this.agora || e.tipo.chefe) return;
    if (!FICHAS[e.marca][tipoDoInimigo(e.tipo)]?.cai) return;
    this.fila.push({ gancho: 'cai', id: e.marca, base: e.marcaDano, tipo: tipoDoInimigo(e.tipo), corpo: { x: e.x, y: e.y, raio: e.raio, elite: e.elite, vidaMax: e.vidaMax, escala: e.escala, quadro: e.quadro, vira: e.sprite.flipX, mem: e.marcaMem, vivo: false } });
  }

  /** O inimigo encostou em você ou vai atirar. Devolve true se a marca segurou o golpe. */
  aoAtacar(e) {
    const { agora } = this;
    if (e.erra > agora) {
      e.erra = 0;
      this.contas.golpe++;
      this.desarmar(e, 0.9);
      this.cena.efeitos.anim('respingo', 5, e.x, e.y - 8, { duracao: 0.25, camada: 11.6, eco: false, marca: false });
      return true;
    }
    if (!e.marca || e.marcaAte < agora) return false;
    const golpe = FICHAS[e.marca][tipoDoInimigo(e.tipo)]?.golpe;
    if (!golpe || e.golpeMarcado > agora) return false;
    e.golpeMarcado = agora + 1;
    this.contas.golpe++;
    return Boolean(golpe(this.sob(e.marca, e.marcaDano), e));
  }

  /** Um guarda ficou à sua frente: o próximo golpe do guardião perde uma parte. */
  amortecer(dano, causa) {
    this.sofreuEm = this.agora;
    if (causa?.chefe && this.revide) this.revide.t = 0; // a luz guardada cai agora
    if (!causa?.chefe || !this.anteparo || this.anteparo.ate < this.agora) return dano;
    const { segura } = this.anteparo;
    this.anteparo = null;
    const { jogador, efeitos } = this.cena;
    efeitos.anim('nova_gelo', 7, jogador.x, jogador.y, { escala: 0.3, duracao: 0.3, eco: false, marca: false });
    tocar('bloqueio', jogador);
    return dano * (1 - segura);
  }

  /** Move quem está sob uma marca. Devolve true se já andou neste quadro. */
  mover(e, dt, pressa) {
    const j = e.jeito;
    if ((j.t -= dt) <= 0) { this.soltar(e); return false; }
    JEITOS[j.nome](e, j, dt, e.velocidade * pressa * (e.tonto > 0 ? 0.45 : 1), this.cena);
    if (e.jeito && j.t <= 0) this.soltar(e);
    return true;
  }

  /** Quanto do passo sobra para quem a marca pesa. */
  ritmoDe(e) { return e.arrastoAte > this.agora ? e.arrasto : 1; }

  // ---------- Guardiões ----------

  /** A barra enche com o tempo sob a fusão, e não com o número de golpes: rápida ou lenta, cada uma chega lá. */
  encher(e, fonte, efetivo) {
    const { agora } = this;
    const b = (e.barras ??= new Map()).get(fonte) ?? { cheia: 0, guardado: 0, ultimo: agora - 0.3, livre: 0, mortes: 0 };
    e.barras.set(fonte, b);
    b.guardado += efetivo * R.parte;
    if (agora >= b.livre) b.cheia += min(passoDe(fonte), agora - b.ultimo) / R.barra;
    b.ultimo = agora;
    if (b.cheia < 1) return;
    b.cheia = 0;
    b.livre = agora + R.respiro;
    this.fila.push({ gancho: 'guarda', e, serie: e.serie, id: fonte, base: b.guardado, mortes: b.mortes });
    b.guardado = 0;
    b.mortes = 0;
  }

  // ---------- Quadro a quadro ----------

  avancar(dt) {
    const { vagas, cena } = this;
    vagas.comeco = min(R.comecos, vagas.comeco + R.comecos * dt);
    vagas.queda = min(R.quedas, vagas.queda + R.quedas * dt);
    this.curou = max(0, this.curou - dt);
    if (this.fila.length) {
      const fila = this.fila;
      this.fila = [];
      for (const f of fila) this.atender(f);
    }
    for (let i = this.adiados.length - 1; i >= 0; i--) {
      const a = this.adiados[i];
      if ((a.t -= dt) > 0) continue;
      this.adiados.splice(i, 1);
      if (!a.e || (a.e.vivo && a.e.serie === a.serie)) this.agir(a.contexto, a.fn);
    }
    for (let i = this.zonas.length - 1; i >= 0; i--) this.viverZona(this.zonas[i], i, dt);
    for (let i = this.ecos.length - 1; i >= 0; i--) this.viverEco(this.ecos[i], i, dt);
    for (let i = this.fios.length - 1; i >= 0; i--) { const f = this.fios[i]; if ((f.t -= dt) <= 0 || f.a.vivo === false || f.b.vivo === false) this.fios.splice(i, 1); }
    const { agora } = this;
    for (const e of cena.horda.vivos) {
      if (!e.vivo || !e.marca || e.marcaAte < agora) continue;
      const passo = FICHAS[e.marca][tipoDoInimigo(e.tipo)]?.passo;
      if (passo) this.agir({ id: e.marca, base: e.marcaDano }, () => passo(this, e, dt));
    }
  }

  atender({ gancho, e, serie, id, base, tipo, corpo, mortes }) {
    if (gancho === 'cai') {
      if (this.vagas.queda < 1 || this.longe(corpo)) return;
      this.vagas.queda--;
      this.contas.queda++;
      this.agir({ id, base }, () => FICHAS[id][tipo].cai(this, corpo));
      return;
    }
    if (!e.vivo || e.serie !== serie) return;
    if (gancho === 'guarda') {
      this.contas.guardiao++;
      this.agir({ id, base, solto: true }, () => FICHAS[id].guardioes.guarda(this, e, mortes));
      return;
    }
    if (e.estreia || e.suspenso || e.debaixo || this.vagas.comeco < 1 || this.longe(e)) { e.marcaPronta = this.agora + 0.6 + Math.random() * 0.6; return; }
    this.vagas.comeco--;
    this.contas.comeco++;
    // Outra fusão pode ter marcado "e" enquanto esta esperava na fila: a memória já é da outra, e cada ficha só entende a sua.
    const alheia = e.marca !== id;
    const memoria = e.marcaMem;
    if (alheia) e.marcaMem = null;
    this.agir({ id, base }, () => FICHAS[id][tipoDoInimigo(e.tipo)].marca(this, e));
    if (alheia) e.marcaMem = memoria;
  }

  longe(p) { const { jogador } = this.cena; return Math.abs(p.x - jogador.x) > 350 || Math.abs(p.y - jogador.y) > 215; }

  /** Prepara os números da marca para um gancho que age na hora. */
  sob(id, base) { this.contexto = { id, base, solto: false }; return this; }

  /** Tudo o que uma marca faz passa por aqui: quem cair agora não solta outra. */
  agir(contexto, fn) {
    const antes = [this.contexto, this.agindo];
    this.contexto = contexto;
    this.agindo = true;
    try { fn(this); } finally { [this.contexto, this.agindo] = antes; }
  }

  // ---------- Verbos das fichas ----------

  /** Fere com "parte" da força da marca, até onde a verba deixa. Nos golpes de guardião, a base já é a verba. */
  ferir(e, parte, x = e.x, y = e.y, empurrao = 0) {
    if (!e.vivo || e.intocavel) return 0;
    const { id, base, solto } = this.contexto;
    const pode = solto ? base * parte : min(base * parte, this.verba[id] ?? 0);
    if (pode < 0.5) { if (empurrao) this.empurrar(e, x, y, empurrao); return 0; }
    const tirou = min(pode, max(0, e.vida));
    if (!solto) this.verba[id] -= tirou;
    this.somado[id] = (this.somado[id] ?? 0) + tirou;
    this.cena.danificar(e, pode, id, x, y, empurrao, true);
    return tirou;
  }

  empurrar(e, x, y, forca) {
    const d = hypot(e.x - x, e.y - y) || 1;
    const f = (forca * (1 - e.firmeza)) / d;
    e.kx = (e.x - x) * f;
    e.ky = (e.y - y) * f;
  }

  /** Os vivos por perto, do mais próximo ao mais longe. */
  vizinhos(x, y, raio, quantos = 6, menos = null) {
    const lista = [];
    this.cena.horda.noCirculo(x, y, raio, (o) => { if (o !== menos && !o.intocavel) lista.push(o); });
    if (lista.length > quantos) { lista.sort((a, b) => hypot(a.x - x, a.y - y) - hypot(b.x - x, b.y - y)); lista.length = quantos; }
    return lista;
  }

  /** Fere os vizinhos. Devolve quantos. */
  area(x, y, raio, parte, { quantos = 6, menos = null, empurrao = 0, depois = null } = {}) {
    const lista = this.vizinhos(x, y, raio, quantos, menos);
    for (const o of lista) { this.ferir(o, parte, x, y, empurrao); if (depois && o.vivo) depois(o); }
    return lista.length;
  }

  /** Muda o jeito de andar por um tempo. Quem não anda leva um pouco de dano no lugar. Elites, metade do tempo. Devolve true se pegou. */
  jeito(e, nome, tempo, dados = {}) {
    if (e.tipo.chefe || !e.vivo || e.estreia || e.suspenso || e.altura > 0) return false;
    if (!e.tipo.velocidade) { this.ferir(e, R.parado); return false; }
    if (e.jeito) this.soltar(e);
    this.cena.horda.largarBote(e);
    if (e.modo === 2 && !e.modulo && !e.trio) { e.modo = 0; e.espera = (e.tipo.investida ?? e.tipo.pulo)?.descanso ?? 0.5; }
    e.jeito = { ...dados, nome, t: tempo * (e.elite ? R.elite : 1) * (this.cena.atuais.efeitos ?? 1) };
    return true;
  }

  soltar(e) {
    const j = e.jeito;
    e.jeito = null;
    if (!j) return;
    desfazer(e, j);
    if (e.atravessa && e.vivo) this.cena.horda.mirar(e);
    j.fim?.(e);
  }

  /** Sem arma: encostar não fere, e quem atira não atira. */
  desarmar(e, tempo) {
    if (e.tipo.chefe) return;
    const t = tempo * (e.elite ? R.elite : 1);
    e.manso = max(e.manso, t);
    if (e.tipo.disparo || e.modulo || e.tipo.canta) this.cena.horda.tontear(e, t);
  }

  /** O próximo ataque dele não acerta. */
  errar(e, tempo = 6) { e.erra = this.agora + tempo * (e.elite ? R.elite : 1); }

  /** Anda só com "quanto" do passo. */
  pesar(e, quanto, tempo) {
    if (e.tipo.chefe) return;
    e.arrasto = e.elite ? 1 - (1 - quanto) * R.elite : quanto;
    e.arrastoAte = this.agora + tempo;
    if (!e.tipo.velocidade) this.ferir(e, R.parado);
  }

  fragilizar(e, tempo, forca) { this.cena.horda.fragilizar(e, tempo, forca); }

  /** Broquel, casca ou rebite: tudo o que segura golpe se parte. Devolve true se havia. */
  quebrar(e) {
    const havia = e.escudo;
    e.escudo = false;
    return Boolean(this.cena.horda.quebrarBroquel(e)) || havia;
  }

  /** Muda a cor do corpo por um tempo. */
  pintar(e, cor, tempo) { e.tom = cor; e.tomAte = this.agora + tempo; }

  /** Vida para você, no máximo um pouco por segundo, venha de quantas marcas vier. */
  curar(pontos = 1, entre = R.entreCuras) {
    if (this.curou > 0) return;
    this.curou = entre;
    this.cena.curarPontos(pontos);
  }

  /** Daqui a "t" segundos. Com "e", só se ele ainda estiver vivo. */
  adiar(t, fn, e = null) { if (this.adiados.length < R.adiados) this.adiados.push({ t, fn, e, serie: e?.serie, contexto: this.contexto }); }

  /** Lascas que voam até os vizinhos. */
  lascas(x, y, quantas, raio, parte, menos = null) {
    const { efeitos } = this.cena;
    efeitos.pedacos?.explode(5, x, y - 6);
    for (const o of this.vizinhos(x, y, raio, quantas, menos)) { efeitos.corte(x, y - 5, o.x, o.y - 5, this.cor, 0.14, 2.4); this.ferir(o, parte, x, y, 40); }
  }

  /** Não sabe mais quem é amigo: vai até o colega mais próximo e bate nele. */
  briga(e, tempo, parte = 0.3) {
    const alvo = this.vizinhos(e.x, e.y, 90, 1, e)[0];
    if (!alvo || !this.jeito(e, 'vai', tempo, { a: alvo, perto: e.raio + alvo.raio })) return null;
    this.desarmar(e, tempo);
    this.zona({ segue: e, x: e.x, y: e.y, dura: tempo, ritmo: 0.45, espera: 0.3, tique: () => {
      if (!alvo.vivo || hypot(alvo.x - e.x, alvo.y - e.y) > e.raio + alvo.raio + 10) return;
      this.anim('batida', 5, (e.x + alvo.x) / 2, (e.y + alvo.y) / 2 - 6, { escala: 0.35, duracao: 0.18 });
      this.ferir(alvo, parte, e.x, e.y, 50);
    } });
    return alvo;
  }

  /** O aliado vivo mais próximo de "e", entre os que a fusão tem agora. */
  doPoder(lista, e) {
    let melhor = null;
    for (const a of this.poder?.[lista] ?? []) if (a.vivo && (!melhor || hypot(a.x - e.x, a.y - e.y) < hypot(melhor.x - e.x, melhor.y - e.y))) melhor = a;
    return melhor;
  }

  /** Vários ajudantes partem de um círculo e batem juntos no guardião. As partes somam 1. */
  cerco(e, quantos, desenho, { longe = 60, vel = 200, voa = false, aoAcertar = null } = {}) {
    for (let i = 0; i < quantos; i++) {
      const a = (i / quantos) * Math.PI * 2 + 0.3;
      this.eco({ x: e.x + cos(a) * (e.raio + longe), y: e.y + sin(a) * (e.raio + longe) * 0.7, dura: 1.8, vel, ritmo: 1, parte: 1 / quantos, golpes: 1, voa, alvo: e, fixo: true, desenho: { ...desenho }, aoAcertar });
    }
  }

  fio(a, b, t, cor = this.cor) { if (this.fios.length < 24) this.fios.push({ a, b, t, cor }); }

  anim(textura, quadros, x, y, dados = {}) { this.cena.efeitos.anim(textura, quadros, x, y, { camada: 11.7, eco: false, marca: false, ...dados }); }
  som(nome, onde) { tocar(nome, onde); }

  // ---------- Zonas: coisas que ficam no chão ou presas a alguém ----------

  /**
   * { x, y, raio, dura, ritmo, tique(m, z), sempre(m, z, dt), fim(m, z), segue, desenho }.
   * "desenho": { textura, quadros, fps, escala, cor, camada, alfa, dy, giro, progresso }. Com "progresso", o quadro acompanha o tempo que falta.
   */
  zona(z) {
    if (this.zonas.length >= R.zonas && !this.contexto.solto) return null;
    Object.assign(z, { t: z.dura, falta: z.espera ?? 0, contexto: this.contexto, serie: z.segue?.serie, img: z.desenho ? this.pegarImagem(z.desenho) : null });
    this.zonas.push(z);
    return z;
  }

  viverZona(z, i, dt) {
    z.t -= dt;
    const { segue } = z;
    if (segue) { if (segue.vivo === false || (segue.serie !== undefined && segue.serie !== z.serie)) z.t = 0; else { z.x = segue.x; z.y = segue.y; } }
    if (z.t <= 0) {
      this.zonas.splice(i, 1);
      this.largarImagem(z.img);
      if (z.fim) this.agir(z.contexto, () => z.fim(this, z));
      return;
    }
    if (z.sempre) this.agir(z.contexto, () => z.sempre(this, z, dt));
    if (z.tique && (z.falta -= dt) <= 0) { z.falta += z.ritmo; this.agir(z.contexto, () => z.tique(this, z)); }
  }

  // ---------- Ecos: pequenos ajudantes que saem de quem caiu ----------

  /** { x, y, dura, vel, ritmo, parte, golpes, desenho, voa }. Caça o mais próximo e fere. */
  eco(o) {
    if (this.ecos.length >= R.ecos && !this.contexto.solto) return null;
    Object.assign(o, { t: o.dura, falta: 0.15, busca: 0, alvo: o.alvo ?? null, vivo: true, contexto: this.contexto, golpes: o.golpes ?? 99, fase: Math.random() * 6, img: this.pegarImagem(o.desenho) });
    this.ecos.push(o);
    return o;
  }

  viverEco(o, i, dt) {
    o.t -= dt;
    o.falta -= dt;
    if ((o.busca -= dt) <= 0 || !o.alvo?.vivo) { o.busca = 0.35; if (!o.fixo || !o.alvo?.vivo) o.alvo = this.vizinhos(o.x, o.y, o.alcance ?? 130, 1, o.falta > 0 ? o.ultimo : null)[0] ?? null; }
    if (o.t <= 0 || o.golpes <= 0) {
      this.ecos.splice(i, 1);
      o.vivo = false;
      this.largarImagem(o.img);
      this.agir(o.contexto, () => (o.fim ? o.fim(this, o) : this.cena.efeitos.sombras?.explode(3, o.x, o.y - 6)));
      return;
    }
    const { alvo } = o;
    if (!alvo) return;
    const [dx, dy] = [alvo.x - o.x, alvo.y - o.y];
    const d = hypot(dx, dy) || 1;
    if (d > alvo.raio + 5) { const p = min(d, o.vel * dt); o.x += (dx / d) * p; o.y += (dy / d) * p; o.vira = dx < 0; o.rumo = Math.atan2(dy, dx); }
    if (d > alvo.raio + 9 || o.falta > 0) return;
    o.falta = o.ritmo;
    o.golpes--;
    o.ultimo = alvo;
    if (!o.fixo) o.busca = 0;
    this.agir(o.contexto, () => { this.ferir(alvo, o.parte, o.x, o.y, o.empurrao ?? 20); o.aoAcertar?.(this, alvo, o); });
  }

  pegarImagem(d) {
    const i = this.imagens.pop() ?? this.cena.add.image(0, 0, d.textura, 0);
    i.setTexture(d.textura, d.nomes?.[0] ?? d.quadro ?? 0).setVisible(true).setAlpha(d.alfa ?? 1).setScale(d.escala ?? 1).setRotation(0).setDepth(d.camada ?? 11.7).setFlipX(false);
    if (d.cor === undefined) i.setTint(0xffffff); else i.setTint(d.cor);
    return i;
  }

  largarImagem(i) { if (i) { i.setVisible(false); this.imagens.push(i); } }

  limpar() {
    for (const l of [this.zonas, this.ecos]) { for (const z of l) { this.largarImagem(z.img); z.vivo = false; } l.length = 0; }
    this.anteparo = this.revide = null;
    this.fila.length = this.adiados.length = this.fios.length = 0;
  }

  // ---------- Desenho ----------

  desenhar(tempo) {
    for (const z of this.zonas) if (z.img) this.vestir(z.img, z.desenho, z.x, z.y, tempo, 1 - z.t / z.dura, z.t, z);
    for (const o of this.ecos) { this.vestir(o.img, o.desenho, o.x, o.y - (o.voa ? 9 + sin(tempo * 8 + o.fase) * 3 : 0), tempo + o.fase, 1 - o.t / o.dura, o.t, o); if (o.desenho.aponta) o.img.setRotation(o.rumo ?? 0); else o.img.setFlipX(Boolean(o.vira)); }
    this.riscar();
    this.sinalizar(tempo);
  }

  vestir(i, d, x, y, tempo, f, falta, z) {
    const q = d.progresso ? min(d.quadros - 1, floor(f * d.quadros)) : d.quadros ? floor(tempo * (d.fps ?? 10)) % d.quadros : null;
    if (q !== null) i.setFrame(q);
    else if (d.nomes?.length > 1) i.setFrame(d.nomes[floor(tempo * (d.fps ?? 8)) % d.nomes.length]);
    const orbita = d.orbita ? [cos(tempo * 4 + (d.fase ?? 0)) * d.orbita, sin(tempo * 4 + (d.fase ?? 0)) * d.orbita * 0.45] : [0, 0];
    i.setPosition(round(x + orbita[0]), round(y + (d.dy ?? 0) + orbita[1])).setAlpha((d.alfa ?? 1) * (falta < 0.25 ? max(0.2, falta * 4) : 1));
    if (d.giro) i.setRotation(tempo * d.giro);
    if (d.cresce) i.setScale((d.escala ?? 1) * (d.cresce[0] + (d.cresce[1] - d.cresce[0]) * f));
    if (z.escala) i.setScale(z.escala);
  }

  riscar() {
    const barras = this.cena.mundo?.chefes?.length > 0;
    if (!this.fios.length && !barras) { if (this.riscado) { this.traco.clear(); this.riscado = false; } return; }
    const g = this.traco ??= this.cena.add.graphics().setDepth(11.61);
    g.clear();
    this.riscado = true;
    for (const { a, b, cor } of this.fios) {
      g.lineStyle(3, 0x15101c, 0.7).lineBetween(round(a.x), round(a.y - 6), round(b.x), round(b.y - 6));
      g.lineStyle(1, cor, 1).lineBetween(round(a.x), round(a.y - 6), round(b.x), round(b.y - 6));
    }
    if (barras) for (const c of this.cena.mundo.chefes) this.barrasDe(g, c.e);
  }

  /** Aos pés do guardião, uma barrinha na cor de cada fusão que o está marcando. */
  barrasDe(g, e) {
    if (!e?.vivo || !e.barras) return;
    let n = 0;
    for (const [id, b] of e.barras) {
      if (n >= 4 || this.agora - b.ultimo > 8) continue;
      const [x, y] = [round(e.x) - 18, round(e.y + e.raio * 0.7) + 8 + n * 6];
      g.fillStyle(0x15101c, 0.85).fillRect(x - 1, y - 1, 38, 5);
      const espera = this.agora < b.livre;
      g.fillStyle(FUSOES[id].cor, espera ? 0.35 : 1).fillRect(x, y, round(36 * (espera ? 1 - (b.livre - this.agora) / R.respiro : min(1, b.cheia))), 3);
      n++;
    }
  }

  /** O sinal diz o tipo pelo desenho e a fusão pela cor. Só perto de você, para a tela não virar confete. */
  sinalizar(tempo) {
    const { horda, jogador } = this.cena;
    const { agora } = this;
    const { alcance, maximo } = R.sinal;
    const lado = horda.abraco > 0 ? 8 : 0;
    let n = 0;
    for (const e of horda.vivos) {
      if (n >= maximo) break;
      if (!e.vivo || !e.marca || e.marcaAte < agora || e.tipo.chefe || e.debaixo) continue;
      if (Math.abs(e.x - jogador.x) > alcance || Math.abs(e.y - jogador.y) > alcance * 0.8) continue;
      const i = this.sinais[n] ??= this.cena.add.image(0, 0, 'sinal_marca', 0).setDepth(11.6);
      n++;
      const pulo = e.jeito ? round(sin(tempo * 12 + e.fase)) : 0;
      i.setPosition(round(e.x) + lado, round(e.y - e.raio * 1.6 - 9 - e.altura - e.sobe) + pulo).setFrame(LINHAS.indexOf(tipoDoInimigo(e.tipo))).setTint(FUSOES[e.marca].cor).setVisible(true);
    }
    for (let k = n; k < this.sinaisEmUso; k++) this.sinais[k].setVisible(false);
    this.sinaisEmUso = n;
  }
}

