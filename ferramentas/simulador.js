// Ferramenta de balanceamento. Com o jogo aberto em ?teste=1, use no console:
//   const s = await import('/ferramentas/simulador.js'); s.varrer(['fogo'], 'cuidadoso', 3)
import { fereEm, fimDoPerigo } from '/src/sistemas/perigo.js';
import { ELEMENTOS } from '/src/dados/poderes.js';
import { FUSOES } from '/src/dados/fusoes.js';
import { HEROIS } from '/src/dados/herois.js';
import { CHEFES } from '/src/dados/chefes.js';
import { aplicarCarta, sortearIniciais } from '/src/sistemas/cartas.js';
import { caminhosDevidos, cartasDoCaminho, seguirCaminho } from '/src/sistemas/caminhos.js';
import { Dons } from '/src/entidades/Dons.js';
import { embalo, haSaida } from '/ferramentas/saida.js';
import { lavaDaqui, quandoSobe } from '/src/sistemas/saidaSeca.js';

const jogo = window.__phaser;
let relogio = performance.now();

/** Avança o jogo quadro a quadro, sem depender do relógio real. */
export function passo(segundos) {
  jogo.loop.sleep();
  for (let i = 0; i < Math.round(segundos * 60); i++) { relogio += 16.667; jogo.step(relogio, 16.667); }
}

/** Magias que começam do nível 3 em diante já entram num caminho: o pedido em "caminhos" ou um qualquer. "comeco" 5 sobe direto das Geleiras. */
export function novaPartida(poderes, especial = 'badalada', pecas = [], heroi = 'asahi', caminhos = {}, { comeco = 1 } = {}) {
  for (const k of ['Titulo', 'Historia', 'Preparo', 'Opcoes', 'Fim', 'Cartas', 'Pausa', 'Fusao', 'Grimorio', 'Vitoria', 'Arsenal', 'Mapa', 'Resgate', 'Acolhida', 'AcolhidaDeRai']) jogo.scene.stop(k);
  passo(0.05);
  jogo.scene.start('Jogo', { especial, pecas, heroi, comeco });
  passo(0.1); // deixa a escolha inicial abrir, para poder fechá-la
  jogo.scene.stop('Cartas');
  jogo.scene.resume('Jogo');
  const { estado } = window.__jogo;
  estado.poderes = { ...poderes };
  for (const magia of caminhosDevidos(estado)) seguirCaminho(estado, magia, caminhos[magia] ?? cartasDoCaminho(magia)[Math.floor(Math.random() * 2)].id);
  passo(0.05);
  return window.__jogo;
}

/** Joga várias partidas por poder inicial e resume. Para sozinho ao passar do tempo real limite. */
export function varrer(elementos, estilo = 'cuidadoso', vezes = 3, segundos = 900, limiteReal = 38) {
  const inicio = performance.now();
  const linhas = [];
  for (const el of elementos) {
    const rs = [];
    for (let k = 0; k < vezes && performance.now() - inicio < limiteReal * 1000; k++) {
      const cena = novaPartida({ [el]: 1 });
      const r = cena.teste.simular(segundos, estilo);
      const total = Object.values(cena.estado.danoPorPoder).reduce((a, b) => a + b, 0);
      r.dano = Object.entries(cena.estado.danoPorPoder).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([id, v]) => id + Math.round((100 * v) / total)).join(' ');
      r.chefes = `${cena.estado.chefes}${r.morreu ? ` (${cena.estado.causaDaMorte?.nome})` : ''} [${cena.mundo.lutas ?? ''}]`;
      r.primeira = r.marcos.find((m) => m.fusoes > 0)?.t ?? '-';
      rs.push(r);
    }
    const em = (t) => rs.map((r) => r.marcos.find((m) => m.t >= t && m.t < t + 3))
      .map((m) => (m ? `n${m.nivel}/i${m.inimigos}` : 'x')).join(' ');
    linhas.push(`${el} ${estilo}: fim ${rs.map((r) => r.fim)} | chefes ${rs.map((r) => r.chefes).join(', ')} | 1a fusão ${rs.map((r) => r.primeira)} | 60s ${em(60)} | 300s ${em(300)} | 600s ${em(600)} | ${rs.map((r) => r.dano).join(' ; ')}`);
  }
  return `${linhas.join('\n')}\n(${((performance.now() - inicio) / 1000).toFixed(0)} s reais)`;
}

