# Missões da Guilda

Parte da etapa 16, construída em 28/12/2026. Falta o teste no computador de quem joga.

## Como funciona

- A Guilda manda **três missões por subida**, num pergaminho: uma de fusão e duas de estilo.
- Cada uma vale **15 moedas**, pagas no fim da subida, mesmo que você caia. As porcentagens do bolso, dos pactos e da Provação não contam sobre elas.
- Depois da subida chegam outras três, nenhuma igual às que saíram. Uma subida com menos de 2 minutos e sem missão cumprida deixa o pergaminho como está: desistir logo não serve para trocar.
- Cumprida é cumprida: a missão continua valendo mesmo que a conta desça depois (uma fusão que some, por exemplo).
- São 30 ao todo, 15 de fusão e 15 de estilo. A lista está em `src/dados/missoes.js`, e uma nova é uma linha.

## Onde aparecem

| Lugar | O que mostra |
|---|---|
| Preparação | O botão Missões (G). Em foco, os três pedidos; aberto, o pergaminho grande |
| Luta | As três por 9 segundos no começo, no canto de baixo à direita, e um aviso quando uma sai. Se a torre está falando, o pergaminho espera |
| Pausa | Três casas ao lado do título, com o quanto falta. Enter abre o pergaminho |
| Fim | A linha Missões, em Esta subida, e as moedas, em O que fica com você |

O pergaminho é de papel, com rolos de bronze: nada de janela azul de videogame (seção 1.4 do GDD). O traço Chamado também dá missões curtas; por isso as daqui sempre dizem "da Guilda" ou aparecem no papel.

## Decisões pequenas

- **15 moedas**, o número da primeira ideia do GDD. As três juntas somam 45, perto de 10% do que rende uma vitória (460).
- Quem nunca viu o pergaminho começa com três das mais simples: ter 2 fusões, chegar ao Frenesi Lendário e aceitar um pacto.
- "Faça uma fusão que você nunca fez" sai do sorteio quando faltam menos de 10 fusões inéditas.
- Na sala de testes e nas medições não há missões. Uma subida guardada de antes delas segue sem nenhuma.

## Medidas

229 subidas de robôs com os quatro heróis, começando no andar 1 e no 9, de distraídos a atentos: 145 vitórias. Quantas vezes cada missão saiu, sem ninguém correr atrás dela:

- **De fusão:** as dez "com esta magia", de 41% a 60%; 2 com a mesma magia, 55%; antes de 5 minutos, 79%; 2 no nível máximo, 88%; 2 ao mesmo tempo, 93%.
- **De estilo:** 3 guardiões sem golpe deles, 39%; guardião em 15 segundos, 59%; 600 com o golpe, 66%; 120 em 3 segundos, 70%; 12 elites, 75%; 3 guardiões, 79%; 10.000 abates, 80%; 8 Despertares, 80%; 5.000 cristais, 82%; nível 45, 83%; Frenesi Lendário, 89%; 3 Baús Selados, 97%; um pacto, 100%.
- **O robô não mede:** a esquiva no último instante, porque ele foge antes; a fusão inédita, porque nada fica salvo nas medições; e usar a habilidade 10 vezes (26%), porque ele a guarda.

Em média, perto de duas das três saem por subida: umas 30 moedas. A primeira medida, com metas mais baixas, deu de 83% a 100% em quase todas as de estilo, e por isso elas subiram.

A conta roda uma vez por segundo e não pesa na luta.
