// Desenhos em pixel: cada letra é uma cor da paleta; ponto é transparente.
import { quadrosDosLugares } from './lugares.js';
import { quadrosDosEnfeites } from './enfeites.js';
import { PALETA } from './paleta.js';
import { FAMILIAS } from './folhas.js';
import { pecasDoForte } from './forte.js';
import { pecasDoNinho } from './ninho.js';
import { pecasDoGigante } from './gigante.js';
import { pecasDoDragao } from './dragao.js';
import { quadrosDasRuinas } from './ruinas.js';
import { quadrosDeAsahi } from './asahi.js';
import { quadrosDeNagi } from './nagi.js';
import { quadrosDeSetsu } from './setsu.js';
import { quadrosDeKuri } from './kuri.js';
import { quadrosDaCripta } from './cripta.js';
import { pecasDoGelo } from './geleiras.js';
import { linhas, trocarCores, contornado as contornar } from './boneco.js';
import { ICONES_DESENHADOS } from './icones.js';

const nova = (larg, alt) => Array.from({ length: alt }, () => Array(larg).fill('.'));

function carimbar(tela, desenho, x, y) {
  desenho.forEach((linha, j) => {
    for (let i = 0; i < linha.length; i++) {
      if (linha[i] !== '.' && tela[y + j]?.[x + i] !== undefined) tela[y + j][x + i] = linha[i];
    }
  });
  return tela;
}

/** Anel de gelo da Nevasca: mostra que o primeiro golpe será absorvido. */
const ESCUDO = Array.from({ length: 24 }, (_, y) => Array.from({ length: 24 }, (_, x) => {
  const r = Math.hypot(x - 11.5, y - 11.5);
  const a = Math.atan2(y - 11.5, x - 11.5);
  if (r > 11.6 || r < 9.6) return '.';
  return Math.cos(a * 3) > 0.92 ? '.' : a < -0.6 && a > -2.6 ? 'w' : 'I';
}));
const SETA = linhas(`
ww.......
wwww.....
wwwwww...
wwwwwwww.
wwwwwwwww
wwwwwwww.
wwwwww...
wwww.....
ww.......
`);

// ───────────── Lâminas ─────────────
const ADAGA = linhas(`
.........Pw..
ZZU.PPPPPPPww
UUUUPwwwwwwwM
ZZU.PPPPPPPww
.........Pw..
`);
const PILAR = linhas(`
.....i.....
....iwi....
....iwI....
...iwwIJ...
...iwwIJ...
...iwIIJ...
..iwwIIJ...
..iwwIIJJ..
..iwIIIJJ..
..iwIIIJJ..
..iwIIJJJ..
.iwwIIJJJ..
.iwIIIJJJJ.
.IwIIJJJJ..
..IIIJJJJ..
.i.IIJJJ.i.
iwI.IJJ.iwJ
.IIJ.J.IIJ.
`);

const GRANIZO = linhas(`
...i...
..iwI..
..iwI..
.iwwIJ.
.iwIIJ.
.iwIIJ.
..iIJ..
..iIJ..
...J...
`);
const CRISTAL_PRISMA = linhas(`
.....w.....
....wwi....
...wwiII...
..wwiiIIJ..
.wwwiiIIJJ.
wwwwiiIIIJJ
wwwwiiIIIJJ
.iiwiiIIJJ.
.iiiwiIIJJ.
..iiiwIJJ..
..iiiiIJJ..
...iiiIJ...
...iiIIJ...
....iIJ....
.....J.....
`);
const AVE = [linhas(`
.wY........
.YwY.......
..YwwYYww..
yYYwwwwwwwY
..YwwYYYY..
...yy......
`), linhas(`
...........
...........
yYYwwYYww..
..YwwwwwwwY
..YwwwYYY..
.YwwY......
.yy........
`)];

// ───────────── Itens e efeitos pequenos ─────────────
const cristal = (claro, medio, escuro) => contornar(carimbar(nova(9, 11), linhas(`
...1...
..112..
.11222.
.12223.
.12223.
.12233.
..233..
...3...
`).map((l) => l.replace(/1/g, claro).replace(/2/g, medio).replace(/3/g, escuro)), 1, 1));

