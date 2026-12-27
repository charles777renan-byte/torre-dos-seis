import test from 'node:test';
import assert from 'node:assert/strict';
import { Lich } from '../src/chefes/Lich.js';
import { CHEFES, AVISO_MINIMO } from '../src/dados/chefes.js';
import { HEROIS } from '../src/dados/herois.js';
import { fereEm, fimDoPerigo } from '../src/sistemas/perigo.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';

const n = CHEFES.lich;
const CORPO = 5;
const PROJETIL = 9; // distância em que um projétil acerta
const ANDANDO = HEROIS.asahi.velocidade * 0.9; // 81 px/s
const REACAO = 0.3;
const faixaDe = (min, max) => min + Math.random() * (max - min);

/** Cena falsa: guarda os perigos e os projéteis em vez de desenhar. */
function luta({ ciclo = 0, vagas = 50, x = 0, y = 0, dir = { x: 0, y: 0 }, horda = [] } = {}) {
  const tudo = new Proxy(() => tudo, { get: () => tudo });
  const cena = {
    estado: criarEstado('asahi'), efeitos: tudo, erguidas: 0, formacoes: [], tiros: [], lista: [],
    jogador: { x: 0, y: 0, dir },
    horda: { vagas, vivos: horda, nascidos: horda.length, criar: (_, ex, ey) => ({ x: ex, y: ey, vida: 100, vidaMax: 100, sprite: {} }) },
  };
  cena.perigos = { criar: (p) => { const q = { t: -(p.atraso ?? 0), ativo: 0.15, ...p }; cena.lista.push(q); return q; } };
  cena.projeteis = { disparar: (px, py, a, v) => cena.tiros.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v }) };
  cena.ossadas = { erguer: () => { cena.erguidas++; } };
  cena.mundo = { formar: (tipo, quantos) => { cena.formacoes.push([tipo, quantos]); if (tipo === 'parede') cena.horda.vivos.push({ vivo: true, serie: ++cena.horda.nascidos, tipo: {}, vx: 0, vy: 1, atravessa: true, velocidade: 50 }); } };
  const chefe = new Lich(cena, 'lich', { ciclo });
  Object.assign(chefe.e, { x: 0, y: 0 });
  Object.assign(cena.jogador, { x, y });
  cena.lista.length = 0;
  return { cena, chefe };
}
const estourar = (cena) => { for (const p of cena.lista) p.aoDisparar?.(p); };

