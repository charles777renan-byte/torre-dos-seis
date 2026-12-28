import { Inicio } from './cenas/Inicio.js';
import { Titulo } from './cenas/Titulo.js';
import { Jogo } from './cenas/Jogo.js';
import { Interface } from './cenas/Interface.js';
import { Cartas } from './cenas/Cartas.js';
import { Pausa } from './cenas/Pausa.js';
import { Fim } from './cenas/Fim.js';
import { Vitoria } from './cenas/Vitoria.js';
import { Historia } from './cenas/Historia.js';
import { Fusao } from './cenas/Fusao.js';
import { Grimorio } from './cenas/Grimorio.js';
import { Arsenal } from './cenas/Arsenal.js';
import { Oficina } from './cenas/Oficina.js';
import { Loja } from './cenas/Loja.js';
import { Conquistas } from './cenas/Conquistas.js';
import { Skins } from './cenas/Skins.js';
import { Medalha } from './cenas/Medalha.js';
import { aoConquistar } from './sistemas/conquistas.js';
import { Preparo } from './cenas/Preparo.js';
import { Mapa } from './cenas/Mapa.js';
import { Resgate } from './cenas/Resgate.js';
import { Acolhida } from './cenas/Acolhida.js';
import { AcolhidaDeRai } from './cenas/AcolhidaDeRai.js';
import { Treino } from './cenas/Treino.js';
import { Vila } from './cenas/Vila.js';
import { Taverna } from './cenas/Taverna.js';
import { Expedicao } from './cenas/Expedicao.js';
import { Provacoes } from './cenas/Provacoes.js';
import { PrimeiraMagia } from './cenas/PrimeiraMagia.js';
import { AndarDoDia } from './cenas/AndarDoDia.js';
import { Missoes } from './cenas/Missoes.js';
import { Trajes } from './cenas/Trajes.js';
import { Opcoes } from './cenas/Opcoes.js';
import { ligarTela, TELA } from './sistemas/tela.js';
import { ligarMusica } from './sistemas/musica.js';
import { ligarAmbiente } from './sistemas/ambiente.js';

ligarMusica();
ligarAmbiente();

const jogo = window.__phaser = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jogo',
  backgroundColor: '#12142a',
  pixelArt: true,
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, ...TELA },
  scene: [Inicio, Titulo, Jogo, Interface, Cartas, Pausa, Historia, Vitoria, Fim, Fusao, Grimorio, Preparo, Arsenal, Oficina, Opcoes, Mapa, Resgate, Acolhida, Treino, Loja, Conquistas, Skins, Vila, Taverna, Trajes, Expedicao, Provacoes, PrimeiraMagia, Missoes, AndarDoDia, Medalha, AcolhidaDeRai],
});

ligarTela(jogo);

// O aviso é uma cena à parte: vale na luta, na loja e no Arsenal.
aoConquistar(() => jogo.scene.queueOp('start', 'Medalha'));
