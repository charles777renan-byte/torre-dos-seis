// O Andar do Dia: uma subida de um bloco só, com herói e duas regras que a data escolhe. Uma regra nova é só mais uma linha.
//   aperta: a que complica. ajuda: a que favorece. Cada dia traz uma de cada.
//   torre: os mesmos campos das Provações (dados/provacoes.js). heroi: os mesmos dos pactos (dados/pactos.js).

export const PREMIO_DO_DIA = 60; // moedas, só na primeira vitória de cada dia
export const COR_DO_DIA = 0x8fe0c8;

export const REGRAS_DO_DIA = {
  aperta: {
    couro: { texto: 'A horda tem 15% mais vida', torre: { vida: 1.15 } },
    pressa: { texto: 'A horda anda 12% mais rápido', torre: { velocidade: 1.12 } },
    cacada: { texto: 'Um elite surge a cada 60 s', torre: { elites: [60, 120, 180, 240] } },
    evento: { texto: 'Os eventos duram 90 s, e não 60 s', torre: { evento: 90 } },
    seca: { texto: 'Toda cura vale 30% a menos', heroi: { cura: 0.3 } },
    fragil: { texto: 'Você tem 20 de vida a menos', heroi: { vidaMax: -20 } },
    pesado: { texto: 'A esquiva demora 30% a mais para voltar', heroi: { esquiva: -0.3 } },
    exposto: { texto: 'Você recebe 10% a mais de dano', heroi: { defesa: 0.1 } },
  },
  ajuda: {
    forca: { texto: 'Você causa 25% a mais de dano', heroi: { dano: 0.25 } },
    alcance: { texto: 'Suas magias têm 30% a mais de área', heroi: { area: 0.3 } },
    ritmo: { texto: 'Suas magias recarregam 20% mais rápido', heroi: { recarga: -0.2 } },
    mana: { texto: 'Os cristais de mana valem 40% a mais', heroi: { mana: 0.4 } },
    mira: { texto: 'Você tem 12% a mais de chance de crítico', heroi: { critico: 0.12 } },
    luz: { texto: 'O Despertar dura 5 s a mais', heroi: { despertar: 5 } },
    ima: { texto: 'Os cristais vêm de 60% mais longe', heroi: { coleta: 0.6 } },
    vento: { texto: 'Você corre 12% mais rápido', heroi: { velocidade: 0.12 } },
    leve: { texto: 'A esquiva volta 35% mais cedo', heroi: { esquiva: 0.35 } },
  },
};
/** Todas por id. */
export const REGRAS = { ...REGRAS_DO_DIA.aperta, ...REGRAS_DO_DIA.ajuda };
