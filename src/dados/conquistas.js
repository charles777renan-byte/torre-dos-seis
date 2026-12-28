// As conquistas. Uma nova é só mais uma linha em um dos grupos.
//   premio: moedas, ou { skin: herói }. A dificuldade da medalha sai dele.
//   total: até onde contar (1 se não disser). A conta vem de uma destas, ou das duas:
//     sempre(p, e): lê o progresso salvo "p", com a subida de agora "e" (ou null) somada.
//     subida(e): vale numa subida só; o melhor resultado fica guardado. Com "vencendo", só conta na hora em que aquele bloco é vencido.
//   recorde(p): segundos do seu melhor tempo, para as de velocidade.
import { ANDARES } from './andares/index.js';
import { FUSOES, NIVEL_MAX_FUSAO } from './fusoes.js';
import { TECNICAS } from './tecnicas.js';
import { RELIQUIAS } from './reliquias.js';
import { ELEMENTOS } from './poderes.js';
import { guardioesDe, venceu } from '../sistemas/conta.js';
import { MODELOS, EPICO, LENDARIO, MITICO, UNICO, SECRETO, NIVEL_MAX_PECA } from './equipamentos.js';

const quantas = (tabela, ...vistas) => Object.keys(tabela).filter((id) => vistas.some((v) => v?.[id])).length;
const aVenda = Object.fromEntries(Object.entries(MODELOS).filter(([, m]) => !m.fixa));
const fundidas = (e) => Object.keys(e.poderes).filter((id) => FUSOES[id]);
/** Quantas das fusões de agora usam este elemento. */
const comMagia = (e, magia) => fundidas(e).filter((id) => FUSOES[id].par.includes(magia)).length;
const teve = (raridade) => (p) => Object.values(p.modelos).some((r) => r === raridade + 1);
const teveOuMelhor = (raridade) => (p) => Object.values(p.modelos).some((r) => r > raridade && r <= MITICO + 1);
const guardiao = (id, andar) => ({ sempre: (p) => ANDARES[andar].id in p.andares, subida: (e) => e.conta.guardioes[id] });
const vencendo = (teste, bloco = 'ruinas') => ({ vencendo: bloco, subida: teste });
const com = (heroi, teste, bloco) => vencendo((e) => e.heroi === heroi && teste(e), bloco);
const doGolpe = (heroi) => (p, e) => (p.vida.golpes[heroi] ?? 0) + (e?.heroi === heroi ? e.conta.comGolpe : 0);
const deUmaVez = (heroi) => (e) => (e.heroi === heroi ? e.conta.melhorUso : 0);

const moradores = (p) => Object.keys(p.vila?.moradores ?? {}).length;

const RAPIDA = 22 * 60 + 30;
const NO_PRAZO = 22 * 60;

