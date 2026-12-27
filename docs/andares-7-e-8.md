# Andares 7 e 8 das Geleiras: desenho final

> **Nota de 26/12/2026:** este é o desenho de antes da construção. Alguns números mudaram depois dos testes (vida dos chefes, Filhote, Cultista, prêmio dos truques e Ruptura de nível 4). Os de agora estão em `src/dados/` e no `GDD.md`.

**Marcas:** [C] li no código. [S] simulei. [A] é aposta, a medir com o robô.
Este arquivo manda. Onde ele não falar, valem `proposta-7.md`, `proposta-8.md`, `proposta-ritmo.md` e `levantamento.md`. Onde o código discordar, o código manda.

# 1. Crítica curta: o que mudou e por quê
| Problema nas propostas | Decisão |
|---|---|
| **Quatro chefes seguidos com o mesmo truque**, "leve ele até tal lugar": bloco, ilha, buraco, gelo do sopro | O Dragão ganha outro: **você** volta patinando pelo gelo dele e o derruba com a Disparada |
| **O Rei era a Serpente de botas:** 1, 2 e 3 Pisões por fase, como os 1, 2 e 3 Mergulhos dela | Fase 2 vira a **Caminhada**. Fase 3 vira a **Onda dupla**, em que você gira em volta do buraco |
| **Dar a volta no Escudeiro não rendia:** 4,6 s contra 5,4 s de frente [S] | Costas levam **+50%** e ele vira mais devagar: 2,9 s contra 3,9 s. Só de frente ele tem 66 de vida; só pelas costas, 17 |
| **Slime Glacial como massa pela terceira vez** | No 7 a massa é o **Goblin**: exército, mais rápido, e deixa as rodas de gelo limpas. O Slime volta no 8, onde a placa faz falta |
| **Lobo em todos os andares** | Fora do 7 |
| **Bloco do Arremessador fica no chão 5 s** e atrapalha a roda | O bloco se parte. Buraco no chão é coisa só do Rei |
| **Cura de 5% por segundo** devolvia 1% a 4% do dano: ninguém ia notar | Vira tudo ou nada: ou ele termina e os quatro se curam, ou você o derruba e os quatro congelam |
| **Faixa que cruza a tela** cinco vezes no 8, duas dentro da neve | A **Revoada** sai |
| **Marcas de comuns misturadas com as do chefe** | Arremessador, Filhote, Cultista e Lobo não lutam ao lado do guardião |
| Escudeiro também no 8, com casca e cura | Não entra no 8 |
| Flocos com um furo no meio pedem máscara, que é cara | O olho é um anel de vento no chão e flocos mais fracos |

- **O que já estava ótimo e fica:** escudo que gasta em vez de anular, rodas de gelo, fileira, muralha, abrigo da Onda, o sopro que vira gelo, o Ritual, o Olho da Nevasca, o bloco que trinca, a cena de Setsu.
- **As pernas em cada andar:** no 5 seguem o trilho; no 6 vão de ilha em ilha; no **7 giram em volta**; no **8 chamam o sopro e voltam por cima dele**.

# 2. Andar 7: Forte dos Gigantes
**Em uma frase:** nada aqui se enfrenta de frente. Você dá a volta no escudo, na muralha e nos buracos do Rei.

## 2.1 Chão `gelo: 'fossos'`
- Mapa de 1024 px em vagas de 256. Uma roda de gelo em cada vaga onde `(i + j)` é par: 8 rodas de raio 88 (no meio do gelo) e 56 px de largura.
- Canais retos de 44 px ligam cada roda às quatro vizinhas da diagonal. A regra exata está em `a7/chao7.mjs`.
- Você nasce no centro de uma roda: `ox = x - 128`, `oy = y - 128`. O gelo começa a 60 px para qualquer lado.
- Cobre 32%. Girando nele, você fica 100% do tempo no gelo e a Disparada acende em 0,6 a 1,2 s [S]. Sem Slime, não há placas.

## 2.2 Escudeiro
```js
escudeiro: { nome: 'Escudeiro', artigo: 'um', maximo: 14, vida: 26, velocidade: 36, dano: 12, energia: 3, raio: 11, firmeza: 0.5, ritmo: 8, sobe: 9,
  broquel: { vida: 40, cobre: 1.047, giro: 0.785, costas: 0.5, quebrado: 1.5, fragil: 0.25 },
  avanco: { alcance: 120, preparo: 0.7, faixa: [100, 30], distancia: 84, velocidade: 210, baixa: 1.2, descanso: 3.5, juntos: 2 } }
```

**O escudo é uma segunda barra que só existe na frente**, 60 graus para cada lado (`cobre`, em radianos). Cresce com a vida dele.
1. Golpe que vem da frente gasta o escudo. **O que sobra passa** para a vida.
2. Golpe que vem de fora da frente, com o escudo inteiro, fere **50% mais**.
3. Passa direto, sem bônus: golpe com origem a menos de 14 px do corpo (fogo, veneno) e dano `repetido`.
4. Congelar, queimar, molhar, empurrar e efeitos ao acertar funcionam sempre. O dano no escudo conta para o poder.
5. O escudo aponta para quem ele persegue e vira 45 graus por segundo. Preso ou congelado, não vira. Se persegue um aliado seu, as costas ficam para você.

**Comportamento**
- Marcha para o alvo. A até 120 px e de frente, avisa 0,7 s com faixa rosa e avança 84 px. No máximo 2 avanços ao mesmo tempo.
- **Guarda baixa:** 1,2 s depois do avanço com o escudo no chão, sem proteger nada.
- **Quebrado:** cai sentado 1,5 s levando +25%. Levanta sem escudo, sem avanço e sem bônus nas costas.
- **Disparada de frente** gasta uma faísca, quebra o escudo e não fere você. De outro lado, derruba como sempre.
- **Elite, o Capitão:** vida e escudo ×6; ao quebrar, 2 s caído com +35%.

