import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { CHEFES } from '../dados/chefes.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { carregar } from '../sistemas/salvamento.js';
import { ambientar } from '../sistemas/musica.js';
import { PROVACAO_MAXIMA } from '../sistemas/provacoes.js';
import { descansa } from '../sistemas/mapa.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, relogio, milhar } from './ui.js';
import { PEDRA, ret, pano, botao, navegar } from './pecas.js';
import { festa } from './festa.js';
import { TELA } from '../sistemas/tela.js';

const FRIO = 0x8fd8ff;
const NUMEROS = ['', 'uma', 'duas', 'três', 'quatro', 'cinco'];

/** Os resgatados, mais quem já foi achado e só descansa: nenhum deles chama lá de cima. */
export const quemNaoChama = (p) => ({ ...p.herois, ...Object.fromEntries(Object.keys(HEROIS).filter((id) => descansa(p, id)).map((id) => [id, 1])) });

/** Quem ainda está preso brilha no pergaminho. "herois" são os que não chamam mais. */
export function luzesQueChamam(herois) {
  const n = Object.keys(HEROIS).filter((id) => id !== HEROI_PADRAO && !herois[id]).length;
  if (!n) return 'No pergaminho, nenhuma luz chama mais. Vocês seis estão juntos.';
  return `No pergaminho, ${NUMEROS[n]} ${n > 1 ? 'luzes ainda chamam' : 'luz ainda chama'} lá de cima.`;
}

/** O que espera acima do bloco que acabou de cair, quando ele já existe: [a linha fria, o botão, o que ele leva]. */
const ACIMA = {
  geleiras: { linha: 'Pela última porta já desce a névoa das Geleiras, fria e sem pegadas.', nome: 'Subir para as Geleiras', sobre: 'Andar 5. Leva tudo o que você montou até aqui.', parar: 'Guarda o recorde. As Geleiras ficam abertas no mapa.' },
  forja: { linha: 'Acima do ninho, o vento chega morno e cheira a ferro.', nome: 'Subir para a Forja', sobre: 'Andar 9. Leva tudo o que você montou até aqui.', parar: 'Guarda o recorde. A Forja fica aberta no mapa.' },
};

const FIM = 'O vulcão se cala, e a cinza cai devagar, morna como neve de verão.'; // depois do último andar pronto

const blocoDo = (andar) => Object.values(BLOCOS).find((b) => andar >= b.de && andar <= b.ate);

/** Os andares do bloco que acabou de cair, de baixo para cima: no máximo quatro. */
export function andaresVencidos({ andar }) {
  const { de } = blocoDo(andar);
  return Array.from({ length: Math.min(andar, ANDARES.length) - de + 1 }, (_, i) => ({ numero: de + i, ...ANDARES[de + i - 1] }));
}

/** O tempo que a tela mostra: [rótulo, segundos]. "noBloco" é null quando não se sabe quando o bloco começou, e na sala de testes. */
export function tempoDaVitoria({ andar, tempo }, noBloco, melhor) {
  if (melhor) return ['Melhor subida:', noBloco];
  const { de, nome } = blocoDo(andar);
  return de > 1 && noBloco !== null ? [`${nome} em`, noBloco] : ['Subida em', noBloco ?? tempo];
}

/** O bloco que se abre logo acima deste andar, se ele já existe. */
export const blocoAcima = (andar) => (ANDARES[andar] ? Object.keys(BLOCOS).find((id) => BLOCOS[id].de === andar + 1) ?? null : null);

/** O que Orin diz quando a Provação deste bloco é vencida pela primeira vez. */
export const novaDeOrin = (n) => (n < PROVACAO_MAXIMA ? `Provação ${n} vencida! Orin já marcou a ${n + 1} no relógio.` : `Provação ${n} vencida! O relógio de Orin não tem mais marcas por aqui.`);

/** No fim de um bloco: subir para o próximo ou parar com a vitória. Depois do último andar pronto, o que há acima é a subida sem fim. */
export class Vitoria extends Phaser.Scene {
  constructor() { super('Vitoria'); }

