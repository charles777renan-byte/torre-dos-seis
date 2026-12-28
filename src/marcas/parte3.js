// Parte 3 das marcas: as que faltavam com Terra e Água. Como ler uma ficha está em parte1.js.
import { ELITES } from '../dados/eventos.js';
import { tipoDoInimigo } from '../dados/marcas.js';

const { atan2, cos, sin, hypot, min, max, floor, PI } = Math;
const TAU = PI * 2;
const GELO = 0x9ff4ff;

const paraFora = (m, e) => atan2(e.y - m.cena.jogador.y, e.x - m.cena.jogador.x);
const tamanhoDe = (o) => (o.elite ? ELITES.tamanho : 1);
const duro = (o) => tipoDoInimigo(o.tipo) === 'duros';

export const glaciar = {
  moles: {
    marca(m, e) {
      const juntas = [e, ...m.vizinhos(e.x, e.y, 38, 6, e).filter((v) => tipoDoInimigo(v.tipo) === 'moles').slice(0, 3)].filter((v) => m.jeito(v, 'vai', 1.5, { a: e, perto: 7, pressa: 2 }));
      for (const v of juntas) m.desarmar(v, 1.5);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.5, desenho: { textura: 'casca', quadro: 0, escala: 1.4 + juntas.length * 0.3, camada: 11.6, alfa: 0.8, dy: -4 },
        fim: (_, z) => { m.anim('nova_gelo', 7, z.x, z.y, { escala: 0.3, duracao: 0.3 }); for (const v of juntas) m.ferir(v, 0.5, z.x, z.y, 60); } });
    },
  },
  bichos: {
    marca(m, e) {
      if (!m.jeito(e, 'repete', 1.7)) return;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.7, ritmo: 0.45, espera: 0.3, tique: () => { m.anim('batida', 5, e.x, e.y - 6, { escala: 0.28, duracao: 0.16 }); m.ferir(e, 0.14); } });
    },
  },
  gente: {
    marca(m, e) {
      m.jeito(e, 'gira', 0.8);
      for (const v of m.vizinhos(e.x, e.y, 34, 4, e)) { m.empurrar(v, e.x, e.y, 190); m.ferir(v, 0.15, e.x, e.y, 190); }
    },
  },
  duros: {
    marca(m, e) { m.pintar(e, 0xc4e4f0, 4); m.ferir(e, 0.2); },
    passo(m, e) {
      if (e.kx * e.kx + e.ky * e.ky < 900 || e.marcaMem?.ate > m.agora) return;
      e.marcaMem = { ate: m.agora + 0.5 };
      m.ferir(e, 0.3);
      m.anim('racha', 1, e.x, e.y - 6, { duracao: 0.3 });
    },
  },
  guardioes: {
    guarda(m, e) {
      const longe = e.raio + 46;
      for (const lado of [-1, 1]) {
        const d = { textura: 'muralha_gelo', nomes: [0], escala: 1.3, camada: 11.66, dy: -12 };
        m.zona({ x: e.x + lado * longe, y: e.y, dura: 0.7, desenho: d, sempre: (_, z) => { const f = 1 - z.t / z.dura; z.x = e.x + lado * (longe - (longe - e.raio * 0.7) * min(1, f * f * 1.5)); z.y = e.y; } });
      }
      m.adiar(0.58, () => { m.ferir(e, 1); m.anim('nova_gelo', 7, e.x, e.y - 6, { escala: 0.6, duracao: 0.35 }); m.cena.efeitos.tremer?.(2, 120); }, e);
    },
  },
};