/** Põe a partida num andar e num segundo dele. O que já teria acontecido antes não acontece de uma vez. */
export function irAo(cena, andar, segundo = 0) {
  cena.estado.andar = andar - 1;
  cena.trocarDeAndar();
  cena.estado.noAndar = segundo;
  cena.estado.tempo = (andar - (cena.estado.comeco ?? 1)) * 300 + segundo;
  cena.mundo.pularPara?.(segundo);
}

/** Partida só com o chefe do andar: sem horda, sem formações e com Asahi imortal. volta: 1 libera o ataque extra. */
function arena(andar, evento, volta = 0) {
  const cena = novaPartida({ gelo: 1 });
  cena.teste.robo = true;
  cena.teste.semSurgir = true;
  irAo(cena, andar, 300);
  if (evento) { cena.mundo.calendario.forcar(evento, 300, 0); cena.mundo.avancar(0.01); }
  cena.mundo.chamarChefe(undefined, volta);
  return cena;
}

/** O robô enxerga só o que está avisado na tela. Conta os golpes que entram, pela causa real. */
export function duelo(andar, segundos = 60, evento = null, volta = 0) {
  const cena = arena(andar, evento, volta);
  const { jogador, perigos, projeteis } = cena;
  const golpes = {};
  const ataques = {};
  const ferir = jogador.ferir.bind(jogador);
  jogador.ferir = (dano, causa) => {
    const entrou = ferir(dano, causa);
    if (entrou) {
      const p = perigos.lista.find((q) => fereEm(q, q.t, jogador.x, jogador.y));
      const nome = p ? p.forma : projeteis.ativos.some((q) => Math.hypot(q.x - jogador.x, q.y - jogador.y) < 10) ? 'projétil' : `corpo: ${causa.nome}`;
      golpes[nome] = (golpes[nome] ?? 0) + 1;
    }
    return entrou;
  };
  let ultimo = null;
  let total = 0;
  for (let i = 0; i < segundos * 60; i++) {
    cena.estado.vida = 1e6;
    for (const c of cena.mundo.chefes) {
      c.e.vida = c.e.vidaMax * 0.35;
      if (c.ultimo !== ultimo) { ultimo = c.ultimo; total++; ataques[ultimo] = (ataques[ultimo] ?? 0) + 1; }
    }
    cena.teste.pilotar('cuidadoso');
    cena.avancar(1 / 60);
  }
  delete jogador.ferir;
  cena.teste.robo = false;
  return { total, ataques, golpes };
}

/**
 * Procura todas as rotas possíveis de Asahi durante um ataque e diz em quantas tentativas existe
 * ao menos uma sem levar golpe. Ela só começa a se mover depois do tempo de reação.
 * "ataque" é o nome do método do chefe: um elemento do Reflexo ou "absorvido", com o evento, também servem.
 * O que só mira no meio do ataque vem de chefe.agenda: a busca abre um ramo para cada lugar em que ela possa estar.
 */
