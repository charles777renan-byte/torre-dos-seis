import { tocar } from '../sistemas/som.js';
import { texto, vizinho } from './ui.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { QUADROS, animada, folhaDaCasa } from '../arte/raridades.js';
import { HEROIS } from '../dados/herois.js';
import { folhaDe } from '../arte/vestir.js';
import { skinVestida } from '../sistemas/skins.js';

// Peças do estilo Pedra e cristal: ardósia, moldura de pedra, rebites de bronze e o pano do cachecol.
export const PEDRA = {
  ardosia: 0x1b1a2c, faixa: 0x25243a, aceso: 0x33304a, funda: 0x100f1c, pedra: 0x6f7090, clara: 0xa9abc6, junta: 0x3a3a56,
  bronze: 0xd89a4c, brilho: 0xffe0a0, pano: 0x8c2340, panoLuz: 0xb8365a, texto: 0xf4f0ff, fraco: 0xa8a6c4, ouro: 0xffd35c, sobe: 0x7cf08c, cai: 0xff8a8a, mana: 0x4cc8f0,
};
/** Tons dos botões: [corpo, sombra, luz]. Azul: principal. Ouro: melhorar. Vermelho: gastar ou sair. Pedra: o resto. */
export const TOM = {
  azul: [0x3a7ce0, 0x1f4a9c, 0x8cc0ff], vermelho: [0xd8404c, 0x8c1f30, 0xff9a9a], ouro: [0xd89a2c, 0x8c5a14, 0xffe08c], pedra: [0x55566f, 0x2e2e44, 0x8e90ac],
  apagado: [0x2b2a40, 0x1d1c2c, 0x3a3a56], // a ação não vale agora
};

/** Cores das barras de vida: [corpo, luz]. */
export const VIDA = { cheia: [0xe0384c, 0xff9aa4], aviso: [0xffa0a8, 0xffffff], fundo: 0x34233a };

export const ret = (g, x, y, l, a, cor, alfa = 1) => g.fillStyle(cor, alfa).fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(a));

/** Painel de ardósia. Com título, ganha a faixa de pano costurada; devolve o texto dela. */
export function painelDePedra(cena, g, x, y, l, a, titulo = '') {
  ret(g, x + 3, y + 4, l, a, 0x05050c, 0.45);
  ret(g, x, y, l, a, PEDRA.funda);
  ret(g, x + 1, y + 1, l - 2, a - 2, PEDRA.pedra);
  ret(g, x + 1, y + 1, l - 2, 1, PEDRA.clara);
  ret(g, x + 1, y + 1, 1, a - 2, PEDRA.clara);
  ret(g, x + 3, y + 3, l - 6, a - 6, PEDRA.junta);
  ret(g, x + 4, y + 4, l - 8, a - 8, PEDRA.ardosia);
  for (const [cx, cy] of [[x - 1, y - 1], [x + l - 6, y - 1], [x - 1, y + a - 6], [x + l - 6, y + a - 6]]) {
    ret(g, cx, cy, 7, 7, PEDRA.funda);
    ret(g, cx + 1, cy + 1, 5, 5, PEDRA.bronze);
    ret(g, cx + 1, cy + 1, 4, 1, PEDRA.brilho);
    ret(g, cx + 1, cy + 1, 1, 4, PEDRA.brilho);
  }
  if (!titulo) return null;
  ret(g, x + 4, y + 4, l - 8, 20, PEDRA.pano);
  ret(g, x + 4, y + 4, l - 8, 2, PEDRA.panoLuz);
  for (let i = x + 6; i < x + l - 6; i += 4) ret(g, i, y + 21, 2, 1, PEDRA.bronze);
  return texto(cena, x + 14, y + 7, titulo, { cor: PEDRA.texto });
}

/** Bloco de pedra que afunda quando está em foco. */
export function bloco(g, x, y, l, a, [cor, sombra, luz], foco = false) {
  const d = foco ? 1 : 0;
  ret(g, x - 1, y - 1 + d, l + 2, a + 5 - d, PEDRA.funda);
  ret(g, x, y + a, l, 3, sombra);
  ret(g, x, y + d, l, a, cor);
  ret(g, x, y + d, l, 2, luz);
  ret(g, x, y + d, 2, a, luz);
  ret(g, x + l - 2, y + d, 2, a, sombra);
}

/** Casa quadrada para um ícone. */
export function vaga(g, x, y, l, borda = PEDRA.junta, fundo = PEDRA.funda, a = l) {
  ret(g, x, y, l, a, borda);
  ret(g, x + 1, y + 1, l - 2, a - 2, fundo);
}