export const ferro = {
  moles: {
    marca(m, e) {
      for (const v of m.vizinhos(e.x, e.y, 48, 3, e)) if (m.jeito(v, 'vai', 2.2, { a: e, perto: 9, pressa: 2.2 })) { m.desarmar(v, 2.2); m.fio(e, v, 2.2); }
      m.pintar(e, 0xc8c8dc, 2.5);
    },
  },
  bichos: {
    passo(m, e) {
      if (e.marcaMem?.ate > m.agora) return;
      e.marcaMem = { ate: m.agora + 1 };
      const a = paraFora(m, e);
      e.kx = cos(a) * 210 * (1 - e.firmeza);
      e.ky = sin(a) * 210 * (1 - e.firmeza);
      m.cena.efeitos.raio(e.x, e.y - 6, e.x + cos(a) * 26, e.y - 6 + sin(a) * 26, m.cor, 0.14);
      m.ferir(e, 0.1);
    },
  },
  gente: {
    marca(m, e) {
      m.desarmar(e, 2);
      const alvo = m.vizinhos(e.x, e.y, 130, 6, e).pop();
      if (alvo) m.eco({ x: e.x, y: e.y - 4, dura: 1.2, vel: 260, ritmo: 1, parte: 0.55, golpes: 1, alvo, fixo: true, desenho: { textura: 'ferro', quadros: 2, fps: 10, escala: 0.9, camada: 11.67, giro: 14, dy: -6 }, fim: () => {} });
    },
  },
  duros: {
    marca(m, e) {
      for (const v of m.vizinhos(e.x, e.y, 120, 12, e).filter(duro).slice(0, 4)) {
        m.fio(e, v, 0.35);
        const a = atan2(e.y - v.y, e.x - v.x);
        const f = min(420, hypot(e.x - v.x, e.y - v.y) * 7) * (1 - v.firmeza * 0.5);
        if (v.tipo.velocidade) { v.kx = cos(a) * f; v.ky = sin(a) * f; }
        m.adiar(0.26, () => { m.ferir(v, 0.35); m.ferir(e, 0.15); m.anim('batida', 5, v.x, v.y - 6, { escala: 0.5, duracao: 0.22 }); }, v);
      }
      m.ferir(e, 0.2);
    },
  },
  guardioes: { guarda(m, e) { m.cerco(e, 8, { textura: 'ferro', quadros: 2, fps: 8, camada: 11.67, giro: 10 }, { longe: 120, vel: 260, voa: true, aoAcertar: () => m.anim('batida', 5, e.x + (Math.random() - 0.5) * e.raio, e.y - 10, { escala: 0.5, duracao: 0.2 }) }); m.som('ferro', e); } },
};

const AREIA = 0xe0c48a;

export const areia = {
  moles: { marca(m, e) { if (m.jeito(e, 'para', 2)) { m.desarmar(e, 2); m.pintar(e, AREIA, 3); m.fragilizar(e, 3, 0.35); } } },
  bichos: {
    marca(m, e) {
      m.cena.horda.largarBote(e);
      if (!m.jeito(e, 'para', 0.8)) return;
      e.espera = max(e.espera, 0) + 2;
      m.anim('respingo', 5, e.x + (e.sprite.flipX ? -10 : 10), e.y - 6, { duracao: 0.3 });
    },
  },
  gente: { marca(m, e) { m.cena.horda.tontear(e, 3); m.errar(e, 5); m.zona({ segue: e, x: e.x, y: e.y, dura: 2, ritmo: 0.6, tique: () => m.anim('vapor', 6, e.x + (e.sprite.flipX ? -9 : 9), e.y - 10, { escala: 0.16, duracao: 0.3, alfa: 0.8 }) }); } },
  duros: {
    passo(m, e, dt) {
      const q = e.marcaMem ??= { t: 0 };
      q.t += dt;
      m.pesar(e, max(0.25, 1 - q.t * 0.22), 0.3);
      if (q.t > 1.5) m.pintar(e, AREIA, 0.2);
    },
  },
  guardioes: {
    guarda(m, e) {
      let n = 0;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 5, ritmo: 1, desenho: { textura: 'areia', quadros: 6, fps: 12, escala: (e.raio + 26) / 95, camada: 11.62, alfa: 0.7 },
        tique: () => { n++; m.fragilizar(e, 1.1, 0.04 * n); m.ferir(e, 0.2); } });
    },
  },
};

