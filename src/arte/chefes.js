// As poses de cada chefe: "anda" é o passo; as outras têm o nome do ataque, com "_aviso" para o preparo. Quem desenha cada um está em folhas.js.
import { FAMILIAS, familiaDe, nomesDesenhados } from './folhas.js';
import { nomesDe } from './sobDemanda.js';

const IGUAIS = { // ataques que usam a pose de outro
  golem: { tremor: 'golpe' }, lich: { cruz: 'linhas' }, reflexo: { cruzado: 'estilhacos' }, urso: { muro: 'patada', rugido: 'teto' }, serpente: { cruz: 'travessia' },
  gigante: { caminhada: 'pisao', eco: 'onda' }, dragao: { vendaval: 'chuva', cruz: 'rasante' },
  verme: { salva: 'cuspe' }, tita: { socos: 'punho' }, fenix: { cruz: 'rasante2' }, colosso: { cravos: 'rebites', serao: 'vapor' },
};

/** Nomes dos quadros de uma pose, ou null se o chefe não a tem. */
export function nomesDaPose(id, pose) {
  const familia = familiaDe(`${id}_`);
  if (!FAMILIAS[familia]) return null;
  const [ataque, ...resto] = pose.split('_');
  const inicio = `${id}_${[IGUAIS[id]?.[ataque] ?? ataque, ...resto].join('_')}_`;
  const achados = (nomesDe(familia) ?? nomesDesenhados(familia)).filter((n) => n.startsWith(inicio) && /^\d+$/.test(n.slice(inicio.length)));
  return achados.length ? achados : null;
}
