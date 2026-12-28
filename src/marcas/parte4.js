// Parte 4 das marcas: as que faltavam com Sangue e Tempo. Como ler uma ficha está em parte1.js.
const { atan2, cos, sin, hypot, min, max, floor, abs, PI } = Math;
const TAU = PI * 2;

const paraFora = (m, e) => atan2(e.y - m.cena.jogador.y, e.x - m.cena.jogador.x);
/** Fere no máximo uma vez a cada "entre" segundos. */
const deNovo = (m, e, entre) => { if (e.marcaMem?.ate > m.agora) return false; e.marcaMem = { ...e.marcaMem, ate: m.agora + entre }; return true; };
/** O desenho de quem caiu, como ajudante. */
const vulto = (o, cor, escala = 1) => ({ textura: 'arte', nomes: [o.quadro], cor, escala: o.escala * escala, camada: 10.9, dy: -3, alfa: 0.9 });

export const furia = {
  moles: { cai(m, o) { m.zona({ x: o.x, y: o.y, dura: 0.45, desenho: { textura: 'gota_sangue', quadros: 2, fps: 8, camada: 11.67, dy: -8 }, sempre: (_, z, dt) => { const { jogador } = m.cena; z.x += (jogador.x - z.x) * min(1, dt * 9); z.y += (jogador.y - z.y) * min(1, dt * 9); }, fim: () => m.curar(1) }); } },
  bichos: { marca(m, e) { if (m.briga(e, 2.2, 0.4)) m.pintar(e, 0xff8a6a, 2.2); } },
  gente: {
    marca(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 2.4, ritmo: 0.55, tique: (_, z) => m.zona({ x: z.x, y: z.y, raio: 13, dura: 1.2, ritmo: 0.4, desenho: { textura: 'brasas_chao', quadros: 4, fps: 8, escala: 0.3, camada: 3.7 }, tique: (__, b) => m.area(b.x, b.y, b.raio, 0.14, { quantos: 3, menos: e }) }) });
    },
  },
  duros: { marca(m, e) { m.pintar(e, 0xff9a70, 5); m.zona({ segue: e, x: e.x, y: e.y, dura: 5, ritmo: 0.6, desenho: { textura: 'brasa_viva', quadros: 4, fps: 9, escala: 0.4, camada: 11.62, dy: -10 }, tique: () => m.ferir(e, 0.12) }); } },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 5, ritmo: 1, desenho: { textura: 'brasa_viva', quadros: 4, fps: 9, escala: 1, camada: 11.65, dy: -16 },
        tique: () => { m.ferir(e, 0.2); if (m.agora - (e.barras?.get('furia')?.ultimo ?? -9) < 1.2) m.cena.curarPontos(1); } });
    },
  },
};

const florir = (m, x, y, escala = 0.7) => m.anim('flor_sangue', 6, x, y, { escala, duracao: 0.32 });

export const rosa = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 34, dura: 1.1, desenho: { textura: 'rosa', quadros: 5, progresso: true, escala: 0.8, camada: 10.4, dy: -10 },
        fim: (_, z) => { florir(m, z.x, z.y - 6, 1.1); m.area(z.x, z.y, z.raio, 0.45); } });
    },
  },
  bichos: { passo(m, e) { if (floor(m.agora * 3.2 + e.serie) % 2) m.pesar(e, 0.25, 0.1); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 0.8)) return;
      m.desarmar(e, 2);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 0.75, desenho: { textura: 'rosa', quadros: 5, progresso: true, escala: 0.5, camada: 11.62, dy: -14 },
        fim: () => { florir(m, e.x, e.y - 12); m.ferir(e, 0.6); } });
    },
  },
  duros: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'rosa' || !deNovo(m, e, 0.3)) return;
      m.adiar(0, () => { const v = m.vizinhos(e.x, e.y, 90, 1, e)[0]; if (v) m.eco({ x: e.x, y: e.y, dura: 0.6, vel: 280, ritmo: 1, parte: 0.4, golpes: 1, alvo: v, fixo: true, desenho: { textura: 'petala', quadros: 4, fps: 14, camada: 11.67, aponta: true, dy: -6 }, fim: () => {} }); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 5.1, ritmo: 2.5, espera: 2.5, desenho: { textura: 'rosa', quadros: 5, fps: 2, escala: 1.1, camada: 11.66, dy: -e.raio - 8 },
        tique: () => { florir(m, e.x, e.y - 14, 1.8); m.ferir(e, 0.5); } });
    },
  },
};

