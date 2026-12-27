// Emblemas: dão o rumo da build. Um no nível 5 e outro no 25, sempre com um preço ou uma condição.
export const NIVEIS_DE_EMBLEMA = [5, 25];

export const EMBLEMAS = {
  vidro: {
    nome: 'Vidro', icone: 'icone_vidro', cor: 0xc8f4ff,
    texto: '+40% de dano', preco: '-30 de vida máxima',
    dano: 0.4, vidaMax: -30,
  },
  muralha: {
    nome: 'Muralha', icone: 'icone_muralha', cor: 0xbdb8b4,
    texto: '+30 de vida máxima e -10% de dano recebido', preco: '-10% de velocidade e de dano',
    vidaMax: 30, defesa: 0.1, velocidade: 0.1, resto: 0.1,
  },
  invocador: {
    nome: 'Invocador', icone: 'icone_invocador', cor: 0xd8a0ff,
    texto: 'Aliados e clones causam +40% de dano e duram 30% mais', preco: 'Os outros poderes causam -10%',
    dano: 0.4, dura: 0.3, resto: 0.1,
  },
  andarilho: {
    nome: 'Andarilho', icone: 'icone_andarilho', cor: 0x6ff0c0,
    texto: 'Correr aumenta o dano aos poucos, até +30%', preco: 'Parar zera o bônus',
    dano: 0.3, encher: 4, tolerancia: 0.25,
  },
  raiz: {
    nome: 'Raiz', icone: 'icone_raiz', cor: 0xb4c85a,
    texto: '+25% de dano e de área', preco: 'Só enquanto você não se move',
    dano: 0.25, area: 0.25, espera: 0.3,
  },
  carrasco: {
    nome: 'Carrasco', icone: 'icone_carrasco', cor: 0xff6464,
    texto: '+40% de dano em elites e chefes', preco: '-10% nos inimigos comuns',
    dano: 0.4, resto: 0.1,
  },
  ceifador: {
    nome: 'Ceifador', icone: 'icone_ceifador', cor: 0xb9bbdc,
    texto: '+1% de dano a cada 25 abates, até +30%', preco: 'Levar um golpe tira 3%',
    abates: 25, maximo: 30, perde: 3,
  },
  falcao: {
    nome: 'Falcão', icone: 'icone_falcao', cor: 0xffd35c,
    texto: '+10% de chance de crítico, e ele causa 2,5× de dano', preco: 'Golpes sem crítico causam -8%',
    chance: 0.1, critico: 2.5, resto: 0.08,
  },
  alquimista: {
    nome: 'Alquimista', icone: 'icone_alquimista', cor: 0x9adf7a,
    texto: 'Seus efeitos duram 50% mais. Quem está sob efeito leva +12%', preco: 'Quem não está leva -8%',
    dura: 0.5, dano: 0.12, resto: 0.08,
  },
  sanguessuga: {
    nome: 'Sanguessuga', icone: 'icone_sanguessuga', cor: 0xe05a78,
    texto: 'Cura 2 de vida a cada 30 abates', preco: 'As Fontes curam metade',
    abates: 30, cura: 2, resto: 0.5,
  },
  eremita: {
    nome: 'Eremita', icone: 'icone_eremita', cor: 0xe6b27a,
    texto: 'Cada espaço de poder vazio dá +18% de dano e -6% de recarga', preco: 'Você abre mão de poderes',
    dano: 0.18, recarga: 0.06,
  },
  forjador: {
    nome: 'Forjador', icone: 'icone_forjador', cor: 0xff9a4c,
    texto: 'As fusões pedem nível 4 em vez de 5', preco: 'Poderes simples causam -10%',
    nivel: 4, resto: 0.1,
  },
};
