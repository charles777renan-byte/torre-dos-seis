// As esteiras da Oficina. Tempos em segundos, distâncias em pixels, velocidades em px/s: tudo que se ajusta nelas mora aqui.
export const ESTEIRA = {
  v: 40, // quem anda mais devagar (81) ainda vence metade do caminho contra ela
  freio: 0.8, // da horda: ela nunca leva alguém mais depressa que esta parte do passo dele, para ninguém ficar parado contra ela
  aviso: 0.9, // antes de virar, ela perde força, as setas piscam, e só então ela corre ao contrário
  cristais: [360, 215], // daqui para longe de você ela não leva mais os cristais: nada que é seu some no horizonte
};