**Na tela:** escudo é imagem à parte, a 12 px do corpo, inteiro, rachado (66%) e em pedaços (33%). Golpe segurado: faísca na borda, batida seca e **número cinza (0xaab4c4)**. Costas: corte branco curto e número normal. No máximo 6 faíscas e 2 sons por décimo de segundo.

## 2.3 Arremessador
```js
arremessador: { nome: 'Arremessador', artigo: 'um', maximo: 4, vida: 30, velocidade: 30, dano: 13, energia: 4, raio: 11, firmeza: 0.4, ritmo: 7, sobe: 9,
  arremesso: { distancia: 170, ergue: 0.5, adianta: 0.35, raio: 26, aviso: 1, parte: 0.4, descanso: 4.2, juntos: 2, cala: 60, triangulo: 30 } }
```
- Fica a 170 px. Pose de 0,5 s, e então a marca rosa nasce onde você estará em 0,35 s, com 1,0 s de aviso. O bloco voa em arco, com sombra que cresce.
- Quem está embaixo: você leva 13; comuns perdem 40%; **escudos quebram**. O bloco vira lascas.
- No máximo 2 marcas ao mesmo tempo, fora da muralha. A menos de 60 px de você ele não lança e recua.
- **Elite:** três marcas em triângulo, a 30 px do centro.

## 2.4 Linha do tempo
```js
{
  id: 'forte', nome: 'Forte dos Gigantes', texto: 'Os degraus daqui foram feitos para pernas maiores que as suas',
  massa: 'goblin', chefe: 'gigante', gelo: 'fossos', eventos: ['lua', 'tempestade', 'fendas'], elites: [98, 266],
  formacoes: [{ em: 88, tipo: 'cerco' }],
  horda: [[0, 0.9], [20, 0.7], [42, 1.2], [65, 0.75], [84, 1.3], [110, 0.75], [126, 1.3], [146, 0.9], [160, 1.25], [246, 1.45], [264, 1.3], [280, 0.4], [300, 1]],
  inimigos: { goblin: { peso: 2 }, orc: { peso: 0.9 }, escudeiro: { peso: 1.7, entra: 0.7 }, arremessador: { peso: 0.45, entra: 1.4, luta: false } },
  momentos: [
    { em: 4, tipo: 'veio', forma: 'trilho' },
    { em: 20, tipo: 'solo', id: 'escudeiro', faixa: true },
    { em: 65, tipo: 'solo', id: 'arremessador', faixa: true },
    { em: 84, tipo: 'veio', forma: 'trilho' },
    { em: 110, tipo: 'fileira', quantos: 9 },
    { em: 146, tipo: 'passos', vezes: 2, intervalo: 6 },
    { em: 242, tipo: 'veio', forma: 'trilho' },
    { em: 246, tipo: 'muralha', quantos: 4, dura: 16 },
    { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
  ],
}
```
Goblin vem em três: 2 de peso são 66% dos corpos. Surgimento médio 1,07 (1,10 no 5 e no 6). Vida média 22,7 com meio escudo [S].

**Em ordem:** cristais em arco sobre a roda (0:04); **um** Escudeiro, com vida ×2,2 e pouca horda (0:20); santuário (0:45); **um** Arremessador (1:05); cerco de Goblins (1:28) e elite (1:38); **Fileira** (1:50); Altar e respiro (2:15); **Passos do Rei** (2:26); evento (3:00 a 4:00); **Muralha** (4:06) e elite (4:26); quietude, com um passo distante que treme o chão a cada 3 s (4:40); Rei (5:00). Santuário, Altar, evento e guardião vêm do motor, não dos `momentos`.

**Fileira (1:50).** Nove Escudeiros ombro a ombro cruzam a tela a 46 px/s, da esquerda ou da direita: `pontosDaFormacao('parede', x, y, 9, sorte, 0)`, vão de 109 px [S].
- Marcham 12 s em linha reta **sem se virar e sem avançar**. Passou pelo vão: nove costas abertas. Ignora o limite de 14.

**Passos do Rei (2:26).** Sete pisadas cruzam a tela, a do meio em você.
- Raio 34, 58 px entre elas, 20 px para cada lado, uma a cada 0,35 s, aviso de 1,1 s, dano 12. Comuns perdem 60% e escudos quebram.
- A 2ª, a 4ª e a 6ª deixam crateras por 12 s. A segunda passagem vem de outro rumo.

**Muralha (4:06).** Parede **sempre em pé na tela** (de cima para baixo), 560 px, a 130 px de você, do lado para onde o corpo olha.
- `Barreiras.segmento` com largura 24, `vaos: [150, 410]`, `meia: 34`. Sobe em 1,5 s, em azul, sem ferir. Dura 16 s.
- Atrás dela, 4 Arremessadores a 80 px. Lançam por cima, um a cada 0,35 s, e descansam 3 s. Aqui valem 4 marcas.
- Ignora o limite de 4 vivos. Quando a parede desce, quem sobrou vira Arremessador comum.

