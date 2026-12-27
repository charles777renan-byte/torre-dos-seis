import { Fera } from './Fera.js';
import { coroaEm } from '../arte/gigante.js';
import { COR } from '../arte/paleta.js';
import { Botas, pisar, pontosDasPisadas } from '../entidades/Pisadas.js';
import { distanciaAoSegmento, diferencaDeAngulo } from '../sistemas/geometria.js';
import { raioDoAnel, fimDoPerigo } from '../sistemas/perigo.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, min, max, floor, random, PI } = Math;
const PE = { x: 24, y: 36 }; // do corpo até a bota da frente: é ela que cai no meio do círculo
const PRESO = 8; // na pose de atolado, a perna presa fica mais perto do corpo
const PASSO = 0.42; // segundos no ar, no fim do aviso
const FOLGA = 0.45; // depois do golpe, antes de voltar a andar
const CRISTA = 20; // de quantos em quantos pixels a onda procura a horda
const RASTRO = 0.06; // segundos de faixa que ainda sobram atrás da pedra
const PEDRA = 28; // a que distância do corpo dele a pedra sai do chão
const NAS_MAOS = 26; // pixels que ela já rolou quando sai da mão, no desenho
const PEDRAS = ['pedra_0', 'pedra_1', 'pedra_2', 'pedra_3'];
const COROA_CAI = 0.6;
const ABRIGO = 40; // do meio do buraco até o lugar seguro atrás dele
const entre = ([de, ate]) => de + random() * (ate - de);
const algumLado = () => (random() < 0.5 ? -1 : 1);

/**
 * Rei Gigante. Cada passo dele abre um buraco: atrás de um você se abriga da onda, e dentro de outro o pé dele afunda.
 * O corpo vai até onde o golpe cai, e só volta a ferir quem encosta depois que ele termina.
 */
