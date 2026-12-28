const MAXIMO = 160;

/** Projéteis inimigos. O Pulso Arcano os apaga, e o Vento Contrário os devolve: "nosso" é um que mudou de lado. */
export class Projeteis {
  constructor(cena) {
    this.cena = cena;
    this.ativos = [];
    this.livres = Array.from({ length: MAXIMO }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'feitico').setDepth(22.5).setVisible(false) }));
    this.acertos = []; // os dos projéteis devolvidos, que esperam o fim da volta
  }

  /** "quem" é o inimigo que atirou, para um projétil devolvido achar o caminho de volta. */
  disparar(x, y, angulo, velocidade, dano, causa, dono = null, vida = 6, quem = dono?.e ?? null) {
    if (quem && !dono && this.cena.marcas?.aoAtacar(quem)) angulo += Math.random() < 0.5 ? 1.3 : -1.3; // a marca de uma fusão o fez errar
    const p = this.livres.pop();
    if (!p) return null;
    Object.assign(p, { x, y, vx: Math.cos(angulo) * velocidade, vy: Math.sin(angulo) * velocidade, dano, causa, dono, vida, quem, serie: quem?.serie, nosso: false });
    p.sprite.setTexture('arte', 'feitico').setRotation(0).setVisible(true).setPosition(Math.round(x), Math.round(y));
    this.ativos.push(p);
    return p;
  }

  /** O projétil muda de lado e volta para quem o atirou; sem ele por perto, para o inimigo mais próximo. Com "giro", ele só segue reto, torto. */
  devolver(p, dano, pressa, giro = 0) {
    if (giro) p.quem = null;
    else if (!this.temQuem(p)) {
      p.quem = this.cena.horda.maisProximos(p.x, p.y, 220, 1)[0] ?? null;
      p.serie = p.quem?.serie;
    }
    const a = Math.atan2(-p.vy, -p.vx) + giro;
    const v = Math.hypot(p.vx, p.vy) * pressa;
    Object.assign(p, { nosso: true, dono: null, dano, vida: 2.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v });
    p.sprite.setTexture('projetil_vento', 0);
  }

  temQuem(p) { return Boolean(p.quem?.vivo) && p.quem.serie === p.serie; }

  /** Voa para o alvo, enquanto ele existir, até tocar o primeiro no caminho. Devolve true quando acerta. */
  voar(p, dt) {
    if (this.temQuem(p)) {
      const v = Math.hypot(p.vx, p.vy);
      const a = Math.atan2(p.quem.y - p.y, p.quem.x - p.x);
      p.vx = Math.cos(a) * v;
      p.vy = Math.sin(a) * v;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    let alvo = null;
    this.cena.horda.noCirculo(p.x, p.y, 7, (e) => { if (!e.intocavel) alvo ??= e; });
    if (!alvo) return false;
    this.acertos.push({ alvo, serie: alvo.serie, dano: p.dano, x: p.x, y: p.y });
    this.cena.efeitos.anim('impacto_vento', 5, p.x, p.y, { escala: 0.7, duracao: 0.2, camada: 14 });
    return true;
  }

  retirar(i) {
    const p = this.ativos[i];
    p.sprite.setVisible(false);
    this.ativos[i] = this.ativos[this.ativos.length - 1];
    this.ativos.pop();
    this.livres.push(p);
  }

  apagarDe(dono) { for (let i = this.ativos.length - 1; i >= 0; i--) if (this.ativos[i].dono === dono) this.retirar(i); }

  apagarNoCirculo(x, y, raio) {
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const p = this.ativos[i];
      if (Math.hypot(p.x - x, p.y - y) > raio || (p.nosso && raio !== Infinity)) continue;
      this.cena.efeitos.luz.explode(1, p.x, p.y);
      this.retirar(i);
    }
  }

  avancar(dt, soDeChefes = false) {
    const { jogador, poderes } = this.cena;
    const limite = poderes.distancia; // Distância Infinita
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const p = this.ativos[i];
      if (!p) continue;
      if (p.nosso) {
        p.vida -= dt;
        if (this.voar(p, dt) || p.vida <= 0) this.retirar(i);
        continue;
      }
      if (soDeChefes && !p.dono) continue;
      const passo = dt * (limite?.ritmoEm(Math.hypot(p.x - jogador.x, p.y - jogador.y)) ?? 1);
      p.x += p.vx * passo;
      p.y += p.vy * passo;
      p.vida -= dt;
      const d = Math.hypot(p.x - jogador.x, p.y - jogador.y);
      if (d < 9) { if (jogador.ferir(p.dano, p.causa)) { this.retirar(i); continue; } }
      if (p.vida <= 0 || d > 420) this.retirar(i);
    }
    // Só agora: um chefe que cai apaga tudo o que atirou, e isso mexeria na lista no meio da volta.
    const { acertos } = this;
    for (const { alvo, serie, dano, x, y } of acertos) if (alvo.serie === serie) this.cena.danificar(alvo, dano, 'contrario', x, y, 90);
    acertos.length = 0;
  }

  desenhar(tempo) {
    const pulso = Math.floor(tempo * 8) % 2 ? 1 : 1.15;
    for (const p of this.ativos) {
      p.sprite.setPosition(Math.round(p.x), Math.round(p.y)).setScale(p.nosso ? 1 : pulso);
      if (p.nosso) p.sprite.setFrame(Math.floor(tempo * 14) % 3).setRotation(Math.atan2(p.vy, p.vx));
    }
  }
}
