# Efeitos com mais impacto: análise e propostas

Feito em 27/12/2026. **Nada no jogo mudou.** É um estudo do trailer de Vampire Survivors, uma comparação com o nosso jogo e uma lista de melhorias com fotos. Você escolhe; a construção só começa depois da Forja.

As imagens estão em `docs/propostas/impacto/`. Os arquivos `.gif` mostram o movimento, e impacto se julga em movimento.

---

## 1. O resumo

**O nosso jogo não perde por falta de efeito. Perde porque os melhores momentos não são vistos.**

1. **O chefe cai e ninguém vê.** As cartas do prêmio cobrem a tela menos de 0,2 segundo depois do último golpe. A queda dura mais de um segundo.
2. **A horda vira uma mancha branca.** Com três ou mais magias, cada golpe reacende o branco do inimigo. Todos juntos viram um borrão, sem rosto e sem cor.
3. **As magias desbotam quando a tela enche.** O contraste automático põe todas em metade da força. Ele resolveu o "não enxergo", mas tirou a cor bem na hora em que você está mais forte.
4. **A morte é tímida.** O corpo some no lugar em pontinhos, igual para todas as magias.
5. **Subir de nível não tem festa na luta.** A carta abre 0,03 segundo depois.

Os cinco têm conserto barato, e os cinco já têm protótipo.

---

## 2. O que o trailer mostra

Vi os três trailers da página da Steam, parando quadro a quadro nos momentos de luta. Os tempos abaixo são do vídeo. As imagens da página também foram olhadas.

### Trailer principal ("Refreshed Trailer", 1:00)

| Tempo | O que eu vi |
|---|---|
| 0:00 a 0:01 | Herói parado e grande na tela. Um jato de fogo, depois dois raios finos. Tudo sobre chão escuro e vazio |
| 0:02 a 0:04 | A câmera se afasta e mostra a horda inteira em volta, com vários ataques ao mesmo tempo |
| 0:04 a 0:05 | Uma explosão feita de bolas de fogo toma quase metade da altura da tela, e o fundo borra em círculo |
| 0:07 a 0:09 | Começo de partida: um chicote e uns dez morcegos. Tela quase vazia |
| **0:08,83 a 0:09,10** | **O golpe.** O arco branco nasce perto do herói e se abre em cerca de 0,1 s. Os três morcegos ficam **brancos um depois do outro**, na ordem do arco, por cerca de 0,1 s cada. Depois se desfazem em pedaços do próprio desenho, e a gema já está no chão antes de o corpo sumir |
| 0:09 a 0:11 | A horda fecha o cerco, um clarão, "Game over" |
| 0:16 a 0:18 | O chão está coberto de gemas azuis. Um raio desce e só quem foi atingido fica branco: de um a sete por vez. **O resto da horda continua com a cor normal** |
| 0:19,5 | A tela de nível cobre a luta |
| **0:20 a 0:23,6** | **O baú: quase quatro segundos.** Ele cai, abre, uma faixa de luz sobe com os prêmios correndo, há um clarão, moedas voam, e a faixa vira três. A tela pisca em amarelo |
| 0:24 a 0:25 | Muitos inimigos laranja, moedas, gemas e fogo juntos. É a cena mais difícil de ler |
| 0:26,5 a 0:27,2 | **Nível sem parar a luta:** uma coluna branca com asas desce no herói, com o nome do ganho em cima |
| 0:27,2 a 0:28,7 | O auge: círculos vermelhos e brancos ocupam uns dois terços da tela. O herói mal aparece |
| 0:34 a 0:39 | Faixas de luz com dezenas de itens subindo |
| 0:47 a 0:49 | Quatro jogadores. As áreas são **nuvens de pontos**: dá para ver os inimigos por dentro. Quem é atingido pisca em branco, os outros não |
| 0:50 a 0:53 | O chão vira uma galáxia que gira |

### Outros dois

- **Lançamento (1:02).** Aos 0:03 e 0:33 aparecem números de dano pequenos. Aos 0:36 e 0:38, dois cortes grandes, claros e rápidos. Aos 0:39, uma coluna de luz da altura da tela. Aos 0:54, duas colunas, com os inimigos em branco só onde elas tocam.
- **Acesso antecipado (0:30).** Aos 0:10 e 0:11 o baú solta fogos e três faixas. Aos 0:25, a horda enche a tela inteira.