# 3. Rei Gigante, o Peso do Inverno
```js
gigante: { nome: 'Rei Gigante', titulo: 'o Peso do Inverno', artigo: 'o', classe: 'Gigante', chefe: true,
  fala: 'A muralha não protege o Rei de você. Protege você dele',
  vida: 70000, velocidade: 38, dano: 14, energia: 100, raio: 30, firmeza: 1, ritmo: 6, descanso: 1.3, sobe: 34, poseLivre: 'pisao',
  ataques: [{ id: 'pisao' }, { id: 'onda' }, { id: 'varrida' }, { id: 'pedra' }, { id: 'caminhada', vida: 0.6 }, { id: 'eco', ciclo: 1 }],
  abertura: ['pisao', 'onda', 'pisao'],
  cratera: { raio: 22, maximo: 6, dura: 40, entre: 62 },
  pisao: { aviso: 1.05, raio: 40, dano: 17, horda: 0.6, afunda: 50 },
  onda: { aviso: 1.2, perto: 130, longe: 100, desvio: [0.4, 1.2], r0: 30, velocidade: 140, alcance: 280, espessura: 16, brecha: 0.284, dano: 15, horda: 0.35, dupla: { vida: 0.25, depois: 1.9, giro: [1.2, 1.8] } },
  varrida: { aviso: 1, ate: 110, raio: 105, abertura: 1, dano: 15, horda: 0.5 },
  pedra: { aviso: 1, desde: 90, largura: 48, distancia: 420, velocidade: 320, dano: 16, horda: 0.7 },
  caminhada: { aviso: 1.1, pisadas: 5, passo: 58, lado: 16, raio: 36, cada: 0.35, dano: 14, horda: 0.6, abre: [1, 3], pula: 40 },
  eco: { aviso: 1.1, raio: 36, intervalo: 0.15, minimo: 2, dano: 13, horda: 0.4 },
  tombo: 'atolado', atolado: { tempo: 2.4, fragil: 0.35, cabeca: [40, -30] },
  pressa: { vida: 0.25, descanso: 0.65 } }
```
Base `Fera`. Chega do teto. **Durante todo aviso o corpo dele não fere** (`e.manso`): sem isso a Varrida cai para 90% de saída [S].

**Cratera:** buraco com borda de gelo em pé, desenhado por `Barreiras`. Segura você, a horda e a pedra. A esquiva e o Rei passam por cima.
- Nasce mesmo com você em cima: a borda empurra você para fora, como já faz `segurarVoce`. Sem isso a abertura quebraria.
- No máximo 6; a mais velha se fecha. Duas ficam sempre a 62 px ou mais. Se não couber, não nasce. A que serve de abrigo não some durante a Onda (`manter`).

| Ataque | Quando | O que é | Saída |
|---|---|---|---|
| **Pisão** | sempre | Um passo gigante até onde você está. Fere 17 e **abre uma cratera** | 45 px para qualquer lado |
| **Onda** | cratera a até 130 px de você | Ele dá um passo e bate a 100 px dela, quase do lado oposto ao seu. Anel inteiro, com a brecha azul passando pela cratera | atrás do buraco aceso em azul |
| **Varrida** | você a até 110 px | Leque de 105 px | sair, ou ir para trás dele |
| **Pedra que rola** | você além de 90 px | Pedaço da muralha em linha. A faixa **para na primeira cratera**, que fica tapada | lado, ou atrás de um buraco |
| **Caminhada** | até 60% | Cinco pisadas em linha, a do meio em você. A 2ª e a 4ª abrem buracos | qualquer lado |
| **Eco** (`ciclo: 1`) | 2 crateras ou mais | Cada buraco cospe gelo, do mais perto ao mais longe dele | sair de perto delas |

**O truque: fazê-lo pisar no próprio buraco.** Se o centro do Pisão, ou da **pisada do meio** da Caminhada, cai a até 50 px do centro de uma cratera que já existia, o pé afunda: 2,4 s preso, +35% de dano. A cratera se gasta. O golpe ainda fere quem ficou embaixo.
- **As outras pisadas da Caminhada não afundam:** a que cairia a até 40 px de um buraco é pulada, sem marca. Ele olha onde pisa, menos quando mira em você. Se todas valessem, cairia por acaso em 64% das vezes com 3 buracos [S].
- Afundar encerra a sequência e apaga as marcas que faltavam.
- **A tela ensina:** a abertura abre o buraco, manda você para trás dele e mira ao lado dele. Quem ficou no abrigo ganha a primeira queda em 93% a 99% das vezes; quem passeia, em 22% a 29% [S]. A cratera que vai prender o pé brilha em azul e racha durante o aviso.

**Fases**
1. **100 a 60%.** Abertura fixa, depois sorteio.
2. **60 a 25%.** A coroa racha. Entra a Caminhada: a arena se enche de buracos.
3. **Abaixo de 25%.** A coroa cai. **Onda dupla:** a segunda começa a avisar 1,9 s depois do começo da primeira, de um ponto girado 1,2 a 1,8 rad em volta do mesmo buraco. Você gira em volta dele. Descanso ×0,65.

# 4. Andar 8: Ninho do Dragão
**Em uma frase:** eles sabem soprar gelo, mas só você sabe correr nele.

## 4.1 Chão e a regra do sopro
`gelo: null`. Neve firme, mais as placas do Slime Glacial.

**Uma regra só, para o Filhote, a sombra e o Dragão:**
1. O sopro **fere** você na marca rosa.
2. Tira a casca e **congela os comuns** da marca por 2 s (3 s no do Dragão), com estilhaço de 12% da vida. Elites, não.
3. **Vira gelo** no chão.
4. Quem está congelado pelo sopro se parte quando você passa com a Disparada, **sem gastar faísca**.
5. Quem soprou **não se firma no próprio gelo**: o Filhote cai sentado, o Dragão fica preso no lugar.

`Chao` ganha 8 estradas (molde de `porPista`) e 1 leque. **Não use as 2 pistas de hoje:** são da peça Manto de Nevisco [C]. Esse gelo tem geada clara na borda e riscos no sentido do sopro.

## 4.2 Filhote
```js
filhote: { nome: 'Filhote', artigo: 'um', voa: true, maximo: 8, vida: 24, velocidade: 58, dano: 8, energia: 2, raio: 9, firmeza: 0.1, ritmo: 12, sobe: 12,
  sopro: { distancia: 75, adianta: 0.25, aviso: 0.8, ativo: 0.25, raio: 95, abertura: 0.36, dano: 10, sobra: 40, largura: 40, estrada: 5, cansa: 2, fragil: 0.25, descanso: 3.5, juntos: 2,
    crescido: { raio: 125, vezes: 2, entre: 0.75, cansa: 2.5 } } }
```
- Voa até 75 px e circula. Para, a barriga acende, mira onde você estará em 0,25 s e não gira mais.
- Sopra: a estrada de gelo tem 135 × 40 px, dele até você, por 5 s. Depois ele senta na neve 2 s, sem ferir quem encosta, levando +25%.
- Voltando pela estrada você chega nele em 0,9 a 1,5 s, com a Disparada acesa em 100% das vezes [S]. **Os 40 px além do cone não podem cair.**
- No máximo 2 cones ao mesmo tempo. **Elite, o Filhote Crescido:** sopra duas vezes, mirando de novo na segunda.

