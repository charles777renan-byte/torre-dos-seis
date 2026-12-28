# Andar do Dia

Parte da etapa 16, construída em 28/12/2026. Falta o teste no computador de quem joga.

## Como funciona

- A data escolhe **um bloco, um herói e duas regras**: uma que aperta e uma que ajuda. As duas nunca mexem na mesma coisa.
- É uma subida de um bloco só. Depois do último guardião dele, ela acaba.
- **Os sorteios são os mesmos em toda tentativa:** cartas, trocas, banimentos, técnicas, traços, emblemas, relíquias, pactos, Bigorna, eventos, baús e fontes e a ordem dos monstros da horda. Quem faz as mesmas escolhas vê as mesmas mãos.
- A primeira vitória de cada dia rende **60 moedas**, além do que a subida já paga. Dá para tentar quantas vezes quiser.
- Perder um dia não custa nada: não há sequência de dias, e o prêmio é sempre o mesmo.
- Abre pelo início, acima de Seus recordes, depois do primeiro bloco vencido.

## Decisões pequenas

- **Só entram blocos abertos e heróis livres.** Ninguém sobe com quem ainda não soltou. O dia tentado fica congelado: abrir um bloco no meio da tarde não troca a partida de hoje.
- **O dia é o do relógio do computador** e vira à meia-noite. Uma subida que passa da meia-noite continua sendo do dia em que começou.
- **O herói vai com as peças dele no Arsenal** e com a habilidade escolhida na Preparação, se é ele que está lá. Senão, leva a que só ele tem.
- **As peças dos guardiões não seguem a data.** Se seguissem, um dia com uma Lendária no primeiro guardião daria para repetir até encher o Arsenal.
- **Também não se repetem** o lugar onde cada monstro surge e os críticos, que dependem de por onde você anda e de quando ataca.
- A Provação de Orin não vale nele: as regras do dia entram no lugar.
- De resto é uma subida como as outras: vale para recordes, conquistas, Vila e missões da Guilda, e pode ser guardada e continuada.

## As regras

A lista está em `src/dados/dia.js`, e uma nova é uma linha. As que apertam usam os campos das Provações ou dos pactos; as que ajudam, os dos pactos.

| Aperta | Ajuda |
|---|---|
| A horda tem 15% mais vida | Você causa 25% a mais de dano |
| A horda anda 12% mais rápido | Suas magias têm 30% a mais de área |
| Um elite surge a cada 60 s | Suas magias recarregam 20% mais rápido |
| Os eventos duram 90 s, e não 60 s | Os cristais de mana valem 40% a mais |
| Toda cura vale 30% a menos | Você tem 12% a mais de chance de crítico |
| Você tem 20 de vida a menos | O Despertar dura 5 s a mais |
| A esquiva demora 30% a mais para voltar | Os cristais vêm de 60% mais longe |
| Você recebe 10% a mais de dano | Você corre 12% mais rápido |
| | A esquiva volta 35% mais cedo |

## Medidas

- **Robô cuidadoso, com pares de regras**, os quatro heróis e os três blocos: 243 vitórias em 265 subidas. Cada regra ficou entre 81% e 97%, então nenhuma trava a partida. Foi antes de suavizar as duas regras abaixo.
- **Robô distraído, com uma regra de cada vez:** 730 subidas. "Toda cura vale metade" era dura demais: ele aguentava 7 min 31 s, contra 12 min 57 s sem regra. "Recebe 15% a mais de dano" ficava em 9 min. Viraram 30% e 10%, e na medida seguinte, com 548 subidas, deram 11 min 18 s e 11 min 37 s, contra 12 min 34 s sem regra.
- As diferenças entre as outras regras são menores que o erro da medida.
- **Dois anos de datas:** cada bloco, herói e regra aparece perto da sua parte justa.
- **No jogo de verdade:** duas tentativas seguidas mostraram as mesmas quatro mãos, a mesma troca, as mesmas relíquias, os mesmos pactos e os mesmos eventos.