export class Gigante extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.fila = [...this.dados.abertura];
    this.passo = null; // para onde ele está pisando: { x0, y0, x1, y1, t, dura }
    this.abrigo = null; // a cratera acesa em azul durante a Onda
    this.abrigoAte = 0;
    this.ondas = []; // os avisos da Onda em curso, na ordem em que passam
    this.armadilha = null; // a cratera que vai prender o pé
    this.buraco = null; // onde o pé dele está preso
    this.aneis = []; // ondas que ainda correm, para ferir a horda: { p, r }
    this.rolando = null; // a pedra: { x, y, vx, vy, falta, andou, bloco }
    this.batidos = new Set(); // quem a pedra já atropelou
    this.alvos = [];
    this.guardar = (o) => { if (!o.elite && !o.tipo.chefe) this.alvos.push(o); };
    if (!this.e) return;
    this.botas = new Botas(cena);
    this.coroa = cena.add.image(0, 0, 'arte', 'coroa_0').setVisible(false);
    this.coroaCai = -1; // segundos desde que ela se soltou; -1 enquanto está na cabeça
    this.sinais = cena.add.graphics().setDepth(17.9); // acima da horda, logo abaixo dos perigos
    this.rocha = cena.add.image(0, 0, 'arte', 'pedra_0').setDepth(11.4).setVisible(false);
  }

  /** A abertura é sempre a mesma: abre o buraco, manda você para trás dele e pisa ao lado. Quem foge da cratera ganha outro golpe, e a lição espera. */
  atacar() {
    if (this.fila.length && this.opcoes().includes(this.fila[0])) this.fazer(this.fila.shift());
    else super.atacar();
  }

  opcoes() {
    const { dados, e, cena: { jogador, barreiras } } = this;
    const d = hypot(jogador.x - e.x, jogador.y - e.y);
    return super.opcoes().filter((id) => (id === 'onda' ? Boolean(barreiras?.crateraPerto(jogador.x, jogador.y, dados.onda.perto))
      : id === 'varrida' ? d <= dados.varrida.ate
        : id === 'pedra' ? d > dados.pedra.desde
          : id === 'eco' ? (barreiras?.crateras ?? 0) >= dados.eco.minimo : true));
  }

  avancar(dt) {
    super.avancar(dt);
    const { e } = this;
    if (this.chegando > 0) return;
    if (this.virarEtapa()) this.perderCoroa();
    if (this.ocupado > 0) e.manso = 1; // ele vem parar ao seu lado: o corpo só fere depois do golpe
    if (this.passo) this.avancarPasso(dt);
    if (this.rolando) this.avancarPedra(dt);
    if (this.aneis.length) this.avancarAneis();
    if (this.abrigo && this.relogio >= this.abrigoAte) this.apagarAbrigo();
    if (this.coroaCai >= 0) this.coroaCai += dt;
    this.botas.avancar(dt);
  }

  /** Enquanto a pedra rola ele não salta até você: no ar a luta dele para, e ela voltaria a rolar depois, já sem a faixa. */
  surgirPerto(dx, dy) { return !this.rolando && super.surgirPerto(dx, dy); }

  // O passo que leva o corpo até o golpe

  /** Sai daqui a "atraso" segundos e chega em "dura", com a bota da frente em (x, y). */
  pisarEm(x, y, dura = PASSO, atraso = 0) {
    const { e } = this;
    const para = x < e.x ? -1 : 1;
    this.passo = { x0: e.x, y0: e.y, x1: x - para * PE.x, y1: y - PE.y, t: -atraso, dura };
    e.sprite.setFlipX(para < 0);
  }

  avancarPasso(dt) {
    const { e, passo: p } = this;
    p.t += dt;
    if (p.t < 0) return;
    const f = min(1, p.t / p.dura);
    const g = f * f * (3 - 2 * f); // sai devagar e chega com o peso
    e.x = p.x0 + (p.x1 - p.x0) * g;
    e.y = p.y0 + (p.y1 - p.y0) * g;
    e.altura = sin(f * PI) * min(40, 8 + hypot(p.x1 - p.x0, p.y1 - p.y0) * 0.14);
    if (f < 1) return;
    this.passo = null;
    e.altura = 0;
  }

  // Ataques

  /** Um passo gigante até onde você está. Se o pé cai num buraco que já existia, afunda. */
  pisao() {
    const { cena: { jogador: { x, y } } } = this;
    const n = this.dados.pisao;
    const alvo = this.buracoSob(x, y, n.aviso);
    const onde = alvo ?? this.cena.jogador;
    this.pisarEm(onde.x, onde.y, PASSO, n.aviso - PASSO);
    this.botas.descer(onde.x, onde.y, n.aviso, false, true);
    this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, dano: n.dano, aoDisparar: () => this.pisou(x, y, n, true, alvo) });
    this.parar(n.aviso + FOLGA);
  }

  /** A cratera que vai prender o pé se o golpe cair aqui, já avisada na tela, ou null. */
  buracoSob(x, y, espera) {
    const { barreiras, dicas } = this.cena;
    const b = barreiras.crateraPerto(x, y, this.dados.pisao.afunda);
    if (!b) return null;
    b.racha = true;
    this.armadilha = b;
    barreiras.manter(b, espera + this.dados.atolado.tempo + 0.5);
    dicas?.mostrar('buraco');
    return b;
  }

  pisou(x, y, { raio, horda }, abre, alvo) {
    pisar(this.cena, x, y, { raio, parte: horda, cratera: abre && !alvo ? this.dados.cratera : null });
    if (alvo?.vivo) this.afundar(alvo);
  }

  /** O truque da luta: o pé entra no buraco e fica. A cratera se parte quando ele se solta. */
  afundar(b) {
    const { e, cena: { efeitos } } = this;
    const { atolado } = this.dados;
    this.passo = null;
    e.altura = 0;
    e.x = b.x - (e.sprite.flipX ? -1 : 1) * PRESO;
    e.y = b.y - PE.y;
    this.buraco = b;
    this.apagarAbrigo();
    b.racha = false;
    this.armadilha = null;
    this.tombar(atolado);
    efeitos.anim('nova_gelo', 7, b.x, b.y, { escala: 0.7, duracao: 0.4, camada: 9.9 });
    efeitos.fagulhas('gelo', 16, b.x, b.y, 130);
    tocar('reiAtola', e);
  }

  levantar() {
    super.levantar();
    if (!this.buraco) return;
    this.cena.barreiras.derreter(this.buraco);
    this.buraco = null;
    this.cena.efeitos.tremer(2, 140);
  }

  /** Ele bate no chão do outro lado de um buraco perto de você: quem fica atrás do buraco não é ferido. */
  onda() {
    const { cena, cena: { jogador, barreiras } } = this;
    const n = this.dados.onda;
    const b = barreiras.crateraPerto(jogador.x, jogador.y, n.perto);
    if (!b) { this.trocarPor('pisao'); return; }
    cena.dicas?.mostrar('abrigo');
    // Quase do lado oposto ao seu, para o abrigo ser perto e a volta ser curta.
    const a = atan2(jogador.y - b.y, jogador.x - b.x) + PI + algumLado() * entre(n.desvio);
    const dupla = this.parteDaVida < n.dupla.vida;
    const total = n.aviso + (dupla ? n.dupla.depois : 0) + (n.alcance - n.r0) / n.velocidade;
    b.acesa = true;
    barreiras.manter(b, total + 0.3);
    this.abrigo = b;
    this.abrigoAte = this.relogio + total;
    this.ondas.length = 0;
    this.bater(b, a);
    if (!dupla) { this.parar(n.aviso + FOLGA); return; }
    const giro = algumLado() * entre(n.dupla.giro);
    this.marcar(n.dupla.depois, () => { this.tempoDePose = 0; this.bater(b, a + giro); tocar('chefe_onda', this.e); });
    this.parar(n.dupla.depois + n.aviso + FOLGA);
  }

  /** Um anel inteiro, com a brecha azul passando pela cratera. */
  bater(b, a) {
    const { cena: { efeitos } } = this;
    const n = this.dados.onda;
    const x = b.x + cos(a) * n.longe;
    const y = b.y + sin(a) * n.longe;
    this.pisarEm(x, y, PASSO, n.aviso - PASSO);
    this.passo.x1 = x; // aqui bate o corpo inteiro, de frente para o buraco
    this.e.sprite.setFlipX(b.x < x);
    this.botas.descer(x, y, n.aviso, false, true);
    const p = this.perigo({ forma: 'anel', adiante: true, x, y, r0: n.r0, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha, angulo: a + PI, aviso: n.aviso, ativo: (n.alcance - n.r0) / n.velocidade, dano: n.dano, aoDisparar: () => {
      efeitos.tremer(4, 420);
      efeitos.fagulhas('terra', 14, x, y, 130);
      efeitos.anim('nova_gelo', 7, x, y, { escala: 0.8, duracao: 0.4, camada: 9.9 });
      this.aneis.push({ p, r: 0 });
    } });
    this.ondas.push(p);
  }

  apagarAbrigo() {
    if (this.abrigo) this.abrigo.acesa = false;
    this.abrigo = null;
    this.ondas.length = 0;
  }

  /** A crista também leva a horda, aos poucos, menos quem está atrás do buraco. */
  avancarAneis() {
    const { cena, alvos } = this;
    for (let i = this.aneis.length - 1; i >= 0; i--) {
      const a = this.aneis[i];
      const { p } = a;
      const r = raioDoAnel(p, p.t);
      const acabou = p.t >= fimDoPerigo(p);
      if (r < a.r + CRISTA && !acabou) continue;
      alvos.length = 0;
      cena.horda.noCirculo(p.x, p.y, r, this.guardar);
      for (const o of alvos) {
        const d = hypot(o.x - p.x, o.y - p.y);
        if (!o.vivo || d < a.r || d >= r || diferencaDeAngulo(atan2(o.y - p.y, o.x - p.x), p.angulo) <= p.brecha) continue;
        cena.danificar(o, o.vidaMax * this.dados.onda.horda, 'gigantes', p.x, p.y, 60, true);
      }
      a.r = r;
      if (acabou) this.aneis.splice(i, 1);
    }
  }

  varrida() {
    const { e, cena: { horda, efeitos } } = this;
    const n = this.dados.varrida;
    const angulo = this.anguloDaHeroina();
    const { x, y } = e;
    e.sprite.setFlipX(cos(angulo) < 0);
    this.perigo({ forma: 'leque', x, y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, dano: n.dano, aoDisparar: () => {
      efeitos.tremer(3, 200);
      // A neve sobe na ordem em que o braço passa.
      for (const f of [-0.7, -0.25, 0.25, 0.7]) efeitos.fagulhas('gelo', 5, x + cos(angulo + f * n.abertura) * n.raio * 0.8, y + sin(angulo + f * n.abertura) * n.raio * 0.8, 120);
      this.alvos.length = 0;
      horda.noLeque(x, y, n.raio, angulo, n.abertura, this.guardar);
      this.ferirAlvos(n.horda, x, y);
    } });
    this.parar(n.aviso + FOLGA);
  }

  ferirAlvos(parte, x, y) { for (const o of this.alvos) if (o.vivo) this.cena.danificar(o, o.vidaMax * parte, 'gigantes', x, y, 60, true); }

  /** Um pedaço da muralha rola em linha reta. A faixa já para no primeiro buraco, que a pedra tapa. */
  pedra() {
    const { e, cena: { barreiras, efeitos } } = this;
    const n = this.dados.pedra;
    const a = this.anguloDaHeroina();
    const [ux, uy, meia] = [cos(a), sin(a), n.largura / 2];
    const { x, y } = e;
    let corre = n.distancia - meia;
    const achado = barreiras.blocoNaLinha(x, y, x + ux * corre, y + uy * corre, n.largura);
    const bloco = achado?.bloco ?? null;
    if (achado) corre = max(PEDRA, corre * achado.t);
    const tempo = (corre - PEDRA) / n.velocidade;
    if (bloco) barreiras.manter(bloco, n.aviso + tempo + 0.4);
    e.sprite.setFlipX(ux < 0);
    this.batidos.clear();
    this.rolando = { x: x + ux * PEDRA, y: y + uy * PEDRA, vx: ux * n.velocidade, vy: uy * n.velocidade, espera: n.aviso, falta: tempo, andou: 0, bloco };
    // A faixa só avisa. Quem fere é a pedra passando.
    this.rolando.faixa = this.perigo({ forma: 'faixa', x, y, x2: x + ux * (corre + meia), y2: y + uy * (corre + meia), largura: n.largura, aviso: n.aviso, ativo: tempo, fraca: true, fica: true, aoDisparar: () => {
      if (this.rolando) this.rolando.espera = 0;
      efeitos.tremer(3, 200);
      efeitos.fagulhas('terra', 8, x + ux * PEDRA, y + uy * PEDRA + 10, 100);
    } });
    this.parar(n.aviso + FOLGA);
  }

  avancarPedra(dt) {
    const { cena, rolando: r, batidos, alvos } = this;
    if (r.espera > 0) return; // quem solta é o aviso
    const n = this.dados.pedra;
    const { x, y } = r;
    const passo = min(dt, r.falta);
    r.x += r.vx * passo;
    r.y += r.vy * passo;
    r.andou += n.velocidade * passo;
    if (r.faixa) { r.faixa.x = r.x - r.vx * RASTRO; r.faixa.y = r.y - r.vy * RASTRO; } // atrás da pedra o chão já é seguro: o rosa encolhe
    r.falta -= dt;
    const { jogador } = cena;
    if (distanciaAoSegmento(jogador.x, jogador.y, x, y, r.x, r.y) < n.largura / 2 + 5) jogador.ferir(n.dano * this.dano, this.dados);
    alvos.length = 0;
    cena.horda.naFaixa(x, y, r.x, r.y, n.largura, this.guardar);
    for (const o of alvos) {
      if (!o.vivo || batidos.has(o)) continue;
      batidos.add(o);
      cena.danificar(o, o.vidaMax * n.horda, 'gigantes', r.x, r.y, 60, true);
    }
    if (r.falta > 0) return;
    this.rolando = null;
    cena.efeitos.fagulhas('terra', 14, r.x, r.y, 130);
    if (r.bloco?.vivo) { cena.barreiras.derreter(r.bloco, false); cena.efeitos.tremer(2, 140); return; }
    cena.efeitos.anim('nova_gelo', 7, r.x, r.y, { escala: 0.45, duracao: 0.3, camada: 9.9, marca: false });
    tocar('blocoQuebra', r);
  }

  /** Cinco pisadas em linha, a do meio em você. Ele olha onde pisa e pula os buracos, menos quando mira em você. */
  caminhada() {
    const { cena: { jogador, barreiras } } = this;
    const n = this.dados.caminhada;
    const pontos = pontosDasPisadas({ x: jogador.x, y: jogador.y, angulo: this.anguloDaHeroina(), pisadas: n.pisadas, passo: n.passo, lado: n.lado });
    const meio = (n.pisadas - 1) / 2;
    const alvo = this.buracoSob(jogador.x, jogador.y, n.aviso + meio * n.cada);
    const vai = pontos.map((p, i) => i === meio || !barreiras.crateraPerto(p.x, p.y, n.pula));
    /** Depois da pisada i, o corpo já sai para a próxima que ele vai dar. */
    const seguir = (i) => {
      let k = i + 1;
      while (k < n.pisadas && !vai[k]) k++;
      if (k >= n.pisadas) return;
      const onde = k === meio && alvo ? alvo : pontos[k];
      const dura = i < 0 ? PASSO : (k - i) * n.cada;
      this.pisarEm(onde.x, onde.y, dura, i < 0 ? n.aviso + k * n.cada - PASSO : 0);
    };
    let ultima = 0;
    pontos.forEach((p, i) => {
      if (!vai[i]) return;
      ultima = i;
      const onde = i === meio && alvo ? alvo : p;
      this.botas.descer(onde.x, onde.y, n.aviso + i * n.cada, i % 2 === 1, true);
      this.perigo({ forma: 'circulo', x: p.x, y: p.y, raio: n.raio, aviso: n.aviso, atraso: i * n.cada, dano: n.dano, aoDisparar: (perigo) => {
        if (i === meio && alvo?.vivo) this.esquecer(perigo);
        else seguir(i);
        this.pisou(p.x, p.y, n, n.abre.includes(i), i === meio ? alvo : null);
      } });
    });
    seguir(-1);
    this.parar(n.aviso + ultima * n.cada + FOLGA);
  }

  /** O pé vai prender: as marcas que faltavam somem, e só esta ainda fere. */
  esquecer(perigo) {
    const { perigos } = this.cena;
    perigos.apagarDe(this);
    perigos.lista.push(perigo);
    this.botas.limpar();
  }

  /** Da segunda volta: cada buraco cospe gelo, do mais perto dele ao mais longe. */
  eco() {
    const { e, cena: { barreiras, horda, efeitos } } = this;
    const n = this.dados.eco;
    const longe = (b) => hypot(b.x - e.x, b.y - e.y);
    const bocas = barreiras.blocos.filter((b) => b.vivo && b.cratera).sort((p, q) => longe(p) - longe(q));
    if (!bocas.length) { this.trocarPor('pisao'); return; }
    bocas.forEach((b, i) => {
      barreiras.manter(b, n.aviso + i * n.intervalo + 0.5);
      this.perigo({ forma: 'circulo', x: b.x, y: b.y, raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, aoDisparar: () => {
        efeitos.anim('nova_gelo', 7, b.x, b.y, { escala: n.raio / 80, duracao: 0.32 });
        efeitos.fagulhas('gelo', 8, b.x, b.y - 6, 150);
        efeitos.tremer(2, 90);
        this.alvos.length = 0;
        horda.noCirculo(b.x, b.y, n.raio, this.guardar);
        this.ferirAlvos(n.horda, b.x, b.y);
      } });
    });
    this.parar(n.aviso + (bocas.length - 1) * n.intervalo + FOLGA);
  }

  /** O golpe pedido não cabe agora (a sala de testes chama qualquer um): dá outro, com a pose dele. */
  trocarPor(id) {
    this.ultimo = id;
    this[id]();
  }

  // A pose

  /** Andando na Caminhada, cada pisada levanta e baixa a bota de novo. */
  quadroDoAtaque() {
    const { aviso, cada } = this.dados.caminhada;
    const t = this.tempoDePose;
    if (this.tombada > 0 || this.ultimo !== 'caminhada' || t < aviso) return super.quadroDoAtaque();
    const f = (t - aviso) % cada;
    this.tempoDePose = this.passo && f > cada * 0.5 ? aviso - 0.02 : aviso + f;
    const q = super.quadroDoAtaque();
    this.tempoDePose = t;
    return q;
  }

  // A coroa

  /** Na primeira fase ela racha; na segunda, se solta e se parte no chão. */
  perderCoroa() {
    const { e, coroa, cena: { efeitos } } = this;
    efeitos.tremer(3, 300);
    efeitos.fagulhas('gelo', 14, e.sprite.x, e.sprite.y - 70, 120);
    tocar('coroaRacha', e);
    if (this.etapa < 2) { coroa.setFrame('coroa_1'); return; }
    coroa.setFrame('coroa_1');
    this.coroaCai = 0;
    this.soltou = { x: coroa.x, y: coroa.y, lado: e.sprite.flipX ? 1 : -1, chao: e.y + 40 };
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    if (!this.botas) return;
    this.botas.desenhar(tempo);
    this.desenharPedra();
    this.desenharSinais(tempo);
    const { e, coroa } = this;
    if (this.coroaCai >= 0) { this.desenharQueda(); return; }
    if (this.etapa >= 2) return;
    const { sprite: s } = e;
    const p = e.vivo && coroaEm(e.quadro);
    coroa.setVisible(Boolean(p));
    if (!p) return;
    const virado = s.flipX ? -1 : 1;
    coroa.setPosition(s.x + p.x * virado, s.y + p.y).setRotation((p.g ?? 0) * virado).setFlipX(s.flipX).setDepth(s.depth + 0.01);
    if (coroa.tintMode !== s.tintMode) coroa.setTintMode(s.tintMode);
    if (coroa.tintTopLeft !== s.tintTopLeft) coroa.setTint(s.tintTopLeft);
  }

  /** A coroa salta da cabeça, gira e se parte quando toca o chão. */
  desenharQueda() {
    const { coroa, soltou: c, cena: { efeitos } } = this;
    const f = this.coroaCai / COROA_CAI;
    if (f < 1) {
      coroa.setPosition(Math.round(c.x + c.lado * 46 * f), Math.round(c.y + (c.chao - c.y) * f * f - sin(f * PI) * 26)).setRotation(c.lado * f * 2.6).setDepth(12).setVisible(true);
      return;
    }
    this.coroaCai = -1;
    coroa.setVisible(false);
    efeitos.fagulhas('gelo', 18, c.x + c.lado * 46, c.chao, 150);
    efeitos.tremer(2, 120);
    tocar('blocoQuebra', this.e);
  }

  /** Com a horda por cima do buraco, o azul aparece acima dela: onde ficar durante a Onda e onde o pé dele vai prender. */
  desenharSinais(tempo) {
    const { sinais: g, abrigo: b, armadilha: a } = this;
    g.clear();
    const pulsa = 1.5 * sin(tempo * 9);
    if (a?.vivo) g.lineStyle(2, COR.seguro, 1).strokeCircle(a.x, a.y, 25 + pulsa);
    if (!b?.vivo) return;
    g.lineStyle(2, COR.seguro, 0.9).strokeCircle(b.x, b.y, 25 + pulsa);
    // Na onda dupla, o lugar já passa para o outro lado assim que a primeira crista foi embora.
    const onda = this.ondas.find((p) => raioDoAnel(p, p.t) < this.dados.onda.longe + ABRIGO + 16);
    if (!onda) return;
    const x = b.x + cos(onda.angulo) * ABRIGO;
    const y = b.y + sin(onda.angulo) * ABRIGO;
    g.fillStyle(COR.seguro, 0.4).fillCircle(x, y, 10 + pulsa).lineStyle(2, 0xffffff, 0.9).strokeCircle(x, y, 10 + pulsa);
  }

  desenharPedra() {
    const { rocha, rolando: r } = this;
    if (!r) { if (rocha.visible) rocha.setVisible(false); return; }
    // Durante o aviso ela está nas mãos dele, no próprio desenho da pose.
    if (r.andou < NAS_MAOS) { rocha.setVisible(false); return; }
    const quica = Math.abs(sin(r.andou / 34)) * 5;
    rocha.setFrame(PEDRAS[floor(r.andou / 16) % 4]).setPosition(Math.round(r.x), Math.round(r.y + 2 - quica)).setFlipX(r.vx < 0).setVisible(true);
  }

  cair() {
    const { barreiras } = this.cena;
    super.cair();
    this.e.altura = 0;
    this.passo = this.rolando = this.abrigo = this.armadilha = this.buraco = null;
    this.aneis.length = this.ondas.length = 0;
    this.sinais.destroy();
    this.coroa.destroy();
    this.rocha.destroy();
    this.botas.destruir();
    for (const b of barreiras.blocos) if (b.cratera) barreiras.derreter(b, false); // a neve cobre tudo o que ele abriu
  }
}