## 4.3 Cultista
```js
cultista: { nome: 'Cultista', artigo: 'um', maximo: 4, vida: 30, velocidade: 36, dano: 8, energia: 5, raio: 9, firmeza: 0.3, ritmo: 8, sobe: 8,
  rito: { distancia: 110, alcance: 130, roda: 90, ajoelha: 0.8, liga: 3, alvos: 4, cura: 0.4, curaElite: 0.15, gela: 2, descanso: 3.5, juntos: 2, elite: { alvos: 6, liga: 4 } } }
```
- Para a 110 px de você e nunca foge. A até 130 px, ajoelha: roda verde-água de 90 px, 0,8 s. Não é rosa, porque não fere.
- Liga até 4 comuns da roda com fios grossos, os mais feridos primeiro, por 3 s.
- **Terminou:** cada ligado recupera 40% da vida e ganha casca. Elite recupera 15%, uma vez na vida. Chefe, nunca.
- **Caiu com os fios acesos:** os ligados congelam 2 s.
- Um fio por alvo, 2 Cultistas ligando por vez. Dois sem parar devolvem no máximo 3% da vida que chega [S]: a cura nunca vira parede.
- Não crie prioridade de mira. Ajoelhado, ele fica parado 3,8 s ao alcance de quase todas as magias [C].

## 4.4 Linha do tempo
```js
{
  id: 'ninho', nome: 'Ninho do Dragão', texto: 'Entre os ovos há um bloco de gelo. Alguém dorme lá dentro',
  massa: 'slimeGlacial', chefe: 'dragao', gelo: null, eventos: ['nevasca'], nevasca: 'olho', convergencia: true, elites: [105, 262],
  formacoes: [{ em: 247, tipo: 'parede' }],
  horda: [[0, 0.8], [16, 1], [30, 0.7], [46, 1.2], [70, 0.7], [86, 1.3], [135, 0.7], [156, 1.15], [172, 1.15], [240, 1.5], [276, 0.35], [300, 1]],
  inimigos: { slimeGlacial: { peso: 6 }, filhote: { peso: 1.3, entra: 0.75, luta: false }, orc: { peso: 0.7, entra: 0.75 }, cultista: { peso: 0.4, entra: 1.45, luta: false }, lobo: { peso: 0.4, entra: 2.7, luta: false } },
  momentos: [
    { em: 0, tipo: 'ninho' },
    { em: 13, tipo: 'voo', fere: false },
    { em: 30, tipo: 'solo', id: 'filhote', faixa: true },
    { em: 70, tipo: 'solo', id: 'cultista', com: 5, faixa: true },
    { em: 140, tipo: 'ritual', dura: 14 },
    { em: 158, tipo: 'voo', vezes: 2, intervalo: 5.5 },
    { em: 243, tipo: 'voo', vezes: 3, intervalo: 4.5 },
    { em: 276, tipo: 'quietude', ninho: true },
  ],
}
```
Surgimento médio 1,05, vida média 18,3, mana 1,53: igual ao 6 [S].

**Em ordem:** você ao lado do ninho (0:00); **a sombra passa**, cobre a tela por 1,5 s e não fere: os comuns param e a música baixa (0:13); **um** Filhote (0:30); santuário (0:45); **um** Cultista com 5 Slimes já feridos em volta (1:10); horda cheia (1:26) e elite (1:45); Altar e respiro (2:15); **o Ritual** (2:20); **a sombra sopra**, duas vezes (2:38); **Nevasca** com olho (3:00 a 4:00); a sombra sopra mais três vezes (4:03) com a Parede (4:07), uma fila para atropelar nas estradas, e elite (4:22); quietude, em que o vento para e o ninho volta a aparecer (4:36); Dragão (5:00).

**O ninho.** Três ovos e o bloco azul no meio. Desenho fixo no mundo, 95 px acima de onde você nasce. Não segura ninguém; fica translúcido quando alguém passa por trás. Na quietude e na luta, se estiver a mais de 260 px, muda de lugar **fora da tela** e reaparece à sua frente.

**A sombra que sopra (2:38 e 4:03).** Faixa de 56 × 640 px por onde você está, aviso de 1,4 s, dano 12. Segue a regra do sopro: a faixa inteira vira estrada por 7 s.

**O Ritual (2:20).** Três Cultistas em roda, a 95 px de um Filhote Crescido que dorme, com o centro a 170 px de você, do lado para onde o corpo olha. Os três fios já estão acesos. Não conta nos limites.
- Ele dorme 14 s, não se move, não fere e pode levar dano. **Os três caíram antes:** ele acorda sentado, 5 s levando +35%. **Sobrou algum:** acorda inteiro, e quem sobrou segue na luta.

**A Nevasca com olho.** Só neste andar (`nevasca: 'olho'`). Roda de raio 120, nasce em você e deriva a 28 px/s; a cada 8 s mira em você com desvio de até 1 rad, então nunca se perde.
- Comum que entra nela **perde a casca**. Nada nela fere. Desenho: chão mais claro, borda azul e 12 riscos de vento girando. Sem máscara. Neste andar os flocos vão a 60% da força. Nas Ruínas nada muda.