/** Existe algum caminho a pé, só em passos retos, que não leve golpe? */
function temRota(cena, comeco, voo) {
  const C = 4; const R = 55; const L = R * 2 + 1; const dt = C / ANDANDO;
  let vivos = new Set([R * L + R]);
  const fim = Math.max(voo ? voo.de + 4 : 0, ...cena.lista.map((p) => fimDoPerigo(p) - p.t));
  for (let t = 0; t < fim; t += dt) {
    const novos = new Set();
    for (const c of vivos) for (const [i, j] of t < REACAO ? [[0, 0]] : [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cx = (c % L) + i; const cy = Math.floor(c / L) + j; const k = cy * L + cx;
      if (cx < 0 || cy < 0 || cx >= L || cy >= L || novos.has(k)) continue;
      const x = comeco.x + (cx - R) * C; const y = comeco.y + (cy - R) * C; const q = t + dt;
      if (cena.lista.some((p) => fereEm(p, p.t + q, x, y))) continue;
      if (voo && q >= voo.de && voo.tiros.some((s) => Math.hypot(s.x + s.vx * (q - voo.de) - x, s.y + s.vy * (q - voo.de) - y) < PROJETIL)) continue;
      novos.add(k);
    }
    vivos = novos;
    if (!vivos.size) return false;
  }
  return true;
}

test('todo ataque do Lich avisa por pelo menos 0,7 s, com pose de preparo e de golpe', () => {
  for (const { id } of n.ataques) {
    assert.ok(n[id].aviso >= AVISO_MINIMO, id);
    const { cena, chefe } = luta({ x: 90 });
    chefe[id]();
    assert.ok(cena.lista.length && chefe.ocupado >= n[id].aviso, id);
    for (const p of cena.lista) assert.ok(p.aviso >= AVISO_MINIMO, id);
    assert.ok(nomesDaPose('lich', `${id}_aviso`)?.length >= 2 && nomesDaPose('lich', id)?.length >= 2, id);
  }
});

test('entre duas faixas sobra chão livre para você, em qualquer ângulo', () => {
  assert.ok(n.linhas.espaco - n.linhas.largura - CORPO * 2 >= 40);
  for (let k = 0; k < 200; k++) {
    const { cena, chefe } = luta({ x: 80, y: 30 });
    chefe.linhas();
    assert.equal(cena.lista.length, n.linhas.linhas);
    const [p] = cena.lista;
    const a = Math.atan2(p.y2 - p.y, p.x2 - p.x);
    const lugares = cena.lista.map((f) => -Math.sin(a) * f.x + Math.cos(a) * f.y).sort((q, r) => q - r);
    for (let i = 1; i < lugares.length; i++) assert.ok(lugares[i] - lugares[i - 1] - n.linhas.largura >= 40);
    assert.ok(temRota(cena, cena.jogador));
  }
});

test('covas em sequência no caminho de quem corre; mudar de direção salva', () => {
  const { cena, chefe } = luta({ x: 100, dir: { x: 0, y: 1 } });
  chefe.covas();
  const { quantidade, intervalo, raio, aviso } = n.covas;
  assert.equal(cena.lista.length, quantidade);
  cena.lista.forEach((p, i) => assert.ok(Math.abs(p.atraso - i * intervalo) < 1e-9 && p.x === 100));
  for (let i = 1; i < quantidade; i++) assert.ok(cena.lista[i].y > cena.lista[i - 1].y);
  // Quem segue em frente sem olhar passa por cima delas; quem para de lado, não.
  const acerta = (vx, vy) => cena.lista.filter((p, i) => { const t = aviso + i * intervalo; return Math.hypot(100 + vx * t - p.x, vy * t - p.y) <= raio + CORPO; }).length;
  assert.ok(acerta(0, ANDANDO) >= 4, String(acerta(0, ANDANDO)));
  assert.equal(acerta(ANDANDO, 0), 0);
  for (let k = 0; k < 60; k++) {
    const m = (Math.floor(Math.random() * 8) * Math.PI) / 4;
    const l = luta({ x: faixaDe(-150, 150), y: faixaDe(-90, 90), dir: k % 9 ? { x: Math.cos(m), y: Math.sin(m) } : { x: 0, y: 0 } });
    l.chefe.covas();
    assert.ok(temRota(l.cena, l.cena.jogador));
  }
});

test('a cruz só entra na volta 1 e deixa quadrados livres', () => {
  assert.ok(!luta().chefe.opcoes().includes('cruz'));
  assert.ok(luta({ ciclo: 1 }).chefe.opcoes().includes('cruz'));
  for (let k = 0; k < 60; k++) {
    const { cena, chefe } = luta({ ciclo: 1, x: 90, y: faixaDe(-60, 60) });
    chefe.cruz();
    const [deitadas, emPe] = [cena.lista.filter((p) => !p.atraso), cena.lista.filter((p) => p.atraso)];
    assert.ok(deitadas.length === 4 && emPe.length === 4);
    assert.ok(deitadas.every((p) => Math.abs(p.y - p.y2) < 1e-6) && emPe.every((p) => Math.abs(p.x - p.x2) < 1e-6));
    assert.ok(n.cruz.intervalo > n.linhas.ativo + 0.5, 'dá tempo de trocar de lugar');
    assert.ok(temRota(cena, cena.jogador));
  }
});

test('covas só abaixo de 60% da vida', () => {
  const { chefe } = luta();
  assert.ok(!chefe.opcoes().includes('covas'));
  chefe.e.vida = 59;
  assert.ok(chefe.opcoes().includes('covas'));
});

test('a formação precisa de 8 vagas na horda e não se repete em seguida', () => {
  assert.ok(luta({ vagas: 8 }).chefe.opcoes().includes('formacao'));
  for (const vagas of [0, 7]) { const o = luta({ vagas }).chefe.opcoes(); assert.ok(!o.includes('formacao') && o.length >= 2); }
  const { cena, chefe } = luta({ vagas: 9 });
  chefe.formacao();
  assert.equal(cena.formacoes[0][1], 9, 'nunca pede mais que as vagas');
  assert.ok(!chefe.opcoes().includes('formacao'));
  chefe.relogio += n.formacao.espera;
  assert.ok(chefe.opcoes().includes('formacao'));
});

test('depois do aviso, os montes se erguem e quem está em campo marcha junto, menos elites e chefes', () => {
  for (let k = 0; k < 20; k++) {
    const corpo = (extra) => ({ vivo: true, x: 88, y: 0, tipo: {}, elite: false, velocidade: 40, atravessa: false, vx: 0, vy: 0, ...extra });
    const horda = [corpo(), corpo({ elite: true }), corpo({ tipo: { chefe: true } }), corpo({ velocidade: 0 }), ...Array.from({ length: 40 }, (_, i) => corpo({ x: 60 + i }))].map((e, i) => ({ ...e, serie: i + 1 }));
    const { cena, chefe } = luta({ x: 90, horda });
    chefe.formacao();
    assert.ok(cena.lista.every((p) => !p.dano), 'as linhas só avisam');
    assert.ok(!horda.slice(0, 44).some((e) => e.atravessa) && !cena.erguidas, 'nada anda antes do aviso');
    estourar(cena);
    assert.equal(cena.erguidas, 1);
    const marcham = horda.slice(0, 44).filter((e) => e.marcha);
    assert.equal(marcham.length, n.formacao.marcham);
    assert.equal(new Set(marcham.map((e) => `${e.vx} ${e.vy}`)).size, 1);
    assert.ok(horda[0].atravessa && !horda[1].atravessa && !horda[2].atravessa && !horda[3].atravessa);
    if (cena.formacoes[0][0] === 'parede') assert.ok(marcham[0].vy > 0.99, 'a mesma direção da parede');
  }
});

test('entre duas almas vizinhas cabe o corpo com folga, na distância em que ele luta', () => {
  const { distancia, almas } = n;
  const passo = (almas.abertura * 2) / (almas.projeteis - 1);
  // O vão livre é o que sobra entre os dois raios de acerto; o corpo já está contado neles.
  const vao = 2 * distancia * Math.sin(passo / 2) - PROJETIL * 2;
  assert.ok(vao >= 10, vao.toFixed(1));
  assert.ok(almas.velocidade <= 100);
});

test('de qualquer distância há como escapar das almas andando', () => {
  for (let k = 0; k < 40; k++) {
    const d = n.raio + 8 + (k / 39) * 170;
    const m = Math.random() * Math.PI * 2;
    const { cena, chefe } = luta({ x: Math.cos(m) * d, y: Math.sin(m) * d });
    chefe.almas();
    estourar(cena);
    assert.equal(cena.tiros.length, n.almas.projeteis);
    cena.lista.length = 0; // o leque só avisa
    assert.ok(temRota(cena, cena.jogador, { de: n.almas.aviso, tiros: cena.tiros }), `a ${d.toFixed(0)} px`);
  }
});

test('a ordem de marcha não desvia quem já avisou uma investida', () => {
  const base = { vivo: true, serie: 0, tipo: {}, elite: false, velocidade: 40, x: 20, y: 0 };
  const javali = { ...base, modo: 1, vx: 9, vy: 9 };
  const comum = { ...base };
  const { cena, chefe } = luta({ horda: [javali, comum] });
  chefe.formacao();
  estourar(cena);
  assert.deepEqual([javali.vx, javali.vy, javali.atravessa], [9, 9, undefined]);
  assert.equal(comum.atravessa, true);
});
