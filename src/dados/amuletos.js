// "valor" é o ganho por nível; "atributo" é a chave em sistemas/atributos.js.
export const NIVEL_MAX_AMULETO = 5;

export const AMULETOS = {
  anel: { nome: 'Anel de Ferro', icone: 'icone_anel', atributo: 'dano', valor: 0.08, texto: '+8% de dano' },
  botas: { nome: 'Botas Leves', icone: 'icone_botas', atributo: 'velocidade', valor: 0.05, texto: '+5% de velocidade' },
  pressa: { nome: 'Runa de Pressa', icone: 'icone_runaPressa', atributo: 'recarga', valor: -0.05, texto: '-5% de recarga dos poderes' },
  ampla: { nome: 'Runa Ampla', icone: 'icone_runaAmpla', atributo: 'area', valor: 0.08, texto: '+8% de área' },
  coracao: { nome: 'Coração de Bronze', icone: 'icone_coracao', atributo: 'vidaMax', valor: 15, cura: 15, texto: '+15 de vida máxima e cura 15' },
  ima: { nome: 'Ímã de Mana', icone: 'icone_ima', atributo: 'coleta', valor: 0.2, texto: '+20% de raio de coleta' },
};

// Cartas que nunca acabam; completam a escolha quando faltam opções.
export const RESERVAS = {
  forca: { nome: 'Golpe Firme', icone: 'icone_anel', texto: '+2% de dano', dano: 0.02 },
  folego: { nome: 'Fôlego', icone: 'icone_coracao', texto: '+5 de vida máxima', vidaMax: 5 },
  alivio: { nome: 'Poção Pequena', icone: 'icone_pocao', texto: 'Cura 25% da vida', curaParcial: 0.25 },
};
