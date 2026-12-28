# Etapa 13: a Forja e Rai

Pedido em 27/12/2026 ("Seguir para a Forja"). **Desenho aprovado em 27/12/2026. A parte 1 está no jogo e espera o seu teste (seção 10).**

Os números marcados com [A] são apostas, e serão medidos com os robôs antes de cada entrega.

## 1. Em uma frase

**O chão respira.** Nas Geleiras, o gelo mudou o seu jeito de andar. Na Forja, a lava sobe e desce, e o lugar seguro muda de lugar.

![Os quatro andares](propostas/forja-andares.png)

## 2. A maré de lava

| Momento | Dura | O que você vê |
|---|---|---|
| **Baixa** | 12 s | A lava fica no fundo. O chão mais escuro e rachado é o que ela cobre quando sobe |
| **Aviso** | 2,5 s | As rachaduras acendem, e um contorno rosa mostra até onde ela vai |
| **Cheia** | 7 s | A lava cobre tudo até o contorno |
| **Vazante** | 3 s | Ela desce, e o chão volta a servir |

- **Pisar na lava** tira 6 de vida a cada meio segundo [A]. A esquiva passa por cima sem queimar.
- **A horda também queima.** Cada cheia tira 35% da vida de quem ela pega. Os nascidos no fogo (Slime de Magma, Salamandra, Centelha e Cavaleiro de Cinza) não se importam.
- **Têmpera, o prêmio de quem chega perto:** andar colado à beira da lava acende três faíscas nos seus pés. Com as três acesas, você causa 20% a mais de dano por 5 s [A]. É a Disparada da Forja: quem aprende a usar o perigo fica mais forte.
- **Sempre dá tempo.** Medi o mapa desenhado: do pior lugar de cada andar, Setsu, que é a mais lenta, chega ao chão seco em pouco mais de 1 s, e o aviso dura 2,5 s. Nenhum ponto deixa alguém preso.
- **Sem confusão com o seu fogo:** a lava é vinho no meio e clara só na beira, e o chão é frio e arroxeado.

## 3. Os quatro andares

| Andar | Como você anda | O que a lava faz |
|---|---|---|
| **9. Minas** | **Leia o chão:** montinhos que tremem, trilhos que apitam | Poços pequenos. É onde você aprende a maré |
| **10. Rio de Lava** | **Atravesse na vazante:** os rios separam margens grandes | Dois rios que dobram de largura |
| **11. Oficina dos Autômatos** | **Use as esteiras:** elas levam você, a horda e os cristais | Não há maré. Canais retos se revezam: uns enchem, outros esvaziam |
| **12. Coração do Vulcão** | **Escolha a ilha:** na cheia, sobra só um terço do chão | A maré maior, com pontes de pedra entre as ilhas |

### Inimigos

![Os inimigos](propostas/forja-inimigos.png)

| Inimigo | O que faz | Como você tira proveito |
|---|---|---|
| **Kobold** (9, em trio) | Cava e surge perto de você. A marca aparece 0,8 s antes | A cheia expulsa quem está enterrado, tonto por 1,5 s |
| **Barril Vivo** (9) | Acende o pavio, corre e explode. Fere também a horda | O seu golpe corpo a corpo chuta o barril de volta |
| **Salamandra** (10) | Deixa um rastro de fogo por 3 s e fecha caminhos | Ela sempre anda em curva: corte por dentro |
| **Slime de Magma** (10) | Ao cair, divide-se em dois e queima o chão por 2 s | Derrube longe do seu caminho de fuga |
| **Autômato** (11) | Anda em linha reta e só vira em ângulo reto | Ande na diagonal e ele perde você |
| **Torreta** (11) | Parada, atira em cruz e depois em xis. O tiro também fere a horda | Fique entre as linhas e deixe a horda passar por elas |
| **Cavaleiro de Cinza** (12) | O escudo aguenta 6 acertos, fracos ou fortes. Quebrado, ele fica rápido e frágil | Magias que acertam muitas vezes abrem o escudo na hora |
| **Centelha** (12, em bando de 5) | Explode e acende as vizinhas | Uma só basta: a fila inteira estoura no meio da horda |

### Cenas marcadas