export const batimento = {
  moles: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'batimento' || !deNovo(m, e, 0.25)) return;
      e.amassa = 0.12;
      m.adiar(0.05, () => { m.anim('anel_luz', 6, e.x, e.y - 4, { escala: 0.42, duracao: 0.24 }); m.area(e.x, e.y, 28, 0.25, { quantos: 4, menos: e }); }, e);
    },
    cai(m, o) { m.area(o.x, o.y, 28, 0.3, { quantos: 4 }); m.anim('anel_luz', 6, o.x, o.y - 4, { escala: 0.5, duracao: 0.24 }); },
  },
  bichos: { marca(m, e) { if (m.jeito(e, 'cansa', 2.6)) m.zona({ segue: e, x: e.x, y: e.y, dura: 2.4, desenho: { textura: 'coracao', quadros: 3, fps: 12, escala: 0.5, camada: 11.62, dy: -20 } }); } },
  gente: { marca(m, e) { m.errar(e); m.cena.horda.tontear(e, 1.2); m.anim('coracao', 3, e.x, e.y - 20, { escala: 0.5, duracao: 0.4 }); } },
  duros: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'batimento') return;
      const n = min(7, (e.marcaMem?.n ?? 0) + 1);
      e.marcaMem = { n };
      m.adiar(0.05, () => { m.ferir(e, 0.07 * n); m.anim('racha', 1, e.x, e.y - 6, { duracao: 0.25 }); }, e);
    },
  },
  guardioes: {
    guarda(m, e) { [0.1, 0.2, 0.3, 0.4].forEach((parte, i) => m.adiar(i * 0.36, () => { m.anim('anel_luz', 6, e.x, e.y - 8, { escala: 0.8 + i * 0.35, duracao: 0.3 }); m.ferir(e, parte); m.som('batimento', e); }, e)); },
  },
};

const FOICE = { textura: 'foice', quadro: 0, camada: 11.67 };

export const foices = {
  moles: {
    cai(m, o) {
      const f = (m.poder?.foices ?? []).filter((q) => q.ativa).sort((a, b) => hypot(a.x - o.x, a.y - o.y) - hypot(b.x - o.x, b.y - o.y))[0];
      if (f) f.cortes += 2;
      m.anim('flor_sangue', 6, o.x, o.y - 5, { escala: 0.6, duracao: 0.26 });
      m.area(o.x, o.y, 26, 0.3, { quantos: 3 });
    },
  },
  bichos: {
    passo(m, e) {
      const q = e.marcaMem ??= { x: e.x, y: e.y, andou: 0 };
      q.andou += min(8, hypot(e.x - q.x, e.y - q.y));
      q.x = e.x;
      q.y = e.y;
      if (q.andou < 34) return;
      q.andou = 0;
      m.anim('gota_sangue', 2, e.x, e.y + 2, { escala: 0.7, duracao: 0.4, camada: 9.8 });
      m.ferir(e, 0.16);
    },
  },
  gente: { marca(m, e) { if (m.jeito(e, 'desliza', 0.9, { a: paraFora(m, e) + (e.serie % 2 ? 1 : -1) * 1.4, forca: 170 })) m.desarmar(e, 1.4); } },
  duros: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'foices' || !deNovo(m, e, 0.5)) return;
      m.adiar(0.24, () => { m.cena.efeitos.corte(e.x + 20, e.y - 20, e.x - 20, e.y + 4, 0xffb0a0, 0.18, 4); m.ferir(e, 0.6); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      for (const fase of [0, PI]) m.zona({ segue: e, x: e.x, y: e.y, dura: 3, desenho: { ...FOICE, orbita: e.raio + 12, fase, giro: 14, dy: -8 } });
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3.05, ritmo: 0.5, tique: () => { m.ferir(e, 1 / 6); m.cena.efeitos.corte(e.x - 18, e.y - 20, e.x + 18, e.y, 0xffb0a0, 0.16, 3); } });
    },
  },
};

