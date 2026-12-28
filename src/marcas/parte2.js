// Parte 2 das marcas: as que faltavam de Fogo, Gelo, Raio, Vento, Sombra e Luz. Como ler uma ficha está em parte1.js.

const { atan2, cos, sin, hypot, max, PI } = Math;
const GELO = 0x9ff4ff;

/** Para longe de você, na direção contrária à do seu lado. */
const paraFora = (m, e) => atan2(e.y - m.cena.jogador.y, e.x - m.cena.jogador.x);

export const cerca = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 30, dura: 2, ritmo: 0.5, desenho: { textura: 'poca_escura', quadros: 4, fps: 6, escala: 0.55, cor: GELO, camada: 3.7 },
        tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 4)) { m.cena.efeitos.raio(z.x, z.y, v.x, v.y - 5, m.cor, 0.12); m.ferir(v, 0.16); } } });
    },
  },
  bichos: {
    marca(m, e) {
      m.pesar(e, 0.55, 3);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.6, espera: 0.3, tique: () => { m.cena.efeitos.raio(e.x - 7, e.y + 3, e.x + 7, e.y + 1, m.cor, 0.1); m.ferir(e, 0.14); } });
    },
  },
  gente: { marca(m, e) { m.desarmar(e, 2); m.pintar(e, GELO, 2); m.anim('casca', 1, e.x, e.y - 7, { escala: 0.6, duracao: 0.5, camada: 11.62 }); } },
  duros: {
    marca(m, e) {
      const v = m.vizinhos(e.x, e.y, 120, 1, e)[0];
      m.ferir(e, 0.25);
      if (!v) return;
      m.fio(e, v, 0.35);
      m.cena.efeitos.raio(e.x, e.y - 8, v.x, v.y - 8, m.cor, 0.3, 2);
      m.ferir(v, 0.4, e.x, e.y);
    },
  },
  guardioes: {
    guarda(m, e) {
      const pontos = [0, 1, 2, 3].map((i) => ({ x: e.x + cos(PI / 4 + (i * PI) / 2) * (e.raio + 26), y: e.y + sin(PI / 4 + (i * PI) / 2) * (e.raio + 16) }));
      for (const p of pontos) m.zona({ ...p, dura: 0.9, desenho: { textura: 'arte', nomes: ['pilar'], camada: 11.65, dy: -10 } });
      for (const [t, parte] of [[0.35, 0.3], [0.8, 0.7]]) m.adiar(t, () => { pontos.forEach((p, i) => { const q = pontos[(i + 1) % 4]; m.cena.efeitos.raio(p.x, p.y - 10, q.x, q.y - 10, m.cor, 0.2, 2); }); m.ferir(e, parte); }, e);
    },
  },
};

export const eclipse = {
  moles: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 0.5)) return;
      m.anim('poco_sombra', 8, e.x, e.y, { escala: 0.55, duracao: 0.5, camada: 11.62 });
      m.adiar(0.5, () => {
        const a = paraFora(m, e);
        e.x += cos(a) * 58;
        e.y += sin(a) * 46;
        m.anim('poco_sombra', 8, e.x, e.y, { escala: 0.45, duracao: 0.35, camada: 11.62 });
        m.ferir(e, 0.4);
      }, e);
    },
  },
  bichos: {
    marca(m, e) { if (m.jeito(e, 'para', 3.5)) { e.marcaMem = { dorme: true }; m.desarmar(e, 3.5); m.pintar(e, 0x8a7ab8, 3.5); } },
    apanha(m, e, _valor, fonte) { if (e.marcaMem?.dorme && fonte !== 'eclipse') { e.marcaMem = null; e.tomAte = 0; if (e.jeito) m.soltar(e); } }, // o próprio disco não o acorda
  },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 1.6)) return;
      m.desarmar(e, 1.6);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.6, ritmo: 0.4, tique: () => m.anim('batida', 5, e.x + (e.sprite.flipX ? -9 : 9), e.y + 4, { escala: 0.3, duracao: 0.2, camada: 9.9 }) });
    },
  },
  duros: {
    marca(m, e) { e.marcaMem = { fresta: true }; m.pintar(e, 0xfff0b8, 4); },
    apanha(m, e, valor) {
      if (!e.marcaMem?.fresta) return;
      e.marcaMem = null;
      e.tomAte = 0;
      const parte = valor / max(1, m.contexto.base);
      m.adiar(0, () => { m.ferir(e, parte); m.anim('clarao', 6, e.x, e.y - 6, { escala: 0.35, duracao: 0.25 }); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.3, desenho: { textura: 'eclipse', quadros: 8, progresso: true, escala: 1.1, camada: 11.66, dy: -10 },
        fim: () => {
          if (!e.vivo) return;
          for (let i = 0; i < 6; i++) m.cena.efeitos.corte(e.x, e.y - 8, e.x + cos((i * PI) / 3) * 74, e.y - 8 + sin((i * PI) / 3) * 60, 0xffe9a0, 0.28, 6);
          m.ferir(e, 1);
          m.som('luz', e);
        } });
    },
  },
};