export const tumular = {
  moles: {
    cai(m, o) {
      const g = m.poder?.golem;
      m.area(o.x, o.y, 26, 0.2, { quantos: 3 });
      if (!g?.vivo) return;
      g.vida = min(m.poder.cheia, g.vida + m.poder.cheia * 0.05);
      m.cena.efeitos.corte(o.x, o.y - 6, g.x, g.y - 20, 0xb08cff, 0.26, 3);
    },
  },
  bichos: { marca(m, e) { const g = m.poder?.golem; m.jeito(e, 'vai', 2.6, { a: g?.vivo ? g : { x: e.x, y: e.y }, perto: 20, pressa: 1.3 }); } },
  gente: { marca(m, e) { const g = m.poder?.golem; if (m.jeito(e, 'foge', 1.8, { de: g?.vivo ? g : null, pressa: 1.4 })) m.desarmar(e, 1.8); } },
  duros: {
    cai(m, o) {
      const g = m.poder?.golem;
      const centro = g?.vivo ? g : { x: o.x, y: o.y };
      m.zona({ segue: g?.vivo ? g : null, x: centro.x, y: centro.y, raio: 34, dura: 3.5, ritmo: 0.5, desenho: { textura: 'rocha', quadros: 4, fps: 10, escala: 0.6, cor: 0xb8a4c8, camada: 11.64, orbita: 30, fase: Math.random() * TAU, dy: -8 },
        tique: (_, z) => m.area(z.x, z.y, z.raio, 0.16, { quantos: 3 }) });
    },
  },
  guardioes: {
    guarda(m, e, mortes) {
      const tamanho = min(1.5, 0.8 + mortes * 0.04);
      m.anim('punho', 6, e.x, e.y - 20, { escala: tamanho, duracao: 0.4, angulo: PI / 2 });
      m.adiar(0.16, () => { m.ferir(e, 1); m.anim('batida', 5, e.x, e.y, { escala: 1.6 * tamanho, duracao: 0.3, camada: 9 }); m.cena.efeitos.tremer?.(3, 160); m.som('tumular', e); }, e);
    },
  },
};

export const obelisco = {
  moles: {
    marca(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.6, tique: () => { if (e.escala > 0.7 * tamanhoDe(e)) { e.escala *= 0.93; e.sprite.setScale(e.escala); } m.ferir(e, 0.16); m.anim('vapor', 6, e.x, e.y - 8, { escala: 0.18, duracao: 0.4, alfa: 0.8 }); } });
    },
  },
  bichos: {
    passo(m, e, dt) {
      const p = m.poder;
      if (!(p?.t > 0) || e.preso > 0) return;
      const d = hypot(e.x - p.x, e.y - p.y) || 1;
      if (d > p.raio + 6) return;
      const v = e.velocidade * 1.6 * dt * (e.elite ? 0.5 : 1);
      const [ux, uy] = [(e.x - p.x) / d, (e.y - p.y) / d];
      const lado = e.serie % 2 ? 1 : -1;
      e.x += (ux - uy * lado * 0.7) * v;
      e.y += (uy + ux * lado * 0.7) * v;
    },
  },
  gente: { marca(m, e) { m.desarmar(e, 2.5); m.pesar(e, 0.75, 2.5); m.pintar(e, 0xffeeb0, 2.5); } },
  duros: { marca(m, e) { for (const t of [0.2, 0.8]) m.adiar(t, () => { m.anim('anel_luz', 6, e.x, e.y - 6, { escala: 0.7, duracao: 0.3 }); m.area(e.x, e.y, 36, 0.3, { quantos: 4, menos: e }); }, e); } },
  guardioes: {
    guarda(m, e) {
      m.revide = m.zona({ segue: e, x: e.x, y: e.y, dura: 5, desenho: { textura: 'carga', quadros: 4, fps: 8, escala: 1.2, cresce: [0.7, 1.4], camada: 11.67, dy: -e.raio - 22 },
        fim: () => {
          m.revide = null;
          if (!e.vivo) return;
          m.anim('coluna', 6, e.x, e.y - 74, { duracao: 0.36 });
          m.anim('anel_luz', 6, e.x, e.y, { escala: 1.4, duracao: 0.35 });
          m.ferir(e, 1);
          m.som('obeliscoClarao', e);
        } });
    },
  },
};