const LANCA = { textura: 'lanca_luz', quadro: 0, camada: 11.67, aponta: true };

export const martirio = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, dura: 1.4, desenho: { textura: 'velinha', quadros: 5, fps: 8, camada: 10.6, dy: -4 },
        fim: (_, z) => { const v = m.vizinhos(z.x, z.y, 150, 1)[0]; if (v) m.eco({ x: z.x, y: z.y, dura: 0.7, vel: 330, ritmo: 1, parte: 0.75, golpes: 1, alvo: v, fixo: true, desenho: { ...LANCA, dy: -6 }, fim: () => {} }); } });
    },
  },
  bichos: {
    passo(m, e) {
      if (!(m.sofreuEm > (e.marcaMem?.visto ?? m.agora - 0.1))) return;
      e.marcaMem = { visto: m.agora };
      m.jeito(e, 'foge', 1.4, { pressa: 1.6 });
    },
  },
  gente: {
    golpe(m, e) {
      m.adiar(0, () => { const { jogador } = m.cena; m.cena.efeitos.corte(jogador.x, jogador.y - 30, e.x, e.y - 6, 0xffe9a0, 0.24, 5); m.ferir(e, 1.3, jogador.x, jogador.y, 120); }, e);
      return false;
    },
  },
  duros: {
    marca(m, e) { m.zona({ segue: e, x: e.x, y: e.y, dura: 4, desenho: { textura: 'lanca_luz', quadro: 0, escala: 0.8, camada: 11.62, dy: -10 } }); m.ferir(e, 0.15); },
    passo(m, e) {
      if (!(m.curouEm > (e.marcaMem?.visto ?? m.agora - 0.1)) || !deNovo(m, e, 0.5)) return;
      e.marcaMem.visto = m.agora;
      m.ferir(e, 0.4);
      m.cena.efeitos.luz?.explode(4, e.x, e.y - 10);
    },
  },
  guardioes: {
    guarda(m, e) {
      for (let i = 0; i < 5; i++) { const a = -PI + ((i + 0.5) / 5) * PI; m.eco({ x: e.x + cos(a) * (e.raio + 90), y: e.y + sin(a) * (e.raio + 70), dura: 1.2, vel: 420, ritmo: 1, parte: 0.1, golpes: 1, alvo: e, fixo: true, desenho: { ...LANCA, dy: -8 }, fim: () => {} }); }
      m.adiar(0.8, () => { m.anim('anel_luz', 6, e.x, e.y - 8, { escala: 1.7, duracao: 0.36 }); m.ferir(e, 0.5); m.som('luz', e); }, e);
    },
  },
};

const espinho = (m, segue, dx, dura) => m.zona({ segue, x: segue.x, y: segue.y, dura, desenho: { textura: 'espinho_rubro', quadros: 3, progresso: true, escala: 0.8, camada: 10.5, dy: 2 }, sempre: (_, z) => { z.x += dx; } });