export const dancaTrovao = {
  moles: {
    cai(m, o) {
      for (const lado of [-1, 1]) m.eco({ x: o.x + lado * 7, y: o.y, dura: 2.2, vel: 95, ritmo: 1, parte: 0.4, golpes: 1, desenho: { textura: 'arte', nomes: [o.quadro], escala: 0.6, cor: 0xff9a4c, camada: 10.8, dy: -3 },
        fim: (_, z) => m.cena.efeitos.fagulhas('fogo', 4, z.x, z.y, 60) });
    },
  },
  bichos: { marca(m, e) { m.adiar(0.5, () => { const a = Math.random() * PI; m.cena.efeitos.corte(e.x - cos(a) * 20, e.y - 6 - sin(a) * 16, e.x + cos(a) * 20, e.y - 6 + sin(a) * 16, m.cor, 0.2, 4); m.ferir(e, 0.6); }, e); } },
  gente: { marca(m, e) { m.desarmar(e, 2); m.zona({ x: e.x + 10, y: e.y + 4, dura: 2, desenho: { textura: 'arma_cai', quadro: 4, escala: 0.5, cor: 0xff9a4c, camada: 9.9 } }); m.cena.efeitos.fagulhas('fogo', 4, e.x, e.y - 6, 60); } },
  duros: {
    apanha(m, e, valor, fonte) {
      if (fonte !== 'dancaTrovao') return;
      const conta = (e.marcaMem?.cortes ?? 0) + 1;
      e.marcaMem = { cortes: conta % 3 };
      if (conta < 3) return;
      const parte = (2 * valor) / max(1, m.contexto.base);
      m.adiar(0, () => { m.cena.efeitos.corte(e.x - 24, e.y - 22, e.x + 24, e.y + 8, 0xffffff, 0.24, 6); m.ferir(e, parte); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      for (let i = 0; i < 5; i++) { const a = (i * PI) / 5; m.cena.efeitos.corte(e.x - cos(a) * 52, e.y - 10 - sin(a) * 44, e.x + cos(a) * 52, e.y - 10 + sin(a) * 44, m.cor, 0.34, 5); }
      m.ferir(e, 1);
      m.cena.efeitos.tremer?.(2, 120);
    },
  },
};

const chama = (escala = 1, dy = -16) => ({ textura: 'chama_negra', quadros: 4, fps: 10, escala, camada: 11.64, dy });

export const pira = {
  moles: {
    marca(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, raio: 42, dura: 3, ritmo: 0.5, desenho: chama(1.1),
        tique: (_, z) => { m.ferir(e, 0.1); for (const v of m.vizinhos(z.x, z.y, z.raio, 5, e)) m.fragilizar(v, 0.7, 0.12); } });
    },
  },
  bichos: {
    marca(m, e) {
      if (!m.jeito(e, 'reto', 1.8, { pressa: 1.5, desvio: 1 + Math.random() * 4 })) return;
      const ja = new Set([e]);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 12, dura: 1.8, ritmo: 0.12, desenho: chama(),
        tique: (_, z) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 3)) { if (ja.has(v)) continue; ja.add(v); m.ferir(v, 0.35); m.zona({ segue: v, x: v.x, y: v.y, dura: 0.8, desenho: chama(0.8) }); } } });
    },
  },
  gente: {
    marca(m, e) {
      const v = m.vizinhos(e.x, e.y, 110, 5, e).pop();
      if (!m.jeito(e, 'vai', 1.8, { a: v, pressa: 1.6 })) return;
      m.desarmar(e, 1.8);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 20, dura: 1.8, ritmo: 0.45, desenho: chama(), tique: (_, z) => m.area(z.x, z.y, z.raio, 0.16, { quantos: 3, menos: e }) });
    },
  },
  duros: { marca(m, e) { m.zona({ segue: e, x: e.x, y: e.y, dura: 9, ritmo: 1, desenho: chama(0.75, -9), tique: () => m.ferir(e, 0.16) }); } },
  guardioes: { guarda(m, e) { m.cerco(e, 3, { ...chama(1.6), dy: -4 }, { longe: 86, vel: 120, voa: true, aoAcertar: () => m.cena.efeitos.sombras.explode(6, e.x, e.y - 8) }); } },
};