const claro = (cor) => [16, 8, 0].reduce((s, d) => s | (Math.round(((cor >> d) & 255) + (255 - ((cor >> d) & 255)) * 0.5) << d), 0);

/** Um cristal de Ruptura, de 5 por 7. Apagado, só o contorno. */
export function cristal(g, x, y, cor, aceso = true) {
  [1, 3, 5, 5, 5, 3, 1].forEach((l, i) => ret(g, x + (5 - l) / 2, y + i, l, 1, aceso ? cor : PEDRA.junta));
  if (aceso) { ret(g, x + 2, y + 1, 1, 2, 0xffffff); ret(g, x + 1, y + 2, 1, 2, 0xffffff, 0.7); } else [1, 3, 3, 3, 1].forEach((l, i) => ret(g, x + (5 - l) / 2, y + 1 + i, l, 1, PEDRA.funda));
}

/** As duas Rupturas de uma magia, uma fileira para cada, encostadas à direita em "fim". A de baixo entra nos vãos da de cima: juntas ocupam 13 px de altura. */
export function duasFileiras(g, fim, y, rupturas) {
  rupturas.forEach((r, i) => { for (let k = 0; k < r.nivel; k++) cristal(g, fim - 5 - i * 3 - k * 6, y + i * 6, RUPTURAS[r.id].cor); });
}

/** Níveis em blocos dourados, com uma luz em cima. Devolve onde a fileira termina, para os cristais da Ruptura continuarem dela. */
export function trilha(g, x, y, nivel, maximo, a = 4) {
  const l = maximo > 3 ? 8 : 14; // três níveis ocupam o mesmo que cinco
  for (let i = 0; i < maximo; i++) {
    ret(g, x + i * (l + 2), y, l, a, i < nivel ? PEDRA.ouro : PEDRA.junta);
    if (i < nivel) ret(g, x + i * (l + 2), y, l, 1, claro(PEDRA.ouro));
  }
  return x + maximo * (l + 2) + 1;
}
/** O bloco do nível que falta ganhar, para piscar por cima da trilha. */
export function blocoDaTrilha(g, x, y, i, maximo, a = 4) { const l = maximo > 3 ? 8 : 14; ret(g, x + i * (l + 2), y, l, a, 0xffffff); }

/** Os rostos de quem está com uma peça, com a skin de cada um, a partir do canto dela. Dourado: o herói da tela. Cabem dois; se forem mais, fica o primeiro e quantos faltam. */
export function rostos(cena, g, salvo, quem, x, y, daqui = null) {
  const partes = [];
  const vistos = quem.length > 2 ? 1 : quem.length;
  quem.slice(0, vistos).forEach((h, i) => {
    const cx = x + i * 19;
    vaga(g, cx, y, 18, h === daqui ? PEDRA.ouro : PEDRA.clara, h === daqui ? 0x3a5a9c : PEDRA.aceso, 14);
    partes.push(cena.add.image(cx + 1 - 29, y + 1 - 23, folhaDe(cena, h, skinVestida(salvo, h)), `${h}_parada_0`).setOrigin(0).setCrop(29, 23, 16, 12).setDepth(3));
  });
  if (quem.length > vistos) partes.push(texto(cena, x + 21, y, `+${quem.length - vistos}`, { cor: PEDRA.texto, contorno: true }).setDepth(3));
  return partes;
}

const LUGARES = 6; // rostos à vista no seletor

/**
 * Fileira de rostos para trocar de herói: seis lugares, com os presos em sombra. Com mais de seis, as pontas ganham setas.
 * "livres" são os ids que dá para escolher. "avisos" ({ id: quantos }) põe um número dourado no canto de quem tem algo esperando.
 * Quem usa guarda em "cena.fila" onde ela parou (zerada no create) e tem montar(). Devolve o que criou.
 */