export const trono = {
  moles: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 2.2)) return;
      m.desarmar(e, 2.2);
      espinho(m, e, 0, 2.2);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 15, dura: 2.2, ritmo: 0.5, tique: (_, z) => m.area(z.x, z.y, z.raio, 0.16, { quantos: 3, menos: e }) });
    },
  },
  bichos: {
    passo(m, e, dt) {
      const p = m.poder;
      if (!p?.raioDe || !(p.forca >= 1) || e.preso > 0) return;
      const { jogador } = m.cena;
      const borda = p.raioDe(floor(p.forca)) + 12;
      const d = hypot(e.x - jogador.x, e.y - jogador.y) || 1;
      if (d > borda || e.elite) return;
      const v = e.velocidade * 1.4 * dt;
      e.x += ((e.x - jogador.x) / d) * v;
      e.y += ((e.y - jogador.y) / d) * v;
    },
  },
  gente: { golpe(m, e) { m.desarmar(e, 2); m.adiar(0, () => { m.ferir(e, 0.5); m.anim('flor_sangue', 6, e.x, e.y - 8, { escala: 0.5, duracao: 0.24 }); }, e); return false; } },
  duros: {
    marca(m, e) { espinho(m, e, 4, 4); },
    apanha(m, e, _valor, fonte) {
      if (!fonte?.startsWith('golpe') || !deNovo(m, e, 0.15)) return;
      const n = min(6, (e.marcaMem.n ?? 0) + 1);
      e.marcaMem.n = n;
      m.adiar(0, () => m.ferir(e, 0.1 * n), e);
    },
  },
  guardioes: {
    guarda(m, e) {
      for (let i = 0; i < 8; i++) m.zona({ x: e.x + cos((i * TAU) / 8) * (e.raio + 10), y: e.y + 6 + sin((i * TAU) / 8) * (e.raio * 0.6 + 6), dura: 1.7, desenho: { textura: 'espinho_rubro', quadros: 3, progresso: true, escala: 1.2, camada: 11.6, dy: -10 } });
      for (const t of [0.4, 0.9, 1.4]) m.adiar(t, () => { m.ferir(e, 1 / 3); m.anim('flor_sangue', 6, e.x, e.y - 6, { escala: 0.9, duracao: 0.26 }); }, e);
    },
  },
};

export const mareRubra = {
  moles: { cai(m, o) { const p = m.poder; if (p && !p.varrendo && p.nivel) p.cheia += 0.3 / p.nivel.abates; m.anim('poca_rubra', 4, o.x, o.y, { escala: 0.35, duracao: 0.5, camada: 3.8 }); m.area(o.x, o.y, 24, 0.25, { quantos: 3 }); } },
  bichos: { marca(m, e) { m.pesar(e, 0.5, 4); if (!e.fraco) { e.fraco = true; e.dano *= 0.6; } } },
  gente: {
    marca(m, e) {
      const a = paraFora(m, e) + (Math.random() - 0.5) * 1.6;
      if (!m.jeito(e, 'desliza', 1, { a, forca: 250 })) return;
      m.desarmar(e, 1.2);
      const ja = new Set([e]);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 12, dura: 0.8, ritmo: 0.08, desenho: { textura: 'poca_rubra', quadros: 4, fps: 8, escala: 0.3, camada: 3.8 }, tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 3)) if (!ja.has(v)) { ja.add(v); m.ferir(v, 0.35, z.x, z.y, 90); } } });
    },
  },
  duros: { marca(m, e) { m.pesar(e, 0.3, 3); m.fragilizar(e, 3, 0.15); m.pintar(e, 0xc07860, 3); } },
  guardioes: {
    guarda(m, e) {
      for (const [i, lado] of [[0, -1], [1, 1]]) m.adiar(i * 0.7, () => {
        const longe = e.raio + 100;
        m.zona({ x: e.x + lado * longe, y: e.y, dura: 0.75, desenho: { textura: 'mare_rubra', quadros: 4, fps: 10, escala: 0.8, camada: 11.66, dy: -10 }, sempre: (_, z) => { z.x = e.x + lado * longe * (2 * (z.t / z.dura) - 1); z.y = e.y; } });
        m.adiar(0.36, () => { m.ferir(e, 0.5); m.anim('respingo', 5, e.x, e.y - 6, { escala: 2, duracao: 0.28 }); }, e);
      }, e);
    },
  },
};

