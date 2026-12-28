// As missões da Guilda: três por subida, sorteadas entre estas. Uma nova é só mais uma linha.
//   conta(e): até onde a subida "e" chegou. total: até onde contar (1 se não disser).
//   grupo: 'fusao' pede uma mistura; 'estilo' pede um jeito de jogar.
//   pode(p): fora do sorteio enquanto o progresso "p" disser que não.
import { FUSOES, NIVEL_MAX_FUSAO } from './fusoes.js';
import { ELEMENTOS, PODERES } from './poderes.js';

export const POR_SUBIDA = 3;
export const PREMIO = 15; // moedas por missão cumprida
/** As da primeira vez: três das mais simples. */
export const PRIMEIRAS = ['duasMisturas', 'frenesi', 'pacto'];

const fundidas = (e) => Object.keys(e.poderes).filter((id) => FUSOES[id]);
const comMagia = (e, magia) => fundidas(e).filter((id) => FUSOES[id].par.includes(magia)).length;
const FALTAM = 10; // com menos fusões inéditas que isto, achar uma delas vira sorte

const NOMES = { fogo: 'Brasa na receita', gelo: 'Servir gelado', raio: 'Com uma faísca', vento: 'Ao sabor do vento', sombra: 'Pitada de sombra', luz: 'À luz do dia', terra: 'Pé na terra', agua: 'Água na fervura', sangue: 'Tinta vermelha', tempo: 'Tempo de cozimento' };
const FUSAO = {
  ...Object.fromEntries(ELEMENTOS.map((id) => [`com_${id}`, { nome: NOMES[id], texto: `Faça uma fusão com ${PODERES[id].elemento}.`, icone: PODERES[id].icone, conta: (e) => e.fusoesFeitas.some((f) => FUSOES[f]?.par.includes(id)) }])),
  umaMistura: { nome: 'Encomenda simples', texto: 'Faça uma fusão antes de 5 minutos de subida.', icone: 'icone_runaPressa', conta: (e) => e.conta.fusaoAos > 0 && e.conta.fusaoAos < 300 },
  duasMisturas: { nome: 'Encomenda dupla', texto: 'Tenha 2 fusões ao mesmo tempo.', icone: 'icone_arsenal', total: 2, conta: (e) => fundidas(e).length },
  noAuge: { nome: 'No ponto certo', texto: 'Tenha 2 fusões no nível máximo ao mesmo tempo.', icone: 'icone_meioDia', total: 2, conta: (e) => fundidas(e).filter((id) => e.poderes[id] >= NIVEL_MAX_FUSAO).length },
  mesmaMagia: { nome: 'Gosto repetido', texto: 'Tenha 2 fusões com a mesma magia ao mesmo tempo.', icone: 'icone_coracao', total: 2, conta: (e) => Math.max(...ELEMENTOS.map((m) => comMagia(e, m))) },
  inedita: { nome: 'Receita nova', texto: 'Faça uma fusão que você nunca fez.', icone: 'icone_prisma', conta: (e) => e.novidades, pode: (p) => Object.keys(FUSOES).filter((id) => !p.fusoes[id]).length >= FALTAM },
};
const ESTILO = {
  abates: { nome: 'Limpeza geral', texto: 'Abata 10.000 inimigos.', icone: 'icone_golpeUnico', total: 10000, conta: (e) => e.abates },
  rajada: { nome: 'Todos de uma vez', texto: 'Abata 120 inimigos em 3 segundos.', icone: 'icone_clarao', total: 120, conta: (e) => e.conta.rajada },
  frenesi: { nome: 'Sangue quente', texto: 'Chegue ao Frenesi Lendário.', icone: 'icone_furia', total: 4, conta: (e) => e.frenesi.melhor },
  porUmFio: { nome: 'Passo de dança', texto: 'Esquive no último instante 8 vezes.', icone: 'icone_adagas', total: 8, conta: (e) => e.fios },
  guardiaoIntacto: { nome: 'Luvas brancas', texto: 'Vença 3 guardiões sem levar golpe deles.', icone: 'icone_devolucao', total: 3, conta: (e) => e.conta.semGolpeDele },
  lutaCurta: { nome: 'Conversa curta', texto: 'Vença um guardião em até 15 segundos.', icone: 'icone_instante', conta: (e) => e.conta.luta > 0 && e.conta.luta <= 15 },
  guardioes: { nome: 'Portas abertas', texto: 'Vença 3 guardiões.', icone: 'icone_muralha', total: 3, conta: (e) => e.chefes },
  despertares: { nome: 'Olhos bem abertos', texto: 'Use o Despertar 8 vezes.', icone: 'icone_despertar', total: 8, conta: (e) => e.despertar.usos },
  baus: { nome: 'Chave da Guilda', texto: 'Abra 3 Baús Selados.', icone: 'icone_colar', total: 3, conta: (e) => e.conta.baus },
  pacto: { nome: 'Letra miúda', texto: 'Aceite um pacto no Altar Proibido.', icone: 'icone_pactoSangue', conta: (e) => Object.keys(e.pactos).length },
  golpe: { nome: 'De perto', texto: 'Abata 600 inimigos com o golpe corpo a corpo.', icone: 'icone_contragolpe', total: 600, conta: (e) => e.conta.comGolpe },
  habilidade: { nome: 'Barra de espaço gasta', texto: 'Use sua habilidade 10 vezes.', icone: 'icone_pulsoArcano', total: 10, conta: (e) => e.conta.especiais },
  elites: { nome: 'Lista de procurados', texto: 'Derrube 12 inimigos de elite.', icone: 'icone_coroa', total: 12, conta: (e) => e.conta.elites },
  cristais: { nome: 'Bolsos cheios', texto: 'Junte 5.000 cristais de mana.', icone: 'icone_ima', total: 5000, conta: (e) => e.conta.cristais },
  nivel: { nome: 'Carreira rápida', texto: 'Chegue ao nível 45.', icone: 'icone_campeao', total: 45, conta: (e) => e.nivel },
};

const doGrupo = (grupo, lista) => Object.entries(lista).map(([id, m]) => [id, { id, grupo, total: 1, ...m }]);
export const MISSOES = Object.fromEntries([...doGrupo('fusao', FUSAO), ...doGrupo('estilo', ESTILO)]);