/** Um corpo no chão, de barriga para cima. */
const derrubar = (m, e, tempo) => { if (!m.jeito(e, 'caido', tempo, { avesso: true })) return false; m.desarmar(e, tempo); return true; };

export const geiser = {
  moles: {
    cai(m, o) {
      for (let i = 0; i < 4; i++) m.anim('respingo', 5, o.x + cos(i * 1.6) * 20, o.y + sin(i * 1.6) * 14, { duracao: 0.24 + i * 0.05, escala: 1.1 });
      m.area(o.x, o.y, 36, 0.4, { empurrao: 90 });
    },
  },
  bichos: { marca(m, e) { derrubar(m, e, 2); } },
  gente: {
    marca(m, e) {
      const v = m.vizinhos(e.x, e.y, 60, 1, e)[0];
      if (!derrubar(m, e, 1.2) || !v) return;
      const a = atan2(v.y - e.y, v.x - e.x);
      e.kx = cos(a) * 200;
      e.ky = sin(a) * 200;
      m.adiar(0.2, () => { derrubar(m, v, 1); m.ferir(v, 0.3); m.ferir(e, 0.2); m.anim('batida', 5, v.x, v.y, { escala: 0.45, duracao: 0.2 }); }, v);
    },
  },
  duros: {
    apanha(m, e, valor, fonte) {
      if (fonte !== 'geiser' || e.marcaMem?.ate > m.agora) return;
      e.marcaMem = { ate: m.agora + 0.5 };
      const parte = valor / max(1, m.contexto.base);
      m.adiar(0.05, () => { m.anim('racha_chao', 7, e.x, e.y + 2, { escala: 0.5, duracao: 0.4, camada: 3.8 }); m.ferir(e, parte); }, e);
    },
  },
  guardioes: { guarda(m, e) { for (const t of [0, 0.5]) m.adiar(t, () => { m.anim('jato', 7, e.x, e.y - 44, { escala: 1.2, duracao: 0.42 }); m.ferir(e, 0.5); m.som('geiser', e); }, e); } },
};

export const marCongelado = {
  moles: {
    cai(m, o) {
      const ja = new Set();
      m.zona({ x: o.x, y: o.y, raio: 20, dura: 2.6, ritmo: 0.15, desenho: { textura: 'placa_mar', nomes: [0], escala: 0.7, camada: 3.8, alfa: 0.9 },
        tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 4)) if (!ja.has(v)) { ja.add(v); m.cena.horda.congelar(v, v.elite ? 0.35 : 0.8); m.ferir(v, 0.2); } } });
    },
  },
  bichos: { marca(m, e) { const f = m.poder?.faixa; const a = f?.a ?? paraFora(m, e); if (m.jeito(e, 'desliza', 1.2, { a, forca: 260 })) m.desarmar(e, 1.2); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 1.8)) return;
      m.fragilizar(e, 2.5, 0.25);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.8, desenho: { textura: 'casca', quadro: 0, escala: 1, camada: 11.6, alfa: 0.85, dy: 3 } });
    },
  },
  duros: {
    marca(m, e) { e.marcaMem = { gelado: true }; m.pintar(e, GELO, 4); },
    apanha(m, e, _valor, fonte) { if (fonte === 'marCongelado' && e.marcaMem?.gelado) { e.marcaMem = null; e.tomAte = 0; m.adiar(0, () => { m.ferir(e, 0.4); m.lascas(e.x, e.y, 3, 60, 0.35, e); }, e); } },
    cai(m, o) { if (o.mem?.gelado) m.lascas(o.x, o.y, 3, 60, 0.35); },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 0.7, desenho: { textura: 'cristais', quadros: 7, progresso: true, escala: 0.8, camada: 11.66, dy: -8 },
        fim: () => { if (!e.vivo) return; m.anim('nova_gelo', 7, e.x, e.y - 6, { escala: 0.8, duracao: 0.36 }); m.ferir(e, 1); m.som('gelo', e); } });
    },
  },
};