export const farol = {
  moles: {
    marca(m, e) {
      if (e.escala < 0.7) return;
      e.escala *= 0.6;
      e.raio *= 0.75;
      e.dano *= 0.5;
      e.sprite.setScale(e.escala);
      m.anim('vapor', 6, e.x, e.y - 5, { escala: 0.3, duracao: 0.35 });
    },
  },
  bichos: { marca(m, e) { if (m.jeito(e, 'reto', 1.8, { pressa: 1.1 })) m.pintar(e, 0xfff2c0, 0.5); } },
  gente: { marca(m, e) { if (m.jeito(e, 'costas', 1.5)) m.desarmar(e, 1.5); } },
  duros: {
    marca(m, e) {
      const v = m.vizinhos(e.x, e.y, 130, 6, e).pop();
      if (!v) { m.ferir(e, 0.25); return; }
      m.cena.efeitos.corte(e.x, e.y - 8, v.x, v.y - 6, m.cor, 0.3, 5);
      m.ferir(v, 0.6, e.x, e.y, 60);
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.375, tique: () => { const { jogador } = m.cena; m.cena.efeitos.corte(jogador.x, jogador.y - 8, e.x, e.y - 8, m.cor, 0.36, 5); m.ferir(e, 1 / 8); } });
    },
  },
};

export const coroa = {
  moles: { cai(m, o) { m.anim('nova_gelo', 7, o.x, o.y, { escala: 0.2, duracao: 0.25 }); for (let i = 0; i < 3; i++) m.eco({ x: o.x + cos(i * 2.1) * 8, y: o.y + sin(i * 2.1) * 8, dura: 0.8, vel: 230, ritmo: 1, parte: 0.35, golpes: 1, alcance: 90, desenho: { textura: 'arte', nomes: ['granizo'], camada: 11.66, giro: 9, dy: -5 }, fim: () => {} }); } },
  bichos: { marca(m, e) { if (m.jeito(e, 'desliza', 1, { a: paraFora(m, e) + (Math.random() - 0.5), forca: 210 })) m.desarmar(e, 1); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'caido', 1.3)) return;
      m.desarmar(e, 1.3);
      m.anim('respingo', 5, e.x, e.y + 2, { escala: 0.8, duracao: 0.25 });
      const a = paraFora(m, e);
      for (const v of m.vizinhos(e.x + cos(a) * 18, e.y + sin(a) * 18, 14, 2, e)) if (!v.jeito && m.jeito(v, 'caido', 0.8)) m.desarmar(v, 0.8);
    },
  },
  duros: {
    marca(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.2, desenho: { textura: 'casca', quadro: 0, escala: e.raio > 10 ? 1.7 : 1.25, camada: 11.6, alfa: 0.8, dy: -4 },
        fim: () => { m.anim('nova_gelo', 7, e.x, e.y, { escala: 0.24, duracao: 0.28 }); m.ferir(e, 0.8); } });
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 2.1, ritmo: 0.25, tique: (_, z) => {
        const [x, y] = [z.x + (Math.random() - 0.5) * e.raio * 2, z.y - 12 + (Math.random() - 0.5) * e.raio];
        m.cena.efeitos.corte(x + 12, y - 44, x, y, GELO, 0.16, 3);
        m.anim('nova_gelo', 7, x, y, { escala: 0.14, duracao: 0.25 });
        m.ferir(e, 1 / 8);
      } });
    },
  },
};

