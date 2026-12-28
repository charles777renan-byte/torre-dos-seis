# Fusões Despertas

Parte 1 de 4 (10, 10, 10 e 15), construída em 28/12/2026. Falta o teste no computador de quem joga.

## Como funciona

- A fusão chega ao **nível 3** e a **prova** dela aparece numa faixa. Antes disso, nada conta.
- No instante em que desperta, a forma **cura 30% da vida e joga a horda para longe**.
- Uma barra dourada na borda do quadro da fusão mostra quanto falta. A Pausa e o Grimório mostram o número e o texto.
- Cumprida a prova, a fusão **desperta na hora** e fica assim até o fim da subida. O quadro dela ganha cantos dourados.
- Na próxima subida a prova começa de novo. O Grimório lembra para sempre quais já despertaram, e quantas vezes.
- Uma subida guardada volta com a forma e com o progresso da prova.
- Na sala de treino, clicar outra vez numa fusão no nível 3 a desperta sem prova.

## As dez primeiras

Cada um dos dez elementos aparece duas vezes.

| Fusão | Prova | Forma | O que muda |
|---|---|---|---|
| Tornado Flamejante | Tornado no tamanho máximo por 12 s, somando | **Coração do Incêndio** | Um funil só, azul, leva a horda no giro e cospe todos em chamas a cada 3 s |
| Choque Térmico | 5 congelados estourados num só giro | **Solstício** | Gelo e fogo batem juntos, um de cada lado, e trocam. O vapor fica no ar |
| Enguias de Raio | 8 filhotes vivos por 20 s, somando | **Leviatã** | Uma serpente enorme: o corpo todo fere e a mordida solta raios |
| Sentença Celeste | 3 elites derrubados pelos pilares | **Juízo Final** | Um pilar enorme caminha do mais forte ao próximo e termina em cruz. Parado, vêm dois |
| Boca do Vazio | Um buraco fechado com 20 mortos dentro | **Horizonte Final** | O buraco não fecha, segue a horda, engole quem está no fim e implode a cada 25 mortos |
| Golem Tumular | 450 abates com o mesmo golem de pé | **Rei dos Túmulos** | O golem é coroado, os socos erguem lápides, e ele se levanta logo depois de cair |
| Instante Zero | 20 inimigos presos de uma vez | **Hora Partida** | Ao soltar, o círculo se parte em três menores |
| Martírio | Perder e recuperar, somando, 100 de vida | **Cem Velas** | As lanças ficam fincadas e queimam. Com 12, todas voltam para você |
| Trono de Espinhos | 30 derrubados pelos espinhos sem sair do lugar | **Jardim do Rei** | Quando você sai, os espinhos ficam lutando por 9 s. Até dois jardins |
| Rio Circular | 20 inimigos dando meia volta no rio | **Dois Rios** | Um rio dourado corre ao contrário por fora. A cada 5 s os dois transbordam |

## Decisões pequenas

- **A forma continua sendo a mesma fusão.** Ruptura, herança dos caminhos, marca e União dos Seis valem como antes, e o dano soma no mesmo lugar.
- **Magia emprestada não faz prova.**
- **O que arremessa, arremessa para longe do herói.** No primeiro teste, o Coração do Incêndio cuspia parte da horda em cima dele.
- **O rosa segue só para o perigo.** Nenhuma forma usa essa cor.
- Os desenhos só são pintados quando a forma desperta, para não pesar na abertura.

## Medidas

**A força foi aumentada em 28/12/2026.** Na primeira versão os robôs venciam quase o mesmo com e sem a forma, e o prêmio da prova não se sentia. Dano por segundo da forma contra a fusão no nível 3:

| Forma | Horda, antes | Horda, agora | Chefe, antes | Chefe, agora | O que mais cresceu |
|---|---|---|---|---|---|
| Coração do Incêndio | 1,0× | 1,5× | 1,2× | 1,9× | O funil ficou 15% mais largo |
| Solstício | 1,2× | 1,4× | 1,0× | 1,9× | Nuvens 24% maiores |
| Leviatã | 1,5× | 1,7× | 1,5× | 2,2× | Corpo mais grosso, e o raio pula em 4 |
| Juízo Final | 2,2× | 2,2× | 1,3× | 1,9× | Volta mais cedo, anda mais rápido, cruz 24% maior |
| Horizonte Final | 1,6× | 2,0× | 1,4× | 2,3× | Engole quem tem menos de 25% da vida, e não 16% |
| Rei dos Túmulos | 1,6× | 1,7× | 1,3× | 1,7× | 7 lápides por soco, e não 5 |
| Hora Partida | 1,1× | 1,7× | 1,4× | 2,3× | Os três círculos menores cresceram 19% |
| Cem Velas | 1,7× | 1,7× | 1,4× | 1,6× | Cada vela queima 25% mais longe |
| Jardim do Rei | 1,0× | 1,2× | 1,3× | 2,0× | O trono também fura mais fundo, e o jardim dura 9 s |
| Dois Rios | 1,3× | 1,7× | 1,3× | 1,8× | O rio dourado fere quase como o de dentro |

A medida da horda tem um teto: os inimigos morrem antes de receber tudo. Na luta de verdade a diferença costuma ser maior.

Subidas inteiras feitas por robôs a partir do andar 5, com a fusão já no nível 3. O cuidadoso desvia bem; o distraído, não.

| Versão | Cuidadoso, com | Cuidadoso, sem | Distraído, com | Distraído, sem |
|---|---|---|---|---|
| Antes | 89 de 97 (92%) | 95 de 98 (97%) | 23 de 247 (9%) | 28 de 249 (11%) |
| Agora | 55 de 57 (96%) | 46 de 47 (98%) | 23 de 142 (16%) | 12 de 131 (9%) |

Quem joga com cuidado já vencia quase sempre, e continua igual. Quem apanha mais passa a vencer quase o dobro das vezes, e mesmo assim perde 5 de cada 6: os andares não ficaram fáceis. São poucas subidas, então parte da diferença ainda pode ser sorte. O Solstício e o Juízo Final ainda subiram um pouco depois desta última medida.

Em quantas subidas do robô cuidadoso a prova saiu, e o tempo do meio:

| Fusão | Cumpriu | Tempo |
|---|---|---|
| Tornado Flamejante | 18 de 18 | 10 min 34 s |
| Choque Térmico | 9 de 10 | 12 min 54 s |
| Enguias de Raio | 9 de 9 | 4 min 21 s |
| Sentença Celeste | 16 de 17 | 8 min 24 s |
| Boca do Vazio | 18 de 18 | 8 min 47 s |
| Golem Tumular | 10 de 10 | 2 min 53 s |
| Instante Zero | 10 de 10 | 4 min 14 s |
| Martírio | 5 de 10 | 11 min 32 s |
| Trono de Espinhos | 13 de 16 | 3 min 22 s |
| Rio Circular | 16 de 17 | 17 min 19 s |

O Martírio pede perder vida, e o cuidadoso quase não apanha. O distraído cumpriu 24 de 25.

Conta de cada quadro com 300 inimigos e três formas juntas: igual ou menor que a das fusões comuns. O desenho na tela só dá para conferir num computador com placa de vídeo.

## Para as próximas partes

Uma forma nova pede: a linha em `src/dados/despertas.js`, a classe em `src/despertas/`, o desenho em `src/arte/efeitosDespertos.js` e a chamada `this.provar(...)` na fusão. O teste `testes/despertas.test.js` confere o resto.
