// A trilha usa sempre as notas da pentatônica dos poderes. Cada evento muda qual delas é o centro.
export const MUSICA = {
  bpm: 100,
  bpmChefe: 116,
  escala: [0, 2, 4, 7, 9], // Dó, Ré, Mi, Sol, Lá em semitons
  dó: 65.41,
  centros: { calma: 0, lua: 4, nevasca: 2, tempestade: 1, fendas: 3, degelo: 2, erupcao: 1 }, // posição na escala
  // Perigo a partir do qual cada camada entra
  camadas: { harpa: 0, baixo: 0.18, percussao: 0.38, melodia: 0.62 },
  // Desenhos de um compasso, em 16 passos. Números são graus acima do centro; '.' é silêncio.
  harpa: ['0...2...4...3...', '0..4..2...3.4...', '2...0...3..4..1.', '4..2..0...1...3.'],
  harpaCheia: ['0.2.4.2.3.4.2.1.', '0.4.2.4.3.1.4.2.', '2.0.3.4.1.3.4.0.', '4.2.0.2.1.3.2.4.'],
  baixo: ['0.....0...0.....', '0...0.....3...2.', '0.....0.0...4...', '3.....3...2...1.'],
  melodia: ['7.....6...5.4...', '5...6...7.......', '9...8.7...5.....', '4...5...7...6.5.'],
  // Frenesi: uma camada nova por grau
  palmas: '....x.......x...',
  arpejo: ['0.2.4.7.4.2.4.2.', '2.4.7.9.7.4.2.4.', '0.3.5.7.5.3.5.7.', '4.2.7.4.9.7.4.2.'],
  rufo: '..x...x...x.x.xx',
  bumbo: 'x.....x...x.....',
  caixa: '....x.......x..x',
  chimbal: 'x.x.x.x.x.x.x.xx',
  tambor: 'x..x..x.x..x..xx', // só com chefe em campo
  // Lugares com um toque a mais, que entra com o baixo. Nos outros, a trilha é a de sempre.
  // Um lugar também pode trocar baixo, bumbo, caixa e chimbal, descer a harpa (oitava), responder ao toque (contra) e bater mais no guardião (chefe).
  // forca acerta o volume do lugar inteiro: a Forja bate mais vezes, e sem isso soaria mais alta que o Forte.
  lugares: {
    forte: { quando: 'x.........x.....', toques: [{ o: 'sine', f: 84, f2: 38, d: 0.36, v: 0.2 }, { n: 'lowpass', f: 520, f2: 160, d: 0.22, v: 0.07 }] }, // alguém enorme anda lá em cima
    ninho: { quando: 'x.......x.......', toques: [{ n: 'bandpass', f: 240, f2: 760, d: 0.95, v: 0.075, a: 0.42, r: 0.7 }] }, // asas que não têm pressa
    // A Forja anda no peso do martelo: um bate fundo, outro responde de leve. Bigorna abafada, sem nada que fique soando.
    minas: {
      forca: 0.84, oitava: -1, quando: 'x.......x.....x.', toques: [{ o: 'sine', f: 104, f2: 40, d: 0.26, v: 0.18 }, { n: 'bandpass', f: 640, f2: 300, d: 0.075, v: 0.15, r: 0.9 }, { o: 'triangle', f: 205, f2: 128, d: 0.06, v: 0.075 }],
      contra: { quando: '....x.......x...', toques: [{ n: 'bandpass', f: 900, f2: 520, d: 0.05, v: 0.085, r: 1.1 }, { o: 'triangle', f: 262, f2: 170, d: 0.045, v: 0.045 }] },
      chefe: { quando: 'x..x..x.x..x..x.', toques: [{ o: 'sine', f: 88, f2: 38, d: 0.16, v: 0.11 }, { n: 'bandpass', f: 520, f2: 260, d: 0.07, v: 0.1, r: 0.9 }] },
      baixo: ['0.0...0.0...0...', '0.0...0.0.2.0...', '0.0...0.0...3.2.', '3.3...3.2...0...'], bumbo: 'x.....x.x.....x.', caixa: '....x.......x...', chimbal: '..x...x...x...x.',
    },
    rio: {
      forca: 0.87, oitava: -1, quando: 'x.....x...x.....', toques: [{ o: 'sine', f: 96, f2: 36, d: 0.32, v: 0.19 }, { n: 'bandpass', f: 520, f2: 240, d: 0.09, v: 0.14, r: 0.8 }, { n: 'lowpass', f: 190, f2: 320, d: 0.7, v: 0.07, a: 0.25 }],
      contra: { quando: '....x.......x.x.', toques: [{ n: 'bandpass', f: 760, f2: 420, d: 0.055, v: 0.085, r: 1.1 }, { o: 'triangle', f: 233, f2: 150, d: 0.05, v: 0.045 }] },
      chefe: { quando: 'x.x...x.x.x...x.', toques: [{ o: 'sine', f: 82, f2: 36, d: 0.17, v: 0.115 }, { n: 'bandpass', f: 460, f2: 220, d: 0.08, v: 0.1, r: 0.9 }] },
      baixo: ['0..0..0...0.0...', '0..0..0...2.3...', '0..0..0...0.4.3.', '3..3..2...0.0...'], bumbo: 'x..x..x...x...x.', caixa: '....x.......x...', chimbal: '..x...x...x...x.',
    },
    // Uma fábrica que não erra o tempo: pistão em toda batida, e os dentes da roda correm no meio. Tudo curto e seco.
    oficina: {
      forca: 0.75, oitava: -1, quando: 'x...x...x...x...', toques: [{ o: 'sine', f: 112, f2: 46, d: 0.15, v: 0.13 }, { n: 'bandpass', f: 820, f2: 380, d: 0.05, v: 0.1, r: 0.9 }],
      contra: { quando: '..x.x.x...x.x.xx', toques: [{ n: 'bandpass', f: 880, f2: 700, d: 0.028, v: 0.075, r: 1.6 }, { o: 'triangle', f: 330, f2: 247, d: 0.03, v: 0.032 }] },
      chefe: { quando: 'x.xx..x.x.xx..x.', toques: [{ o: 'sine', f: 96, f2: 42, d: 0.12, v: 0.09 }, { n: 'bandpass', f: 600, f2: 300, d: 0.05, v: 0.085, r: 0.9 }] },
      baixo: ['0.0.0.0.0.0.2.0.', '0.0.0.0.0.0.3.2.', '0.0.0.0.0.0.2.0.', '3.3.3.3.2.2.0.0.'], bumbo: 'x...x...x...x...', caixa: '....x.......x...', chimbal: '..x...x...x...xx',
    },
    // O fundo da montanha: poucas pancadas, enormes, e um sopro que incha entre elas.
    vulcao: {
      oitava: -1, quando: 'x.........x.....', toques: [{ o: 'sine', f: 82, f2: 30, d: 0.48, v: 0.19 }, { n: 'lowpass', f: 420, f2: 130, d: 0.3, v: 0.08 }, { n: 'lowpass', f: 150, f2: 300, d: 1.1, v: 0.06, a: 0.5 }],
      contra: { quando: '......x.......x.', toques: [{ o: 'sine', f: 118, f2: 54, d: 0.2, v: 0.085 }, { n: 'bandpass', f: 520, f2: 260, d: 0.07, v: 0.085, r: 0.9 }] },
      chefe: { quando: 'x..x....x..x..x.', toques: [{ o: 'sine', f: 78, f2: 34, d: 0.2, v: 0.085 }, { n: 'bandpass', f: 420, f2: 200, d: 0.09, v: 0.085, r: 0.8 }] },
      baixo: ['0.....0...0.....', '0.....0...3...2.', '0.....0...0...4.', '3.....2...0.....'], bumbo: 'x.........x.....', caixa: '........x.......', chimbal: '....x.......x...',
    },
  },
};