- **9:** um vagonete cruza a tela pelo trilho e atropela tudo; um trem comprido, com cristais; um cardume de montinhos que corre por baixo da terra.
- **10:** uma vazante longa, com cristais no leito seco do rio; uma fila de Salamandras que desenha uma cerca de fogo.
- **11:** a linha de montagem, que solta autômatos pela esteira até você quebrar a prensa; as luzes se apagam, e só as torretas brilham. Dali em diante você vê cabos que sobem para o andar de cima.
- **12:** a ponte que afunda atrás de você; uma ilha só, com a horda dos quatro lados.

### Evento novo: Erupção

Dura 60 s e favorece Fogo, Terra e Luz. Pedras caem em marcas no chão, e cada uma que cai vira **chão seguro** por 8 s, bem na hora em que a lava sobe mais do que o normal.

## 4. Os quatro chefes

![Os chefes](propostas/forja-chefes.png)

| Chefe | Como luta | A brecha |
|---|---|---|
| **Verme das Minas**, a Fome de Pedra | Uma rachadura segue você, para, e ele salta dali. Abre a boca e puxa a horda. Fecha o corpo num anel com uma saída | **Dê um barril para ele engolir.** Explode por dentro, e ele cai por 2,5 s levando 40% a mais |
| **Titã de Magma**, o Rio de Pé | Cresce em cinco tamanhos. Quanto maior, mais longe ele bate. No último, explode | **Bater forte o faz encolher.** Quando ele para e bebe a lava, a maré baixa e o peito fica aberto |
| **Colosso Sete**, a Obra sem Dono | Sete peças. A cada quinto da vida, cai aquela em que você mais bateu, e ela passa a atacar sozinha | **Você escolhe a ordem.** Dá para quebrar a peça solta ou viver com o ataque dela. No fim sobra o coração, correndo pelas esteiras |
| **Fênix Negra**, a que Não Termina | Rasante com onda de vento, chuva de penas marcadas, mergulho que deixa uma linha de fogo | **Caiu, virou ovo.** Você tem 10 s para quebrá-lo no meio da lava cheia. Se não der, ela volta uma vez, com 40% da vida |

Cada um pede uma coisa diferente: isca, força, escolha e pressa. Todo ataque avisa antes e tem rota segura sem a esquiva, como nos outros andares.

## 5. Rai

![Rai, o Ladino do Trovão](propostas/forja-rai.png)

**Aparência escolhida por você em 27/12/2026: A, Ladino do Trovão.** Cabelo preto em pontas varridas para trás, olhos dourados, sorriso de canto. Capa curta escura com forro mostarda, cachecol vermelho fino e duas adagas curvas com o fio aceso. As outras opções estão em `propostas/forja-rai-opcoes.png`.

- **Quem é:** consertava máquinas de fliperama no nosso mundo. Elétrico, falante e impaciente. A Forja o ligou aos cabos e fez dele a bateria que choca o ovo da Fênix.
- **Como luta:** o mais rápido dos seis (104), com pouca vida (90). Começa sempre com Raio. Luta com duas adagas curvas.
- **Como chega:** quando a Fênix cai de vez, os cabos se soltam, e uma cena curta mostra Rai na loja de Kuri. Dali em diante você o escolhe na Preparação.

**Dom, Embalo Elétrico:** a cada 300 px corridos, o golpe seguinte é crítico. Uma faísca nos pés mostra quando está pronto.

**Golpe, Par de Faíscas:** três estocadas rápidas à frente, a cada 1,3 s. Se a primeira for crítica, a faísca salta para mais dois inimigos.

| Grau | O que chega |
|---|---|
| 2 | Alcança mais longe |
| 3 | A faísca salta para mais um |
| 4 | Vem mais depressa |
| 5 | Cinco estocadas, e a última atravessa o alvo |

**Habilidade, Circuito Fechado (Espaço, 20 s):** por 4 s, ele corre mais e deixa um fio de luz no chão. **Se o fio se cruzar, tudo que ficou dentro da volta leva a descarga de uma vez.** Se não fechar, o fio estoura no fim, mais fraco. É a primeira habilidade em que você desenha o ataque com as pernas.

### As três peças

| Peça | Ganha | Preço | Épico | Lendário |
|---|---|---|---|---|
| **Cajado Para-Raios** | 1 estocada a mais, +10% no golpe | -8% de área | **Raio Chamado:** a cada 6 críticos do embalo, um raio cai no inimigo mais forte da tela | O raio deixa uma haste por 4 s, e a corrente passa entre ela e você |
| **Manto de Bobinas** | Despertar 2 s mais longo | -5 de vida | **Bobina Acesa:** Despertar ou vencer elite liga bobinas por 5 s, que descarregam nos quatro mais próximos (volta em 12 s) | Ao desligar, soltam um anel de choque |
| **Luvas de Cobre** | O embalo enche 20% antes | -1 banimento (some no Raro) | **Fio Solto:** a esquiva deixa um fio esticado por 3 s, e quem cruza leva choque | Dois fios que se tocam prendem quem está entre eles |

