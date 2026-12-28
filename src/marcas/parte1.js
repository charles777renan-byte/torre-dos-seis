// Parte 1 das marcas. Cada ficha diz o que a fusão faz em cada tipo: "marca" quando pega, "cai" quando ele é vencido, "golpe" quando ele vai atacar, "passo" a cada quadro, "apanha" quando leva outro golpe.
// "m" é Marcas. No guardião, "guarda" reparte uma força só: as partes somam 1.

const { hypot, min } = Math;

export const tornado = {
  moles: {
    cai(m, o) {
      m.area(o.x, o.y, 46, 0.3);
      m.zona({ x: o.x, y: o.y, raio: 58, dura: 0.9, desenho: { textura: 'redemoinho', quadros: 6, fps: 16, cor: m.cor, escala: 0.75, camada: 11.62 },
        sempre: (_, z, dt) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 8)) m.cena.horda.puxar(v, z.x, z.y, 95, dt); } });
    },
  },
  bichos: { marca(m, e) { m.jeito(e, 'circulo', 2); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'gira', 1.4)) return;
      m.desarmar(e, 1.4);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 26, dura: 1.35, ritmo: 0.35, desenho: { textura: 'giro_fogo', quadros: 6, fps: 18, escala: 0.42, camada: 11.62, dy: -5 },
        tique: (_, z) => m.area(z.x, z.y, z.raio, 0.4, { quantos: 3, menos: e, empurrao: 60 }) });
    },
  },
  duros: {
    marca(m, e) {
      m.jeito(e, 'gira', 0.9);
      for (const t of [0.15, 0.5]) m.adiar(t, () => m.lascas(e.x, e.y, 2, 70, 0.45, e), e);
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.5, desenho: { textura: 'tornado', quadros: 6, fps: 16, escala: 0.62, camada: 11.65, orbita: e.raio + 14, dy: -14 },
        tique: () => m.ferir(e, 1 / 6) });
    },
  },
};

export const choque = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 34, dura: 1.3, ritmo: 0.4, desenho: { textura: 'vapor', quadros: 6, fps: 7, escala: 0.8, alfa: 0.8, camada: 11.7 },
        tique: (_, z) => m.area(z.x, z.y, z.raio, 0.16) });
    },
  },
  bichos: { marca(m, e) { if (m.jeito(e, 'foge', 1.6, { pressa: 1.5 })) m.anim('vapor', 6, e.x, e.y, { escala: 0.5, duracao: 0.4 }); } },
  gente: {
    marca(m, e) {
      m.errar(e);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 2.2, desenho: { textura: 'vapor', quadros: 3, fps: 6, escala: 0.26, alfa: 0.85, camada: 11.62, dy: -13 } });
    },
  },
  duros: { marca(m, e) { m.fragilizar(e, 4, 0.3); m.anim('racha', 1, e.x, e.y - 6, { duracao: 0.5, camada: 11.62 }); } },
  guardioes: {
    guarda(m, e) {
      m.anim('vapor', 6, e.x, e.y - 8, { escala: 1.5, duracao: 0.5 });
      m.ferir(e, 1);
      m.fragilizar(e, 3, 0.15);
      m.som('choque', e);
    },
  },
};

export const vazio = {
  moles: {
    marca(m, e) {
      const { horda } = m.cena;
      for (const v of m.vizinhos(e.x, e.y, 60, 3, e)) { m.fio(e, v, 1, 0x7ad8c0); m.ferir(v, 0.2); }
      m.zona({ segue: e, x: e.x, y: e.y, raio: 60, dura: 1, sempre: (_, z, dt) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 3, e)) horda.puxar(v, z.x, z.y, 80, dt); } });
    },
  },
  bichos: { marca(m, e) { const t = e.tipo.voa ? 2 : 1; if (m.jeito(e, 'caido', t)) { m.desarmar(e, t); m.cena.efeitos.sombras.explode(3, e.x, e.y); } } },
  gente: {
    marca(m, e) {
      const colega = m.vizinhos(e.x, e.y, 60, 1, e)[0];
      const boca = m.poder?.vida > 0 ? m.poder : null;
      if (!m.jeito(e, 'vai', 1.4, { a: boca ?? colega, perto: boca ? 4 : 10 })) return;
      m.desarmar(e, 1.4);
      if (!colega) return;
      m.fio(e, colega, 1.4, 0x7ad8c0);
      if (!colega.jeito) m.jeito(colega, 'vai', 1.4, { a: boca ?? e, perto: boca ? 4 : 10 });
    },
  },
  duros: { marca(m, e) { m.quebrar(e); m.fragilizar(e, 3, 0.2); m.anim('implosao', 7, e.x, e.y, { escala: 0.32, duracao: 0.3 }); } },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, desenho: { textura: 'vazio', quadros: 4, fps: 14, escala: 0.8, cresce: [0.5, 1.2], camada: 11.62 },
        fim: () => { if (!e.vivo) return; m.anim('implosao', 7, e.x, e.y, { escala: 0.9, duracao: 0.42 }); m.ferir(e, 1); m.som('implosao', e); } });
    },
  },
};

const PEDRA_QUENTE = 0xb07858;