const ENGUIA = { textura: 'enguia', quadros: 2, fps: 8, camada: 11.67 };

export const enguias = {
  moles: { cai(m, o) { m.eco({ x: o.x, y: o.y, dura: 2.8, vel: 150, ritmo: 0.4, parte: 0.4, golpes: 4, desenho: { ...ENGUIA, aponta: true, dy: -4 }, aoAcertar: (_, v, z) => m.cena.efeitos.raio(z.x, z.y, v.x, v.y - 5, m.cor, 0.1), fim: (_, z) => m.anim('respingo', 5, z.x, z.y, { duracao: 0.2 }) }); } },
  bichos: {
    marca(m, e) {
      const v = m.vizinhos(e.x, e.y, 110, 6, e).pop();
      if (!v || !m.jeito(e, 'vai', 1.4, { a: v, pressa: 1.7 })) { m.ferir(e, 0.25); return; }
      m.desarmar(e, 1.4);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.4, desenho: { ...ENGUIA, escala: 0.8, dy: 3, orbita: 8 }, fim: (_, z) => m.area(z.x, z.y, 20, 0.3, { quantos: 3 }) });
    },
  },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 1.7)) return;
      m.desarmar(e, 1.7);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.7, ritmo: 0.35, tique: () => m.anim('respingo', 5, e.x + (Math.random() - 0.5) * 22, e.y + 5, { duracao: 0.24, camada: 9.9 }) });
    },
  },
  duros: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'enguias') return;
      const n = min(5, (e.marcaMem?.n ?? 0) + 1);
      e.marcaMem = { n };
      m.fragilizar(e, 3.5, 0.07 * n);
      m.pintar(e, [0xe8c8a8, 0xdcb08a, 0xd0986c, 0xc08050, 0xb06c3c][n - 1], 3.5);
    },
  },
  guardioes: {
    guarda(m, e) {
      for (let i = 0; i < 3; i++) m.zona({ segue: e, x: e.x, y: e.y, dura: 1.4, desenho: { ...ENGUIA, escala: 1.3, orbita: e.raio + 6, fase: (i * TAU) / 3, dy: -4 - i * 9 } });
      for (const t of [0.5, 0.9, 1.3]) m.adiar(t, () => { for (let i = 0; i < 3; i++) m.cena.efeitos.raio(e.x + cos(i * 2.1) * (e.raio + 8), e.y - 8 + sin(i * 2.1) * e.raio, e.x, e.y - 8, m.cor, 0.18, 2); m.ferir(e, 1 / 3); }, e);
    },
  },
};

export const moncao = {
  moles: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'moncao' || e.marcaMem?.cheia) return;
      const n = (e.marcaMem?.n ?? 0) + 1;
      e.marcaMem = { n };
      e.escala = min(1.7 * tamanhoDe(e), e.escala * 1.12);
      e.sprite.setScale(e.escala);
      if (n < 4) return;
      e.marcaMem = { cheia: true };
      m.adiar(0.12, () => { e.escala = tamanhoDe(e); e.sprite.setScale(e.escala); m.anim('respingo', 5, e.x, e.y - 4, { escala: 2.2, duracao: 0.3 }); m.ferir(e, 0.6); m.area(e.x, e.y, 34, 0.35, { menos: e, empurrao: 80 }); }, e);
    },
    cai(m, o) { if (o.escala > 1.2 * tamanhoDe(o)) { m.anim('respingo', 5, o.x, o.y, { escala: 2, duracao: 0.3 }); m.area(o.x, o.y, 34, 0.35, { empurrao: 80 }); } },
  },
  bichos: { marca(m, e) { m.pesar(e, 0.45, 4); m.pintar(e, 0x9ab0e0, 4); m.anim('gota', 1, e.x, e.y - 16, { duracao: 0.4 }); } },
  gente: { marca(m, e) { const v = m.vizinhos(e.x, e.y, 90, 1, e)[0]; if (v && m.jeito(e, 'vai', 2.2, { a: v, perto: 6, pressa: 1.4 })) m.desarmar(e, 2.2); else m.pesar(e, 0.6, 2); } },
  duros: {
    marca(m, e) {
      m.adiar(0.45, () => { const n = m.poder; m.cena.efeitos.raio(n?.x ?? e.x + 20, (n?.y ?? e.y) - 80, e.x, e.y - 12, 0xfff08a, 0.24, 3); m.anim('estouro_raio', 6, e.x, e.y - 6, { escala: 0.6, duracao: 0.26 }); m.ferir(e, 0.9); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      const alto = e.raio + 62;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3.1, ritmo: 0.3, desenho: { textura: 'nuvem', quadros: 4, fps: 6, escala: 0.75, camada: 11.68, dy: -alto, alfa: 0.9 },
        tique: () => { const x = e.x + (Math.random() - 0.5) * e.raio * 2; m.cena.efeitos.corte(x + 4, e.y - alto + 14, x, e.y - 6, 0x8fb4ff, 0.14, 2.4); m.anim('respingo', 5, x, e.y - 4, { duracao: 0.2 }); m.ferir(e, 0.1); } });
    },
  },
};