**Conjunto Linha Viva:** com duas, o golpe fica um grau à frente. Com três Raras ou melhores, **Volta Dupla:** o Circuito pode fechar duas vezes antes de acabar.

### Conquistas

| Nome | O que pede | Prêmio |
|---|---|---|
| Mão leve | 5.000 abates com o Par de Faíscas, somando tudo | 100 moedas |
| Volta completa | Derrubar 25 com um só Circuito | 100 moedas |
| Linha Viva | Vencer a Forja com Rai e o conjunto completo | Skin |
| Alta tensão | Vencer a Forja com Rai e 3 fusões de Raio | Skin |
| Sem parar | Vencer a Forja com Rai sem ficar parado mais de 60 s ao todo | Skin |

### Skins

| Skin | Como | Desenho |
|---|---|---|
| Dia de folga | 300 | Regata, bermuda, chinelo e um controle em cada mão |
| Piloto de Kart | 700 | Macacão xadrez, capacete aberto, duas bandeirinhas de chegada |
| Ladrão de Relâmpagos | 1.400 | Capa curta escura, máscara de couro, raios presos em garrafas |
| Rei do Fliperama | 2.500 | Coroa de botões acesos, casaco de luzes, duas alavancas douradas |
| Linha Viva | conquista | Traje de cobre trançado, com correntes que acendem ao correr |
| Coração de Bobina | conquista | Corpo de vidro escuro, com um raio preso dentro |
| Aprendiz da Fênix | conquista | Casaco de penas negras com a beira em brasa |

Todas mantêm um pano vermelho. Nenhuma tem rosa.

## 6. Duas peças para qualquer herói

| Peça | Ganha | Preço | Épico | Lendário |
|---|---|---|---|---|
| **Cajado de Pavio** | +6% de dano | -6% de coleta | **Pavio Curto:** a cada 40 abates, o próximo inimigo a cair explode como um Barril | A explosão acende até três vizinhos |
| **Manto de Fuligem** | -5% de dano sofrido | -3% de velocidade | **Casca Quente:** levar um golpe deixa uma poça de lava no lugar por 4 s, que só fere a horda | Ficar perto da poça recupera 1 de vida por segundo |

Começam a cair na Forja e depois em todos os blocos, como as duas das Geleiras.

## 7. Subir ficou longo: a Bigorna

Quem vem do andar 1 chega ao 9 com quase tudo no máximo. Você já notou que os poderes chegam num limite, então a Forja traz uma **Bigorna por andar**: encoste nela, e uma magia ou fusão que já rompeu ganha uma **segunda Ruptura**. Quem ainda não rompeu adianta a primeira. São quatro escolhas grandes até a Fênix.

- **Dois jeitos de chegar:** depois do andar 8, "Subir para a Forja" leva tudo o que você montou; ou comece direto no 9, do nível 1, com quatro cartas a mais.
- **O que já existe se estende:** Aia e Eni passam a explorar até o andar 12, e as Provações de Orin valem também na Forja.
- **Conquistas de chefe:** quatro para a Forja e quatro para as Geleiras, que tinham ficado sem.

## 8. Em três partes

| Parte | O que entra | A sua pergunta no teste |
|---|---|---|
| **1** | A maré de lava, a Têmpera, a Bigorna, os andares 9 e 10, o Verme e o Titã | A lava dá vontade de arriscar ou só atrapalha? |
| **2** | Os andares 11 e 12, a Erupção, o Colosso, a Fênix, o resgate, as oito conquistas de chefe e as duas peças gerais | Os andares continuam surpreendendo? |
| **3** | Rai jogável, com golpe, habilidade, peças, conjunto, conquistas e sete skins | Rai é diferente dos outros três? |

**Cada parte só é entregue quando:** todo ataque de chefe tem rota segura, a lava nunca prende ninguém, o jogo segue em 60 FPS com 300 inimigos, tudo funciona nos três tamanhos de interface e os andares 1 a 8 continuam iguais.

## 9. O que pode dar errado