  create({ jogo }) {
    const { width, height } = TELA;
    const cx = width / 2;
    const { estado } = jogo;
    ambientar({ abafada: true });
    this.add.image(-186, 0, 'paisagem').setOrigin(0);
    this.add.image(454, 0, 'paisagem').setOrigin(0).setFlipX(true);
    this.add.rectangle(0, 0, width, height, 0x1a1030, 0.25).setOrigin(0);
    festa(this, cx, 150, [0xffd35c, 0xfff2c8], { forca: 0.34, cristais: 60 });
    const g = this.add.graphics();
    pano(g, 120, 26, 392, 46);
    texto(this, cx, 25, 'Andares vencidos', { escala: 4, origem: 0.5, contorno: true, cor: PEDRA.texto });
    const melhor = jogo.melhores?.bloco;
    const [rotulo, segundos] = tempoDaVitoria(estado, jogo.tempoDoBloco ?? null, melhor);
    const tempo = texto(this, 0, 78, `${rotulo} ${relogio(segundos)}`, { contorno: true, cor: melhor ? PEDRA.sobe : PEDRA.ouro });
    const resto = texto(this, 0, 78, `nível ${estado.nivel}     ${milhar(estado.abates)} abates`, { contorno: true, cor: PEDRA.ouro });
    tempo.setX(Math.round(cx - (tempo.width + 22 + resto.width) / 2));
    resto.setX(tempo.x + tempo.width + 22);
    tempo.setDepth(1);
    resto.setDepth(1);
    this.jogo = jogo;
    this.corpo = this.add.image(cx, 182, jogo.folha, jogo.quadro('parada_0')).setScale(4);
    andaresVencidos(estado).forEach((a, i) => {
      const x = i % 2 ? 420 : 60;
      const y = 112 + Math.floor(i / 2) * 45;
      ret(g, x, y, 160, 40, PEDRA.funda);
      ret(g, x + 1, y + 1, 158, 38, PEDRA.pedra);
      ret(g, x + 2, y + 2, 156, 36, PEDRA.ardosia);
      ret(g, x + 2, y + 2, 36, 36, PEDRA.pano);
      texto(this, x + 20, y + 8, String(a.numero), { escala: 2, origem: 0.5, cor: PEDRA.texto });
      texto(this, x + 46, y + 5, a.nome, { cor: PEDRA.ouro });
      texto(this, x + 46, y + 20, CHEFES[a.chefe].nome, { cor: PEDRA.fraco });
    });
    texto(this, cx, 236, jogo.provacaoNova ? novaDeOrin(estado.provacao) : luzesQueChamam(quemNaoChama(carregar())), { origem: 0.5, contorno: true, cor: jogo.provacaoNova ? PEDRA.ouro : PEDRA.texto });
    const acima = estado.dia ? null : ACIMA[blocoAcima(estado.andar)];
    texto(this, cx, 252, estado.dia ? 'O Andar do Dia termina aqui. Amanhã a torre escolhe outro.' : acima?.linha ?? FIM, { origem: 0.5, contorno: true, cor: FRIO });
    this.sobre = texto(this, cx, 326, '', { origem: 0.5, contorno: true, cor: PEDRA.ouro });
    // Um clique duplo na tela anterior não pode escolher por você.
    const pronto = performance.now() + 600;
    const subir = () => {
      if (performance.now() < pronto) return;
      tocar('confirmar');
      if (!acima) estado.semFim = true;
      this.scene.stop();
      this.scene.resume('Jogo');
      jogo.trocarDeAndar();
    };
    const nav = navegar(this, [
      ...(estado.dia ? [] : [botao(this, 92, 274, 220, { a: 34, escala: 2, tom: 'azul', nome: acima?.nome ?? 'Seguir sem fim', sobre: acima?.sobre ?? 'Os andares voltam misturados e cada vez mais fortes.', usar: subir })]),
      botao(this, estado.dia ? 210 : 328, 274, 220, { a: 34, escala: 2, nome: 'Encerrar', sobre: estado.dia ? 'Mostra o resumo e o que você ganhou.' : jogo.treino ? 'Mostra o resumo do teste.' : acima?.parar ?? 'Guarda o recorde e mostra o resumo da subida.', usar: () => { if (performance.now() < pronto) return; tocar('confirmar'); this.scene.stop('Interface'); this.scene.start('Fim', { jogo, vitoria: true }); } }),
    ], { aoFocar: (q) => this.sobre.setText(q.sobre) });
    tocar('vitoria');
    aoTeclar(this, nav.teclas);
  }

  update(tempo) { this.corpo.setFrame(this.jogo.quadro(`parada_${Math.floor(tempo / 170) % 6}`)); }
}
