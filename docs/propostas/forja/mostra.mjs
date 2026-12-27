// node mostra.mjs arte/arquivo.js saida.png [zoom] : põe lado a lado todos os quadros que "quadros()" devolve, sobre a rocha da Forja.
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { spawnSync } from 'node:child_process'; import { writeFileSync, unlinkSync } from 'node:fs';
import { CORES } from './cores.js';
const [, , de, para, zoom = 5] = process.argv; const q = (await import(pathToFileURL(resolve(de)).href)).quadros();
const l = Object.entries(q).map(([nome, m]) => ({ nome, m: m.map((x) => (Array.isArray(x) ? x : [...x])) }));
const faltam = new Set(); for (const { m } of l) for (const r of m) for (const c of r) if (c !== '.' && !CORES[c]) faltam.add(c); if (faltam.size) console.log('letras sem cor:', [...faltam].join(' '));
const L = 260; let x = 4; let y = 4; let alto = 0; const pos = []; for (const { m } of l) { if (x + m[0].length > L) { x = 4; y += alto + 6; alto = 0; } pos.push([x, y]); x += m[0].length + 6; alto = Math.max(alto, m.length); } const A = y + alto + 4;
const px = Buffer.alloc(L * A * 3); const por = (x, y, h) => { const a = h.length > 7 ? parseInt(h.slice(7), 16) / 255 : 1; for (let k = 0; k < 3; k++) { const o = (y * L + x) * 3 + k; px[o] = px[o] * (1 - a) + parseInt(h.slice(1 + k * 2, 3 + k * 2), 16) * a; } };
for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) por(i, j, (Math.floor(i / 16) + Math.floor(j / 16)) % 2 ? '#2f2b3e' : '#353045');
l.forEach(({ m }, k) => m.forEach((r, j) => r.forEach((c, i) => { if (CORES[c]) por(pos[k][0] + i, pos[k][1] + j, CORES[c]); })));
writeFileSync(`${para}.rgb`, px); spawnSync('python', ['-c', `import sys\nfrom PIL import Image\nImage.frombytes('RGB',(${L},${A}),open(sys.argv[1],'rb').read()).resize((${L * zoom},${A * zoom}),0).save(sys.argv[2])`, `${para}.rgb`, para], { stdio: 'inherit' }); unlinkSync(`${para}.rgb`);
console.log(l.map(({ nome, m }) => `${nome} ${m[0].length}x${m.length}`).join(', '));