export const instante = {
  moles: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 2, { fim: (q) => { q.altura = 0; } })) return;
      m.desarmar(e, 2);
      m.pintar(e, 0xc8f0ff, 2);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 15, dura: 1.95, desenho: { textura: 'marca_tempo', quadros: 4, fps: 6, camada: 11.62, dy: -28 },
        sempre: (_, z, dt) => { if (e.jeito) e.altura = min(10, e.altura + 40 * dt); for (const v of m.vizinhos(z.x, z.y, z.raio, 4, e)) { const d = hypot(v.x - z.x, v.y - z.y) || 1; m.cena.horda.deslocar(v, ((v.x - z.x) / d) * 75 * dt, ((v.y - z.y) / d) * 75 * dt); } } });
    },
  },
  bichos: { marca(m, e) { const desvio = (e.serie % 2 ? 1 : -1) * (1.1 + Math.random() * 0.6); m.jeito(e, 'para', 0.7, { fim: (q) => { if (q.vivo) m.jeito(q, 'reto', 1.1, { desvio, pressa: 1.9 }); } }); } },
  gente: { marca(m, e) { if (m.jeito(e, 'repete', 2)) m.desarmar(e, 2); } },
  duros: {
    marca(m, e) { e.marcaMem = { vidro: true }; m.fragilizar(e, 3, 0.3); m.pintar(e, 0xd8f6ff, 3); },
    cai(m, o) { if (o.mem?.vidro) m.lascas(o.x, o.y, 3, 60, 0.35); },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.1, desenho: { textura: 'relogio', quadro: 0, escala: (e.raio + 50) / 84, cresce: [1.2, 0.35], cor: 0xb8e4ff, camada: 11.66 },
        fim: () => { if (!e.vivo) return; m.anim('cacos_tempo', 6, e.x, e.y - 6, { escala: 0.7, duracao: 0.4 }); m.ferir(e, 1); m.som('instanteFim', e); } });
    },
  },
};

const raioEm = (m, e, grosso = 2) => { m.cena.efeitos.raio(e.x + (Math.random() - 0.5) * 24, e.y - 150, e.x, e.y - 4, 0xffe88a, 0.2, grosso); m.anim('estouro_trovao', 6, e.x, e.y - 4, { escala: 0.3 + grosso * 0.12, duracao: 0.24 }); };

export const adiado = {
  moles: { cai(m, o) { for (const v of m.vizinhos(o.x, o.y, 70, 3)) { m.zona({ segue: v, x: v.x, y: v.y, dura: 0.6, desenho: { textura: 'marca_tempo', quadros: 4, progresso: true, escala: 0.7, camada: 11.62, dy: -20 }, fim: () => { if (v.vivo) { raioEm(m, v, 1); m.ferir(v, 0.4); } } }); } } },
  bichos: { marca(m, e) { const v = m.vizinhos(e.x, e.y, 130, 8, e).pop(); if (v) m.jeito(e, 'vai', 1.4, { a: v, pressa: 1.8 }); else m.jeito(e, 'circulo', 1); } },
  gente: { marca(m, e) { if (m.jeito(e, 'para', 1.3)) { m.desarmar(e, 1.3); m.zona({ segue: e, x: e.x, y: e.y, dura: 1.3, desenho: { textura: 'marca_tempo', quadros: 4, progresso: true, escala: 0.7, camada: 11.62, dy: -24 } }); } } },
  duros: {
    marca(m, e) {
      e.marcaMem = { soma: 0 };
      m.pintar(e, 0xfff0a8, 1.5);
      m.adiar(1.5, () => { const soma = e.marcaMem?.soma ?? 0; e.marcaMem = null; raioEm(m, e); m.ferir(e, max(0.2, (0.25 * soma) / max(1, m.contexto.base))); }, e);
    },
    apanha(_m, e, valor) { if (e.marcaMem?.soma !== undefined) e.marcaMem.soma += valor; },
  },
  guardioes: { guarda(m, e) { for (const [t, parte] of [[0.4, 2 / 3], [0.9, 1 / 3]]) m.adiar(t, () => { raioEm(m, e, 4 - floor(t * 2)); m.ferir(e, parte); m.som('adiado', e); }, e); } },
};