export function evitavel(andar, ataque, vezes = 40, reacao = 0.3, evento = null, velocidade = 81) {
  const CELULA = 5;
  const RAIO = 60; // células para cada lado
  const LADO = RAIO * 2 + 1;
  const RAMOS = 30; // lugares sorteados a cada nova mira
  const passoT = CELULA / velocidade;
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const cena = arena(andar, evento, 1);
    const chefe = cena.mundo.chefes[0];
    chefe.espera = 1e9;
    for (let i = 0; i < 80; i++) cena.avancar(1 / 60);
    // Asahi começa a uma distância qualquer do chefe, da mais perto possível até longe.
    const a = Math.random() * Math.PI * 2;
    const d = chefe.e.raio + 8 + Math.random() * (250 - chefe.e.raio);
    const { jogador, perigos } = cena;
    const { mare } = cena;
    const inicio = { x: chefe.e.x + Math.cos(a) * d, y: chefe.e.y + Math.sin(a) * d };
    if (mare?.emLava(inicio.x, inicio.y + 6)) Object.assign(inicio, mare.secoPerto(inicio.x, inicio.y, 120)); // ninguém espera um golpe dentro da lava
    const onde = { x: chefe.e.x, y: chefe.e.y };
    jogador.ferir = () => false;
    const olhar = () => {
      const m = Math.floor(Math.random() * 9);
      jogador.dir.x = m === 8 ? 0 : Math.cos((m * Math.PI) / 4);
      jogador.dir.y = m === 8 ? 0 : Math.sin((m * Math.PI) / 4);
    };
    // Quem lembra do caminho dela precisa de 2 segundos de passeio, com curvas e paradas. Depois o chefe vai para perto de onde ela parou.
    if (chefe.rastro) {
      for (let i = 0; i < 125; i++) { if (!i || Math.random() < 0.04) olhar(); cena.avancar(1 / 60); }
      Object.assign(inicio, { x: jogador.x, y: jogador.y });
      Object.assign(onde, { x: jogador.x - Math.cos(a) * d, y: jogador.y - Math.sin(a) * d });
    } else olhar();
    const voltar = () => { Object.assign(jogador, inicio); Object.assign(chefe.e, onde); jogador.vx = 0; jogador.vy = 0; };
    voltar();
    perigos.lista.length = 0;
    chefe[ataque]();
    const sobe = quandoSobe(mare); // a maré fica parada enquanto se grava o voo dos tiros; quem conta o tempo dela é a busca
    mare?.segurar(1e9);
    // A corrida é julgada pela faixa inteira, que é mais rigorosa que o corpo do chefe.
    const tirar = (nasceu = 0) => perigos.lista.splice(0).filter((p) => !p.teia).map((p) => ({ ...p, nasceu, dano: p.dano || (p.fraca ? 1 : 0) }));
    const corre = perigos.lista.some((p) => p.fraca);
    const guardados = [...perigos.lista];
    const lista = tirar();
    const agenda = (chefe.agenda ?? []).map((m) => ({ ...m }));
    if (!lista.length && !agenda.length) { cena.teste.robo = false; return `${ataque}: não medido, sem perigo no chão`; }
    // Projéteis: grava o voo deles com Asahi parada, já que a mira é travada no início do ataque.
    const voo = [];
    jogador.dir.x = 0;
    jogador.dir.y = 0;
    perigos.lista = guardados;
    let voou = 0;
    for (let i = 0; i < 240 && (i < 120 || voou); i++) {
      cena.avancar(1 / 60);
      voo.push(cena.projeteis.ativos.map((q) => ({ x: q.x, y: q.y })));
      voou += cena.projeteis.ativos.length;
    }
    if (!voou) voo.length = 0;
    delete jogador.ferir;
    chefe.agenda?.splice(0);
    perigos.lista.length = 0; // o que a gravação deixou no chão não vale
    const tiro = (t, x, y) => (voo[Math.min(voo.length - 1, Math.floor(t * 60))] ?? []).some((q) => Math.hypot(q.x - x, q.y - y) < 9);
    // Encostar no chefe também conta, a não ser que ele mesmo corra.
    const corpo = (x, y) => !corre && Math.hypot(x - onde.x, y - onde.y) < chefe.e.raio + 6;
    const lugar = (c) => ({ x: inicio.x + ((c % LADO) - RAIO) * CELULA, y: inicio.y + (Math.floor(c / LADO) - RAIO) * CELULA });

    /** Dá um passo: de onde ela pode estar para onde pode ir sem levar golpe. */
    const andar1 = (vivos, t, lista) => {
      const novos = new Set();
      for (const c of vivos) {
        // Só passos retos: a diagonal seria mais rápida que Asahi.
        for (const passo of t < reacao ? [0] : [0, 1, -1, LADO, -LADO]) {
          const n = c + passo;
          if (novos.has(n)) continue;
          const { x, y } = lugar(n);
          if (Math.abs((n % LADO) - (c % LADO)) > 1 || n < 0 || n >= LADO * LADO) continue;
          if (corpo(x, y) || lavaDaqui(mare, x, y, t + passoT, sobe) || lista.some((p) => fereEm(p, p.t + t + passoT - p.nasceu, x, y)) || tiro(t + passoT, x, y)) continue;
          novos.add(n);
        }
      }
      return novos;
    };
    /** Há saída a partir daqui? A cada nova mira, tenta alguns dos lugares em que ela pode estar. */
    const temSaida = (vivos, t, lista, fila) => {
      const fim = fila.length ? fila[0].falta : Math.max(voo.length / 60, ...lista.map((p) => p.nasceu + fimDoPerigo(p) - p.t));
      for (; t < fim && vivos.size; t += passoT) vivos = andar1(vivos, t, lista);
      if (!vivos.size || !fila.length) return vivos.size > 0;
      const sorteio = [...vivos].map((c) => [Math.random(), c]).sort((p, q) => p[0] - q[0]).slice(0, RAMOS);
      return sorteio.some(([, c]) => {
        voltar();
        Object.assign(jogador, lugar(c));
        fila[0].faz();
        return temSaida(new Set([c]), t, [...lista, ...tirar(t)], fila.slice(1));
      });
    };
    if (temSaida(new Set([RAIO * LADO + RAIO]), 0, lista, agenda)) ok++;
    cena.teste.robo = false;
  }
  return `${ok}/${vezes}`;
}