# 5. Dragão Branco, a Guarda do Ninho
```js
dragao: { nome: 'Dragão Branco', titulo: 'a Guarda do Ninho', artigo: 'o', classe: 'Dragao', chefe: true,
  fala: 'Um dos ovos deste ninho não é dele. É o que ele mais guarda',
  vida: 105000, velocidade: 56, dano: 13, energia: 120, raio: 28, firmeza: 1, ritmo: 7, descanso: 1.2, distancia: 115, sobe: 30, poseLivre: 'sopro',
  ataques: [{ id: 'sopro' }, { id: 'rasante' }, { id: 'chuva' }, { id: 'vendaval' }, { id: 'cruz', ciclo: 1 }],
  abertura: ['sopro', 'absorvido'],
  sopro: { aviso: 1.1, raio: 210, abre: 2.094, fatias: 8, varre: 1.6, ativo: 0.24, dano: 16, prende: 3, leque: 8, volta: { vida: 0.35, pausa: 0.7 } },
  rasante: { aviso: 1.1, sobe: 0.6, largura: 60, corre: 380, velocidade: 560, pouso: 46, dano: 17, horda: 0.5, duplo: { vida: 0.65, depois: 0.9 } },
  chuva: { aviso: 1, raio: 22, quantidade: 8, intervalo: 0.1, perto: 60, longe: 140, dano: 13, horda: 0.4, crava: 0.9, volta: { vida: 0.65, quantas: 5, aviso: 1, largura: 14 } },
  vendaval: { aviso: 1.05, r0: 28, velocidade: 150, alcance: 250, espessura: 14, brecha: 0.55, intervalo: 0.9, giro: 0.9, dano: 13, sopra: 120 },
  cruz: { aviso: 1.1, intervalo: 0.9, dano: 15 },
  absorvido: { folga: 1.2, nevasca: { aviso: 2, rajadas: 3, intervalo: 1, ativo: 0.2, olho: 130, ate: 230, dano: 10, prende: 1.5 } },
  tombo: 'escorregado', escorregado: { tempo: 2.6, fragil: 0.35, cabeca: [46, -20] }, tromba: 40,
  pressa: { vida: 0.35, descanso: 0.65 } }
```
Base `Fera`. Pousa sobre o ninho, com círculo de raio 46 e 1,2 s. O corpo não fere durante os avisos.

## 5.1 O ritmo da luta: chão, depois céu
**Sopro → preso no próprio gelo por 8 s, com 1 a 3 golpes de chão → o gelo derrete → Rasante → Sopro.**
- **Com o leque no chão** ele não anda nem levanta voo: as patas escorregam no lugar. Escolhe entre Chuva, Vendaval e Olho, sem repetir o último. Encostar nele não fere.
- **Sem o leque** a ordem é fixa: primeiro Rasante, depois Sopro. Na segunda volta do mundo, a Rasante em cruz sorteia com a Rasante.
- Se você passar de 260 px dele por 1,5 s, ele arranca as garras, o leque some e ele vem de Rasante. Fugir não dá descanso.

## 5.2 O truque: você sabe andar no gelo, ele não
**Bata nele com a Disparada acesa enquanto o leque está no chão:** ele perde as patas, cai de queixo e fica **2,6 s caído, levando +35%**. O golpe que preparava some, o leque se parte, você não se fere e a Disparada apaga.
- Vale do fim da varrida até o leque sumir. Distância do centro: 40 px. Só uma queda por Sopro. Sem a Disparada acesa, encostar não faz nada.
- **Dá tempo [S], sem horda no caminho:** quem corre direto para ele pelo gelo chega aceso em 70% a 100% das vezes em 4 s e em 98% a 100% em 5 s. Quem antes patina de lado, em 96% a 100% em 7 s. Na fase 3, com ida e volta, em 68% a 100% em 7 s. Janela curta não serve: em 2,2 s só 1 em 3 conseguia.
- **A tela ensina:** o Filhote já ensinou o gesto. Na luta, as patas dele escorregam no lugar, e **quando a sua Disparada acende sobre o leque, um anel azul se fecha em volta dele**. O segundo golpe da luta é sempre o Olho, que chama você para perto dele, em cima do gelo. Na sala de testes sem evento, é a Chuva.

## 5.3 Ataques
| Ataque | O que é | Saída |
|---|---|---|
| **Sopro** | Varre 120 graus em 1,6 s, 8 fatias à vista desde o começo, que enchem em ordem. Congela os comuns por 3 s. Deixa o leque por 8 s | para o lado onde começou, ou para fora |
| **Rasante** | Sobe em 0,6 s e o bater de asas afasta a horda. Vem de fora da tela na sua direção e pousa onde você estava. **Não deixa gelo** | qualquer lado |
| **Chuva de escamas** | 8 escamas: uma em você, sete a 60 a 140 px. Ficam cravadas. Da fase 2 em diante, 5 voltam para ele em linha reta | vãos; depois, sair das linhas |
| **Vendaval** | Dois anéis; a brecha azul do segundo fica a 0,9 rad da primeira. O vento leva **só a horda** | duas brechas |
| **Olho da Nevasca** | O evento absorvido. Fora de 130 px dele, três rajadas, uma por segundo, e os comuns congelam | correr para perto dele |
| **Rasante em cruz** (`ciclo: 1`) | Passa direto e volta em ângulo reto | qualquer lado, duas vezes |

- **Intocável só fora da tela:** 1,7 s por Rasante, perto de 10% da luta. Limite para teste: 2,2 s seguidos.
- **O Olho** são três `anel` com `r0: 535, espessura: 800, brecha: 0, velocidade: 0`, aos 2, 3 e 4 s. O lado de fora fica rosa bem fraco, com a borda forte: peça um modo ao `Perigos`. Só é escolhido com você a até 230 px.
- `ATAQUES_DE_EVENTO.nevasca` avisa 0,8 s e serve às Ruínas: não mude. O Dragão tem o próprio `absorvido()`. Lua, Tempestade, Fendas e Degelo (sala de testes) usam o da base com `folga` 1,2.
- O Sopro são 8 `leque` com avisos crescentes. Peça um modo sem as bordas de dentro.

## 5.4 Fases e queda
1. **100 a 65%.** Aprendizado.
2. **65 a 35%, "O teto se foi".** Neva fraco. Rasante dupla: passa direto, mira de novo 0,9 s depois e pousa. As escamas voltam.
3. **Abaixo de 35%, "O bloco de gelo trincou".** O Sopro vai e volta, e os 8 s contam do fim da volta. Descanso ×0,65.