export const guarda = {
  moles: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 2.5)) return;
      m.desarmar(e, 2.5);
      m.pintar(e, GELO, 2.5);
      m.zona({ segue: e, x: e.x, y: e.y, raio: 14, dura: 2.5, desenho: { textura: 'casca', quadro: 0, escala: 1.25, camada: 11.6, alfa: 0.8, dy: -4 },
        sempre: (_, z, dt) => { for (const v of m.vizinhos(z.x, z.y, z.raio, 5, e)) { const d = hypot(v.x - z.x, v.y - z.y) || 1; m.cena.horda.deslocar(v, ((v.x - z.x) / d) * 80 * dt, ((v.y - z.y) / d) * 80 * dt); } } });
    },
  },
  bichos: {
    marca(m, e) { if (m.jeito(e, 'vai', 3, { a: m.doPoder('guardas', e) ?? { x: e.x, y: e.y }, perto: 14 })) m.desarmar(e, 3); },
  },
  gente: {
    marca(m, e) { m.pesar(e, 0.7, 4); m.pintar(e, 0xc8ecff, 4); },
    golpe(m, e) {
      const falha = !e.marcaMem?.falhou;
      e.marcaMem = { falhou: falha };
      if (falha) m.desarmar(e, 0.9);
      return falha;
    },
  },
  duros: {
    cai(m, o) {
      m.anim('nova_gelo', 7, o.x, o.y, { escala: 0.2, duracao: 0.3 });
      m.eco({ x: o.x, y: o.y, dura: 4, vel: 62, ritmo: 0.6, parte: 0.35, empurrao: 90, desenho: { textura: 'arte', nomes: [o.quadro], cor: 0x86d4ff, escala: o.escala, camada: 10.9, dy: -3 }, fim: (_, z) => m.anim('nova_gelo', 7, z.x, z.y, { escala: 0.2, duracao: 0.3 }) });
    },
  },
  guardioes: {
    guarda(m, e) {
      const { jogador } = m.cena;
      const a = atan2(jogador.y - e.y, jogador.x - e.x);
      m.zona({ x: e.x + cos(a) * (e.raio + 14), y: e.y + sin(a) * (e.raio + 10), dura: 2.4, desenho: { textura: 'arte', nomes: ['guarda_0'], escala: 1.3, camada: 11.6, dy: -8 } });
      m.adiar(0.35, () => { m.ferir(e, 1); m.anim('nova_gelo', 7, e.x + cos(a) * e.raio * 0.6, e.y + sin(a) * e.raio * 0.6, { escala: 0.4, duracao: 0.3 }); }, e);
      m.anteparo = { ate: m.agora + 8, segura: 0.5 };
      m.som('guarda', e);
    },
  },
};

const CORES_DO_PRISMA = [0xff8a8a, 0xffc27a, 0xfff08a, 0x9affa8, 0x8ad8ff, 0xc8a0ff];
const leque = (m, x, y, longe, meia = 3, t = 0.24) => CORES_DO_PRISMA.forEach((cor, i) => m.cena.efeitos.corte(x, y, x + cos((i * PI) / 3 + 0.4) * longe, y + sin((i * PI) / 3 + 0.4) * longe * 0.8, cor, t, meia));

