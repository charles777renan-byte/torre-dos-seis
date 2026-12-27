// Andar 8, o último das Geleiras. nevasca: 'olho' abre uma roda sem vento no evento, e "avisos" troca o texto da faixa dele. Os outros campos estão explicados em geleiras.js e em forte.js.
export const NINHO = {
  id: 'ninho', nome: 'Ninho do Dragão', texto: 'Entre os ovos há um bloco de gelo. Alguém dorme lá dentro',
  textoLivre: 'Entre os ovos, o bloco de gelo onde Setsu dormia segue aberto', // com ela já solta
  depois: 'Os ovos seguem inteiros. O bloco de gelo está aberto e vazio', // na ficha do Mapa, quando o andar já foi vencido
  massa: 'slimeGlacial', chefe: 'dragao', gelo: null, eventos: ['nevasca'], nevasca: 'olho', avisos: { nevasca: 'No olho da nevasca, as cascas caem' }, convergencia: true, elites: [105, 262],
  formacoes: [{ em: 247, tipo: 'parede' }],
  horda: [[0, 0.8], [16, 1], [30, 0.7], [46, 1.2], [70, 0.7], [86, 1.3], [135, 0.7], [156, 1.15], [172, 1.15], [240, 1.5], [276, 0.35], [300, 1]],
  inimigos: { slimeGlacial: { peso: 6 }, filhote: { peso: 1.3, entra: 0.75, luta: false }, orc: { peso: 0.7, entra: 0.75 }, cultista: { peso: 0.4, entra: 1.45, luta: false }, lobo: { peso: 0.4, entra: 2.7, luta: false } },
  momentos: [
    { em: 0, tipo: 'ninho' },
    { em: 13, tipo: 'voo', fere: false },
    { em: 30, tipo: 'solo', id: 'filhote', faixa: true },
    { em: 70, tipo: 'solo', id: 'cultista', com: 5, faixa: true },
    { em: 140, tipo: 'ritual', dura: 14 },
    { em: 158, tipo: 'voo', vezes: 2, intervalo: 5.5 },
    { em: 243, tipo: 'voo', vezes: 3, intervalo: 4.5 },
    { em: 276, tipo: 'quietude', ninho: true },
  ],
};