### Onde a força aparece

| Fase | Tela |
|---|---|
| Começo | Um ataque, dez inimigos, muito chão vazio |
| Meio | Três ou quatro formas diferentes, chão coberto de gemas |
| Fim | A tela inteira se mexe, e o próprio cenário muda |

A diferença entre a primeira e a última cena é enorme. É isso que faz você sentir que cresceu.

### O que eu deduzi, sem ver direto

- Os inimigos parecem pequenos e escuros de propósito, para o branco e as magias saltarem.
- O baú demora porque a espera é parte do prêmio. Uma reportagem conta que quem criou o jogo trouxe isso da experiência com jogos de aposta.
- Não vi tremor claro de tela durante a luta. O balanço forte do trailer é da montagem do vídeo.
- **Não vi a chegada nem a queda de um chefe** com clareza em nenhum dos três. Sobre chefes, a proposta é nossa.

### O que outros criadores dizem

Procurei textos sobre leitura em jogos de ação. Quem dirige a arte de *Kill Knight* diz que efeito demais, silhueta confusa e pouco contraste quebram a concentração. Na equipe de *Saros*, alguém avisou que os tiros estavam lindos, mas ninguém enxergava nada. Li o resumo da busca, não as reportagens inteiras.

---

## 3. O nosso jogo ao lado

Fotografei as 10 magias, as 45 fusões, hordas de 240, um chefe, o nível e o baú numa cópia separada. Veja `hoje-dez-magias.png`, `hoje-fusoes-1.png`, `hoje-fusoes-2.png` e `hoje-forca-crescendo.png`.

| Ponto | Quem está melhor | Por quê |
|---|---|---|
| Desenho das magias | **Nós** | Cada uma tem forma própria. Fúria Rubra, Arco-Íris, Eclipse e Rio Circular são mais bonitas do que o que vi no trailer |
| Marca no chão e clarão por elemento | **Nós** | Queimado, geada e rachadura contam o que aconteceu ali. Não vi isso lá |
| Aviso de perigo | **Nós** | O rosa separa o que fere. No auge do trailer, eu não saberia dizer |
| Fusão | **Nós** | A nossa tem cena própria, com os dois elementos se chocando |
| Tela cheia | **Empate** | Lá tem mais cor e menos leitura. Aqui tem mais leitura e menos cor |
| Piscar no golpe | **Eles** | Lá o branco é um golpe por vez. Aqui ele não para e vira mancha |
| Morte | **Eles** | Lá o corpo estala e deixa a gema no mesmo instante. Aqui ele some devagar |
| Mana no chão | **Eles** | Lá as gemas viram um tapete e mostram quanto você já fez |
| Baú | **Eles** | Lá são quatro segundos de festa. Aqui, um anel e já a escolha |
| Nível | **Eles** | Lá há uma coluna de luz na luta. Aqui a carta tampa |
| Sensação de crescer | **Eles** | Lá o fim não se parece com o começo. Aqui o contraste apaga parte disso |
| Queda do chefe | **Ninguém** | A nossa existe e é boa, mas fica escondida |

---

## 4. As cinco propostas com protótipo

Cada uma tem três versões. O código está em `docs/propostas/impacto/codigo/prototipos.js`.

### Proposta 1. O golpe que não vira mancha

`1-golpe.gif` e `1-golpe.png`

- **Problema:** o branco recomeça a cada acerto.
- **A (a que eu escolheria):** um branco curto por inimigo, com descanso de 0,3 s e no máximo 10 brancos juntos. Depois, a cor do elemento por cima, com o rosto à vista.
- **B:** o branco corre a partir de você, como uma onda.
- **C:** nunca branco, só a cor. É a mais calma e a de menor impacto.
- **Onde entra:** `Jogo.danificar` e `Horda.desenhar`, com os números em `src/dados/impacto.js`.
- **Tipo:** melhorar. **Esforço:** pequeno. **Risco de leitura:** nenhum, ela melhora.

### Proposta 2. Cada elemento mata do seu jeito

