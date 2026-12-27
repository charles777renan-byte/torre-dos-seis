// O mesmo sorteio toda vez, para os testes que jogam lutas inteiras: com o acaso solto, uma em cada várias rodadas falhava sem haver defeito.
// Importe antes de tudo. Para medir com o acaso de verdade: SORTE=1.
if (!process.env.SORTE) {
  let semente = 20261227;
  Math.random = () => { semente = (semente * 1664525 + 1013904223) % 4294967296; return semente / 4294967296; };
}
