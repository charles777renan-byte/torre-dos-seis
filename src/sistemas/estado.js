import { despertarNovo } from './despertar.js';
import { feitosNovos } from './feitos.js';
import { bonusDe } from './equipamentos.js';
import { frenesiNovo } from './frenesi.js';
import { contaNova } from './conta.js';
import { levarMissoes } from './missoes.js';
import { SORTEIOS_INICIAIS, BANIMENTOS } from '../dados/jogador.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';

/** Tudo o que muda durante uma partida e não depende do Phaser. */
export function criarEstado(heroi = HEROI_PADRAO) {
  return {
    heroi,
    tempo: 0,
    andar: 1,
    comeco: 1, // o andar em que a subida começou: 1 ou o primeiro de um bloco aberto
    noAndar: 0, // segundos neste andar
    blocoDesde: 0, // em que segundo da subida este bloco começou; null quando não dá para saber
    vencidos: 0, // andares
    semFim: false, // continuou subindo depois do último andar pronto
    nivel: 1,
    energia: 0,
    vida: HEROIS[heroi].vida,
    abates: 0,
    chefes: 0,
    despertar: despertarNovo(),
    poderes: {}, // elementos e fusões ocupam os mesmos espaços
    caminhos: {}, // magia → a versão escolhida no nível 3; ver sistemas/caminhos.js
    fusoesFeitas: [],
    alvo: null, // fusão que o jogador decidiu perseguir; ver sistemas/plano.js
    tecnicas: {}, // id → { nivel, desde }; ver sistemas/tecnicas.js
    amuletos: {},
    emblemas: {}, // id → o que o emblema lembra; ver sistemas/emblemas.js
    tracos: {}, // id → o que o traço lembra; ver sistemas/tracos.js
    reliquias: {}, // id → o que a relíquia lembra; ver sistemas/reliquias.js
    rupturas: {}, // magia → { id, nivel, outra: a segunda, se há }; ver sistemas/rupturas.js
    provas: {}, // fusão → quanto da prova dela já saiu; ver sistemas/despertas.js
    despertas: {}, // fusão → 1, as que acordaram nesta subida
    bigornaEm: 0, // o último andar em que você usou a Bigorna; ver entidades/Bigorna.js
    creditoDeRuptura: {}, // fusão → o nível com que a próxima Ruptura dela já vem
    lumes: 0, // a luz dos guardiões, do 4º em diante
    brilhos: 0, // níveis que vieram sem carta
    pactos: {}, // id → 1, os do Altar Proibido; ver sistemas/pactos.js
    frenesi: frenesiNovo(),
    fios: 0, // esquivas no último instante
    extras: { dano: 0, vidaMax: 0 },
    equipamento: bonusDe(), // soma das peças equipadas; ver sistemas/equipamentos.js
    novidades: 0, // fusões feitas pela primeira vez; rendem moedas
    feitos: feitosNovos(), // o que as peças Únicas e Secretas querem saber
    conta: contaNova(), // o que as conquistas querem saber; ver sistemas/conta.js
    conquistas: [], // as que saíram nesta subida
    missoes: levarMissoes(), // as três da Guilda e as que já saíram; ver sistemas/missoes.js
    sorteioGratis: false, // Luvas de Ferreiro: o primeiro de cada andar
    primeiraLivre: false, // Página Aberta, da loja: a primeira escolha troca sem gastar
    manaGuardada: 0, // partes de nível a receber no próximo instante
    vila: { moradores: {}, prato: null, gasto: false, primeira: null }, // o que veio da Vila; ver sistemas/vila.js
    dia: null, // o Andar do Dia: { data, bloco, regras, vezes }; ver sistemas/dia.js
    provacao: 0, // a de Orin, escolhida antes de subir; ver sistemas/provacoes.js
    prometida: null, // a magia que o Arquimago garante na primeira escolha de quem já começa com outra
    sorteios: SORTEIOS_INICIAIS,
    banimentos: BANIMENTOS,
    banidas: [], // 'tipo:id' das cartas que não voltam nesta partida
    danoComPeca: {}, // parte do dano do golpe que veio de uma peça, só para a tela de fim
    danoPorPoder: {},
    causaDaMorte: null,
  };
}