/** O que precisa estar no chão para o golpe existir: a Onda pede um buraco perto de você, e o Eco pede alguns. */
const buraco = ({ barreiras, jogador }, de, ate) => {
  for (let i = 0, a = Math.random() * Math.PI * 2; i < 12; i++, a += 0.6) {
    const d = de + Math.random() * (ate - de);
    if (barreiras.cratera(jogador.x + Math.cos(a) * d, jogador.y + Math.sin(a) * d, CHEFES.gigante.cratera)) return;
  }
};
const PREPARO = {
  onda: (cena) => buraco(cena, 45, CHEFES.gigante.onda.perto - 5),
  eco: (cena) => { for (let i = 0; i < 4; i++) buraco(cena, 45, 170); },
};

/**
 * O mesmo que evitavel, mas patinando: você entra no ataque a "entrada" vezes a sua velocidade, segue assim durante a reação
 * e depois só muda a velocidade como o gelo deixa. Serve para os chefes das Geleiras. Os blocos e paredes que já estão de pé atrapalham.
 */
export function evitavelNoGelo(andar, ataque, vezes = 40, reacao = 0.2, entrada = 1.4, { evento = null, antes = PREPARO[ataque], vida = 1, de = 80, ate = 250 } = {}) {
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const cena = arena(andar, evento, 1);
    const chefe = cena.mundo.chefes[0];
    const { jogador, perigos } = cena;
    chefe.espera = 1e9;
    for (let i = 0; i < 80; i++) cena.avancar(1 / 60);
    jogador.ferir = () => false;
    chefe.e.vida = chefe.e.vidaMax * vida;
    const a = Math.random() * Math.PI * 2;
    const d = de + Math.random() * (ate - de);
    const onde = { x: chefe.e.x, y: chefe.e.y };
    const v = cena.atributos.velocidade;
    const { dir, ...rumo } = embalo(v, entrada);
    const heroi = { x: onde.x + Math.cos(a) * d, y: onde.y + Math.sin(a) * d, ...rumo };
    Object.assign(jogador, heroi);
    antes?.(cena, chefe);
    perigos.lista.length = 0;
    chefe.ultimo = ataque; // a pose do Dragão depende do golpe da vez
    chefe[ataque]();
    const tirar = () => perigos.lista.splice(0).filter((p) => !p.teia).map((p) => ({ ...p, dano: p.dano || (p.fraca ? 1 : 0) }));
    // Quem corre é julgado pela faixa, quem mergulha não está mais lá, e o Rei e o Dragão não ferem com o corpo enquanto golpeiam.
    const { manso } = chefe.dados;
    const some = manso || chefe.descendo || perigos.lista.some((p) => p.fraca);
    const lista = tirar();
    const fila = chefe.agenda.filter((m) => m.falta > 0.3 && m.falta < (manso ? 4 : 1.5)).map((m) => ({ falta: m.falta, mirar: (c) => { Object.assign(jogador, { x: c.x, y: c.y, vx: c.vx, vy: c.vy }); Object.assign(chefe.e, onde); m.faz(); return tirar(); } }));
    chefe.agenda.length = 0;
    if (!lista.length && !fila.length) { cena.teste.robo = false; return `${ataque}: não medido, sem perigo no chão`; }
    const proibido = some ? null : (x, y) => Math.hypot(x - onde.x, y - onde.y) < chefe.e.raio + 6;
    if (haSaida({ perigos: lista, heroi, dir, v, reacao, proibido, livrar: (p) => cena.barreiras.desviar(p), fila })) ok++;
    delete jogador.ferir;
    cena.teste.robo = false;
  }
  return `${ok}/${vezes}`;
}

