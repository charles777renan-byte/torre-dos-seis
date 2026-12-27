// União dos Seis: o Despertar de quem carrega três fusões feitas de seis elementos diferentes.
export const UNIAO = {
  nome: 'União dos Seis', icone: 'icone_uniao', cor: 0xfff2b0,
  duracao: 14, // segundos, no lugar dos do Despertar
  ritmo: 2, // segundos entre um golpe e outro
  dano: 60, danoPorNivel: 2.6, noChefe: 1.6,
  onda: 620, // pixels por segundo
  tela: { x: 330, y: 190 }, // até onde o golpe alcança, a partir de você
  entre: 0.12, // segundos entre as seis ondas do fim
  orbita: 50, // pixels das luzes até você
};

/** O que cada elemento faz com a tela inteira. "dano" multiplica o da União. */
export const GOLPES_DA_UNIAO = {
  fogo: { dano: 1, queima: 3, texto: 'põe fogo na horda' },
  gelo: { dano: 0.8, preso: 1.6, texto: 'congela a horda' },
  raio: { dano: 1.4, texto: 'cai com mais força' },
  vento: { dano: 0.9, empurrao: 340, texto: 'afasta a horda' },
  sombra: { dano: 0.9, ceifa: 0.25, texto: 'derruba quem tem pouca vida' },
  luz: { dano: 0.9, cura: 8, texto: 'cura você' },
  terra: { dano: 1.1, tonto: 1.5, texto: 'atordoa a horda' },
  agua: { dano: 0.8, molha: 4, forca: 0.3, texto: 'encharca a horda' },
  sangue: { dano: 1, bebe: 0.2, ate: 8, texto: 'devolve vida a cada inimigo ferido' },
  tempo: { dano: 0.7, lento: 3, texto: 'deixa a horda lenta' },
};