O bloco trinca a cada fase e solta mais luz.
**Queda:** câmera lenta por 1 s. Ele deita a cabeça e vira neve onde caiu. Os ovos ficam inteiros. Se o ninho estiver fora da tela, a nuvem de neve o descobre a 130 px da queda, do seu lado e longe da escadaria.

# 6. Setsu e o fim do bloco
**No cenário:** bloco de 44 × 56 px, azul claro, com um vulto encolhido, uma luz que pulsa e uma ponta de pano vermelho, o único vermelho do andar.
1. O bloco se parte 1,2 s depois da queda do Dragão, com luz e vapor. Faixa "A torre está quieta": "O bloco se abriu".
2. O ninho fica com o bloco aberto e vazio. Fonte, Baú e escadaria como sempre. O progresso é salvo na hora, como hoje.
3. **Cena própria** depois da escadaria, uma vez só, antes da Vitória: **`cenas/Acolhida.js`**, irmã de `Resgate.js`. Não use `Resgate` direto: ela lê dom e vida de quem já joga e promete escolha [C].
   - Dois segundos de gelo se abrindo. Depois Setsu dorme de lado, em posição encolhida, **rosto meio coberto pelo pano vermelho e pelo cobertor**. Assim a arte não decide nada do que o usuário ainda vai escolher. Kuri ao lado.
4. **Kuri e Setsu sem gênero. Nada diz que dá para jogar, nem quando.**

**O que se guarda:** `blocos.geleiras`, que já é gravado ao vencer o 8 [C]. É ele que a próxima entrega vai ler. A cena vista é a dica `bloco_setsu`, que precisa entrar na lista de `carregar`. **Não chame `libertar('setsu')`.**

**Recorde e passagem**
- O 6 passa direto ao 7 e a Vitória abre no 8: já sai sozinho [C]. Ela mostra só os 4 andares do bloco.
- `estado.blocoDesde`: segundo da subida em que o bloco começou. Grava em `trocarDeAndar` ao entrar no primeiro andar de um bloco. O recorde das Geleiras é `tempo - blocoDesde`. O das Ruínas não muda.
- Subida guardada antiga no 5 ou 6: use `conta.ruinasAos`; sem ele, não grave recorde desta vez.
- **Salvamentos:** carimbe `andares: 8` no ponto guardado. Sem carimbo, com `comeco` e `semFim`: no 7 ou 8 vira subida comum (`semFim = false`, `ordem` cortada em 6, `melhores` e `tempoDoBloco` zerados); do 9 em diante segue sem fim, com `ordem` cortada no andar atual.

# 7. Ritmo e força
| | Ficha | Começando no 5 | Vindo do 1 | Metade das lutas |
|---|---|---|---|---|
| **Rei** | 70.000 [A] | 101.500 | 337.000 | 35 a 50 s |
| **Dragão** | 105.000 [A] | 152.250 | 514.000 | 50 a 70 s |

Abaixo dos 75 e 120 mil da proposta porque o Dragão fica 10% da luta fora e os golpes novos ainda não foram medidos.

```js
// ritmo.js. Em vidaDoGuardiao, só no ramo que usa "alvo".
guardiaoNoAlto: { setimo: 1.25, oitavo: 1.5 }, // o oitavo vale dali em diante: o 9 vai a 637 mil, sempre subindo
```
- `corpoDoAndar` conta **metade do escudo** em `vidaInteira`.
- **Não mexa** em Fúria, `vidaDireta`, `danoDireto`, `danoAcima`, `corpo`, Lume, Brilho nem no teto por golpe. `MISTURA` fica em 4: com o Goblin no 7, a subida sem fim ganha variedade sem custo.
- Quem subiu do 1 vai achar o bloco mais fácil. **É de propósito:** a queixa do usuário era ficar fraco.
- **Ruptura de nível 4, do andar 7 em diante** [A]. Sem ela, quem vem do 1 passa 12 minutos sem escolher carta. `REGRA.maximo` vira 4 só com `andar >= 7`:

| Maré Alta | Estouro | Arremate | Insistência | Galope | Trinca | Anteparo | Sede |
|---|---|---|---|---|---|---|---|
| 37% | 22% | 58% | 100% | 6 s | 38% | 9 s | 5% |

  Quatro marcas de 5 px no HUD. Meça Maré Alta e Estouro na bancada antes de ligar. É a última coisa a construir.

# 8. Textos exatos
| Onde | Título | Texto |
|---|---|---|
| Faixa 0:20 | Escudeiro | O escudo só cobre a frente. Dê a volta |
| Faixa 1:05 | Arremessador | O bloco cai na marca. Leve a horda até ela |
| Faixa 1:50 | Fileira de escudos | Passe pelo vão e bata nas costas |
| Faixa 2:26 | Passos do Rei | Cada pisada abre um buraco. Saia da linha |
| Faixa 4:06 | A muralha sobe | Passe por um portão e pare os arremessadores |
| Rei, 60% | A coroa rachou | Ele vem andando na sua direção |
| Rei, 25% | A coroa caiu | Agora a onda vem duas vezes |
| Faixa 0:30 | Filhote | O sopro dele vira gelo. O gelo é seu |
| Faixa 1:10 | Cultista | Se ele termina, a horda se cura. Derrube antes |
| Faixa 2:20 | O Ritual | Derrube os três antes de o Filhote despertar |
| Faixa 2:38 | Uma sombra no alto | Atraia a horda para baixo dela |
| Nevasca, só no 8 | | No olho da nevasca, as cascas caem |
| Dragão, 65% | O teto se foi | Agora o céu inteiro é dele |
| Dragão, 35% | O bloco de gelo trincou | Alguém se mexeu lá dentro |
| Depois da queda | A torre está quieta | O bloco se abriu |