export function seletorDeHerois(cena, g, { x, y, l, a = 30, salvo, livres, atual, trocar, preso, avisos = {} }) {
  const partes = [];
  const avisar = (ax, conta) => {
    const s = cena.add.graphics().setDepth(2);
    ret(s, ax - 7, y - 6, 13, 14, PEDRA.funda);
    ret(s, ax - 6, y - 5, 11, 12, PEDRA.ouro);
    partes.push(s, texto(cena, ax, y - 6, String(conta), { origem: 0.5, cor: PEDRA.funda }).setDepth(3));
  };
  const area = (ax, al, fazer) => partes.push(cena.add.zone(ax, y, al, a + 2).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer));
  const ids = Object.keys(HEROIS);
  const rola = ids.length > LUGARES;
  const margem = rola ? 11 : 0;
  const passo = (l - margem * 2) / LUGARES;
  const maximo = Math.max(0, ids.length - LUGARES);
  const fila = cena.fila ??= { topo: 0, atual: null };
  // Ela só anda sozinha para mostrar quem acabou de ser escolhido: clicar num rosto à vista não o tira do lugar.
  if (fila.atual !== atual) { const i = ids.indexOf(atual); fila.atual = atual; fila.topo = Math.max(0, Math.min(maximo, Math.max(i - LUGARES + 1, Math.min(fila.topo, i)))); }
  const { topo } = fila;
  const [rx, ry, rl, ra] = a < 28 ? [28, 21, 20, 13] : [25, 10, 23, 25]; // baixa, a fileira mostra só os olhos
  ids.slice(topo, topo + LUGARES).forEach((id, i) => {
    const cx = Math.round(x + margem + i * passo);
    const largura = Math.round(passo) - 5;
    const ativo = id === atual;
    const livre = livres.includes(id);
    const d = ativo ? 1 : 0;
    bloco(g, cx, y, largura, a, livre ? (ativo ? TOM.ouro : TOM.pedra) : TOM.apagado, ativo);
    const meio = Math.round(cx + largura / 2);
    if (livre) {
      const px = meio - Math.floor(rl / 2) - 1;
      const py = y + Math.floor((a - ra) / 2) + d;
      ret(g, px, py, rl + 1, ra, ativo ? 0x3a5a9c : PEDRA.funda);
      partes.push(cena.add.image(px - rx, py - ry, folhaDe(cena, id, skinVestida(salvo, id)), `${id}_parada_0`).setOrigin(0).setCrop(rx, ry, rl, ra));
    } else cadeado(g, meio, y + Math.floor(a / 2) - 1);
    if (avisos[id]) avisar(cx + largura - 3, avisos[id]);
    area(cx, largura, () => (livre ? trocar(id) : preso?.(id)));
  });
  if (rola) for (const s of [-1, 1]) {
    const ha = s < 0 ? topo > 0 : topo < maximo;
    const px = s < 0 ? x + 1 : x + l - 7;
    for (let k = 0; k < 4; k++) ret(g, s < 0 ? px + k : px + 3 - k, y + a / 2 - k, 1, k * 2 + 1, ha ? PEDRA.ouro : PEDRA.junta);
    area(s < 0 ? x - 3 : x + l - 11, 12, () => { if (!ha) return; fila.topo += s; tocar('menu'); cena.montar(); });
    // Quem espera fora da vista avisa pela seta que leva até ele.
    const fora = (s < 0 ? ids.slice(0, topo) : ids.slice(topo + LUGARES)).reduce((n, id) => n + (avisos[id] ?? 0), 0);
    if (fora) avisar(s < 0 ? x + 3 : x + l - 4, fora);
  }
  return partes;
}

/** Barra com moldura escura. "luz" é a linha clara do topo. */
export function barra(g, x, y, l, a, parte, cor, luz = PEDRA.brilho) {
  const cheio = l * Math.max(0, Math.min(1, parte));
  ret(g, x - 1, y - 1, l + 2, a + 2, PEDRA.funda);
  ret(g, x, y, l, a, VIDA.fundo);
  if (cheio < 0.5) return;
  ret(g, x, y, cheio, a, cor);
  ret(g, x, y, cheio, 1, luz);
}

export function caveira(g, x, y) {
  ret(g, x - 5, y - 5, 11, 9, PEDRA.funda);
  ret(g, x - 3, y + 3, 7, 3, PEDRA.funda);
  ret(g, x - 4, y - 4, 9, 7, PEDRA.texto);
  ret(g, x - 2, y + 2, 5, 3, PEDRA.texto);
  ret(g, x - 2, y - 1, 2, 2, PEDRA.funda);
  ret(g, x + 1, y - 1, 2, 2, PEDRA.funda);
}

/** Fileira de tracinhos: quantos de um total. */
export function pontos(g, x, y, n, total, cor, l = 8, a = 5) {
  for (let i = 0; i < total; i++) ret(g, x + i * (l + 2), y, l, a, i < n ? cor : PEDRA.junta);
}

/** Faixa do cachecol com a ponta para a direita. */
export function pano(g, x, y, l, a = 22) {
  for (let i = 0; i < a + 4; i++) {
    const meio = (a + 4) / 2;
    const ponta = Math.round(14 * (1 - Math.abs(i - meio) / meio));
    ret(g, x, y + i, l + ponta, 1, i < 3 ? PEDRA.panoLuz : PEDRA.pano);
  }
}