export const prisma = {
  moles: { cai(m, o) { leque(m, o.x, o.y - 4, 44); m.area(o.x, o.y, 44, 0.3); } },
  bichos: {
    marca(m, e) {
      const a = paraFora(m, e) + (Math.random() - 0.5) * 2;
      const brilho = { x: e.x + cos(a) * 64, y: e.y + sin(a) * 52 };
      if (!m.jeito(e, 'vai', 2, { a: brilho, perto: 3 })) return;
      m.desarmar(e, 2);
      m.zona({ ...brilho, dura: 2, desenho: { textura: 'carga', quadros: 4, fps: 8, escala: 0.6, camada: 9.9 } });
    },
  },
  gente: { marca(m, e) { if (m.jeito(e, 'para', 1.5)) { m.desarmar(e, 1.5); m.zona({ segue: e, x: e.x, y: e.y, dura: 1.5, desenho: { textura: 'carga', quadros: 4, fps: 8, escala: 0.55, camada: 11.62, dy: -22, orbita: 5 } }); } } },
  duros: {
    marca(m, e) { m.pintar(e, 0xd0f4ff, 4); },
    apanha(m, e, _valor, fonte) {
      if (fonte !== 'prisma' || e.marcaMem?.ate > m.agora) return;
      e.marcaMem = { ate: m.agora + 0.6 };
      m.adiar(0, () => { let i = 0; for (const v of m.vizinhos(e.x, e.y, 90, 3, e)) { m.cena.efeitos.corte(e.x, e.y - 7, v.x, v.y - 6, CORES_DO_PRISMA[(i++ * 2 + e.serie) % 6], 0.24, 3.5); m.ferir(v, 0.4, e.x, e.y, 20); } }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      CORES_DO_PRISMA.forEach((cor, i) => m.adiar(i * 0.09, () => { const a = (i * PI) / 3; m.cena.efeitos.corte(e.x + cos(a) * 110, e.y - 8 + sin(a) * 84, e.x, e.y - 8, cor, 0.3, 5); m.ferir(e, 1 / 6); }, e));
    },
  },
};

export const passoTrovao = {
  moles: {
    cai(m, o) {
      m.zona({ x: o.x, y: o.y, raio: 12, dura: 4, desenho: { textura: 'estouro_raio', quadro: 1, escala: 0.34, camada: 3.8, alfa: 0.8 },
        sempre(_, z) {
          const [v] = m.vizinhos(z.x, z.y, z.raio, 1);
          if (!v) return;
          z.t = 0;
          m.anim('estouro_raio', 6, z.x, z.y, { escala: 0.6, duracao: 0.28 });
          m.area(z.x, z.y, 24, 0.5, { quantos: 3 });
        } });
    },
  },
  bichos: {
    passo(m, e) {
      const q = e.marcaMem ??= { x: e.x, y: e.y, andou: 0 };
      q.andou += Math.min(8, hypot(e.x - q.x, e.y - q.y));
      q.x = e.x;
      q.y = e.y;
      if (q.andou < 42) return;
      q.andou = 0;
      m.cena.efeitos.raio(e.x - 8, e.y + 4, e.x + 8, e.y - 12, m.cor, 0.12);
      m.ferir(e, 0.2);
    },
  },
  gente: {
    marca(m, e) {
      const c = m.doPoder('clones', e);
      const { jogador } = m.cena;
      if (m.jeito(e, 'vai', 2, { a: c ?? { x: jogador.x - jogador.olhar * 60, y: jogador.y } })) m.desarmar(e, 1.4);
    },
  },
  duros: {
    marca(m, e) {
      const c = m.doPoder('clones', e);
      const de = c ?? m.cena.jogador;
      m.cena.efeitos.raio(de.x, de.y - 8, e.x, e.y - 8, m.cor, 0.18, 2);
      if (c) { c.x = e.x + 6; c.y = e.y; }
      m.adiar(0.16, () => { m.anim('estouro_trovao', 6, e.x, e.y - 4, { escala: 0.55, duracao: 0.28 }); m.ferir(e, 0.6); m.area(e.x, e.y, 30, 0.25, { quantos: 3, menos: e, empurrao: 60 }); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      const lado = m.cena.jogador.x < e.x ? 1 : -1;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 3, ritmo: 0.5, desenho: { textura: m.cena.folha, nomes: ['corre_1', 'corre_3'].map((n) => m.cena.quadro?.(n) ?? n), fps: 8, cor: 0xd8ff7a, alfa: 0.9, camada: 11.66, orbita: e.raio + 8, fase: lado, dy: -8 },
        tique: () => { m.anim('corte_trovao', 5, e.x, e.y - 8, { escala: 0.8, duracao: 0.22, angulo: Math.random() * 6 }); m.ferir(e, 1 / 6); } });
    },
  },
};

export const legiao = {
  moles: { cai(m, o) { m.eco({ x: o.x, y: o.y, dura: 3, vel: 115, ritmo: 0.5, parte: 0.4, golpes: 5, desenho: { textura: 'arte', nomes: ['legiao_0', 'legiao_1'], escala: 0.8, camada: 11.6, dy: -5 } }); } },
  bichos: {
    marca(m, e) {
      const s = m.doPoder('soldados', e);
      const de = { x: e.x, y: e.y };
      m.cena.horda.largarBote(e);
      if (s) { e.x = s.x; e.y = s.y; s.x = de.x; s.y = de.y; } else { const a = paraFora(m, e); e.x += cos(a) * 50; e.y += sin(a) * 40; }
      m.cena.efeitos.raio(de.x, de.y - 6, e.x, e.y - 6, m.cor, 0.2, 2);
      m.jeito(e, 'circulo', 1);
    },
  },
  gente: { marca(m, e) { m.briga(e, 2.2, 0.35); } },
  duros: {
    apanha(m, e, valor, fonte) {
      if (fonte !== 'legiao') return;
      const parte = valor / max(1, m.contexto.base);
      m.adiar(0.06, () => { m.cena.efeitos.raio(e.x, e.y - 26, e.x, e.y, m.cor, 0.16, 2); m.ferir(e, parte); }, e);
    },
  },
  guardioes: {
    guarda(m, e) {
      const s = (m.poder?.soldados ?? []).filter((q) => q.vivo);
      s.forEach((q, i) => { const a = (i / s.length) * PI * 2; const [x, y] = [q.x, q.y]; q.x = e.x + cos(a) * (e.raio + 16); q.y = e.y + sin(a) * (e.raio + 10); m.cena.efeitos.raio(x, y - 8, q.x, q.y - 8, m.cor, 0.24, 2); });
      m.adiar(0.12, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; m.cena.efeitos.raio(e.x + cos(a) * (e.raio + 16), e.y - 8 + sin(a) * (e.raio + 10), e.x, e.y - 10, m.cor, 0.22, 2); } m.ferir(e, 1); }, e);
    },
  },
};