| Dica (uma vez) | Texto |
|---|---|
| `guarda`, primeira guarda baixa | Depois do avanço, o escudo dele cai. É a sua vez |
| `abrigo`, primeira Onda | Fique atrás do buraco aceso em azul |
| `buraco`, primeiro Pisão perto de cratera | Se ele pisar num buraco que já existe, o pé afunda |
| `filhote`, primeiro sopro | Volte por cima do sopro e atropele o Filhote |
| `fio`, primeiro fio | Corte o fio: se o Cultista cai, quem ele cura congela |
| `leque`, fim do primeiro Sopro | No gelo dele, o Dragão não se firma. Bata nele com o rastro azul aceso |
| `olho`, primeiro Olho | No olho não venta. Fique perto do Dragão |

| Cena de Setsu | Texto |
|---|---|
| Nome e linha de baixo | "Setsu" e "Quem dormia no gelo" |
| Painel 1 | A luz azul do pergaminho voltou a brilhar forte. No casaco de quem dormia há um nome bordado: Setsu. |
| Painel 2, rosto de Kuri | Achei um cobertor. Deixa comigo: ninguém dorme no gelo duas vezes. |
| Linha final e botão | "Setsu descansa com Kuri, longe do gelo." e "Seguir" |

| Onde, depois que o bloco cai | Texto |
|---|---|
| `Mapa.js:437` | Setsu descansa com Kuri |
| Vulto de Setsu em `Preparo`, `Skins` e `Arsenal` | Setsu descansa com Kuri. |
| Vitória, linha fria | Acima do ninho, o vento chega morno e cheira a ferro. |
| Vitória, tempo | "Geleiras em" ou "Melhor subida:" |
| Vitória, luzes | Setsu não conta mais: "três luzes" |
| Conquista do andar 6 | nome novo: "Passo firme no gelo". A do 8 fica |
| Fim, fontes novas | `gigantes`: "Golpes dos gigantes". `sopro`: "Sopro de gelo" |

Todos medem menos que o maior texto de hoje do mesmo tipo e passam na lista proibida [S]. A dica mais larga tem 318 px; a maior de hoje, 355.

# 9. Arte e som
- **Forte:** lajes enormes cinza-azuladas, neve nas juntas, pegadas do tamanho do herói. Fosso com o gelo escuro e a borda clara de sempre. Enfeites: banco e caneca gigantes, corrente grossa, porta caída, lança do tamanho de uma árvore.
- **Ninho:** neve cinza-azulada, galhos trançados, cascas, ossos grandes, escama cravada. Nada de vermelho além do pano.
- **Escudeiro:** baixo e largo, só os olhos acima do escudo, que é uma porta com dobradiças: 3 vistas e 3 estados. **Arremessador:** braços compridos, mochila de pedras.
- **Rei:** barba de gelo, coroa de ameias em imagem à parte (inteira, rachada, sem), **botas claras**, porque é nelas que se olha. 20% mais alto que o Urso. Poses: anda, pisão, onda, varrida, pedra, atolado, morte. Caminhada e Eco usam as de Pisão e Onda.
- **Cratera:** fundo escuro, lascas em pé. Azul quando abriga ou quando vai prender.
- **Muralha:** um desenho só, em pé, que se repete, com portões.
- **Filhote:** redondo, barriga que acende. **Cultista:** capuz de pele e máscara de casca de ovo.
- **Dragão:** branco com sombra azul-ardósia, chifres e asas azul-escuros; 100 × 70 px, 150 de asas. Poses: anda, patina no lugar, sopro (três ângulos), subida, rasante, sacode, caído, morte. Vendaval usa a de sacudir. Uma sombra de asas abertas serve ao andar e à luta.
- **Sons:** batida seca no escudo e tábua que parte; pedra arrancada e queda surda; passo pesado com poeira; gemido de gelo no pé preso; asas no alto; sopro que corre de um lado a outro; garra que raspa; fio que estala; gelo que trinca com eco. Nada de canto nem metal que vibra.

**Carregamento:** adote a seção 3 do `levantamento.md`: um Worker desenha à parte os 8 chefes e os inimigos das Geleiras, com os mesmos nomes na textura `'arte'`. É obrigatório: com 8 andares a folha estoura e o jogo não abre [S]. `Jogo.create` e `trocarDeAndar` garantem as famílias atrás do escuro. Todo quadro novo começa com o nome da família.

**Telas:** Treino com andares e chefes em 2 filas de 4, inimigos em 2 filas de 10, e um botão só, "Cena do andar", que chama a próxima cena da lista a cada clique. "Direto no 5" vale do 5 ao 8; Cardume e Sombra dizem "Precisa de gelo no chão." O número 8 do Mapa sobe para sair de trás dos pingentes.

# 10. Contratos para quem constrói
| Peça | O que muda |
|---|---|
| `gelo.js`, `chao.js` | desenho `fossos` e âncora. `porEstrada(x, y, x2, y2, largura, tempo)`, `porLeque(x, y, raio, angulo, meia, tempo)`, `partirLeque()`, `lequeEm(x, y)`. `postoEm` pergunta pelos dois. Cada fatia do leque só vira gelo depois de soprada |
| `Horda` | campos zerados em `criar`: `broquel`, `broquelMax`, `mira`, `soprado`, `ligado`, `curado`. **Não use `e.escudo`:** é a casca. Novas: `soprar(e, tempo)`, `curar(e, parte)`, `quebrarBroquel(e)`, `dispensar(ids)` |
| `Jogo.danificar` | depois de `valor`: aplica costas ou tira do broquel, e segue com o resto. `efetivo` conta os dois. Sem broquel, nada muda |
| `Disparada.atropelar` | broquel pela frente quebra em vez de derrubar; congelado com `soprado` não gasta faísca |
| Contato com chefe, em `Horda.avancar` | antes de ferir: `if (dist < e.raio + 12 && e.controle?.trombar?.()) continue`. Só o Dragão tem `trombar()` |
| `Barreiras` | `cratera(x, y, { raio, dura, entre, maximo })`; raio, duração e desenho por bloco |
| `Momentos` | `fileira`, `passos`, `muralha`, `ninho`, `voo`, `ritual`; `faixa` e `com` no `solo`. `passos` e a Caminhada usam a mesma função |
| `luta: false` no andar | com guardião em cena, não surge. Na chegada dele, `dispensar` tira os vivos desse tipo, sem prêmio. Elites ficam, mas só andam e encostam |
| `Nevasca` | lê `andar.nevasca` |
| `UMA_VEZ`, `IGUAIS`, `CLASSES`, `PEDACOS`, `Devorar`, `PISOS`, `ENFEITES_DO_ANDAR`, `LUGARES`, `DESVIO`, `OUTRAS_FONTES` | registrar tudo que é novo |
| Robô | anel parado (o Olho) conta como risco **durante o aviso**: hoje todo anel vale zero antes de disparar [C]. Não fugir de chefe manso. Não ensine os truques: ele mede o pior caso |