| Risco | O que eu faço |
|---|---|
| A lava irritar em vez de divertir | A parte 1 vem sozinha para você sentir. Tempo, alcance e dano ficam num arquivo só, fáceis de mudar |
| Lava, magias de Fogo e inimigos laranja virarem uma sopa | Miolo escuro, chão frio e uma cor dominante por inimigo. O modo de contraste também vale para a lava |
| A maré derrubar a horda por você | Ela tira só uma parte da vida, e uma vez por cheia |
| A segunda Ruptura deixar tudo fácil | Medida com os robôs: nenhuma pode somar mais de 10 pontos de vitória |

## 10. Parte 1: o que ficou no jogo

Entregue em 27/12/2026. A pergunta para o seu teste: **a lava dá vontade de arriscar ou só atrapalha?**

**Onde mora no código:** lava e Têmpera em `src/dados/lava.js`; Bigorna em `src/dados/bigorna.js`; inimigos em `src/dados/inimigosDasMinas.js` e `inimigosDoRio.js`; chefes em `src/dados/verme.js` e `tita.js`; ritmo dos andares em `src/dados/andares/forja.js`.

**O que mudou do desenho, depois de medir:**

| Coisa | No desenho | Como ficou | Por quê |
|---|---|---|---|
| Têmpera | sem tempo marcado | 0,8 s por faísca, 2,4 s ao todo | com 4,5 s ninguém arriscaria |
| Saltos do Kobold | vários desde o começo | um por vez até 1:50, e crescem até o fim | eram três quartos do dano do andar |
| Golpe perto de um barril aceso | igual | mira nele e vem duas vezes mais depressa | para o chute acontecer de verdade |
| Vida do Titã | 30.000 | 62.000 | a luta acabava em 20 s |
| Segunda Ruptura | igual à primeira | Estouro, Arremate e Insistência mais fracos na segunda | chegavam a 44% de dano a mais |

**Medido com o robô atento, os três heróis em rodízio:**

| Subida | Vence até o 10 |
|---|---|
| Direto do 9, com a Bigorna | 80% (20 subidas) |
| Direto do 9, sem a Bigorna | 63% (19 subidas) |
| Do 5 | 38% (16 subidas) |
| Do 1 | 55% (11 subidas) |

- A Bigorna somou 17 pontos numa amostra pequena (margem de uns 14). A meta era até 10: medir de novo com mais subidas na parte 2.
- Verme das Minas: 46 s no meio das lutas. Titã de Magma: 49 s.
- Com 300 inimigos, um quadro leva 3,6 ms no andar 9 e 3,4 ms no 10. O limite para 60 FPS é 16,7 ms.
- Andares 1 a 8: comparados com a versão anterior, com o mesmo sorteio, deram idênticos.

**Para olhar na parte 2:** kobolds muito juntos viram uma massa marrom; a cabeça da Salamandra é escura sobre a pedra; o rastro de fogo some um pouco debaixo da horda; a aba Guardiões das conquistas só tem lugar para dez.

## 11. Parte 2: o que ficou no jogo

Entregue em 27/12/2026. A pergunta para o seu teste: **os andares continuam surpreendendo?**

**O que entrou:** Oficina dos Autômatos (11) e Coração do Vulcão (12), quatro inimigos, o Colosso Sete e a Fênix Negra, o evento Erupção, o resgate de Rai (ele descansa com Kuri; jogar com ele é a parte 3), as conquistas dos quatro guardiões da Forja, o Cajado de Pavio e o Manto de Fuligem.

**Onde mora no código:**
- **Andar 11:** esteiras em `src/entidades/Esteiras.js`; inimigos em `src/entidades/Automatos.js` (com a prensa) e `Torretas.js`; cenas em `MomentosDaOficina.js`; números em `src/dados/esteiras.js` e `inimigosDaOficina.js`.
- **Andar 12:** inimigos em `src/entidades/Cinzas.js` e `Centelhas.js`; cenas em `MomentosDoVulcao.js`; números em `src/dados/inimigosDoVulcao.js`.
- **Erupção:** `src/eventos/Erupcao.js` e `src/entidades/Pedras.js`.
- **Chefes:** `src/chefes/Colosso.js`, `PecasSoltas.js` e `Fenix.js`; números em `src/dados/colosso.js` e `fenix.js`.
- **Rai:** `src/cenas/AcolhidaDeRai.js`. **Peças:** `src/entidades/PecasDaForja.js`.