`2-morte.gif`, `2-morte.png` e `2-morte-por-elemento.png`

- **Problema:** toda morte é igual, e some sem estalo.
- **A:** o inimigo se parte em pedaços do próprio desenho.
- **B (a que eu escolheria):** fogo vira cinza, gelo quebra como vidro, raio racha ao meio, vento leva embora, sombra engole, luz sobe num fio, terra esmaga, água derrete, sangue vira gotas, tempo se apaga.
- **C:** o corpo se fecha num ponto e o cristal de mana salta dali.
- **Por que B:** mostra a sua build em cada abate, e isso é o diferencial do jogo. Não precisa de desenho novo, então serve para todo inimigo futuro.
- **Onde entra:** `Efeitos.queda`, um arquivo novo para os pedaços e uma tabela em `src/dados/impacto.js`. O monte de ossos do esqueleto continua como é.
- **Tipo:** refazer a morte dos comuns e elites. **Esforço:** médio. **Risco de leitura:** baixo. Tudo acaba em até 0,7 s, e acima de 14 mortes no mesmo instante fica só o estalo.

### Proposta 3. Magias vivas com a tela cheia

`3-magias-na-tela-cheia.png` (o mesmo instante, desenhado de quatro jeitos)

- **Problema:** o contraste automático lava as cores.
- **A:** o que é claro continua forte e o miolo fica leve. Bonito, **mas tampa os inimigos no gelo**. Não recomendo.
- **B (a que eu escolheria):** as magias passam **por baixo** da horda, com quase toda a cor. Você vê a magia e vê quem está dentro dela.
- **C:** igual à A, com a horda mais escura. Tem o mesmo defeito.
- **Onde entra:** `Contraste.desenhar` e `src/dados/contraste.js`.
- **Tipo:** melhorar. **Esforço:** pequeno. **Risco de leitura:** médio. Precisa do seu olho, porque foi você quem pediu o contraste. Pode entrar como um modo a mais, sem tirar o atual.

### Proposta 4. A queda do chefe

`4-queda-do-chefe.gif` e `4-queda-do-chefe.png`

- **Problema:** as cartas abrem por cima dele.
- **A:** só um respiro de 1,5 s, em câmera lenta. Quase de graça.
- **B (a que eu escolheria):** o tempo para, a tela escurece, o corpo racha em luz e estoura. Uma onda corre dali e leva a horda junto. Dura 1,75 s.
- **C:** uma coluna de luz desce e leva o chefe para cima. Dura 2,1 s. Combina com a torre, e pode ficar para os guardiões de fim de bloco.
- **Onde entra:** `Chefe.desabar`, `Mundo.vencerAndar` e a espera em `Jogo.abrirCartas`.
- **Cuidados:** você não pode levar dano durante a cena; uma tecla precisa pular; o prêmio já tem de estar salvo antes dela; o robô de testes não pode esperar.
- **Tipo:** melhorar (A) ou refazer (B e C). **Esforço:** pequeno (A) ou médio (B e C). **Risco de leitura:** nenhum, a luta já acabou.

### Proposta 5. Subir de nível

`5-subida-de-nivel.gif` e `5-subida-de-nivel.png`

- **Problema:** a carta aparece antes da alegria.
- **A (a que eu escolheria para todo nível):** uma coluna de luz de 0,45 s em você, e só então a carta.
- **B:** uma onda dourada que empurra a horda.
- **C:** coluna, onda e mana girando. Boa só para níveis marcantes, como o de escolher um caminho.
- **Onde entra:** `Jogo.abrirCartas`. Dois níveis juntos mostram a cena uma vez só.
- **Cuidado:** o empurrão da B e da C ajuda você na luta. Ou ele fica só no desenho, ou precisa ser medido com os robôs.
- **Tipo:** melhorar. **Esforço:** pequeno. **Risco de leitura:** baixo.

### Quanto pesa

Medido na cópia, com até 300 inimigos, quatro fusões e cerca de 240 mortes por segundo. São 516 quadros por linha, com as versões intercaladas.