const BOLA = [
  linhas(`
....gg......
..gffffg....
.gffFFFfg...
gfFFFFFFfg..
.fFFGGGGFfg.
ffFGGGGGGFf.
.fFFGGGGFfg.
gfFFFFFFfg..
.gffFFFfg...
..gffffg....
....gg......
`),
  linhas(`
.....g......
..g.fffg....
...ffFFffg..
.gfFFFFFFf..
gffFGGGGFFg.
.fFFGGGGGFf.
gffFGGGGFFg.
.gfFFFFFFf..
...ffFFffg..
..g.fffg....
.....g......
`),
];

// ───────────── Ícones (16×16) ─────────────
const ICONES = {
  icone_fogo: `
.......g........
......gf........
......ff..g.....
.....gff.gf.....
.....fffgff.....
..g.gffffff.g...
..fgfffFfffgf...
..ffffFFffffg...
.gfffFFFFfffff..
.gffFFFFFFffff..
.fffFFGGFFffff..
.fffFGGGGFFfff..
.gffFGGGGFFffg..
..gffFGGGFffg...
...gffFFFffg....
.....gfffg......`,
  icone_gelo: `
.............ii.
............iwI.
...........iwwI.
..........iwwI..
.........iwwI...
...i....iwwI....
..iIi..iwwI.....
...i..iwwIJ.....
.....iwwIJ......
.JJ.iwwIJ...i...
.JIJwwIJ...iIi..
..JIIIJ.....i...
...JIJJ.........
..nNJJIJ........
.nN...JJ........
nN..............`,
  icone_raio: `
.......QQQQQQ...
......QxxxxC....
.....QxxxxC.....
.....QxxxC......
....QxxxC.......
...QxxxxC.......
...QxxxxxQQQ....
..QxxxxxxxxC....
..CCCCxxxxC.....
.....QxxxC......
.....QxxC.......
....QxxC........
....QxC.........
...QxC..........
...QC...........
...C............`,
  icone_vento: `
.....BBBBBB.....
...BBWWWWWWBB...
..BWWDDDDDWWWB..
..BD......DDWWB.
.B...BBBB...DWB.
.B..BWWWWBB..DWB
B..BWDDDDWWB.DWB
B..BD.BB..DWB.WB
BW.B..BWB.DWB.WB
BWD.BBWWD.BWD.WB
BWD..DDD..BWD.B.
.BWD.....BWD..B.
.BWWDD.BBWD..BB.
..BWWWWWWD..BB..
...BBWWWWWWBB...
.....BBBBBB.....`,
  icone_sombra: `
...U........U...
...PU......UP...
...UPU....UPU...
....UPUUUUPU....
...UPPPPPPPPU...
..UPPUUUUUUPPU..
..UPUUUUUUUUPU..
..UUMMUUUUMMUU..
..UUMwMUUMwMUU..
..UUUMMUUMMUUU..
..ZUUUUUUUUUUZ..
..ZUUUZUUZUUUZ..
...ZUUUUUUUUZ...
..U.ZUUUUUUZ.U..
.UPU.ZZZZZZ.UPU.
..U..........U..`,
  icone_luz: `
.......yy.......
.......yy.......
..y....YY....y..
...y..yYYy..y...
....yyYYYYyy....
....yYwwwwYy....
...yYwwwwwwYy...
yyYYwwwwwwwwYYyy
yyYYwwwwwwwwYYyy
...yYwwwwwwYy...
....yYwwwwYy....
....yyYYYYyy....
...y..yYYy..y...
..y....YY....y..
.......yy.......
.......yy.......`,
  icone_tornado: `
.ffFFFFFFFFFFff.
fFFGGGGGGGGGGFFf
gfFFFFFFFFFFFFfg
.ggfffffffffffg.
..fFFGGGGGGFFf..
..gfFFFFFFFFfg..
...ggffffffgg...
....fFGGGGFf.g..
.g..gfFFFFfg....
.....gffffg.....
......fGGFf.....
......gfFfg.....
...g...gffg.....
........fF......
........gf......
.........g......`,
  icone_cerca: `
..i..........i..
.iwI........iwI.
.iwI........iwI.
.iwIx......xiwI.
.iwIQx.xx.xQiwI.
.iwI.QxQQxQ.iwI.
.iwI..x..x..iwI.
.iwI........iwI.
.iwIx..xx..xiwI.
.iwIQxxQQxxQiwI.
.iwI.QQ..QQ.iwI.
.iwI........iwI.
.IIJ........IIJ.
.IJJ........IJJ.
iIJJJ......iIJJJ
.JJJ........JJJ.`,
  icone_eclipse: `
......PyyP......
...PyyYYYYyyP...
..PyYYwwwwYYyP..
.PyYwZZZZZZwYyP.
.yYwZZUUUUZZwYy.
PyYZZUUZZUUZZYyP
yYwZUUZZZZUUZwYy
yYwZUZZZZZZUZwYy
yYwZUZZZZZZUZwYy
yYwZUUZZZZUUZwYy
PyYZZUUZZUUZZYyP
.yYwZZUUUUZZwYy.
.PyYwZZZZZZwYyP.
..PyYYwwwwYYyP..
...PyyYYYYyyP...
......PyyP......`,
  icone_coracao: `
................
..zzzz....zzzz..
.zyyyyz..zyyyyz.
zyYYyyyzzyyyyyyz
zyYyyyyyyyyyyyyz
zyYyyyyyyyyyyyzz
zyyyyyyyyyyyyyzz
zyyyyyyyyyyyyzzz
.zyyyyyyyyyyzzz.
..zyyyyyyyyzzz..
...zyyyyyyzzz...
....zyyyyzzz....
.....zyyzzz.....
......zzzz......
.......zz.......
................`,
};