Cada inimigo novo tem módulo próprio em `src/entidades/` (`Escudos.js`, `Arremessos.js`, `Sopros.js`, `Ritos.js`), no molde de `Cantos.js` e `Alcateias.js`. Piscinas prontas: 26 escudos, 8 blocos no ar, 8 fios.

# 11. Justiça
Reação de 0,2 s, entrada a 1,4v, sem horda no caminho [S]. "Refeito" são as contas que refiz hoje, em `dra/dir/`.

| Golpe | Saída |
|---|---|
| Pisão, Varrida, Pedra, Eco, Passos do Rei, Avanço, 1 a 4 arremessos | 100%, também com 0,3 s |
| **Onda dupla** (refeito), a 81, 90 e 99 px/s | 100%. Mão simples, com 0,25 e 0,4 s: 100%. Parado leva em 88%; quem não gira leva em 100% |
| **Caminhada** (refeito), com 3 e 6 crateras | 100%, também com 0,3 s |
| Sopro, ida e volta, Rasante, dupla e em cruz | 100% |
| **Sopro, Vendaval e Chuva de perto** (refeito, 36 px em diante, porque agora ele chama você) | 100% a 81, 90 e 99 px/s |
| **Olho em três rajadas** (refeito) | 100% de quem só anda para perto dele. **Teste com essa mão:** a procura oficial descarta caminhos demais e acusa 84% por engano |
| Filhotes (1 a 3), Crescido, sombra que sopra | 100% |

Só vale com o corpo dos chefes manso durante os avisos e com o passo do Rei antes da Onda.

# 12. O que não fazer
- Projétil solto sem marca no chão: foi o que mais derrubou o robô [S].
- Mais de 2 marcas de comuns ao mesmo tempo, fora das cenas.
- Escudo que anula dano, cura de chefe, prioridade de mira para o Cultista.
- Gelo deixado pela Rasante: confunde a hora de trombar.
- Rosa em algo que não fere. Azul em algo que fere.
- Empurrar você com o Vendaval, usar máscara nos flocos ou deixar bloco do Arremessador como obstáculo.
- Mudar número dos andares 1 a 6, da Nevasca das Ruínas ou de `ATAQUES_DE_EVENTO`.
- Dizer gênero de Kuri ou Setsu, ou que Setsu já joga. Citar condição de peça Secreta.
- Criar objeto por quadro. Chamar busca da horda dentro de outra busca.

# 13. Se faltar tempo, cortar nesta ordem
1. Ruptura de nível 4.
2. Golpe próprio dos elites novos (viram só maiores e mais fortes).
3. Volta das escamas.
4. Neve fraca da fase 2.
5. Segunda passagem dos Passos do Rei.
6. O Ritual.

**Não cortar:** costas com +50%, rodas de gelo, fileira, muralha, abertura do Rei, passo antes da Onda, Onda dupla, regra do sopro, trombada no Dragão, Olho, bloco que trinca, cena de Setsu, Worker.

# 14. Testes que decidem
| Medida | Passa se |
|---|---|
| Saída de cada golpe da parte 11 | 99% ou mais |
| Andares 1 a 6 | idênticos, com a comparação de `proposta-ritmo.md` |
| Robô atento, do 5 ao 8 (120 partidas) | vence 45% a 65% |
| Do 5, chegar ao 7 | 72% a 87% |
| Metade das lutas: Rei e Dragão | 35 a 50 s e 50 a 70 s; nenhuma comum passa de 120 s |
| Mortes por um mesmo comum | no máximo um terço das do 7 e do 8 |
| Força no fim do 7 e do 8, vindo do 1 | 75% a 160% do andar 4 |
| Maior poder | até 45% do dano. Fonte `disparada`, até 20% |
| Rei com queda por acaso (robô) | até 35% dos Pisões |
| Dragão intocável | até 2,2 s seguidos |
| Fotos com 300 inimigos | dá para achar em 1 s: o escudo, a marca do Arremessador, a brecha da Onda, os fios, o cone, e os avisos sob a neve |
| Quadros por segundo com 300 inimigos, 14 escudos e 8 estradas | 60 |
| Abrir o jogo | no máximo o tempo de hoje; nenhuma trava acima de 50 ms na luta |

**Se o ritmo sair da faixa, mexa nesta ordem:** vida do Dragão (de 10 em 10 mil, até 150 mil), vida do Rei, descansos do Arremessador e do Filhote, curva `horda`.

**Três riscos**
1. **A Disparada render demais no 8**, com congelados que não gastam faísca. Acima de 20% do dano, eles passam a gastar uma faísca a cada dois.
2. **O truque do Dragão não ser descoberto.** Se o usuário não o achar em duas lutas, o anel azul passa a aparecer sempre que o leque estiver no chão.
3. **Escudo ilegível na multidão.** Se a foto falhar, baixe o limite de 14 para 10 antes de mexer em cor.

Simulações desta conferência: pasta temporária da sessão (`escudo.mjs`, `rei.mjs`, `rei_prova.mjs`, `caminhada.mjs`, `trombada.mjs`, `trombada3.mjs`, `trombada4.mjs`, `sopro_final.mjs`, `dados.mjs`, `textos.mjs`).
