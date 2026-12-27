// Servidor local mínimo: entrega os arquivos do jogo só para este computador.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const servidor = http.createServer(async (req, res) => {
  try {
    const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const arquivo = path.join(RAIZ, caminho === '/' ? 'index.html' : caminho);
    const tipo = TIPOS[path.extname(arquivo).toLowerCase()];
    if (!arquivo.startsWith(RAIZ + path.sep) || !tipo) throw new Error('recusado');
    const dados = await readFile(arquivo);
    res.writeHead(200, { 'Content-Type': tipo, 'Cache-Control': 'no-store' });
    res.end(dados);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Arquivo não encontrado');
  }
});

let porta = Number(process.env.PORT) || 5180;
let tentativas = 0;

servidor.on('error', (erro) => {
  if (erro.code === 'EADDRINUSE' && tentativas++ < 20) {
    servidor.listen(++porta, '127.0.0.1');
    return;
  }
  console.error('Não foi possível iniciar o jogo:', erro.message);
  process.exitCode = 1;
});

servidor.on('listening', () => {
  const url = `http://localhost:${porta}`;
  console.log(`\n  TORRE DOS SEIS está rodando em ${url}`);
  console.log('  Deixe esta janela aberta enquanto joga. Para encerrar, feche-a.\n');
  if (process.argv.includes('--abrir')) {
    spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
  }
});

servidor.listen(porta, '127.0.0.1');
