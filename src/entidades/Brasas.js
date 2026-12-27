const RITMO = 0.4; // segundos entre duas queimaduras

/** Fogo que os golpes de Asahi deixam no chão e que fere quem passa. */
export class Brasas {
  constructor(cena) {
    this.cena = cena;
    this.lista = Array.from({ length: 40 }, () => ({ sprite: cena.add.image(0, 0, 'brasa_viva', 0).setDepth(9.2).setVisible(false), t: 0, vez: 0, naFila: false, x: 0, y: 0, raio: 0, dano: 0, tique: 0, fonte: '', herdada: false }));
  }

  /** Sem lugar livre, a mais perto de apagar dá a vez. "herdada": veio de uma herança, e ferir com ela não acorda a herança de novo. */
  acender(x, y, raio, tempo, dano, fonte, herdada = false) {
    const b = this.lista.reduce((a, q) => (q.t < a.t ? q : a));
    const { fogoNoChao } = this.cena.estado.equipamento;
    Object.assign(b, { x, y, raio, vez: b.vez + 1, naFila: false, t: tempo * this.cena.atuais.efeitos * (1 + fogoNoChao), dano, fonte, herdada, tique: RITMO });
    b.sprite.setVisible(true).setPosition(Math.round(x), Math.round(y)).setScale(raio / 30).setTint(fogoNoChao ? 0xffe98a : 0xffffff);
  }

  /** Fogos acesos por perto, do mais próximo ao mais longe, menos os que já vão explodir. */
  perto(x, y, alcance) {
    const d = (b) => Math.hypot(b.x - x, b.y - y);
    return this.lista.filter((b) => b.t > 0 && !b.naFila && d(b) <= alcance).sort((a, b) => d(a) - d(b));
  }

  /** Apaga um fogo, se ele ainda for o mesmo de quando foi escolhido. */
  apagar(b, vez) {
    if (b.vez !== vez) return;
    Object.assign(b, { t: 0, naFila: false });
    b.sprite.setVisible(false);
  }

  avancar(dt) {
    const { cena } = this;
    for (const b of this.lista) {
      if (b.t <= 0) continue;
      if ((b.t -= dt) <= 0) { b.sprite.setVisible(false); continue; }
      if ((b.tique -= dt) > 0) continue;
      b.tique += RITMO;
      const queimar = () => cena.horda.noCirculo(b.x, b.y, b.raio, (e) => cena.danificar(e, b.dano, b.fonte, b.x, b.y, 0));
      if (b.herdada) cena.herancas.calada(queimar); else queimar();
    }
  }

  desenhar(tempo) {
    // No fim, pisca em vez de esmaecer.
    this.lista.forEach((b, i) => { if (b.t > 0) b.sprite.setFrame(Math.floor(tempo * 9 + i) % 4).setVisible(b.t > 0.5 || Math.floor(tempo * 14) % 2 === 0); });
  }
}