| Ligado | Tempo médio por quadro | Quadros mais lentos (1 em 20) |
|---|---|---|
| Como é hoje | 6,4 ms | 8,2 ms |
| Golpe A | 6,5 ms | 8,7 ms |
| Golpe A e morte B | 7,0 ms | 9,2 ms |
| Golpe A, morte B e magias B | 7,2 ms | 9,1 ms |

Para 60 quadros por segundo, o limite é 16,7 ms. Há folga. Falta medir num computador mais fraco.

---

## 5. As outras propostas, sem protótipo ainda

### 6. Magias, uma por uma

Nenhuma precisa ser jogada fora. A ordem abaixo junta o que as fotos mostram e quanto cada magia aparece numa partida.

| Ordem | Magia | O que falta | Ideia | Tipo |
|---|---|---|---|---|
| 1 | **Séquito** (Sombra) | A adaga some na horda, e o soldado nasce quieto | O chão se abre num poço roxo e o soldado sobe dele. O golpe deixa três riscos | Refazer |
| 2 | **Guarda de Pedra** (Terra) | Rochas pequenas e cinza sobre chão cinza | Rochas maiores com veio claro. A que rola levanta o chão atrás dela | Refazer |
| 3 | **Passo Relâmpago** (Raio) | Só se vê o amarelo dos inimigos | Um corte claro de ponta a ponta, e depois o estouro nos alvos | Refazer |
| 4 | **Lança Carmesim** (Sangue) | Curta, some no meio | Ela atravessa a tela num risco e finca no fim | Melhorar |
| 5 | **Relógio Partido** (Tempo) | Bonito e fraco no instante do dano | O mostrador para, trinca e bate | Melhorar |
| 6 | **Sopro Gêmeo** (Vento) | As esferas parecem bolhas | Riscos de ar girando para dentro antes do estouro | Melhorar |
| 7 | **Lâmina Contida** (Gelo) | O corte é ótimo, falta o silêncio antes do estouro | 0,06 s de pausa quando o selo rompe | Melhorar |
| 8 | **Dança das Brasas**, **Aurora Crescente** e **Maré Viva** | Já são fortes | Só ganham com as propostas 1 a 3 | Manter |

**Onde entra:** cada uma tem um arquivo em `src/poderes/`, e o desenho fica em `src/arte/efeitosDe...`. **Custo na velocidade:** pequeno. **Risco:** médio. Uma por vez, com fotos.

### 7. Fusões e Rupturas

- **A estreia da fusão.** Depois da cena de fusão, ela entra na luta como outra qualquer. A primeira vez que ela age pode ser em câmera lenta, 30% maior. Entra em `Jogo.concluirFusao`.
- **Fusões mais apagadas nas fotos:** Exército de Ontem, Bosque Faminto, Martírio, Bando Noturno, Trovão Adiado, Fogo-Fátuo, Revoada Clara e Ferro Magnético. Eu começaria por **Exército de Ontem** e **Bosque Faminto**.
- **Fusões que já impressionam:** Rio Circular, Eclipse, Arco-Íris, Fúria Rubra, Trono de Espinhos, Boca do Vazio, Sentença Celeste e Coração de Magma. Não mexer.
- **A Ruptura quase não aparece na luta.** Ela custa muito para chegar e, fora o Estouro, você só vê cristais no ícone. A magia rompida pode ganhar rachaduras de luz na cor da Ruptura. Entra em `Efeitos.anim`, por um eco colorido como o do último nível.
- **Tipo:** melhorar. **Esforço:** médio. **Custo na velocidade:** pequeno, se o eco sumir com a tela cheia, como já faz hoje.

### 8. Mana

- Hoje o cristal some com um som e nada mais.
- Ideia: um risco curto atrás de quem voa até você, um brilho pequeno na chegada e um pulo na barra. Com muitos de uma vez, a chegada vira uma corrente.
- Os cristais continuam azuis e verdes, então ninguém confunde com perigo.
- **Onde entra:** `Energia.avancar` e `Energia.desenhar`. **Tipo:** melhorar. **Esforço:** pequeno. **Custo:** pequeno, com limite de 40 riscos.

### 9. Baú e recompensa

