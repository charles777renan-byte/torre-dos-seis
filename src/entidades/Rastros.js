import { RASTRO } from '../dados/inimigosDoRio.js';
import { QUADROS_DE_FOGO, pintarRastro } from '../arte/rastros.js';
import { tocar } from '../sistemas/som.js';

const PES = 6; // quem pisa no fogo é o pé, como no gelo e na lava
const FOLGA = 1; // o fogo só pega com o pé um pouco dentro da borda desenhada
const CORPO = 7; // o que você precisa de cada lado para passar
const MESMO = 0.45; // mais perto que esta parte do raio, o fogo novo só renova o que já está ali
const RUMOS = 48;
const PASSO = (Math.PI * 2) / RUMOS;
const LAVA = [30, 70, 120]; // onde se olha se um rumo cai na lava
const COS = Array.from({ length: RUMOS }, (_, i) => Math.cos(i * PASSO));
const SENO = Array.from({ length: RUMOS }, (_, i) => Math.sin(i * PASSO));

/**
 * O fogo da horda no chão: o rastro da Salamandra e a poça do Slime de Magma. Só fere você. O fogo dos heróis é outro: ver Brasas.
 * Vizinhos valem como uma mancha só. Fogo novo nunca fecha você: sempre sobra uma fatia aberta em volta.
 */
export class Rastros {
  constructor(cena) {
    this.cena = cena;
    this.lista = Array.from({ length: RASTRO.quantos }, () => ({ x: 0, y: 0, raio: 0, t: 0, resta: 0, poca: false, chiou: false, borda: null, miolo: null, lingua: null, quadro: -1, feito: 0 }));
    this.acesos = 0;
    this.pocas = 0;
    this.semFerir = 0;
    this.fechado = new Uint8Array(RUMOS);
  }

  /** Põe fogo no chão por "tempo" segundos ao todo, contando o aviso. Devolve true se há fogo ali. */
  por(x, y, raio = 11, tempo = 3, aviso = RASTRO.aviso, poca = false) {
    if (this.cena.mare?.emLava?.(x, y)) return false; // em cima da lava não há o que riscar
    raio = Math.round(raio); // cada tamanho é um desenho que fica guardado: o soco do Titã pede raios quebrados
    let livre = null;
    let velho = null;
    const perto = (raio * MESMO) ** 2;
    for (const f of this.lista) {
      if (f.resta <= 0) { livre ??= f; continue; }
      if (f.raio === raio && (f.x - x) ** 2 + (f.y - y) ** 2 < perto) { f.resta = Math.max(f.resta, tempo); return true; }
      if (!velho || f.resta < velho.resta) velho = f;
    }
    if (this.fecharia(x, y, raio)) return false;
    const f = livre ?? velho; // sem lugar, o que está mais perto de apagar dá a vez
    if (f.resta > 0 && f.poca) this.pocas--;
    if (f.resta <= 0) this.acesos++;
    Object.assign(f, { x, y, raio, t: -aviso, resta: tempo, poca, chiou: false, quadro: -1 });
    if (poca) this.pocas++;
    this.vestir(f);
    return true;
  }

  vestir(f) {
    const { cena } = this;
    if (!cena.textures) return; // sem tela
    if (f.feito !== f.raio) {
      f.feito = f.raio;
      const [borda, miolo, lingua] = pintarRastro(cena, f.raio);
      if (f.borda) { f.borda.setTexture(borda, 0); f.miolo.setTexture(miolo, QUADROS_DE_FOGO); f.lingua.setTexture(lingua, 0); } else {
        f.borda = cena.add.image(0, 0, borda, 0).setDepth(8.9);
        f.miolo = cena.add.image(0, 0, miolo, QUADROS_DE_FOGO).setDepth(8.95);
        f.lingua = cena.add.image(0, 0, lingua, 0).setDepth(10.6); // por cima da horda, por baixo dos chefes e de você
      }
    }
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    f.borda.setPosition(x, y).setVisible(true);
    f.miolo.setPosition(x, y).setVisible(true);
    f.lingua.setPosition(x, y).setFlipX((x + y) % 2 !== 0).setVisible(false); // só quando já queima; o espelho tira as línguas da fila
  }