**O que mudou do desenho, depois de medir:**

| Coisa | Antes | Como ficou | Por quê |
|---|---|---|---|
| Queda das peças do Colosso | podiam cair quase juntas | uma de cada vez, com pelo menos 4 s entre elas | quem bate muito forte pulava a parte divertida |
| Vida da Fênix | 110.000 | 150.000 | a luta que fecha o bloco acabava em 26 s |
| Dano numa peça solta ou na prensa | sem limite | um golpe tira até 20% da peça e 34% da prensa | sumiam num golpe só |
| Lente do Autômato | ciano | luz de lampião | parecia cristal de mana |

**Medido com o robô atento, os três heróis em rodízio:**

| Subida | Vence até o 12 |
|---|---|
| Direto do 9, com a Bigorna | 69% (102 subidas) |
| Direto do 9, sem a Bigorna | 62% (55 subidas) |
| Do 5 | 75% (8 subidas) |
| Do 1 | 67% (6 subidas) |

- **Bigorna:** soma uns 7 pontos. A meta era até 10, então fica como está.
- **Duração, no meio das lutas:** Verme 41 s, Titã 44 s, Colosso 50 s, Fênix 48 s (já com a vida nova dela).
- **Diferença entre heróis, saindo do 9:** Setsu vence 83% (35 subidas), Asahi 70% (33) e Nagi 53% (34). Não mexi: vale decidir depois do seu teste.
- **Com 300 inimigos,** um quadro leva uns 2 ms nos dois andares. O limite para 60 FPS é 16,7 ms.
- **Andares 1 a 10:** comparados com a versão anterior, com o mesmo sorteio, deram idênticos.
- **Escadaria:** no andar 12 ela podia abrir debaixo de você e subir sozinha. Agora abre ao lado, com os prêmios mais juntos se a ilha for pequena, e o que estiver sob os seus pés só vale depois de você sair e voltar.

## 12. Parte 3: o que ficou no jogo

Entregue em 28/12/2026. A pergunta para o seu teste: **Rai é diferente dos outros três?**

**O que entrou:** Rai jogável, com dom, golpe, habilidade, três peças, conjunto, cinco conquistas e sete skins. A cena da loja de Kuri agora termina com ele acordando e se apresentando. Quem já tinha visto a cena volta direto para essa hora.

**Onde mora no código:**
- **Golpe e habilidade:** `src/golpes/ParDeFaiscas.js` e `src/especiais/CircuitoFechado.js`. **Dom e peças:** `src/entidades/PecasDeRai.js`.
- **Desenhos:** `src/arte/rai.js`, `skinsDeRai.js`, `skinsRarasDeRai.js` e `efeitosDeRai.js`. **Cena:** `src/cenas/AcolhidaDeRai.js`.
- **Robô:** `circular()`, em `src/sistemas/teste.js`, dá a volta com o fio.

**O que mudou do desenho:**

| Coisa | Antes | Como ficou | Por quê |
|---|---|---|---|
| Fio Solto no Lendário | 3 s | 6 s | a esquiva volta em 3 s: dois fios nunca estariam no chão juntos |
| Embalo Elétrico | o próximo ataque | o golpe seguinte | deixa claro que é o golpe das adagas, e não uma magia |

**Medido com o robô atento:**

| Subida | Vence o bloco |
|---|---|
| Do 9, sem peças | 62% (53 subidas) |
| Do 9, com as três peças dele | 68% (53 subidas) |
| Do 5, sem peças | 74% (27 subidas) |
| Do 1, sem peças | 66% (32 subidas) |

- **Comparação, do 9 com as três peças:** Asahi 81% (26 subidas), Setsu 74% (27) e Nagi 67% (33).
- **Habilidade, com 70 inimigos em volta:** o Circuito Fechado acerta uns 34, o Bloco Eterno 40, a Carga em Chamas 33 e Oito Ventos 21. Numa subida inteira o robô quase nunca fecha a volta em volta de muita gente. Quanto ela rende na mão de uma pessoa, só o seu teste diz.
- **Com 300 inimigos,** a conta de um quadro leva 0,65 ms com ele e 0,64 ms com Setsu.
- **Os outros heróis:** com o mesmo sorteio, as subidas que se repetem iguais na versão anterior deram idênticas também nesta (Asahi e Nagi do 1, Setsu do 9). Nas outras, a versão anterior já varia de uma vez para a outra.