/** Desliga uma novidade por vez para descobrir o que mais encurta as partidas. */
export function comparar(cortes, elementos = ['gelo', 'raio', 'luz'], vezes = 6, limiteReal = 38) {
  const inicio = performance.now();
  const linhas = [];
  for (const corte of cortes) {
    const fins = [];
    const causas = {};
    for (let k = 0; k < vezes * elementos.length && performance.now() - inicio < limiteReal * 1000; k++) {
      const cena = novaPartida({ [elementos[k % elementos.length]]: 1 });
      const { mundo } = cena;
      if (corte.includes('chefes')) mundo.chamou = true;
      if (corte.includes('eventos')) mundo.calendario.em = () => null;
      if (corte.includes('formacoes')) mundo.formacoes = [];
      if (corte.includes('elites')) mundo.elites = [];
      fins.push(cena.teste.simular(1500, 'cuidadoso').fim);
      const c = cena.estado.causaDaMorte?.nome;
      causas[c] = (causas[c] ?? 0) + 1;
    }
    fins.sort((a, b) => a - b);
    linhas.push(`sem ${corte.join('+') || 'cortes'}: mediana ${fins[fins.length >> 1]} (${fins.join(',')}) ${JSON.stringify(causas)}`);
  }
  return linhas.join('\n');
}

/**
 * Banco de prova: a mesma horda para um poder só, com Asahi imortal e andando em volta.
 * Devolve o dano por segundo na horda e contra um chefe de vida infinita.
 */
export function bancada(id, nivel = 1, segundos = 20, inimigos = 90, preparar = null) {
  const medir = (chefe) => {
    const cena = novaPartida({ [id]: nivel });
    cena.teste.robo = true;
    cena.teste.semSurgir = true;
    irAo(cena, 2, 120);
    cena.mundo.calendario.em = () => null;
    const repor = () => {
      cena.estado.vida = 1e6;
      cena.estado.energia = -1e9;
      if (chefe) {
        if (!cena.mundo.chefes.length) cena.mundo.chamarChefe('golem');
        for (const c of cena.mundo.chefes) { const e = c.corpo ?? c.e ?? c; e.vida = 1e7; e.vidaMax = 1e7; }
        return;
      }
      while (cena.horda.vivos.length < inimigos) cena.surgir('slime');
    };
    preparar?.(cena);
    repor();
    for (let i = 0; i < 60 * 6; i++) { cena.jogador.dir.x = 0; cena.jogador.dir.y = 0; repor(); cena.avancar(1 / 60); }
    cena.estado.danoPorPoder = {};
    for (let i = 0; i < segundos * 60; i++) {
      // Metade do tempo andando em círculo, metade parada.
      const anda = Math.floor(i / 120) % 2;
      cena.jogador.dir.x = anda ? Math.cos(i / 50) : 0;
      cena.jogador.dir.y = anda ? Math.sin(i / 50) : 0;
      repor();
      cena.avancar(1 / 60);
    }
    cena.teste.robo = false;
    return Math.round((cena.estado.danoPorPoder[id] ?? 0) / segundos);
  };
  return `${id}${nivel}: horda ${medir(false)}/s, chefe ${medir(true)}/s`;
}

/** Prepara uma cena parada para ver um poder em ação: horda em volta e alguns segundos de luta. */
export function vitrine(poderes, segundos = 3, inimigos = 60, especial = 'badalada') {
  const cena = novaPartida(poderes, especial);
  cena.teste.imortal = true;
  cena.teste.semSurgir = true;
  cena.estado.energia = -1e6;
  cena.mundo.calendario.em = () => null;
  for (let i = 0; i < inimigos; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 70 + Math.random() * 170;
    const e = cena.surgir(i % 9 ? 'slime' : 'orc', 6, { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.7 });
    if (e) e.velocidade *= 0.6;
  }
  passo(segundos);
  return cena;
}

/** Muitas partidas por poder inicial, só com o que importa para o equilíbrio: duração e a maior fatia de dano. */
const fatiasPorPoder = {};

/** Fatia média do dano de cada poder nas partidas do censo em que ele apareceu. */
export const fatiasMedias = () => Object.entries(fatiasPorPoder).map(([id, l]) => [id, Math.round(l.reduce((s, v) => s + v, 0) / l.length), l.length]).sort((a, b) => b[1] - a[1]).map(([id, m, n]) => `${id} ${m}% (${n})`).join(', ');

