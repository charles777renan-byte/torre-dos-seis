import { PACTOS } from '../dados/pactos.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const COR = PACTOS.promessa.cor;
const REGRA = PACTOS.promessa.cacador;

/** O pacto Promessa: de tempos em tempos, um elite marcado vem atrás de você. Quem o derruba ganha uma carta. */
export class Cacadas {
  constructor(cena) {
    this.cena = cena;
    this.espera = REGRA.ritmo;
    this.soltos = []; // { e, serie }: a horda reaproveita corpos, e a série diz se ainda é o mesmo
    this.marca = cena.add.graphics().setDepth(17.2);
  }

  get ativas() { return Boolean(this.cena.estado.pactos.promessa); }

  avancar(dt) {
    if (!this.ativas) return;
    const { cena } = this;
    this.soltos = this.soltos.filter(({ e, serie }) => e.vivo && e.serie === serie);
    if (cena.mundo.vencido || this.soltos.length >= REGRA.juntos || (this.espera -= dt) > 0) return;
    const id = cena.mundo.sortear();
    const e = cena.surgirElite(INIMIGOS[id]?.pavio ? cena.mundo.andar.massa : id); // o Barril Vivo explode sozinho e levaria a carta junto
    this.espera = e ? REGRA.ritmo : 1; // sem vaga na horda, ele tenta de novo logo
    if (!e) return;
    e.cacador = true;
    e.velocidade *= REGRA.pressa;
    e.vida = e.vidaMax *= REGRA.vida;
    e.dano *= REGRA.dano;
    this.soltos.push({ e, serie: e.serie });
    cena.mundo.avisar('Um caçador vem aí', 'Ele tem uma marca verde. Derrube e ganhe uma carta', COR, 2.4);
    tocar('cacador');
  }

  aoAbater(e) {
    const i = e.cacador ? this.soltos.findIndex((q) => q.e === e && q.serie === e.serie) : -1;
    if (i < 0) return; // cada um vale uma vez só. A marca fica no corpo: ela também diz que ele não conta como elite no Despertar
    this.soltos.splice(i, 1);
    this.cena.niveisPendentes++;
    this.cena.efeitos.anim('anel_luz', 6, e.x, e.y, { escala: 1.4, duracao: 0.35, camada: 13 });
    tocar('moeda');
  }

  /** Um losango que balança sobre a cabeça, visível no meio da horda. */
  desenhar(tempo) {
    const g = this.marca.clear();
    for (const { e, serie } of this.soltos) {
      if (!e.vivo || e.serie !== serie) continue;
      const x = Math.round(e.x);
      const y = Math.round(e.y - (e.sobe ?? 0) - 24 * (e.escala ?? 1) + Math.sin(tempo * 5) * 2);
      for (const [cor, r] of [[0x12142a, 7], [COR, 5], [0x12142a, 2]]) for (let k = -r; k <= r; k++) g.fillStyle(cor).fillRect(x - (r - Math.abs(k)), y + k, (r - Math.abs(k)) * 2 + 1, 1);
      g.fillStyle(COR).fillRect(x - 1, y + 9, 3, 1).fillRect(x, y + 10, 1, 1);
    }
  }
}
