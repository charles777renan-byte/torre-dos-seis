import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 3;

/** Yoru: nomes escritos têm hora para cair. Se alguém cai antes, a mesma conta passa para o próximo mais forte. */
export class CadernoDeNomes extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 1;
    this.nomes = Array.from({ length: MAXIMO }, () => {
      const conta = cena.add.bitmapText(0, 0, 'fonteContorno', '').setDepth(23.1).setVisible(false).setOrigin(0.5).setTint(dados.cor);
      this.imagens.push(conta);
      return { e: null, serie: 0, falta: 0, pagina: this.imagem('pagina_nome', 0, 23), conta };
    });
  }

  medidor() {
    const n = this.nomes.filter((q) => q.falta > 0).reduce((m, q) => Math.min(m, q.falta), Infinity);
    return n === Infinity ? 0 : Math.max(0, 1 - n / this.dados.niveis[this.nivel - 1].prazo);
  }

  /** O mais forte por perto que ainda não está no caderno: chefe, depois elite, depois quem tem mais vida. */
  escolher() {
    const { jogador, horda } = this.cena;
    const { alcance } = this.dados;
    const escritos = new Set(this.nomes.filter((q) => q.falta > 0).map((q) => q.serie));
    let melhor = null;
    let maior = -1;
    for (const e of horda.vivos) {
      if (!e.vivo || e.intocavel || escritos.has(e.serie) || Math.hypot(e.x - jogador.x, e.y - jogador.y) > alcance) continue;
      const forca = e.vida + (e.tipo.chefe ? 1e9 : e.elite ? 1e6 : 0);
      if (forca > maior) { maior = forca; melhor = e; }
    }
    return melhor;
  }

  escrever(q) {
    const e = this.escolher();
    if (!e) return false;
    Object.assign(q, { e, serie: e.serie });
    return true;
  }

  agir(dt, n, atributos) {
    this.espera -= dt;
    this.nomes.forEach((q, i) => {
      if (q.falta <= 0) {
        if (i >= n.nomes || this.espera > 0 || !this.escrever(q)) return;
        q.falta = n.prazo;
        this.espera = this.dados.descanso * atributos.recarga;
        tocar('nomeEscrito', q.e);
        return;
      }
      if ((!q.e.vivo || q.e.serie !== q.serie) && !this.escrever(q)) return; // sem ninguém por perto, a conta espera
      if ((q.falta -= dt) <= 0) {
        if (q.e.intocavel) { q.falta = 0.1; return; }
        this.cobrar(q.e, n, atributos);
        this.espera = Math.max(this.espera, this.dados.descanso * atributos.recarga);
      }
    });
  }

  cobrar(e, n, atributos) {
    const { cena, dados } = this;
    const { x, y } = e;
    e.escudo = false;
    cena.danificar(e, e.tipo.chefe ? (e.vidaMax * n.chefe) / 100 : e.vida, 'caderno', x, y, 0, true);
    cena.efeitos.anim('nome_cai', 6, x, y - 10, { duracao: 0.34, camada: 14, escala: e.tipo.chefe || e.elite ? 1.5 : 1 });
    cena.efeitos.sombras.explode(14, x, y);
    const dano = n.dano * atributos.dano;
    cena.horda.noCirculo(x, y, dados.raio * atributos.area, (o) => { if (o !== e) cena.danificar(o, dano, 'caderno', x, y, 80); });
    if (this.final) {
      const { quantos, alcance, vezes } = dados.final;
      for (const o of cena.horda.maisProximos(x, y, alcance * atributos.area, quantos + 1).filter((v) => v !== e).slice(0, quantos)) {
        cena.efeitos.anim('nome_cai', 6, o.x, o.y - 10, { duracao: 0.3, camada: 14, escala: 0.8 });
        cena.danificar(o, dano * vezes, 'caderno', x, y, 0);
      }
    }
    tocar('nomeCai', e);
  }

  desenhar(tempo) {
    for (const q of this.nomes) {
      const visivel = q.falta > 0 && q.e.vivo && q.e.serie === q.serie;
      q.pagina.setVisible(visivel);
      q.conta.setVisible(visivel);
      if (!visivel) continue;
      const y = q.e.y - q.e.raio * 2 - 16 - q.e.altura;
      const aperto = q.falta < 3 && Math.floor(tempo * 8) % 2;
      q.pagina.setPosition(Math.round(q.e.x - 7), Math.round(y)).setFrame(aperto ? 1 : 0);
      const falta = String(Math.ceil(q.falta));
      if (q.conta.text !== falta) q.conta.setText(falta);
      q.conta.setPosition(Math.round(q.e.x + 7), Math.round(y));
    }
  }
}