/** As cores do pergaminho da Guilda. */
export const PAPEL = { folha: 0xece2c6, sombra: 0xcdb98a, borda: 0x8a6a44, tinta: 0x3c2630, fraca: 0x7a5a48, lacre: 0x8c2340, feito: 0x2f6a3c };
/** Folha antiga, com um rolo em cima e outro embaixo. */
export function pergaminho(g, x, y, l, a) {
  ret(g, x + 5, y + 5, l - 4, a - 2, 0x05050c, 0.4);
  ret(g, x + 2, y + 3, l - 4, a - 6, PAPEL.borda);
  ret(g, x + 3, y + 3, l - 6, a - 6, PAPEL.folha);
  for (const lado of [x + 3, x + l - 5]) ret(g, lado, y + 3, 2, a - 6, PAPEL.sombra);
  for (let i = 0; i * 23 < a - 24; i++) { ret(g, x + 2, y + 12 + i * 23, 2, 3, PAPEL.borda); ret(g, x + l - 4, y + 20 + i * 23, 2, 3, PAPEL.borda); } // beiradas gastas
  for (const topo of [y, y + a - 7]) {
    ret(g, x - 2, topo, l + 4, 7, PAPEL.borda);
    ret(g, x - 1, topo + 1, l + 2, 5, PAPEL.sombra);
    ret(g, x - 1, topo + 1, l + 2, 2, 0xffffff, 0.55);
    for (const ponta of [x - 4, x + l + 1]) { ret(g, ponta, topo, 3, 7, PEDRA.funda); ret(g, ponta, topo + 1, 3, 5, PEDRA.bronze); }
  }
}
/** Sinal de feito. */
export const visto = (g, x, y, cor) => [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([dx, dy]) => ret(g, x + dx, y + dy, 1, 3, cor));

/** Um cadeado pequeno. Sobre uma peça, ganha contorno escuro e cor clara, para aparecer em qualquer moldura. */
export function cadeado(g, x, y, sobrePeca = false) {
  if (sobrePeca) { ret(g, x - 5, y - 6, 10, 6, PEDRA.funda); ret(g, x - 6, y - 1, 12, 9, PEDRA.funda); }
  const cor = sobrePeca ? PEDRA.texto : PEDRA.pedra;
  ret(g, x - 3, y - 5, 6, 1, cor);
  ret(g, x - 4, y - 4, 2, 4, cor);
  ret(g, x + 2, y - 4, 2, 4, cor);
  ret(g, x - 5, y, 10, 7, cor);
  ret(g, x - 1, y + 2, 2, 3, PEDRA.funda);
}

/** Quatro cantos dourados em volta do que está em foco. Respiram devagar. */
export function cantosDeFoco(cena, camada = 40) {
  const g = cena.add.graphics().setDepth(camada);
  let q = null;
  let fase = -1;
  const desenhar = (tempo) => {
    const agora = Math.floor(tempo / 450) % 2;
    if (!q || agora === fase) return;
    fase = agora;
    g.clear();
    const d = 4 + fase;
    for (const [cx, cy, sx, sy] of [[q.x - d, q.y - d, 1, 1], [q.x + q.l + d, q.y - d, -1, 1], [q.x - d, q.y + q.a + d, 1, -1], [q.x + q.l + d, q.y + q.a + d, -1, -1]]) {
      for (const [f, cor] of [[1, PEDRA.funda], [0, PEDRA.ouro]]) {
        ret(g, sx > 0 ? cx - f : cx - 9 - f, sy > 0 ? cy - f : cy - 2 - f, 9 + f * 2, 2 + f * 2, cor);
        ret(g, sx > 0 ? cx - f : cx - 2 - f, sy > 0 ? cy - f : cy - 9 - f, 2 + f * 2, 9 + f * 2, cor);
      }
    }
  };
  cena.events.on('update', desenhar);
  cena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => cena.events.off('update', desenhar));
  return { em(novo) { q = novo; fase = -1; if (!q) g.clear(); else desenhar(cena.time.now); } };
}

/**
 * Botão de pedra com a tecla desenhada dentro. Entra em navegar() como item.
 * "aviso" põe um ! no canto; "conta" põe um número.
 */