const pocaPerto = (m, e, outra = false) => {
  const l = (m.poder?.pocas ?? []).filter((p) => p.t > 0).sort((a, b) => hypot(a.x - e.x, a.y - e.y) - hypot(b.x - e.x, b.y - e.y));
  return outra ? l[1] : l[0];
};

export const abismo = {
  moles: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 0.4)) return;
      m.anim('tentaculo', 6, e.x, e.y - 14, { duracao: 0.4 });
      m.adiar(0.4, () => {
        const p = pocaPerto(m, e, true);
        const a = paraFora(m, e);
        if (p) { e.x = p.x; e.y = p.y; } else { e.x += cos(a) * 46; e.y += sin(a) * 38; }
        m.anim('respingo', 5, e.x, e.y, { escala: 1.4, duracao: 0.28 });
        m.ferir(e, 0.5);
      }, e);
    },
  },
  bichos: { marca(m, e) { m.jeito(e, 'foge', 1.5, { de: pocaPerto(m, e) ?? null, pressa: 1.6 }); } },
  gente: {
    marca(m, e) {
      const p = pocaPerto(m, e);
      if (!m.jeito(e, 'vai', 2.2, { a: p ? { x: p.x, y: p.y } : { x: e.x, y: e.y }, pressa: 0.7, perto: 4 })) return;
      m.desarmar(e, 1.4);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 2.2, ritmo: 0.7, desenho: { textura: 'tentaculo', quadros: 6, fps: 8, escala: 0.6, camada: 11.62, dy: -8 }, tique: () => m.ferir(e, 0.1) });
    },
  },
  duros: {
    marca(m, e) {
      if (m.jeito(e, 'para', 2.6)) m.zona({ segue: e, x: e.x, y: e.y, dura: 2.6, desenho: { textura: 'poca_escura', quadros: 4, fps: 6, escala: 0.36, camada: 11.6, dy: 7, alfa: 0.95 } });
    },
  },
  guardioes: {
    guarda(m, e) {
      let resta = 3;
      const visto = () => `${e.controle?.ultimo}${(e.controle?.ocupado ?? 0) > 0}`;
      let antes = visto();
      const bate = () => { resta--; m.anim('tentaculo', 6, e.x + (resta - 1) * 14, e.y - 26, { escala: 1.4, duracao: 0.4 }); m.ferir(e, 1 / 3); m.som('abismoPega', e); };
      m.zona({ segue: e, x: e.x, y: e.y, dura: 7, desenho: { textura: 'tentaculo', quadros: 6, fps: 5, escala: 1.1, camada: 11.66, dy: -14 },
        sempre: (_, z) => { const v = visto(); if (v === antes) return; antes = v; if ((e.controle?.ocupado ?? 1) > 0) bate(); if (!resta) z.t = 0; },
        fim: () => { while (resta > 0 && e.vivo) bate(); } });
    },
  },
};

