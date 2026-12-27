/** Onde está o rosto de quem aparece no Mapa, em pixels a partir do meio do desenho: para o lado ou, com o rosto baixo, [para o lado, para baixo]. Quem não está aqui tem o rosto no meio. */
export const DESVIO = { javali: 14, cavaleiro: -4, lobo: 14, peixe: 8, urso: 40, dragao: 54, gigante: 6, filhote: 12, escudeiro: 5, arremessador: 7, verme: 17, tita: 8, fenix: 9, colosso: 1, salamandra: [16, 12], automato: 3, cinza: 6 };
/** O canto do rosto (18 x 12) no quadro parado de cada herói. Rai é mais alto que os outros. */
export const rostoDe = (heroi) => (heroi === 'rai' ? [31, 18] : [29, 23]);