export const retrocesso = {
  moles: {
    marca(m, e) {
      const de = { x: e.x, y: e.y };
      m.zona({ ...de, dura: 1, desenho: { textura: 'marca_tempo', quadros: 4, progresso: true, escala: 0.7, camada: 9.8 } });
      m.adiar(1, () => { const d = hypot(e.x - de.x, e.y - de.y); m.cena.efeitos.corte(e.x, e.y - 4, de.x, de.y - 4, m.cor, 0.2, 2.4); if (d < 160) { e.x = de.x; e.y = de.y; } m.ferir(e, 0.25 + min(0.5, d / 120)); }, e);
    },
  },
  bichos: { marca(m, e) { m.jeito(e, 'costas', 1.5, { pressa: 1.7 }); } },
  gente: {
    marca(m, e) {
      const { projeteis, horda } = m.cena;
      for (const p of projeteis.ativos ?? []) if (p.quem === e && !p.nosso) p.vida = 0;
      horda.largarBote(e);
      m.desarmar(e, 2);
      m.anim('marca_tempo', 4, e.x, e.y - 22, { escala: 0.8, duracao: 0.5 });
    },
  },
  duros: { marca(m, e) { m.ferir(e, 0.35); m.fragilizar(e, 3, 0.2); m.cena.efeitos.pedacos?.explode(4, e.x, e.y - 6); const a = paraFora(m, e); e.kx = cos(a) * 160 * (1 - e.firmeza); e.ky = sin(a) * 160 * (1 - e.firmeza); } },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 0.7, desenho: { textura: 'mostrador', quadros: 8, progresso: true, escala: 1, camada: 11.6, alfa: 0.9 },
        fim: () => { if (!e.vivo) return; m.anim('cacos_tempo', 6, e.x, e.y - 6, { escala: 0.8, duracao: 0.42 }); m.ferir(e, 1); m.som('retrocesso', e); } });
    },
  },
};

const PRATA = 0xd8dcf0;

export const exercito = {
  moles: {
    cai(m, o) {
      m.eco({ x: o.x, y: o.y, dura: 2, vel: 90, ritmo: 0.5, parte: 0.35, golpes: 3, desenho: vulto(o, PRATA, 0.9),
        fim: (_, z) => m.eco({ x: z.x, y: z.y, dura: 1.6, vel: 110, ritmo: 0.5, parte: 0.2, golpes: 2, desenho: vulto(o, PRATA, 0.6) }) });
    },
  },
  bichos: { cai(m, o) { for (const l of [-1, 1]) m.eco({ x: o.x + l * 9, y: o.y, dura: 2.6, vel: 165, ritmo: 0.5, parte: 0.28, golpes: 4, desenho: vulto(o, PRATA, 0.9) }); } },
  gente: {
    cai(m, o) {
      m.eco({ x: o.x, y: o.y, dura: 2.6, vel: 80, ritmo: 0.6, parte: 0.35, golpes: 4, desenho: vulto(o, PRATA) });
      const v = m.vizinhos(o.x, o.y, 70, 1)[0];
      if (v && !v.elite && !v.jeito && m.briga(v, 2, 0.3)) m.pintar(v, PRATA, 2);
    },
  },
  duros: { cai(m, o) { m.eco({ x: o.x, y: o.y, dura: 5, vel: 52, ritmo: 0.7, parte: 0.3, empurrao: 130, desenho: vulto(o, PRATA, 1.1) }); } },
  guardioes: {
    guarda(m, e) {
      const quadro = m.poder?.ultimo?.quadros?.[0] ?? 'slime_s0';
      m.cerco(e, 6, { textura: 'arte', nomes: [quadro], cor: PRATA, camada: 11.6, dy: -4 }, { longe: 70, vel: 150, aoAcertar: () => m.anim('batida', 5, e.x + (Math.random() - 0.5) * e.raio, e.y - 6, { escala: 0.5, duracao: 0.2 }) });
      m.som('exercito', e);
    },
  },
};

const calorDoDia = (m) => 1 - min(1, abs((m.poder?.hora ?? 0.5) - 0.5) * 2); // 1 ao meio-dia