const SETE = [0xff6a5a, 0xffa04a, 0xffe45a, 0x7ae87a, 0x6ac8ff, 0x7a8aff, 0xc88aff];

export const arcoIris = {
  moles: {
    cai(m, o) {
      const { horda, efeitos } = m.cena;
      m.vizinhos(o.x, o.y, 58, 4).forEach((v, i) => {
        const c = (i * 2 + floor(o.x)) & 3;
        efeitos.corte(o.x, o.y - 5, v.x, v.y - 5, SETE[i * 2], 0.22, 3);
        m.pintar(v, SETE[i * 2], 1.2);
        if (c === 0) m.ferir(v, 0.5); else if (c === 1) horda.molhar(v, 2, 0.15); else if (c === 2) horda.congelar(v, v.elite ? 0.3 : 0.7); else horda.tontear(v, 1.5);
      });
    },
  },
  bichos: {
    marca(m, e) {
      m.pesar(e, 0.6, 3);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.7, tique: () => { m.ferir(e, 0.12); m.pintar(e, SETE[floor(m.agora * 3) % 7], 0.7); } });
    },
  },
  gente: { marca(m, e) { if (m.briga(e, 2.5, 0.45)) m.pintar(e, 0xa8ffb0, 2.5); else m.desarmar(e, 1.5); } },
  duros: {
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'arcoIris') return;
      const n = (e.marcaMem?.n ?? 0) + 1;
      e.marcaMem = { n: n % 3 };
      m.pintar(e, SETE[(n * 2) % 7], 1);
      if (n < 3) return;
      m.adiar(0, () => { m.ferir(e, 1); m.lascas(e.x, e.y, 3, 56, 0.3, e); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      SETE.forEach((cor, i) => m.adiar(i * 0.12, () => { const a = -PI + (i / 6) * PI; m.cena.efeitos.corte(e.x + cos(a) * 80, e.y + 6 + sin(a) * 70, e.x, e.y - 8, cor, 0.34, 6); m.ferir(e, 1 / 7); }, e));
    },
  },
};

const VINHA = { textura: 'vinha', quadros: 6, fps: 8, camada: 11.62, dy: -9 };

export const bosque = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 24, dura: 2.6, ritmo: 0.6, espera: 0.3, desenho: { ...VINHA, escala: 0.75 },
        tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 2)) { m.cena.horda.prender(v, v.elite ? 0.15 : 0.35); m.ferir(v, 0.25); } } });
    },
  },
  bichos: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 2)) return;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 2, desenho: { ...VINHA, escala: 0.6 } });
      for (const v of m.vizinhos(e.x, e.y, 80, 3, e)) if (!v.jeito) m.jeito(v, 'vai', 1.4, { a: e, perto: 14 });
    },
  },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 1.3)) return;
      m.desarmar(e, 1.3);
      const presos = m.vizinhos(e.x, e.y, 70, 3, e);
      for (const v of presos) m.fio(e, v, 1.3, 0x5ab04a);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.3, desenho: { ...VINHA, escala: 0.5 }, sempre: (_, z, dt) => { for (const v of presos) if (v.vivo) m.cena.horda.puxar(v, z.x, z.y, 85, dt); }, fim: () => { for (const v of presos) m.ferir(v, 0.2); } });
    },
  },
  duros: {
    marca(m, e) {
      let n = 0;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 4.1, ritmo: 1, espera: 0.6, desenho: { ...VINHA, escala: 0.55, cresce: [0.6, 1.3] }, tique: () => { n++; m.ferir(e, 0.11 * n); m.cena.efeitos.pedacos?.explode(2, e.x, e.y - 6); } });
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 4, ritmo: 0.5, desenho: { ...VINHA, escala: 1.2, cresce: [0.6, 1.3], camada: 11.66, dy: -14 }, tique: () => { m.anim('garras', 5, e.x, e.y - 12, { escala: 0.6, duracao: 0.2 }); m.ferir(e, 1 / 8); } });
    },
  },
};