export const GRUPOS = {
  torre: { nome: 'Torre', lista: {
    volta5: { nome: 'Conheço o caminho', texto: 'Vença as Ruínas 5 vezes.', icone: 'icone_botas', premio: 150, total: 5, sempre: (p, e) => vitorias(p, e) },
    volta15: { nome: 'A torre é minha casa', texto: 'Vença as Ruínas 15 vezes.', icone: 'icone_marcha', premio: 300, total: 15, sempre: (p, e) => vitorias(p, e) },
    guardioes50: { nome: 'Cinquenta portas', texto: 'Vença 50 guardiões, somando todas as subidas.', icone: 'icone_carrasco', premio: 200, total: 50, sempre: (p, e) => p.vida.chefes + guardioesDe(e) },
    rapida: { nome: 'Sem parar para olhar', texto: 'Vença as Ruínas em menos de 22 min 30 s.', icone: 'icone_sapato', premio: 150, sempre: (p) => p.blocos.ruinas > 0 && p.blocos.ruinas < RAPIDA, subida: (e) => e.conta.ruinasAos > 0 && e.conta.ruinasAos < RAPIDA, recorde: (p) => p.blocos.ruinas },
    alem6: { nome: 'Passo firme no gelo', texto: 'Chegue ao andar 6.', icone: 'icone_andarilho', premio: 100, total: 6, sempre: (p, e) => Math.max(p.recordes.andar, e?.andar ?? 0) },
    alem8: { nome: 'Acima das nuvens', texto: 'Chegue ao andar 8.', icone: 'icone_pena', premio: 300, total: 8, sempre: (p, e) => Math.max(p.recordes.andar, e?.andar ?? 0) },
  } },
  guardioes: { nome: 'Guardiões', lista: {
    golem: { nome: 'A porta que andava', texto: 'Vença o Golem de Cerco.', icone: 'icone_muralha', premio: 25, ...guardiao('golem', 0) },
    aranha: { nome: 'Fio cortado', texto: 'Vença a Rainha Aranha.', icone: 'peca_tear', premio: 50, ...guardiao('aranha', 1) },
    lich: { nome: 'Contas acertadas', texto: 'Vença o Lich.', icone: 'icone_caderno', premio: 75, ...guardiao('lich', 2) },
    reflexo: { nome: 'Do outro lado do vidro', texto: 'Vença O Reflexo.', icone: 'icone_vidro', premio: 100, ...guardiao('reflexo', 3) },
    urso: { nome: 'Hora de acordar', texto: 'Vença o Urso Ancestral.', icone: 'icone_feras', premio: 125, ...guardiao('urso', 4) },
    serpente: { nome: 'Sem tocar o fundo', texto: 'Vença a Serpente do Lago.', icone: 'icone_lago', premio: 150, ...guardiao('serpente', 5) },
    gigante: { nome: 'De igual para igual', texto: 'Vença o Rei Gigante.', icone: 'icone_gigantes', premio: 175, ...guardiao('gigante', 6) },
    dragao: { nome: 'O ninho em paz', texto: 'Vença o Dragão Branco.', icone: 'icone_sopro', premio: 200, ...guardiao('dragao', 7) },
    verme: { nome: 'Indigestão', texto: 'Vença o Verme das Minas.', icone: 'icone_abismo', premio: 225, ...guardiao('verme', 8) },
    tita: { nome: 'O rio voltou a deitar', texto: 'Vença o Titã de Magma.', icone: 'icone_magma', premio: 250, ...guardiao('tita', 9) },
    colosso: { nome: 'Peça por peça', texto: 'Vença o Colosso Sete.', icone: 'icone_engrenagemDeOrin', premio: 275, ...guardiao('colosso', 10) },
    fenix: { nome: 'Desta vez, terminou', texto: 'Vença a Fênix Negra.', icone: 'icone_brasaEterna', premio: 300, ...guardiao('fenix', 11) },
  } },
  combate: { nome: 'Combate', lista: {
    abates5: { nome: 'Faxina', texto: 'Abata 5.000 inimigos em uma subida.', icone: 'icone_golpeUnico', premio: 25, total: 5000, sempre: (p, e) => Math.max(p.recordes.abates, e?.abates ?? 0) },
    abates20: { nome: 'Nem o pó ficou', texto: 'Abata 20.000 inimigos em uma subida.', icone: 'icone_ceifador', premio: 150, total: 20000, sempre: (p, e) => Math.max(p.recordes.abates, e?.abates ?? 0) },
    soma50: { nome: 'Cinquenta mil', texto: 'Abata 50.000 inimigos, somando todas as subidas.', icone: 'icone_foices', premio: 100, total: 50000, sempre: (p, e) => p.vida.abates + (e?.abates ?? 0) },
    soma250: { nome: 'A horda sabe seu nome', texto: 'Abata 250.000 inimigos, somando todas as subidas.', icone: 'icone_legiao', premio: 300, total: 250000, sempre: (p, e) => p.vida.abates + (e?.abates ?? 0) },
    frenesi: { nome: 'Sem fôlego', texto: 'Chegue ao Frenesi Lendário.', icone: 'icone_furia', premio: 50, total: 4, subida: (e) => e.frenesi.melhor },
    rajada: { nome: 'Num piscar de olhos', texto: 'Abata 150 inimigos em 3 segundos.', icone: 'icone_clarao', premio: 75, total: 150, subida: (e) => e.conta.rajada },
    luta: { nome: 'Nem deu tempo', texto: 'Vença um guardião em até 12 segundos.', icone: 'icone_instante', premio: 100, subida: (e) => e.conta.luta > 0 && e.conta.luta <= 12 },
    fio10: { nome: 'Por um fio', texto: 'Esquive no último instante 10 vezes em uma subida.', icone: 'icone_marionete', premio: 75, total: 10, subida: (e) => e.fios },
    fio25: { nome: 'Dança entre lâminas', texto: 'Esquive no último instante 25 vezes em uma subida.', icone: 'icone_adagas', premio: 200, total: 25, subida: (e) => e.fios },
    intacto: { nome: 'Nem um arranhão', texto: 'Vença um andar inteiro sem levar nenhum golpe.', icone: 'icone_devolucao', premio: 150, subida: (e) => e.conta.intactos },
  } },
  magias: { nome: 'Magias', lista: {
    fusao1: { nome: 'Um mais um', texto: 'Faça sua primeira fusão.', icone: 'icone_tornado', premio: 25, sempre: (p, e) => quantas(FUSOES, p.fusoes) || e?.fusoesFeitas.length },
    fusao12: { nome: 'Livro de receitas', texto: 'Faça 12 fusões diferentes.', icone: 'icone_prisma', premio: 75, total: 12, sempre: (p) => quantas(FUSOES, p.fusoes) },
    fusao25: { nome: 'Mais da metade', texto: 'Faça 25 fusões diferentes.', icone: 'icone_eclipse', premio: 200, total: 25, sempre: (p) => quantas(FUSOES, p.fusoes) },
    fusao45: { nome: 'O pergaminho inteiro', texto: 'Faça todas as 45 fusões.', icone: 'icone_arcoIris', premio: 500, total: Object.keys(FUSOES).length, sempre: (p) => quantas(FUSOES, p.fusoes) },
    cedo: { nome: 'Mistura apressada', texto: 'Faça uma fusão antes de 4 min 30 s de subida.', icone: 'icone_runaPressa', premio: 100, subida: (e) => e.conta.fusaoAos > 0 && e.conta.fusaoAos < 270 },
    auge: { nome: 'Fusão no auge', texto: 'Tenha 3 fusões no nível máximo ao mesmo tempo.', icone: 'icone_meioDia', premio: 75, total: 3, subida: (e) => fundidas(e).filter((id) => e.poderes[id] >= NIVEL_MAX_FUSAO).length },
    fusoes3: { nome: 'Três de uma vez', texto: 'Tenha 3 fusões ao mesmo tempo.', icone: 'icone_arsenal', premio: 50, total: 3, subida: (e) => fundidas(e).length },
    mesma3: { nome: 'Uma paixão só', texto: 'Tenha 3 fusões com a mesma magia ao mesmo tempo.', icone: 'icone_coracao', premio: 150, total: 3, subida: (e) => Math.max(...ELEMENTOS.map((m) => comMagia(e, m))) },
    formas2: { nome: 'Duas formas finais', texto: 'Tenha 2 técnicas na forma final ao mesmo tempo.', icone: 'icone_distancia', premio: 150, total: 2, subida: (e) => Object.values(e.tecnicas).filter((t) => t.final).length },
    tecnicas12: { nome: 'Aula com todo mundo', texto: 'Use as 12 técnicas, em quantas subidas quiser.', icone: 'icone_pagina', premio: 250, total: Object.keys(TECNICAS).length, sempre: (p, e) => quantas(TECNICAS, p.tecnicas, e?.tecnicas) },
  } },
  colecao: { nome: 'Coleção', lista: {
    forja: { nome: 'Faísca e martelo', texto: 'Forje uma peça em Melhorar peças, no Arsenal.', icone: 'peca_forja', premio: 50, sempre: (p) => p.vida.forjas },
    kuri: { nome: 'Freguesia de Kuri', texto: 'Compre 5 vezes na loja.', icone: 'icone_bolso', premio: 50, total: 5, sempre: (p) => p.vida.compras },
    epica: { nome: 'Tem nome próprio', texto: 'Consiga uma peça Épica.', icone: 'peca_crepusculo', premio: 75, sempre: teveOuMelhor(EPICO) },
    nivel10: { nome: 'Obra de uma vida', texto: 'Leve uma peça ao nível 10.', icone: 'peca_ferreiro', premio: 150, total: NIVEL_MAX_PECA, sempre: (p) => Math.max(0, ...p.colecao.pecas.map((q) => q.nivel)) },
    lendaria: { nome: 'Digna de canção', texto: 'Consiga uma peça Lendária.', icone: 'peca_juramento', premio: 150, sempre: teveOuMelhor(LENDARIO) },
    reliquias12: { nome: 'Achados da torre', texto: 'Encontre 12 relíquias diferentes.', icone: 'icone_concha', premio: 150, total: 12, sempre: (p, e) => quantas(RELIQUIAS, p.reliquias, e?.reliquias) },
    unica: { nome: 'Feita à mão', texto: 'Ganhe uma peça Única. O Grimório diz como.', icone: 'peca_coracao', premio: 200, sempre: teve(UNICO) },
    modelos: { nome: 'Guarda-roupa da torre', texto: `Junte os ${Object.keys(aVenda).length} modelos de equipamento, em qualquer raridade.`, icone: 'peca_viagem', premio: 250, total: Object.keys(aVenda).length, sempre: (p) => quantas(aVenda, p.modelos) },
    secreta: { nome: 'O que ninguém conta', texto: 'Ganhe uma peça Secreta. O Grimório só dá pistas.', icone: 'icone_olhar', premio: 300, sempre: teve(SECRETO) },
    mitica: { nome: 'Ela respira', texto: 'Consiga uma peça Mítica.', icone: 'peca_aveSolar', premio: 500, sempre: teveOuMelhor(MITICO) },
  } },
  vila: { nome: 'Vila', lista: {
    vila3: { nome: 'Fumaça na chaminé', texto: 'Tenha 3 moradores de volta na Vila da Torre.', icone: 'icone_caneca', premio: 75, total: 3, sempre: moradores },
    vila6: { nome: 'Bandeirinhas na rua', texto: 'Tenha 6 moradores de volta na Vila da Torre.', icone: 'icone_novelo', premio: 150, total: 6, sempre: moradores },
    vila10: { nome: 'Ninguém ficou para trás', texto: 'Traga os 10 moradores de volta para a Vila da Torre.', icone: 'icone_lenteDoArquimago', premio: 300, total: 10, sempre: moradores },
  } },
  desafios: { nome: 'Desafios', lista: {
    levar40: { nome: 'Ainda de pé', texto: 'Vença as Ruínas depois de levar 40 golpes.', icone: 'icone_teimosia', premio: 50, ...vencendo((e) => e.conta.golpes >= 40 && e.conta.golpes < 999) },
    selos: { nome: 'Quebra-selos', texto: 'Abra 4 Baús Selados em uma subida.', icone: 'icone_colar', premio: 75, total: 4, subida: (e) => e.conta.baus },
    soBaus: { nome: 'Sem sede', texto: 'Vença as Ruínas escolhendo o Baú em todas as escadarias.', icone: 'icone_calice', premio: 100, ...vencendo((e) => !e.conta.fontes) },
    semDespertar: { nome: 'Dormindo em pé', texto: 'Vença as Ruínas sem usar o Despertar.', icone: 'icone_despertar', premio: 150, ...vencendo((e) => !e.despertar.usos) },
    semHabilidade: { nome: 'Espaço intacto', texto: 'Vença as Ruínas sem usar a habilidade da barra de espaço.', icone: 'icone_pulsoArcano', premio: 150, ...vencendo((e) => !e.conta.especiais) },
    vidro: { nome: 'Coração de cristal', texto: 'Vença as Ruínas com o Emblema Vidro.', icone: 'icone_refaz', premio: 150, ...vencendo((e) => e.emblemas.vidro) },
    raiz: { nome: 'Daqui ninguém me tira', texto: 'Vença as Ruínas com o Emblema Raiz.', icone: 'icone_raiz', premio: 150, ...vencendo((e) => e.emblemas.raiz) },
    semEsquiva: { nome: 'Pés no chão', texto: 'Vença as Ruínas sem esquivar nenhuma vez.', icone: 'icone_esquiva', premio: 200, ...vencendo((e) => !e.conta.esquivas) },
    poucos: { nome: 'Quase intocável', texto: 'Vença as Ruínas levando no máximo 15 golpes.', icone: 'icone_sombraFiel', premio: 200, ...vencendo((e) => e.conta.golpes <= 15) },
    semPecas: { nome: 'Só a coragem', texto: 'Vença as Ruínas sem vestir nenhuma peça.', icone: 'icone_eremita', premio: 250, ...vencendo((e) => !e.conta.vestidas) },
  } },
  herois: { nome: 'Heróis', lista: {
    asahiGolpe: { heroi: 'asahi', nome: 'Cajado quente', texto: 'Abata 5.000 inimigos com a Cajadada em Brasa, somando tudo.', icone: 'icone_golpeAsahi', premio: 100, total: 5000, sempre: doGolpe('asahi') },
    nagiGolpe: { heroi: 'nagi', nome: 'Cinco mil chutes', texto: 'Abata 5.000 inimigos com o Chute Ventania, somando tudo.', icone: 'icone_golpeNagi', premio: 100, total: 5000, sempre: doGolpe('nagi') },
    asahiCarga: { heroi: 'asahi', nome: 'Abre caminho', texto: 'Derrube 20 inimigos com uma só Carga em Chamas.', icone: 'icone_cargaChamas', premio: 100, total: 20, subida: deUmaVez('asahi') },
    nagiOito: { heroi: 'nagi', nome: 'Correio expresso', texto: 'Derrube 20 inimigos com um só Oito Ventos.', icone: 'icone_oitoVentos', premio: 100, total: 20, subida: deUmaVez('nagi') },
    asahiSol: { heroi: 'asahi', nome: 'Sol da Manhã', texto: 'Vença as Ruínas com Asahi e o conjunto dela completo.', icone: 'peca_amanhecer', premio: { skin: 'asahi' }, ...com('asahi', (e) => e.equipamento.conjunto?.tres) },
    nagiRota: { heroi: 'nagi', nome: 'Rota dos Ventos', texto: 'Vença as Ruínas com Nagi e o conjunto dele completo.', icone: 'peca_veleiro', premio: { skin: 'nagi' }, ...com('nagi', (e) => e.equipamento.conjunto?.tres) },
    asahiFogo: { heroi: 'asahi', nome: 'A primeira magia', texto: 'Vença as Ruínas com Asahi e 3 fusões de Fogo.', icone: 'icone_fogo', premio: { skin: 'asahi' }, ...com('asahi', (e) => comMagia(e, 'fogo') >= 3) },
    nagiVento: { heroi: 'nagi', nome: 'Vento a favor', texto: 'Vença as Ruínas com Nagi e 3 fusões de Vento.', icone: 'icone_vento', premio: { skin: 'nagi' }, ...com('nagi', (e) => comMagia(e, 'vento') >= 3) },
    asahiFirme: { heroi: 'asahi', nome: 'Cachecol sem um rasgo', texto: 'Vença as Ruínas com Asahi levando no máximo 10 golpes.', icone: 'peca_rasteiras', premio: { skin: 'asahi' }, ...com('asahi', (e) => e.conta.golpes <= 10) },
    nagiPrazo: { heroi: 'nagi', nome: 'Entrega no prazo', texto: 'Vença as Ruínas com Nagi em menos de 22 minutos.', icone: 'peca_mensageiro', premio: { skin: 'nagi' }, ...com('nagi', (e) => e.conta.ruinasAos > 0 && e.conta.ruinasAos < NO_PRAZO) },
    setsuGolpe: { heroi: 'setsu', nome: 'Martelo sem descanso', texto: 'Abata 5.000 inimigos com o Martelo de Geada, somando tudo.', icone: 'icone_golpeSetsu', premio: 100, total: 5000, sempre: doGolpe('setsu') },
    setsuBloco: { heroi: 'setsu', nome: 'Pista livre', texto: 'Derrube 20 inimigos com um só Bloco Eterno.', icone: 'icone_blocoEterno', premio: 100, total: 20, subida: deUmaVez('setsu') },
    setsuNeve: { heroi: 'setsu', nome: 'Primeira Neve', texto: 'Vença as Geleiras com Setsu e o conjunto dela completo.', icone: 'peca_quebraGelo', premio: { skin: 'setsu' }, ...com('setsu', (e) => e.equipamento.conjunto?.tres, 'geleiras') },
    setsuGelo: { heroi: 'setsu', nome: 'Coração de inverno', texto: 'Vença as Geleiras com Setsu e 3 fusões de Gelo.', icone: 'icone_gelo', premio: { skin: 'setsu' }, ...com('setsu', (e) => comMagia(e, 'gelo') >= 3, 'geleiras') },
    setsuFirme: { heroi: 'setsu', nome: 'Passo de montanha', texto: 'Vença as Geleiras com Setsu, esquivando no máximo 20 vezes.', icone: 'peca_bolaDeNeve', premio: { skin: 'setsu' }, ...com('setsu', (e) => e.conta.esquivas <= 20, 'geleiras') },
    raiGolpe: { heroi: 'rai', nome: 'Mão leve', texto: 'Abata 5.000 inimigos com o Par de Faíscas, somando tudo.', icone: 'icone_golpeRai', premio: 100, total: 5000, sempre: doGolpe('rai') },
    raiVolta: { heroi: 'rai', nome: 'Volta completa', texto: 'Derrube 25 inimigos com um só Circuito Fechado.', icone: 'icone_circuito', premio: 100, total: 25, subida: deUmaVez('rai') },
    raiLinha: { heroi: 'rai', nome: 'Linha Viva', texto: 'Vença a Forja com Rai e o conjunto dele completo.', icone: 'peca_paraRaios', premio: { skin: 'rai' }, ...com('rai', (e) => e.equipamento.conjunto?.tres, 'forja') },
    raiTensao: { heroi: 'rai', nome: 'Alta tensão', texto: 'Vença a Forja com Rai e 3 fusões de Raio.', icone: 'icone_raio', premio: { skin: 'rai' }, ...com('rai', (e) => comMagia(e, 'raio') >= 3, 'forja') },
    raiParar: { heroi: 'rai', nome: 'Sem parar', texto: 'Vença a Forja com Rai sem ficar parado mais de 60 s ao todo.', icone: 'peca_cobre', premio: { skin: 'rai' }, ...com('rai', (e) => e.conta.parado <= 60, 'forja') },
  } },
};

/** Uma vitória por subida, mesmo que ela continue sem fim. */
function vitorias(p, e) { return Object.values(p.vida.vitorias).reduce((s, n) => s + n, 0) + (venceu(e) ? 1 : 0); }

/** Todas, pelo id, sabendo de que grupo são. */
export const CONQUISTAS = Object.fromEntries(Object.entries(GRUPOS).flatMap(([grupo, { lista }]) => Object.entries(lista).map(([id, c]) => [id, { id, grupo, total: 1, ...c }])));

/** A medalha diz a dificuldade: do bronze, que vem cedo, ao cristal, que guarda as skins e os prêmios de 500. */
export const MEDALHAS = {
  bronze: { nome: 'Bronze', cor: 0xe6a06a, ate: 50 },
  prata: { nome: 'Prata', cor: 0xd4dcf0, ate: 100 },
  ouro: { nome: 'Ouro', cor: 0xffd35c, ate: 300 },
  cristal: { nome: 'Cristal', cor: 0x8ff0f0, ate: Infinity },
};
export const medalhaDe = (c) => (c.premio.skin ? 'cristal' : Object.keys(MEDALHAS).find((id) => c.premio <= MEDALHAS[id].ate));