export function censo(elementos, vezes = 8, limiteReal = 36, estilo = 'cuidadoso') {
  const inicio = performance.now();
  const linhas = [];
  for (const el of elementos) {
    const fins = [];
    const fatias = [];
    for (let k = 0; k < vezes && performance.now() - inicio < limiteReal * 1000; k++) {
      const cena = novaPartida({ [el]: 1 });
      fins.push(cena.teste.simular(3600, estilo).fim);
      const d = Object.entries(cena.estado.danoPorPoder).sort((a, b) => b[1] - a[1]);
      const soma = d.reduce((s, v) => s + v[1], 0);
      for (const [id, v] of d) (fatiasPorPoder[id] ??= []).push((100 * v) / soma);
      fatias.push(`${d[0][0]}${Math.round((100 * d[0][1]) / d.reduce((s, v) => s + v[1], 0))}`);
    }
    linhas.push(`${el}: ${fins.map((f) => (f / 60).toFixed(1)).join(' ')} | ${fatias.join(' ')}`);
  }
  return `${linhas.join('\n')} (${((performance.now() - inicio) / 1000).toFixed(0)} s)`;
}

/**
 * Muitas partidas em resumo: duração, chefes, causas e a maior fatia de dano.
 * Cada chamada continua a contagem da anterior com o mesmo "nome".
 */
const cadernos = {};
export function noites(nome, estilo = 'distraido', limiteReal = 20, { especiais = ['badalada'], maximo = 3600, preparar = null, heroi = 'asahi', comeco = 1 } = {}) {
  const c = (cadernos[nome] ??= { fins: [], causas: {}, lutas: {}, fatias: {}, fios: 0, melhor: [0, 0, 0, 0, 0], andares: {}, niveis: [] });
  const inicio = performance.now();
  while (performance.now() - inicio < limiteReal * 1000) {
    const k = c.fins.length;
    const cena = novaPartida({ [HEROIS[heroi].magia ?? ELEMENTOS[k % ELEMENTOS.length]]: 1 }, especiais[k % especiais.length], [], heroi, {}, { comeco });
    preparar?.(cena);
    const r = cena.teste.simular(maximo, estilo);
    const { estado } = cena;
    c.fins.push(Math.round(r.fim));
    const causa = r.venceu ? 'venceu' : estado.causaDaMorte?.nome ?? 'viva';
    c.andares[estado.andar] = (c.andares[estado.andar] ?? 0) + 1;
    c.niveis.push(estado.nivel);
    c.causas[causa] = (c.causas[causa] ?? 0) + 1;
    for (const l of cena.mundo.lutas ?? []) { const m = l.match(/^(.*) (\d+)s$/); (c.lutas[m[1]] ??= []).push(Number(m[2])); }
    const total = Object.values(estado.danoPorPoder).reduce((a, b) => a + b, 0) || 1;
    for (const [id, v] of Object.entries(estado.danoPorPoder)) (c.fatias[id] ??= []).push(v / total);
    c.fios += estado.fios ?? 0;
    if (estado.frenesi) c.melhor[estado.frenesi.melhor]++;
  }
  const meio = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
  const min = (s) => (s / 60).toFixed(1);
  return {
    partidas: c.fins.length, mediana: min(meio(c.fins)), fins: [...c.fins].sort((a, b) => a - b).map(min).join(' '),
    causas: c.causas, andares: c.andares, nivel: meio(c.niveis), chefes: Object.fromEntries(Object.entries(c.lutas).map(([n, l]) => [n, `mediana ${meio(l)} s em ${l.length}`])),
    fatias: Object.fromEntries(Object.entries(c.fatias).filter(([, l]) => l.length > 3).map(([id, l]) => [id, Math.round((100 * l.reduce((a, b) => a + b, 0)) / l.length)]).sort((a, b) => b[1] - a[1]).map(([id, v]) => [id, `${v}% (${c.fatias[id].length})`])),
    fiosPorPartida: (c.fios / c.fins.length).toFixed(1), frenesi: c.melhor.join('/'),
  };
}

/**
 * Partidas de quem persegue uma fusão de propósito. Para cada uma: quando ela saiu, a fatia do dano
 * dela a partir daí e quanto duraram os chefes. Chamadas seguidas somam na mesma conta.
 */