const ESTRELA = linhas(`
....w....
....w....
...www...
wwwwwwwww
.wwwwwww.
..wwwww..
..wwwww..
.www.www.
.w.....w.
`);

/** Tudo o que existe na textura 'arte', das folhas à parte também: nome → matriz de letras. */
export const montarDesenhos = () => Object.assign(montarPrincipais(), ...Object.values(FAMILIAS).map((f) => f.fazer()));

/** Os quadros da folha principal: o que qualquer andar ou tela pede. */
export function montarPrincipais() {
  const d = {
    ...quadrosDeAsahi(),
    ...quadrosDeNagi(),
    ...quadrosDeSetsu(),
    ...quadrosDeKuri(),
    ...quadrosDasRuinas(),
    ...quadrosDaCripta(),
    ...pecasDoGelo(),
    ...pecasDoForte(),
    ...pecasDoGigante(),
    ...pecasDoNinho(),
    ...pecasDoDragao(),
    ...quadrosDosEnfeites(),
    ...quadrosDosLugares(),
    granizo: contornar(carimbar(nova(9, 11), GRANIZO, 1, 1)),
    cristal_prisma: contornar(carimbar(nova(13, 17), CRISTAL_PRISMA, 1, 1)),
    ave_0: contornar(carimbar(nova(13, 9), AVE[0], 1, 1)), ave_1: contornar(carimbar(nova(13, 9), AVE[1], 1, 1)),
    escudo: ESCUDO,
    estrela: contornar(carimbar(nova(11, 11), ESTRELA, 1, 1)),
    seta: contornar(carimbar(nova(11, 11), SETA, 1, 1)),
    adaga: contornar(carimbar(nova(15, 7), ADAGA, 1, 1)),
    pilar: contornar(carimbar(nova(13, 20), PILAR, 1, 1)),
    cristal_0: cristal('A', 'a', 'd'),
    cristal_1: cristal('L', 'l', 'e'),
    cristal_2: cristal('Y', 'y', 'z'),
    brasa_0: BOLA[0].map((l) => [...l]),
    brasa_1: BOLA[1].map((l) => [...l]),
    faisca: linhas(`
.w.
www
.w.`).map((l) => [...l]),
    ponto: [['w', 'w'], ['w', 'w']],
    sombra: linhas(`
...XXXXXXXX...
.XXXXXXXXXXXX.
XXXXXXXXXXXXXX
.XXXXXXXXXXXX.
...XXXXXXXX...`).map((l) => [...l]),
  };
  for (const [nome, t] of Object.entries(ICONES)) d[nome] = contornar(carimbar(nova(18, 18), linhas(t), 1, 1));
  d.icone_pira = contornar(carimbar(nova(18, 18), trocarCores(linhas(ICONES.icone_fogo), { g: 'P', f: 'U', F: 'Z', G: 'M' }), 1, 1));
  for (const [nome, m] of Object.entries(ICONES_DESENHADOS)) d[nome] = contornar(carimbar(nova(18, 18), m, 1, 1));
  return d;
}

/** Confere se toda letra existe na paleta. Usado nos testes. */
export function letrasDesconhecidas(desenhos) {
  const erros = [];
  for (const [nome, m] of Object.entries(desenhos)) {
    for (const linha of m) for (const c of linha) if (c !== '.' && !PALETA[c]) erros.push(`${nome}:${c}`);
  }
  return erros;
}
