// As medalhas das conquistas: penduradas num pedaço de pano, cada dificuldade com a sua forma.
// Antes de sair, a medalha é de pedra; depois, ganha a cor.
export const MEDALHA = [34, 44];
const [L, A] = MEDALHA;
const CENTRO = [16.5, 27];
const { hypot, abs, max, cos, atan2 } = Math;

/** Distância até a borda: 0 no centro, 1 no fim da medalha. */
const FORMAS = {
  bronze: (x, y) => hypot(x, y) / 14.4,
  prata: (x, y) => max(abs(x), abs(x) * 0.5 + abs(y) * 0.866) / 13.2,
  ouro: (x, y) => hypot(x, y) / (13.6 + 2.6 * cos(atan2(y, x) * 8)),
  cristal: (x, y) => max(abs(x), abs(y), (abs(x) + abs(y)) * 0.74) / 15.2,
};
// [luz, corpo, sombra, campo, campo claro]
const TONS = {
  bronze: ['#ffd0a0', '#d98a52', '#8a4c2e', '#3a2226', '#4a2c2c'],
  prata: ['#ffffff', '#b9c4de', '#6a7498', '#2a2c44', '#363a58'],
  ouro: ['#fff6c4', '#ffc93c', '#b0741c', '#3c2a1c', '#523a20'],
  cristal: ['#e6ffff', '#6fe0ea', '#2f86b0', '#14304a', '#1c4260'],
};
const DE_PEDRA = ['#7c7d9c', '#54556f', '#36364e', '#1d1c2c', '#242338'];
const PANO = ['#b8365a', '#8c2340', '#641830'];
const PANO_DE_PEDRA = ['#4a4a66', '#3a3a56', '#2a2a40'];

function pintar(ret, forma, [luz, corpo, sombra, campo, claro], pano, viva, cristal) {
  // Duas pontas de pano que se cruzam atrás da medalha.
  for (let y = 0; y < 18; y++) {
    const d = Math.round(y * 0.42);
    ret(6 + d, y, 8, 1, pano[1]); ret(6 + d, y, 2, 1, pano[0]); ret(13 + d, y, 1, 1, pano[2]);
    ret(20 - d, y, 8, 1, pano[1]); ret(20 - d, y, 1, 1, pano[0]); ret(26 - d, y, 2, 1, pano[2]);
  }
  const [cx, cy] = CENTRO;
  for (let y = 0; y < A; y++) {
    for (let x = 0; x < L; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d = forma(dx, dy);
      if (d > 1.09) continue;
      const lado = (-dx - dy) / (hypot(dx, dy) || 1); // de -1,4 na sombra a 1,4 na luz
      let cor = '#100f1c';
      if (d <= 0.98 && d > 0.74) cor = lado > 0.7 ? luz : lado > -0.6 ? corpo : sombra;
      // As facetas do cristal cortam a moldura em oito.
      if (cristal && d <= 0.98 && d > 0.74 && abs(abs(dx) - abs(dy)) < 1) cor = lado > 0 ? luz : sombra;
      else if (d <= 0.74 && d > 0.66) cor = lado > 0.2 ? sombra : corpo;
      else if (d <= 0.66) cor = (dx + dy < -4 && (x + y) % 2 === 0) || dx + dy < -12 ? claro : campo;
      ret(x, y, 1, 1, cor);
    }
  }
  if (!viva) return;
  // Um brilho na quina de cima.
  ret(7, 17, 1, 3, '#ffffff'); ret(6, 18, 3, 1, '#ffffff');
}

export function gerarMedalhas(cena) {
  for (const id of Object.keys(FORMAS)) {
    for (const viva of [true, false]) {
      const tex = cena.textures.createCanvas(viva ? `medalha_${id}` : `medalha_${id}_fosca`, L, A);
      const ctx = tex.getContext();
      pintar((x, y, l, a, cor) => { ctx.fillStyle = cor; ctx.fillRect(x, y, l, a); }, FORMAS[id], viva ? TONS[id] : DE_PEDRA, viva ? PANO : PANO_DE_PEDRA, viva, id === 'cristal');
      tex.refresh();
    }
  }
}

/** Uma medalha com o ícone da conquista, centrada em x, com o topo em y. Devolve as peças, para apagar depois. */
export function medalha(cena, x, y, qual, icone, viva = true) {
  const corpo = cena.add.image(x, y, viva ? `medalha_${qual}` : `medalha_${qual}_fosca`).setOrigin(0.5, 0);
  const i = cena.add.image(x, y + 27, 'arte', icone);
  if (!viva) i.setTint(0x8a8ba8).setAlpha(0.45);
  return [corpo, i];
}

export const PINTORES_DE_CONQUISTAS = {
  // Uma roupa pronta no cabide, com um brilho.
  icone_skin: (t) => {
    t.a(7.5, 2, 1.8, 1, 'm'); t.p(5, 2, '.'); t.p(6, 3, '.');
    t.l(7, 4, 2, 7, 'm'); t.l(8, 4, 13, 7, 'm');
    t.g(1, 6, '..PPPPPPPPP..\n.PPMMPPPPUP.\nPPPMPPPPPUUPP\nPPUPPPPPPUZPP\nUU.MPPPPUU.UU\n...MPPPPUU...\n...yyyzyyy...\n..PMPPPPPUU..\n..PMPPPPPUU..\n..UUUUUUUUU..');
    t.p(13, 2, 'w'); t.l(12, 3, 14, 3, 'w'); t.p(13, 4, 'w'); t.p(13, 3, 'Y');
  },
};