const buscas = {};
export function perseguir(ids, estilo = 'cuidadoso', vezes = 1) {
  return ids.map((id) => {
    const c = (buscas[id] ??= { fatias: [], total: [], quando: [], golem: [], vitorias: 0, partidas: 0 });
    for (let k = 0; k < vezes; k++) {
      const cena = novaPartida({ [FUSOES[id].par[c.partidas % 2]]: 1 });
      cena.teste.alvo = id;
      const { estado } = cena;
      const soma = () => Object.values(estado.danoPorPoder).reduce((a, b) => a + b, 0);
      let antes = null;
      const recalcular = cena.recalcular.bind(cena);
      cena.recalcular = () => {
        recalcular();
        if (antes === null && estado.fusoesFeitas.includes(id)) { antes = soma(); c.quando.push(estado.tempo); }
      };
      const r = cena.teste.simular(1500, estilo);
      delete cena.recalcular;
      cena.teste.alvo = null;
      c.partidas++;
      if (r.venceu) c.vitorias++;
      if (antes !== null) c.fatias.push((estado.danoPorPoder[id] ?? 0) / Math.max(1, soma() - antes));
      c.total.push((estado.danoPorPoder[id] ?? 0) / Math.max(1, soma()));
      const luta = (cena.mundo.lutas ?? []).map((l) => Number(l.match(/(\d+)s$/)[1]))[1];
      if (luta) c.golem.push(luta);
    }
    const media = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
    return `${id}: depois de fundir ${Math.round(100 * media(c.fatias))}%, no total ${Math.round(100 * media(c.total))}% | saiu aos ${Math.round(media(c.quando))} s em ${c.quando.length}/${c.partidas} | Golem ${Math.round(media(c.golem))} s | venceu ${c.vitorias}/${c.partidas}`;
  });
}

/**
 * Roda as buscas em segundo plano, uma partida por vez, sem prender a página.
 * Ex.: s.fila(['magma', 'ferro'], 6); depois leia s.andamento().
 */
let pendentes = 0;
export function fila(ids, vezes = 5, estilo = 'cuidadoso') {
  const tarefas = [];
  for (let k = 0; k < vezes; k++) for (const id of ids) tarefas.push(id);
  pendentes = tarefas.length;
  const canal = new MessageChannel();
  canal.port1.onmessage = () => {
    if (!tarefas.length) return;
    perseguir([tarefas.shift()], estilo, 1);
    pendentes = tarefas.length;
    canal.port2.postMessage(0);
  };
  canal.port2.postMessage(0);
}

/** A mesma fila para partidas sem alvo. "preparar" recebe a cena antes de cada uma. */
export function filaDeNoites(nomes, vezes, estilo, opcoes = {}) {
  const tarefas = [];
  for (let k = 0; k < vezes; k++) for (const n of nomes) tarefas.push(n);
  pendentes = tarefas.length;
  const canal = new MessageChannel();
  canal.port1.onmessage = () => {
    if (!tarefas.length) return;
    const nome = tarefas.shift();
    noites(nome, estilo, 0.001, typeof opcoes === 'function' ? opcoes(nome) : opcoes);
    pendentes = tarefas.length;
    canal.port2.postMessage(0);
  };
  canal.port2.postMessage(0);
}

/** Compara emblemas: cada partida leva só o dela desde o começo. "nenhum" é a referência; "raiz/farol" também persegue o Farol. */
export function filaDeEmblemas(ids, vezes = 20, estilo = 'distraido') {
  filaDeNoites(ids, vezes, estilo, (nome) => ({ maximo: 1500, preparar: (cena) => {
    const [id, alvo] = nome.split('/');
    cena.teste.alvo = alvo ?? null;
    cena.teste.semEmblemas = true;
    if (id !== 'nenhum') aplicarCarta(cena.estado, { tipo: 'emblema', id, nivel: 0 });
    cena.recalcular();
  } }));
}

