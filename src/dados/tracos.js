// Características permanentes, escolhidas nos níveis 10, 20 e 30.
export const NIVEIS_DE_TRACO = [10, 20, 30];

export const TRACOS = {
  teimosia: {
    nome: 'Teimosia', icone: 'icone_teimosia', cor: 0xff6464,
    texto: 'Quase cair dá +8% de dano até o fim. Até 5 vezes.',
    limite: 0.25, dano: 0.08, vezes: 5, intervalo: 30,
  },
  olhar: {
    nome: 'Olhar Desperto', icone: 'icone_olhar', cor: 0x8fd8ff,
    texto: '15% de chance de desviar de um golpe. O tempo corre devagar ao desviar.',
    chance: 0.15, lento: 0.6, ritmo: 0.5, invulneravel: 0.4,
  },
  refaz: {
    nome: 'Corpo que Refaz', icone: 'icone_refaz', cor: 0x7ae07c,
    texto: 'Após 4 s sem levar dano, recupera 1,5% da vida por segundo.',
    espera: 4, cura: 0.015,
  },
  golpeUnico: {
    nome: 'Golpe Final', icone: 'icone_golpeUnico', cor: 0xffdcc2,
    texto: 'A cada 120 abates, o próximo ataque causa 15× de dano no mais forte da tela.',
    abates: 120, vezes: 15, minimo: 20,
  },
  presenca: {
    nome: 'Presença', icone: 'icone_presenca', cor: 0xffd35c,
    texto: 'A cada 10 s, paralisa os inimigos comuns por perto.',
    intervalo: 10, raio: 80, trava: 1.2,
  },
  chamado: {
    nome: 'Chamado', icone: 'icone_chamado', cor: 0xffd890,
    texto: 'A cada 60 s surge uma missão curta. Cumprir enche metade da barra de mana.',
    intervalo: 60, premio: 0.5,
    missoes: {
      intacta: { meta: 40, tempo: 40, texto: 'abates sem levar dano' },
      pressa: { meta: 50, tempo: 20, texto: 'abates' },
      colheita: { meta: 30, tempo: 25, texto: 'cristais' },
    },
  },
  golpeVisto: {
    nome: 'Golpe Já Visto', icone: 'icone_golpeVisto', cor: 0x9fc4ff,
    texto: 'Cada golpe de um tipo de inimigo tira 8% do dano que ele causa em você. Até 40%.',
    menos: 0.08, vezes: 5,
  },
  clarao: {
    nome: 'Clarão Negro', icone: 'icone_clarao', cor: 0xb070ff,
    texto: 'Seus acertos críticos explodem e ferem quem estiver em volta.',
    parte: 0.6, raio: 34, intervalo: 0.12,
  },
  marcha: {
    nome: 'Marcha Alta', icone: 'icone_marcha', cor: 0xffb070,
    texto: 'Depois de esquivar, você corre 20% mais e ataca 20% mais rápido por 3 s.',
    dura: 3, velocidade: 0.2, recarga: 0.2,
  },
  exagero: {
    nome: 'Exagero', icone: 'icone_exagero', cor: 0xffc23c,
    texto: 'A cada 40 s, uma explosão enorme cai no maior grupo. Por 2 s depois dela, você anda devagar.',
    intervalo: 40, estreia: 12, preparo: 0.9, alcance: 230, raio: 96, dano: 80, porNivel: 10, minimo: 5, lento: 2, velocidade: 0.35,
  },
  analise: {
    nome: 'Análise', icone: 'icone_analise', cor: 0x6fe8d0,
    texto: 'Quem leva dano de 3 fontes diferentes fica exposto: recebe 20% mais dano de tudo.',
    fontes: 3, dano: 0.2,
  },
  sombraFiel: {
    nome: 'Sombra Fiel', icone: 'icone_sombraFiel', cor: 0x8a7cff,
    texto: 'Sua sombra repete cada golpe corpo a corpo com metade do dano.',
    parte: 0.5, atraso: 0.18,
  },
};