export const meioDia = {
  moles: { marca(m, e) { m.pintar(e, 0xf4e4b0, 4); m.zona({ segue: e, x: e.x, y: e.y, dura: 4, ritmo: 0.7, espera: 0.4, tique: () => { m.ferir(e, 0.1 + 0.25 * calorDoDia(m)); m.anim('vapor', 6, e.x, e.y - 9, { escala: 0.14, duracao: 0.35, alfa: 0.7 }); } }); } },
  bichos: { marca(m, e) { const l = m.vizinhos(e.x, e.y, 90, 6, e); if (!l.length) { m.pesar(e, 0.6, 2); return; } const a = { x: l.reduce((s, v) => s + v.x, 0) / l.length, y: l.reduce((s, v) => s + v.y, 0) / l.length }; m.jeito(e, 'vai', 2, { a, perto: 6, pressa: 1.3 }); } },
  gente: { marca(m, e) { m.pesar(e, 0.5, 4); m.pintar(e, 0xffe0a0, 4); m.anim('gota', 1, e.x + 6, e.y - 18, { duracao: 0.5 }); } },
  duros: { marca(m, e) { m.pintar(e, 0xffb060, 3.6); m.zona({ segue: e, x: e.x, y: e.y, raio: 15, dura: 3.6, ritmo: 0.5, tique: (_, z) => { if (m.area(z.x, z.y, z.raio, 0.22, { quantos: 3, menos: e })) m.cena.efeitos.fagulhas('fogo', 2, z.x, z.y - 6, 50); } }); } },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.02, ritmo: 0.2, desenho: { textura: 'sol', quadros: 2, fps: 6, escala: 0.8, camada: 11.68, dy: -e.raio - 60 },
        tique: (_, z) => { for (let i = -2; i < 3; i++) m.cena.efeitos.corte(z.x + i * 7, z.y - e.raio - 50, z.x + i * (e.raio * 0.4), z.y - 4, 0xfff0a0, 0.18, 3); m.ferir(e, 0.2); } });
      m.som('luz', e);
    },
  },
};

const PEDRA = 0xb0aca0;

export const eraDePedra = {
  moles: {
    marca(m, e) { if (m.jeito(e, 'para', 2.6)) { m.desarmar(e, 2.6); m.pintar(e, PEDRA, 4); e.marcaMem = { fossil: true }; } },
    apanha(m, e) { if (!e.marcaMem?.fossil) return; e.marcaMem = null; m.adiar(0, () => { m.ferir(e, 1.2); m.lascas(e.x, e.y, 2, 50, 0.3, e); }, e); },
    cai(m, o) { if (o.mem?.fossil) m.lascas(o.x, o.y, 2, 50, 0.3); },
  },
  bichos: { marca(m, e) { m.cena.horda.largarBote(e); m.pesar(e, 0.45, 5); e.espera = max(e.espera, 0) + 3; m.pintar(e, 0xc8c4b8, 5); } },
  gente: { marca(m, e) { m.quebrar(e); m.desarmar(e, 2.5); m.pesar(e, 0.7, 4); m.pintar(e, 0xc8c4b8, 4); } },
  duros: { marca(m, e) { m.pintar(e, 0xd8d0bc, 3.2); m.zona({ segue: e, x: e.x, y: e.y, dura: 3.2, ritmo: 0.7, espera: 0.3, tique: () => { m.ferir(e, 0.2); m.cena.efeitos.pedacos?.explode(3, e.x, e.y - 5); } }); } },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1, desenho: { textura: 'chao_ergue', quadros: 6, progresso: true, escala: 1.7, cor: PEDRA, camada: 11.64, dy: -10 },
        fim: () => { if (!e.vivo) return; m.cena.efeitos.pedacos?.explode(16, e.x, e.y - 12); m.anim('batida', 5, e.x, e.y, { escala: 1.8, duracao: 0.3, camada: 9 }); m.cena.efeitos.tremer?.(3, 160); m.ferir(e, 1); m.som('eraDePedra', e); } });
    },
  },
};