export const magma = {
  moles: {
    marca(m, e) { m.pesar(e, 0.5, 4); m.pintar(e, PEDRA_QUENTE, 4); },
    cai(m, o) {
      m.cena.efeitos.pedacos.explode(5, o.x, o.y);
      m.zona({ x: o.x, y: o.y, raio: 26, dura: 1.6, ritmo: 0.5, desenho: { textura: 'brasas_chao', quadros: 4, fps: 6, escala: 0.6, camada: 3.7 }, tique: (_, z) => m.area(z.x, z.y, z.raio, 0.2) });
    },
  },
  bichos: { marca(m, e) { m.jeito(e, 'pula', 1.5); } },
  gente: {
    marca(m, e) {
      if (m.jeito(e, 'para', 2)) m.zona({ segue: e, x: e.x, y: e.y, dura: 2, desenho: { textura: 'brasas_chao', quadros: 4, fps: 6, escala: 0.36, camada: 3.7, dy: 3 } });
    },
  },
  duros: {
    marca(m, e) {
      m.quebrar(e);
      e.firmeza = min(e.firmeza, e.elite ? 0.3 : 0);
      m.pintar(e, 0xff9a5c, 3);
      m.ferir(e, 0.35);
      m.cena.efeitos.fagulhas('fogo', 6, e.x, e.y - 8, 80);
    },
  },
  guardioes: {
    guarda(m, e, mortes) {
      const tamanho = min(1.8, 0.9 + mortes * 0.06);
      m.anim('chao_ergue', 6, e.x, e.y + 4, { escala: tamanho * 1.4, duracao: 0.5 });
      m.adiar(0.14, () => { m.ferir(e, 1); m.cena.efeitos.explosao(e.x, e.y, 26 * tamanho); }, e);
    },
  },
};

export const bando = {
  moles: {
    cai(m, o) {
      m.eco({ x: o.x, y: o.y, dura: 3.2, vel: 135, ritmo: 0.45, parte: 0.4, golpes: 4, voa: true, desenho: { textura: 'morcego_rubro', quadros: 4, fps: 14, escala: 0.75, camada: 11.66 } });
    },
  },
  bichos: {
    marca(m, e) {
      if (m.jeito(e, 'vai', 3, { a: m.doPoder('morcegos', e) ?? { x: e.x, y: e.y }, pressa: 1.3 })) m.desarmar(e, 3);
    },
  },
  gente: { marca(m, e) { m.cena.horda.tontear(e, 2); m.curar(1); m.anim('gota_sangue', 2, e.x, e.y - 12, { duracao: 0.35 }); } },
  duros: {
    marca(m, e) {
      const d = { textura: 'rocha', quadros: 4, fps: 16, escala: 0.7, cor: 0xb8a4b0, camada: 11.68, dy: -46 };
      m.zona({ segue: e, x: e.x, y: e.y, dura: 0.4, desenho: d, sempre: (_, z) => { d.dy = -46 * (z.t / z.dura) ** 0.6 - 4; },
        fim: (_, z) => { m.ferir(e, 0.8); m.area(z.x, z.y, 24, 0.3, { quantos: 3, menos: e }); m.cena.efeitos.pedacos.explode(6, z.x, z.y); } });
    },
  },
  guardioes: {
    guarda(m, e) {
      m.cerco(e, 5, { textura: 'morcego_rubro', quadros: 4, fps: 14, camada: 11.66 }, { vel: 190, voa: true,
        aoAcertar: () => { m.cena.curarPontos(1); m.cena.efeitos.sombras.explode(3, e.x, e.y - 8); } });
      m.som('bando');
    },
  },
};

export const brasaEterna = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 34, dura: 3, desenho: { textura: 'mostrador', quadros: 8, progresso: true, escala: 0.42, camada: 3.9 },
        fim: (_, z) => { m.cena.efeitos.explosao(z.x, z.y, z.raio, false); m.area(z.x, z.y, z.raio, 0.8, { quantos: 8 }); m.som('brasaVolta', z); } });
    },
  },
  bichos: {
    marca(m, e) { e.marcaMem = { x: e.x, y: e.y }; m.jeito(e, 'foge', 1.2, { de: e.marcaMem }); },
    passo(m, e, dt) {
      const p = e.marcaMem;
      if (!p || e.jeito || e.preso > 0) return;
      const d = hypot(e.x - p.x, e.y - p.y) || 1;
      if (d < 48) { const v = e.velocidade * 1.5 * dt; e.x += ((e.x - p.x) / d) * v; e.y += ((e.y - p.y) / d) * v; }
    },
  },
  gente: {
    golpe(m, e) {
      m.desarmar(e, 0.7);
      m.cena.efeitos.fagulhas('fogo', 5, e.x, e.y - 6, 70);
      m.adiar(0, () => m.ferir(e, 0.4), e);
      return true;
    },
  },
  duros: {
    marca(m, e) {
      e.marcaMem = { quente: true };
      m.pintar(e, 0xff7a3a, 2.4);
      m.adiar(2.4, () => { m.ferir(e, 0.7); m.lascas(e.x, e.y, 4, 60, 0.35, e); }, e);
    },
    cai(m, o) { if (o.mem?.quente) m.lascas(o.x, o.y, 4, 60, 0.35); },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1, desenho: { textura: 'mostrador', quadros: 8, progresso: true, escala: 1, camada: 3.9 },
        fim: () => { if (!e.vivo) return; m.cena.efeitos.explosao(e.x, e.y, 46); m.ferir(e, 1); m.som('brasaVolta', e); } });
    },
  },
};