export function botao(cena, x, y, l, { a = 24, tecla = '', nome, tom = 'pedra', escala = 1, conta = '', aviso = false, ...dados }) {
  const g = cena.add.graphics();
  const t = texto(cena, 0, 0, nome, { origem: 0.5, contorno: true, escala, cor: PEDRA.texto });
  const k = tecla && texto(cena, 0, 0, tecla, { origem: 0.5, cor: PEDRA.texto });
  const lt = tecla ? Math.ceil(k.width) + 8 : 0;
  const partes = [g, t, ...(k ? [k] : [])];
  if (conta || aviso) {
    const s = cena.add.graphics().setDepth(1);
    ret(s, x + l - 9, y - 6, 13, 15, PEDRA.funda);
    ret(s, x + l - 8, y - 5, 11, 13, PEDRA.ouro);
    partes.push(s, texto(cena, x + l - 2, y - 5, conta || '!', { origem: 0.5, cor: PEDRA.funda }).setDepth(1));
  }
  const item = { x, y, l, a: a + 3, ...dados, nome, tom, partes };
  item.pintar = (foco) => {
    g.clear();
    bloco(g, x, y, l, a, TOM[item.tom], foco);
    const d = foco ? 1 : 0;
    if (k) { ret(g, x + 5, y + 4 + d, lt, a - 8, PEDRA.funda); k.setPosition(Math.round(x + 5 + lt / 2), Math.round(y + a / 2 - 7 + d)); }
    for (const o of k ? [t, k] : [t]) o.setTint(item.tom === 'apagado' ? PEDRA.pedra : PEDRA.texto);
    t.setText(item.nome).setPosition(Math.round(x + lt / 2 + (tecla ? 2 : 0) + l / 2), Math.round(y + a / 2 - 7.5 * escala + d));
  };
  item.pintar(false);
  return item;
}

/**
 * Foco por teclado e mouse numa lista de itens { x, y, l, a, usar, pintar?, dentro? }.
 * O mouse só muda o foco quando se mexe: parado sobre um item, ele não atrapalha o teclado.
 */
export function navegar(cena, itens, { inicial = 0, aoFocar = () => {} } = {}) {
  const cantos = cantosDeFoco(cena);
  let foco = -1;
  const nav = {
    get foco() { return foco; },
    focar(i, calado = false) {
      if (i < 0 || i >= itens.length || (i === foco && !calado)) return;
      itens[foco]?.pintar?.(false);
      foco = i;
      const q = itens[i];
      q.pintar?.(true);
      // "dentro" recua os cantos, para itens encostados uns nos outros.
      const d = q.dentro ?? 0;
      cantos.em({ x: q.x + d, y: q.y + d, l: q.l - d * 2, a: q.a - d * 2 });
      if (!calado) tocar('menu');
      aoFocar(q, i);
    },
    mover(dx, dy) { nav.focar(vizinho(itens, foco, dx, dy)); },
    usar() { itens[foco].usar?.(); },
  };
  itens.forEach((q, i) => {
    const area = cena.add.zone(q.x, q.y, q.l, q.a).setOrigin(0).setInteractive({ useHandCursor: true });
    area.on('pointermove', () => nav.focar(i));
    area.on('pointerdown', (p) => { nav.focar(i); if (q.clicar) q.clicar(p); else q.usar?.(); });
  });
  nav.focar(inicial, true);
  nav.teclas = {
    ArrowLeft: () => nav.mover(-1, 0), KeyA: () => nav.mover(-1, 0), ArrowRight: () => nav.mover(1, 0), KeyD: () => nav.mover(1, 0),
    ArrowUp: () => nav.mover(0, -1), KeyW: () => nav.mover(0, -1), ArrowDown: () => nav.mover(0, 1), KeyS: () => nav.mover(0, 1),
    Enter: () => nav.usar(), NumpadEnter: () => nav.usar(), Space: () => nav.usar(),
  };
  return nav;
}

/** A casa de uma peça na raridade dela: moldura, joia e fundo. O desenho vai por cima. "calma" deixa parada; "escala" amplia para as casas grandes. */
export function casaDePeca(cena, x, y, l, raridade, { calma = false, escala = 1 } = {}) {
  const folha = folhaDaCasa(cena, raridade, Math.round(l / escala));
  const casa = cena.add.sprite(x + l / 2, y + l / 2, folha, 0).setScale(escala);
  // Todas seguem o mesmo relógio: remontar a tela não faz a animação recomeçar.
  if (animada(raridade) && !calma) casa.play({ key: folha, startFrame: Math.floor(performance.now() * 0.009) % QUADROS });
  return casa;
}

/** Cor de aviso sobre a peça, por raridade: fundo escuro da mesma família. */
export const fundoDaCor = (cor) => {
  const parte = (d) => Math.round(((cor >> d) & 255) * 0.24 + 10);
  return (parte(16) << 16) | (parte(8) << 8) | parte(0);
};