/** A direção em que o rio corre onde "e" está. */
const corrente = (m, e) => paraFora(m, e) + PI / 2;

export const rio = {
  moles: {
    marca(m, e) {
      m.pintar(e, 0x9ac8ff, 2);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 42, dura: 2, desenho: { textura: 'chuva_chao', quadros: 3, fps: 6, escala: 0.55, camada: 3.8 },
        sempre: (_, z, dt) => { const a = corrente(m, e); for (const v of m.vizinhos(z.x, z.y, z.raio, 5)) m.cena.horda.deslocar(v, cos(a) * 70 * dt, sin(a) * 70 * dt); }, fim: (_, z) => m.area(z.x, z.y, z.raio, 0.2) });
    },
  },
  bichos: { marca(m, e) { if (m.jeito(e, 'cansa', 2, { a: corrente(m, e) + PI })) m.pesar(e, 0.55, 4.5); } },
  gente: {
    marca(m, e) {
      const a = corrente(m, e);
      const v = m.vizinhos(e.x, e.y, 60, 1, e)[0];
      for (const q of v ? [e, v] : [e]) if (m.jeito(q, 'desliza', 1.3, { a, forca: 180 })) m.desarmar(q, 1.3);
      if (v) m.fio(e, v, 1.3, 0x8ac0ff);
    },
  },
  duros: {
    marca(m, e) {
      const a = corrente(m, e);
      const ja = new Set([e]);
      if (e.tipo.velocidade) { e.kx = cos(a) * 330 * (1 - e.firmeza * 0.6); e.ky = sin(a) * 330 * (1 - e.firmeza * 0.6); }
      m.zona({ segue: e, x: e.x, y: e.y, raio: 12, dura: 0.6, ritmo: 0.06, tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 3)) if (!ja.has(v)) { ja.add(v); m.ferir(v, 0.5, z.x, z.y, 120); m.anim('batida', 5, v.x, v.y - 5, { escala: 0.35, duracao: 0.18 }); } } });
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3.05, desenho: { textura: 'rio', quadros: 6, fps: 12, escala: (e.raio + 34) / 100, camada: 3.9 } });
      [0.2, 0.3, 0.5].forEach((parte, i) => m.adiar(1 + i, () => { m.anim('respingo', 5, e.x, e.y - 4, { escala: 1.4 + i * 0.5, duracao: 0.28 }); m.ferir(e, parte); }, e));
    },
  },
};

export const divida = {
  moles: { marca(m, e) { for (const v of m.vizinhos(e.x, e.y, 60, 4, e)) { m.fio(e, v, 0.4); m.ferir(v, 0.22); } } },
  bichos: { marca(m, e) { if (m.jeito(e, 'foge', 1.3, { pressa: 1.5 })) m.adiar(1.3, () => { m.ferir(e, 0.6); m.anim('flor_sangue', 6, e.x, e.y - 6, { escala: 0.6, duracao: 0.28 }); }, e); } },
  gente: {
    golpe(m, e) {
      if (e.marcaMem?.pagou > m.agora) return false;
      e.marcaMem = { pagou: m.agora + 4 };
      m.adiar(0, () => { m.anim('flor_sangue', 6, e.x, e.y - 8, { escala: 0.8, duracao: 0.3 }); m.ferir(e, 0.9); }, e);
      m.desarmar(e, 0.6);
      return true;
    },
  },
  duros: { marca(m, e) { m.quebrar(e); e.firmeza = max(0, e.firmeza - (e.elite ? 0.25 : 0.5)); m.fragilizar(e, 4, 0.15); m.cena.efeitos.pedacos?.explode(5, e.x, e.y - 6); } },
  guardioes: { guarda(m, e) { m.anim('furia', 6, e.x, e.y - 4, { escala: 0.8, duracao: 0.42 }); m.adiar(0.15, () => { m.ferir(e, 1); m.som('dividaCobra', e); }, e); } },
};