- Hoje são um anel, faíscas e a tela de escolha.
- Ideia: 1,2 s de cena. O selo trinca, a tampa salta, sobe uma luz **na cor da raridade** e as cartas saem dali viradas para baixo. Peça lendária ou melhor ganha um segundo a mais.
- Precisa poder pular com uma tecla.
- **Onde entra:** `Santuarios.romper` e `Cartas.distribuirPecas`. **Tipo:** refazer. **Esforço:** médio. **Risco de leitura:** nenhum, a luta está parada.

### 10. Chefes vivos

- A chegada já é boa: sombra no chão, queda e tremor. Falta o silêncio antes. Ideia: a horda recua e a tela escurece por meio segundo.
- Vários chefes ficam mais fortes com pouca vida, mas não achei um sinal comum a todos no corpo deles. Ideia: nessa hora o corpo racha e muda de cor.
- **Onde entra:** `Chefe.pousar` e `Chefe.avancar`. **Tipo:** melhorar. **Esforço:** médio. **Risco:** nada pode cobrir o rosa do aviso.

### 11. Sentir a força crescer

É a soma das outras, com três degraus a mais:

1. **Nível 3 da magia:** ela ganha uma borda clara.
2. **Nível 5:** o eco no chão, que já existe, fica visível também com a tela cheia.
3. **Muitas mortes seguidas:** o chão em volta de você acende devagar na cor da magia mais forte.

**Onde entra:** `Efeitos.anim` e o Frenesi. **Tipo:** melhorar. **Esforço:** médio. **Risco:** médio. Por isso vem por último, depois da proposta 3.

---

## 6. O que não vale copiar

- **Tampar a tela inteira.** No auge do trailer não dá para ver o herói. Aqui os chefes têm golpes para desviar.
- **Vermelho e rosa nas magias.** No nosso jogo, rosa é perigo, e vermelho vivo é o pano do herói.
- **Fundo psicodélico durante a luta.** Bonito no vídeo, ruim para jogar.
- **O baú que imita máquina de aposta.** Dá para ter festa sem suspense de sorteio.
- **Os borrões e giros de câmera.** São da montagem do trailer, não do jogo.
- **Inimigos sem detalhe.** Os nossos têm rosto e animação, e isso é uma qualidade.
- **Tremor o tempo todo.** Cansa, e o nosso limite atual está certo.

Também não se copia desenho, personagem, nome, som nem efeito. Só a ideia de como fazer sentir.

---

## 7. O plano, em partes que você testa

| Parte | O que entra | Tamanho | O que você responde |
|---|---|---|---|
| **1** | Golpe (1) e morte por elemento (2). **Construída e aprovada em 27/12/2026** | Média | Bater ficou gostoso? |
| **2** | Queda do chefe (4), **construída e aprovada em 27/12/2026**, e subida de nível (5), **construída e aprovada em 27/12/2026** | Média | Deu vontade de vencer outro? |
| **3** | Magias por baixo da horda (3), **construída em 27/12/2026 como o modo Vivo do contraste, que ficou como opção**, e mana (8) | Pequena | Você enxerga melhor ou pior? |
| **4** | Séquito, Guarda de Pedra e Passo Relâmpago, **refeitos e aprovados em 27/12/2026** | Grande | Ficaram fortes de ver? |
| **5** | Estreia da fusão e marca da Ruptura (7) | Média | Dá para notar a Ruptura na luta? |
| **6** | Baú (9) e chefes vivos (10) | Média | O prêmio ficou emocionante? |
| **7** | As outras magias e os degraus de força (6 e 11) | Grande | O fim da subida parece outro jogo? |

**Eu começaria pela parte 1**, porque bater e matar acontece centenas de vezes por minuto. Se quiser algo rápido de sentir, a queda do chefe é o melhor começo.

---

## 8. Limites deste estudo

- As fotos do nosso jogo são de lutas montadas, com você parado e sem levar dano. Numa partida real, o ritmo muda.
- A ordem das fusões vem de uma janela de 3 a 5 segundos no nível 3. Magias lentas ou escuras saem prejudicadas. Antes de refazer uma, vale vê-la numa partida inteira.
- Os protótipos são rascunhos: sem som novo e sem teste automático. O golpe, a morte e o nível não foram vistos com Nagi e Setsu.
- Só o Golem foi testado na queda. O Verme e o Titã da Forja são grandes e podem pedir ajuste.
- A Forja mexe em efeitos, chefes e cartas ao mesmo tempo. Os nomes de função acima devem ser conferidos quando ela entrar.