export const sentenca = {
  moles: { marca(m, e) { m.pesar(e, 0.45, 4); e.sprite.setScale(e.escala); e.amassa = 0.12; m.pintar(e, 0xe8dca0, 4); } },
  bichos: { marca(m, e) { if (m.jeito(e, 'para', 1)) m.zona({ segue: e, x: e.x, y: e.y, dura: 1, desenho: { textura: 'mira', quadros: 4, fps: 8, escala: 0.4, camada: 3.8 } }); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'para', 1.6)) return;
      m.desarmar(e, 1.6);
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.3, desenho: { textura: 'mira', quadros: 4, fps: 8, escala: 0.5, camada: 3.8 },
        fim: (_, z) => { m.anim('coluna', 6, z.x, z.y - 70, { escala: 0.75, duracao: 0.3 }); m.area(z.x, z.y, 16, 0.5, { quantos: 3 }); } });
    },
  },
  duros: {
    passo(m, e) {
      if (e.elite || e.vida > e.vidaMax * 0.15 || e.marcaMem?.ate > m.agora) return;
      e.marcaMem = { ate: m.agora + 0.6 };
      if ((m.verba[m.id] ?? 0) < e.vida) return; // a verba não cobre: tenta de novo daqui a pouco
      m.anim('coluna', 6, e.x, e.y - 90, { duracao: 0.32 });
      m.ferir(e, (e.vida * 1.01) / max(1, m.contexto.base));
    },
  },
  guardioes: {
    guarda(m, e) {
      m.zona({ segue: e, x: e.x, y: e.y, dura: 0.6, desenho: { textura: 'mira', quadros: 4, fps: 10, escala: 1.4, camada: 3.8 },
        fim: () => { if (!e.vivo) return; m.anim('coluna', 6, e.x, e.y - 118, { escala: 1.6, duracao: 0.45 }); m.cena.efeitos.tremer?.(3, 180); m.ferir(e, 0.6 + 0.4 * (e.vida / e.vidaMax)); m.som('sentenca', e); } });
    },
  },
};

const AVE = { textura: 'arte', nomes: ['ave_0', 'ave_1'], fps: 10, camada: 11.67 };

export const revoada = {
  moles: { cai(m, o) { m.eco({ x: o.x, y: o.y, dura: 2.6, vel: 165, ritmo: 0.5, parte: 0.5, golpes: 2, voa: true, desenho: { ...AVE }, fim: (_, z) => m.cena.efeitos.luz?.explode(3, z.x, z.y - 8) }); } },
  bichos: { marca(m, e) { m.desarmar(e, 2.2); m.pesar(e, 0.8, 2.2); m.pintar(e, 0xf4ffd0, 2.2); } },
  gente: {
    marca(m, e) {
      if (!m.jeito(e, 'reto', 1.8, { desvio: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 0.8), pressa: 0.9 })) return;
      m.zona({ segue: e, x: e.x, y: e.y, dura: 1.8, desenho: { ...AVE, escala: 0.8, dy: -26, orbita: 6 } });
    },
  },
  duros: { marca(m, e) { for (const [i, t] of [0.5, 0.9, 1.3].entries()) m.zona({ segue: e, x: e.x, y: e.y, dura: t, desenho: { ...AVE, escala: 0.7, dy: -14 - i * 6, orbita: 7, fase: i * 2 }, fim: () => m.ferir(e, 0.28) }); } },
  guardioes: { guarda(m, e) { m.cerco(e, 10, AVE, { longe: 90, vel: 170, voa: true, aoAcertar: () => m.cena.efeitos.luz?.explode(3, e.x + (Math.random() - 0.5) * e.raio, e.y - 10) }); m.som('luz', e); } },
};