/** Compara equipamentos. Cada nome é "modelo:raridade:nivel+modelo:raridade:nivel/fusão", ou "nada" e "nada/fusão". */
export function filaDePecas(nomes, vezes = 20, estilo = 'distraido') {
  filaDeNoites(nomes, vezes, estilo, (nome) => ({ maximo: nome.endsWith('!') ? 2700 : 1500, preparar: (cena) => {
    const [lista, alvo] = nome.replace('!', '').split('/');
    cena.estado.semFim = nome.endsWith('!'); // "!" no fim do nome: sobe sem parar, para medir minutos em vez de vitórias
    cena.teste.alvo = alvo ?? null;
    cena.pecas = lista === 'nada' ? [] : lista.split('+').map((t, n) => { const [modelo, raridade = 0, nivel = 1] = t.split(':'); return { n, modelo, raridade: Number(raridade), nivel: Number(nivel), extra: Number(raridade) ? ['vidaMax', 'area', 'recarga'][n % 3] : null }; });
    cena.vestir();
    // O que uma pessoa receberia na tela da primeira escolha.
    const { aprendiz } = cena.estado.equipamento.efeitos;
    if (aprendiz) cena.estado.poderes[Object.keys(cena.estado.poderes)[0]] = 2;
    if (aprendiz?.segunda) cena.estado.poderes[sortearIniciais(Math.random, cena.estado.poderes)[0].id] = 1;
    cena.dons = new Dons(cena);
    cena.recalcular();
    cena.estado.vida = cena.atributos.vidaMax;
  } }));
}

/** As builds de exemplo da seção 6.2 do GDD: o que o robô persegue, na ordem, e com o que ele joga. */
export const BUILDS = {
  reiDosMortos: { fusoes: ['exercito', 'tumular', 'bando'], emblemas: ['invocador'], reliquias: ['marionete'] },
  ultimaGota: { fusoes: ['batimento', 'martirio', 'furia'], emblemas: ['vidro'], tracos: ['teimosia'] },
  jardimImovel: { fusoes: ['trono', 'obelisco', 'farol'], emblemas: ['raiz'], reliquias: ['pedra'] },
  ventoNosPes: { fusoes: ['areia', 'passoTrovao', 'rosa'], emblemas: ['andarilho'], reliquias: ['sapato'] },
  alquimista: { fusoes: ['arcoIris', 'marCongelado', 'choque'], emblemas: ['alquimista'], reliquias: ['geada'] },
  cacador: { fusoes: ['adiado', 'prisma'], emblemas: ['carrasco'], poder: 'tempo' },
  eremita: { fusoes: ['glaciar'], emblemas: ['eremita', 'falcao'], somente: ['gelo', 'terra', 'raio'] },
};
export function filaDeBuilds(nomes = Object.keys(BUILDS), vezes = 6, estilo = 'cuidadoso') {
  filaDeNoites(nomes, vezes, estilo, (nome) => ({ maximo: 1500, preparar: (cena) => {
    const b = BUILDS[nome];
    Object.assign(cena.teste, { alvos: b.fusoes, reliquias: b.reliquias, somente: b.somente, semEmblemas: true });
    cena.estado.poderes = { [b.poder ?? FUSOES[b.fusoes[0]].par[cadernos[nome].fins.length % 2]]: 1 };
    for (const id of b.emblemas) aplicarCarta(cena.estado, { tipo: 'emblema', id, nivel: 0 });
    for (const id of b.tracos ?? []) aplicarCarta(cena.estado, { tipo: 'traco', id, nivel: 0 });
    cena.recalcular();
    cena.estado.vida = cena.atributos.vidaMax;
  } }));
}

/** Uma linha por emblema ou conjunto de peças: vitórias, mortes no andar 1, chefes e nível. */
export const lerEmblemas = (ids) => ids.map((id) => {
  const c = cadernos[id];
  if (!c) return `${id}: -`;
  const meio = (l) => [...(l ?? [0])].sort((a, b) => a - b)[(l?.length ?? 1) >> 1];
  return `${id}: venceu ${c.causas.venceu ?? 0}/${c.fins.length} | caiu no andar 1 ${c.andares[1] ?? 0} | Aranha ${meio(c.lutas['Rainha Aranha'])} s, Golem ${meio(c.lutas['Golem de Cerco'])} s | nível ${meio(c.niveis)}`;
});

export const andamento = () => ({ pendentes, buscas: perseguir(Object.keys(buscas), 'cuidadoso', 0) });
export const resumo = (nome) => noites(nome, '', -1);

/** Minutos aguentados na subida sem fim, em ordem. */
export const lerMinutos = (nomes) => Object.fromEntries(nomes.map((n) => [n, (cadernos[n]?.fins ?? []).map((x) => Math.round(x / 6) / 10).sort((a, b) => a - b)]));