## 9. Para quem for construir

- `codigo/prototipos.js` embrulha as classes do jogo sem editar nenhuma. `codigo/estudio.js` monta as cenas e tira as fotos.
- Para usar: copie o jogo para outra pasta, ponha os dois em `ferramentas/`, sirva numa porta que não seja a 5180, abra com `?teste=1` e, no console:

```js
const E = await import('/ferramentas/estudio.js'); await E.preparar();
P.versao.golpe = 'A'; P.versao.morte = 'B'; P.versao.magias = 'B'; P.versao.chefe = 'B'; P.versao.nivel = 'A';
```

- **A parte 1 já está no jogo:** `src/sistemas/restos.js` (a morte), `Impacto.acender` (o golpe) e a tabela `FINS` em `src/dados/impacto.js`. Os trechos de golpe e morte de `prototipos.js` ficaram só como registro. Eles tinham um defeito: o Phaser recorta o lado errado de um desenho espelhado e sem margens. O jogo usa escala negativa e `caixaDe`.
- **Rastro e luz, escolhidos por você em 27/12/2026 entre seis amostras:** `rastro` em `src/arte/efeitosDePoder.js` desenha o risco das armas e `Golpe.riscar` o põe na cena. A luz fica em `src/sistemas/luz.js`, com as cores de cada andar em `src/dados/luz.js`. Andar novo precisa de uma linha em `LUZ_DO_ANDAR`. Evento novo precisa de uma em `LUZ_DO_EVENTO`: durante o evento a luz cede o lugar e toma a cor dele. Na queda do guardião o escuro sai de cima dos corpos. As amostras que ficaram de fora: Pancada, Clarão, Cores vivas e Cenário vivo.
- **As três magias refeitas:** a arte fica em `src/arte/efeitosDeMagias.js`. `Efeitos.corte` traça o corte reto do raio. `CONTRASTE.nitida` é a camada de formas finas e poucas, que o contraste não clareia: use com cuidado, porque o que está nela tampa a horda.
- **A subida de nível já está no jogo:** versão A em todo nível e C nos marcantes, sem o empurrão. `src/sistemas/celebracao.js`, com os números em `CELEBRACAO` (`src/dados/impacto.js`). `Jogo.abrirCartas` começa a coluna, e ela chama as cartas ao acabar. `Jogo.emCena` diz se alguma cena segura o mundo.
- **A queda do chefe já está no jogo:** `src/sistemas/desfecho.js`, com os números em `DESFECHO` (`src/dados/impacto.js`). `Chefe.cair` limpa o que era dele e entrega o corpo à cena, que chama `desabar` no estouro. Chefe novo ganha a cena sozinho: basta ter os quadros de `morte`. Enquanto ela dura, `Jogo.update` não chama `avancar`, então nenhuma regra anda. Quem chama `avancar` direto, como os robôs, não espera.
- A tinta `SCREEN` do Phaser 4 é o que clareia o inimigo sem apagar o rosto.
- A camada do contraste junta tudo que está entre as profundidades 11,7 e 17. Cena de chefe e de nível precisa ficar acima de 17.
- A função `folha` de `estudio.js` envia a foto para `/foto`, que só existia no servidor do estudo.
- Ao construir, atualizar `testes/impacto.test.js`: elemento novo precisa ter um fim na tabela da proposta 2.

## Fontes

- [Página de Vampire Survivors na Steam](https://store.steampowered.com/app/1794680/Vampire_Survivors/), com os três trailers
- [Kill Knight, no blog da Unity](https://unity.com/en/blog/how-playside-studios-built-kill-knight-visual-identity)
- [Saros e a leitura da tela, na Creative Bloq](https://www.creativebloq.com/3d/video-game-design/modern-games-have-a-readability-problem-saros-shows-how-to-fix-it)
- [O baú e os jogos de aposta, na Kotaku](https://kotaku.com/enter-the-gungeon-balatro-vampire-survivors-roguelikes-gambling-dodge-roll-cash-grab-2000690804)
