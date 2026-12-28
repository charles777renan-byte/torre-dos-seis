# Fusões Despertas

Parte 1 de 4 (10, 10, 10 e 15), construída em 28/12/2026. Falta o teste no computador de quem joga.

## Como funciona

- A fusão chega ao **nível 3** e a **prova** dela aparece numa faixa. Antes disso, nada conta.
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
| Trono de Espinhos | 30 derrubados pelos espinhos sem sair do lugar | **Jardim do Rei** | Quando você sai, os espinhos ficam lutando por 7 s. Até dois jardins |
| Rio Circular | 20 inimigos dando meia volta no rio | **Dois Rios** | Um rio dourado corre ao contrário por fora. A cada 5 s os dois transbordam |

## Decisões pequenas

- **A forma continua sendo a mesma fusão.** Ruptura, herança dos caminhos, marca e União dos Seis valem como antes, e o dano soma no mesmo lugar.
- **Magia emprestada não faz prova.**
- **O que arremessa, arremessa para longe do herói.** No primeiro teste, o Coração do Incêndio cuspia parte da horda em cima dele.
- **O rosa segue só para o perigo.** Nenhuma forma usa essa cor.
- Os desenhos só são pintados quando a forma desperta, para não pesar na abertura.

## Medidas

Subidas inteiras feitas por robôs a partir do andar 5, com a fusão já no nível 3. O cuidadoso desvia bem; o distraído, não.

| Grupo | Vitórias com despertar | Vitórias sem |
|---|---|---|
| Cuidadoso, as dez | 89 de 97 | 95 de 98 |
| Distraído, as dez | 23 de 247 | 28 de 249 |
| Cuidadoso, cinco delas depois dos ajustes | 75 de 86 | 81 de 88 |
| Distraído, cinco delas depois dos ajustes | 21 de 246 | 20 de 246 |

Os ajustes foram no Coração do Incêndio, no Horizonte Final, no Dois Rios e nas provas da Sentença e do Trono. As diferenças que sobraram cabem na sorte, mas o sinal é de que a forma **não** facilita os andares: em quatro medidas, três saíram um pouco abaixo. Se no teste alguma parecer fraca, há folga para subir (`forca` em `src/dados/despertas.js`).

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

Dano num alvo parado, forma contra fusão no nível 3: de 0,95 a 2,2 vezes na horda e de 0,97 a 1,5 vez no chefe. Conta de cada quadro com 300 inimigos e três formas juntas: igual ou menor que a das fusões comuns. O desenho na tela só dá para conferir num computador com placa de vídeo.

## Para as próximas partes

Uma forma nova pede: a linha em `src/dados/despertas.js`, a classe em `src/despertas/`, o desenho em `src/arte/efeitosDespertos.js` e a chamada `this.provar(...)` na fusão. O teste `testes/despertas.test.js` confere o resto.