  /** Com mais este fogo, ainda sobra em volta de você um caminho aberto, sem fogo e sem lava? O que está embaixo dos seus pés não conta: dele você já tem de sair. */
  fecharia(x, y, raio) {
    const { jogador, mare } = this.cena;
    const jx = jogador.x;
    const jy = jogador.y + PES;
    if (Math.hypot(x - jx, y - jy) > RASTRO.alcance) return false;
    const { fechado } = this;
    fechado.fill(0);
    this.tapar(x - jx, y - jy, raio);
    for (const f of this.lista) if (f.resta > 0) this.tapar(f.x - jx, f.y - jy, f.raio);
    if (mare?.ativa) {
      for (let i = 0; i < RUMOS; i++) {
        if (fechado[i]) continue;
        for (const d of LAVA) if (mare.emLava(jx + COS[i] * d, jy + SENO[i] * d)) { fechado[i] = 1; break; }
      }
    }
    const pede = Math.ceil(RASTRO.saida / PASSO);
    let seguidos = 0;
    for (let i = 0; i < RUMOS + pede; i++) {
      seguidos = fechado[i % RUMOS] ? 0 : seguidos + 1;
      if (seguidos > pede) return false; // um rumo a mais: as pontas da fatia são os rumos, e não os meios
    }
    return true;
  }

  /** Marca os rumos que este fogo tapa, já com a largura do seu corpo. */
  tapar(dx, dy, raio) {
    const d = Math.hypot(dx, dy);
    const r = raio + CORPO;
    if (d <= raio || d > RASTRO.alcance) return;
    const meio = Math.atan2(dy, dx);
    const meia = d <= r ? Math.PI / 2 : Math.asin(r / d);
    const ate = Math.floor((meio + meia) / PASSO);
    for (let i = Math.ceil((meio - meia) / PASSO); i <= ate; i++) this.fechado[(i + RUMOS * 2) % RUMOS] = 1;
  }

  /** O fogo que queima neste ponto, ou null. O que ainda avisa só conta com "avisos", para o robô. */
  em(x, y, folga = -FOLGA, avisos = false) {
    if (!this.acesos) return null;
    for (const f of this.lista) {
      if (f.resta <= 0 || (f.t < 0 && !avisos)) continue;
      const dx = f.x - x;
      const dy = f.y - y;
      const r = f.raio + folga;
      if (dx * dx + dy * dy <= r * r) return f;
    }
    return null;
  }

  avancar(dt) {
    if (this.semFerir > 0) this.semFerir -= dt;
    if (!this.acesos) return;
    const { mare } = this.cena;
    const sobe = mare?.fase === 'sobe' || mare?.fase === 'cheia'; // a lava que sobe engole o fogo
    for (const f of this.lista) {
      if (f.resta <= 0) continue;
      f.t += dt;
      if ((f.resta -= dt) <= 0 || (sobe && mare.emLava(f.x, f.y))) { this.apagar(f); continue; }
      if (f.poca && !f.chiou && f.t >= 0) { f.chiou = true; tocar('pocaChia', f); }
    }
    const { jogador } = this.cena;
    if (this.semFerir > 0 || jogador.passaPorCima || jogador.esquivando > 0 || !this.em(jogador.x, jogador.y + PES)) return;
    if (!jogador.ferir(RASTRO.dano, RASTRO.causa)) return;
    this.semFerir = RASTRO.cada;
    jogador.invulneravel = Math.min(jogador.invulneravel, RASTRO.protege);
  }

  apagar(f) {
    f.resta = 0;
    this.acesos--;
    if (f.poca) this.pocas--;
    f.poca = false;
    f.borda?.setVisible(false);
    f.miolo?.setVisible(false);
    f.lingua?.setVisible(false);
  }

  /** Troca de andar, guardião ou fim: apaga tudo na hora. */
  limpar() {
    for (const f of this.lista) if (f.resta > 0) this.apagar(f);
    this.semFerir = 0;
  }

  desenhar(tempo) {
    if (!this.acesos) return;
    const passo = Math.floor(tempo * 8);
    const pisca = Math.floor(tempo * 14) % 2 === 0;
    for (let i = 0; i < this.lista.length; i++) {
      const f = this.lista[i];
      if (f.resta <= 0 || !f.borda) continue;
      const q = f.t < 0 ? QUADROS_DE_FOGO + (passo & 1) : (passo + i) % QUADROS_DE_FOGO;
      if (q !== f.quadro) { f.quadro = q; f.miolo.setFrame(q); if (f.t >= 0) f.lingua.setFrame(q); }
      const ve = f.resta > RASTRO.some || pisca;
      if (f.borda.visible !== ve) { f.borda.setVisible(ve); f.miolo.setVisible(ve); }
      if (f.lingua.visible !== (ve && f.t >= 0)) f.lingua.setVisible(ve && f.t >= 0);
    }
  }
}
