# TORRE DOS SEIS (nome provisório)

**Documento de design do jogo (GDD), versão 0.4, 22/12/2026**
Situação: **aprovado em 22/12/2026.** A etapa 6 está construída e espera o seu teste. A versão anterior deste documento está em `docs/GDD-v0.3.md`; os desenhos do tema antigo, em `docs/guardado/`.

**Como ler:** o que veio do seu briefing está marcado com **[B]**, e o que você pediu nesta revisão, com **[N]**. O restante é proposta minha e pode ser trocado. Os itens com a etiqueta *(existe)* já funcionam no jogo e só mudam de nome ou desenho. Os números novos são pontos de partida, a ajustar com simulação e com o seu teste.

---

## 1. Visão geral

| | |
|---|---|
| Gênero | Sobrevivência contra hordas, com ataque automático **[B]** |
| Mundo | Fantasia medieval de isekai, com magia **[N]** |
| Estrutura | Uma torre de 20 andares, cada um com inimigos próprios **[N]** |
| Plataforma | Navegador no PC, teclado **[B]** |
| Visual | Pixel art com tema de anime **[B]** |
| Idioma | Português do Brasil |
| Duração típica | 20 a 25 minutos por partida; a torre inteira pede dezenas de partidas |

**Em uma frase:** você foi invocada para outro mundo com a magia de seis heróis, e sobe uma torre viva fundindo poderes para encontrar os outros cinco e voltar para casa.

### 1.1 O que torna o jogo próprio

- **A fusão faz parte da história.** Naquele mundo cada pessoa tem uma magia só. Misturar duas é algo que ninguém ali viu.
- **Cada poder tem regra própria**, como nos animes: um precisa ser carregado, outro cresce com os abates, outro se liberta depois de muitos golpes.
- **A torre reage a quem sobe.** No meio de cada andar ela muda o clima, o chão e a horda.

### 1.2 Pilares

Uma ideia nova só entra se servir a pelo menos um pilar.

1. **Fundir é o grande momento.** A partida gira em torno de escolher qual par perseguir.
2. **Cada andar é um lugar.** Inimigos, chefe, chão e perigo próprios, não só outra cor.
3. **Poder com regra.** Cada magia pede um jeito de jogar. Se dois poderes se jogam igual, um deles está errado.
4. **Caos legível.** Mesmo com 300 inimigos, dá para achar a heroína e entender o que causou dano.
5. **Sempre há um próximo andar.** Toda partida, mesmo perdida, avança alguma coisa.

### 1.3 Fora do escopo

Celular, controle, multijogador, placar online, contas e compras. Um sétimo elemento também: ele criaria 6 fusões novas, mas quebraria os seis heróis da história.

### 1.4 O que pegamos dos animes e o que não pegamos

| Usamos | Não usamos |
|---|---|
| A função e a regra do poder: carregar, copiar-se, erguer mortos, parar o tempo | Nomes de personagens, golpes, obras ou organizações |
| Ideias comuns do gênero: ser invocado, subir uma torre, slimes, guildas | Visual, roupas, símbolos, poses ou cores que identifiquem um personagem |
| A sensação: tensão, explosão, transformação | Falas, sons, músicas ou imagens das obras |

A coluna "Mecânica vem de" existe só neste documento. Esses títulos **não aparecem no jogo**.

**Cuidado novo:** torre, missões e soldados de sombra, juntos, podem lembrar uma obra específica. Por isso as escolhas aparecem num **pergaminho mágico**, e não numa janela azul de videogame. Vou revisar semelhanças de novo quando os desenhos do primeiro bloco estiverem prontos.

### 1.5 O que seria um fracasso

- Andares que só mudam a cor do chão e dos inimigos.
- Fusões que são só "o mesmo poder com mais dano".
- Repetir muitas vezes os mesmos andares para chegar aos novos.
- Morrer sem entender o motivo.

---

## 2. Mundo e personagens

### 2.1 História

No meio do reino de **Valdória** existe uma torre que ninguém construiu. A cada geração ela cresce, bebe a magia da terra e solta monstros. Para detê-la, o reino invoca seis pessoas de outro mundo, uma para cada magia. A promessa é simples: quem chegar ao topo volta para casa.

Desta vez, cinco heróis entraram antes e desapareceram. O poder deles não se perdeu: correu para a última a chegar, **Asahi**, que agora carrega as seis magias num pergaminho preso ao cinto. Enquanto ele brilhar, os outros cinco estão vivos em algum lugar lá em cima.

**A virada, no andar 20:** alguém já chegou ao topo antes. **Eira, a Primeira**, descobriu que a torre só deixa um voltar se outro ficar no lugar. Ela ficou. O final depende de os seis heróis quebrarem essa regra juntos.

Um pergaminho conta o começo da história antes da primeira partida *(existe)*. Depois ela aparece em textos curtos na entrada dos andares, na chegada dos chefes e nos resgates. Não interrompe a ação.

### 2.2 Asahi, a primeira heroína

- **Origem:** estudante do nosso mundo. É a antiga Suzu, com nome novo, porque "suzu" quer dizer sininho em japonês. "Asahi" quer dizer sol da manhã.
- **Silhueta:** mantém o rosto, o cabelo curto azul-escuro com mecha clara e o cachecol vermelho longo. Usa moletom e tênis por baixo de uma capa curta de aventureira, e um cajado com um cristal de fogo no lugar do bastão de sino.
- **Personalidade:** teimosa, sonolenta e corajosa.
- **Leitura na tela:** o vermelho do cachecol continua reservado para ela. Nenhum inimigo usa esse tom.
- **Animações:** as mesmas de hoje *(existe)*: parada, corrida, esquiva, dois golpes, carga, magia especial, dano e queda, também na forma desperta.

- **Visuais (skins):** os heróis principais terão vários visuais, e o desenho já é feito de partes para aceitar roupas e cores novas. Eles mudam só a aparência, são ganhos jogando e nunca comprados. O vermelho do cachecol continua reservado aos heróis. Entram junto com a vila.

### 2.3 Os seis heróis **[N]**

Cada bloco da torre guarda um herói. Resgatado, ele vira personagem jogável e pode subir qualquer bloco já liberado. **Todos podem aprender as seis magias**, porque a invocação ligou os seis. O que muda é o começo e o jeito de jogar.

| Herói | Magia inicial | Vida | Velocidade | Dom | Onde está |
|---|---|---|---|---|---|
| **Asahi** | Fogo | 100 | 90 | A primeira fusão da partida já nasce no nível 2 | Desde o início |
| **Nagi** | Vento | 80 | 99 | Guarda 2 esquivas em vez de 1 | Andar 4 |
| **Setsu** | Gelo | 130 | 81 | Inimigos que encostam ficam 40% mais lentos por 1,5 s | Andar 8 |
| **Rai** | Raio | 90 | 104 | A cada 300 px corridos, o próximo ataque é crítico | Andar 12 |
| **Yoru** | Sombra | 90 | 90 | Começa com um soldado de sombra que sempre volta | Andar 16 |
| **Akari** | Luz | 110 | 86 | Fontes curam o dobro; a cada 40 abates, cura 2 | Andar 20, antes do topo |

Com Asahi, o poder inicial continua sendo sorteado entre 3, como hoje. Os outros começam sempre com a própria magia.

---

## 3. A torre

### 3.1 Como se sobe

- A torre tem **20 andares em 5 blocos de 4**.
- **Uma partida sobe um bloco.** Níveis, poderes e relíquias passam de um andar para o outro.
- Vencer o 4º andar do bloco libera o seguinte. Dali em diante você pode **começar direto em qualquer bloco liberado**.
- Cada bloco começa do nível 1. Para compensar inimigos mais fortes, começar no bloco 2 dá 2 cartas extras; no 3, 4; no 4, 6; no 5, 8.
- Morrer encerra a partida. Você tenta de novo do primeiro andar daquele bloco, e o que rendeu fica guardado.

### 3.2 Um andar, minuto a minuto

| Momento | O que acontece |
|---|---|
| 0:00 | Entrada: nome do andar em letras grandes. A horda já traz os inimigos do lugar |
| 0:45 | Surge o primeiro santuário; depois, um por minuto |
| 2:52 | Aviso do evento, com os elementos favorecidos |
| 3:00 | **Evento**, por 60 s **[B]** |
| 4:55 | Aviso do chefe |
| 5:00 | **Chefe** **[B]**. A horda comum cai pela metade |
| Chefe vencido | A horda some, a energia vem até você e abre-se a **escadaria** |

**Escadaria:** você escolhe entre **Fonte** (cura mais 30%) e **Baú** (1 novo sorteio de cartas). Em 20 s a subida acontece sozinha, para ninguém ficar parado se curando. Quem não escolhe recebe a Fonte se tiver menos de 55% da vida; senão, o Baú. *(existe)*

**Se o chefe demorar a cair:** depois de 2 minutos de luta, a horda volta ao ritmo normal e aperta a cada 30 s.

### 3.3 O mapa da torre

O menu mostra a torre inteira em corte. Andares vencidos ficam acesos, com o melhor tempo de cada um; o próximo pulsa; os distantes aparecem como silhueta na névoa. É a tela que responde "quanto falta?".

```text
        ▲  20  ???                 
       ┌┴┐ 17-20  Cidade dos Céus     (névoa)
      ┌┴─┴┐ 13-16  Reino Morto        (névoa)
     ┌┴───┴┐ 9-12  Forja              (névoa)
    ┌┴─────┴┐ 5-8  Geleiras           ← PRÓXIMO
   ┌┴───────┴┐ 1-4  Ruínas            ✔ herói do Vento resgatado
```

### 3.4 Bloco 1: Ruínas (andares 1 a 4)

O bloco que ensina o jogo. Quase tudo reaproveita comportamentos prontos.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **1. Masmorra** | **Slime:** massa básica *(existe)*. **Morcego:** bando rápido que cruza a tela *(existe)*. **Orc Blindado:** lento e resistente *(existe)* | **Golem de Cerco:** golpe com onda em anel, giro com a maça e investida *(existe)* |
| **2. Floresta Interna** | **Goblin:** a massa do andar, em trios com facas *(existe)*. **Goblin Xamã:** atira de longe *(existe)*. **Javali:** prepara e investe em linha reta *(existe)* | **Rainha Aranha:** teias que dobram a recarga, chuva de veneno e casulos, de onde saem **Aranhinhas** *(existe)* |
| **3. Cripta** | **Esqueleto:** cai e se remonta uma vez, com metade da vida. **Ossuário:** ao cair, divide-se em 3 esqueletos *(existe: Coro)* | **Lich:** comanda a horda em formação e corta a tela com linhas de magia *(existe: Maestro)* |
| **4. Salão dos Espelhos** | **Cavaleiro de Vidro:** ao quebrar, solta 3 estilhaços lentos. Voltam também os mais fortes dos andares 1 a 3 | **O Reflexo:** uma cópia sua, que ataca com até quatro dos elementos que você usou na partida |

**Resgate:** Nagi, do outro lado de um espelho.

### 3.5 Bloco 2: Geleiras (andares 5 a 8)

**Perigo do bloco:** chão que escorrega. Aprender a frear faz parte da luta.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **5. Gruta de Gelo** | **Slime Glacial:** deixa uma placa escorregadia ao morrer. **Lobo Branco:** caça em trio e cerca pelos lados | **Urso Ancestral:** patadas que levantam muros de gelo, depois quebrados por ele mesmo |
| **6. Lago Congelado** | **Peixe-lança:** salta de buracos marcados no gelo. **Ondina:** puxa você devagar na direção dela | **Serpente do Lago:** divide a tela com o corpo |
| **7. Forte dos Gigantes** | **Escudeiro:** bloqueia dano pela frente. **Arremessador:** lança blocos em arco, com a queda marcada | **Rei Gigante:** cada pisão deixa crateras que viram obstáculo |
| **8. Ninho do Dragão** | **Filhote:** voa e sopra gelo em cone curto. **Cultista:** cura os vizinhos; abata primeiro | **Dragão Branco:** voo rasante, sopro que varre 120° e chuva de escamas |

**Resgate:** Setsu, dentro de um bloco de gelo no ninho.

### 3.6 Bloco 3: Forja (andares 9 a 12)

**Perigo do bloco:** lava que avança e recua. O espaço seguro muda de lugar.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **9. Minas** | **Kobold:** cava e surge perto, com a terra tremendo antes. **Barril Vivo:** corre e explode, ferindo também a horda | **Verme das Minas:** mergulha e emerge onde o chão racha |
| **10. Rio de Lava** | **Salamandra:** deixa um rastro de fogo. **Slime de Magma:** divide-se em dois e queima o chão | **Titã de Magma:** cresce com o tempo; bater forte o faz encolher |
| **11. Oficina dos Autômatos** | **Autômato:** anda em linha reta e vira em ângulo de 90°. **Torreta:** parada, atira em cruz | **Colosso Sete:** perde partes, e cada parte solta ganha um ataque |
| **12. Coração do Vulcão** | **Cavaleiro de Cinza:** escudo que só quebra com 6 acertos. **Centelha:** pequena, explode em cadeia com as vizinhas | **Fênix Negra:** renasce uma vez do ovo; destruir o ovo a tempo evita a volta |

**Resgate:** Rai, que virou a bateria da oficina.

### 3.7 Bloco 4: Reino Morto (andares 13 a 16)

**Perigo do bloco:** escuridão. A luz vem dos seus poderes e das lanternas do caminho.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **13. Vila Fantasma** | **Fantasma:** fica intocável por instantes. **Ladrão de Túmulos:** rouba cristais e foge; abatido, devolve o dobro | **Cocheiro sem Cabeça:** cruza a tela com a carruagem e deixa almas no caminho |
| **14. Catacumbas** | **Zumbi:** lento, segura quem encosta. **Necromante:** ergue de novo os mortos por perto | **O Devorador:** come inimigos para se curar; limpar a horda é a defesa |
| **15. Biblioteca Proibida** | **Grimório Vivo:** lança feitiços de um elemento por vez. **Traça de Papel:** enxame que se junta em uma maior | **Bibliotecário Cego:** cala um dos seus poderes por vez e muda de alvo |
| **16. Castelo do Vampiro** | **Vampiro Menor:** cura-se com o dano que causa. **Gárgula:** pedra imóvel até você passar perto | **Condessa Violeta:** vira morcegos, marca você e volta para cobrar |

**Resgate:** Yoru, nas celas do castelo.

### 3.8 Bloco 5: Cidade dos Céus (andares 17 a 20)

**Perigo do bloco:** ventos e bordas. Rajadas anunciadas empurram você e a horda.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **17. Jardins Suspensos** | **Flor Caçadora:** fixa, prende quem passa. **Fada:** acelera os vizinhos | **Quimera do Jardim:** três cabeças, três ataques; cada uma cai em separado |
| **18. Ponte das Nuvens** | **Harpia:** bate asas e empurra. **Lanceiro Alado:** mergulha em formação | **Rocho, o Pássaro da Tempestade:** ventania que obriga a correr contra o vento |
| **19. Templo dos Anjos Caídos** | **Anjo Caído:** feixe fino e longo, bem sinalizado. **Querubim de Pedra:** dá escudo aos vizinhos | **O Juiz:** impõe uma regra por vez, como "não pare" ou "não corra" |
| **20. Topo da Torre** | **Eco de Herói:** usa a magia de uma das seis invocações passadas | **Eira, a Primeira:** três fases, com os seis elementos e fusões próprias |

**Resgate:** Akari, logo antes da luta final.

**Total: 41 tipos de inimigo e 20 chefes.** Hoje existem 7 inimigos, mais o casulo, e 2 chefes. Coro e Maestro saíram do jogo e voltam na etapa 7 como Ossuário e Lich.

### 3.9 Depois do topo: Torre Infinita

Andares sorteados entre os 20, com inimigos misturados e cada vez mais fortes. Vale o recorde de altura e de tempo. É aqui que ficam as **hordas infinitas** do seu briefing **[B]**.

Até a Torre Infinita existir, vencer o andar 4 oferece "continuar sem fim", com as regras do jogo atual.

---

## 4. Como se joga

### 4.1 Ciclo

- **A cada segundo:** mover, desviar e se posicionar para os ataques automáticos acertarem.
- **A cada 20 a 40 segundos:** subir de nível e escolher 1 entre 3 cartas **[B]**.
- **A cada andar:** adaptar-se ao evento e vencer o chefe.
- **A cada partida:** subir um bloco, descobrir fusões e guardar moedas.
- **A cada bloco vencido:** abrir um lugar novo e resgatar um herói.

### 4.2 Controles *(existe)*

| Ação | Tecla |
|---|---|
| Mover | WASD ou setas **[B]** |
| Habilidade especial | Espaço **[B]** |
| Esquiva | Q ou J |
| Despertar | E |
| Escolher carta | 1, 2, 3 ou mouse |
| Pausar | Esc ou P |
| Ligar ou desligar o som | M |

O jogo pausa sozinho se a janela perder o foco.

### 4.3 Habilidades especiais

Você escolhe **uma** antes da partida. As quatro primeiras já existem e só mudam de nome e desenho.

| Habilidade | Nome antigo | Como funciona | Recarga |
|---|---|---|---|
| **Pulso Arcano** | Badalada | Onda de 110 px com 40 de dano (+4 por nível), forte empurrão e 0,4 s de invulnerabilidade. Apaga projéteis | 14 s |
| **Recinto** | O mesmo | Cúpula fixa de 130 px por 5 s. Dentro dela, inimigos ficam 50% mais lentos e todo golpe seu é crítico | 40 s |
| **Tempo Parado** | Pausa Geral | O mundo para por 3 s, menos você. O dano se acumula e cai de uma vez no fim | 45 s |
| **Salto Espelhado** | Contratempo | Teleporta 130 px e deixa uma imagem que atrai inimigos por 2 s e explode, com 40 de dano (+4 por nível). Guarda 2 usos | 7 s por uso |
| **Sobrecarga** | Refrão (não construída) | Por 4 s, os poderes recarregam em dobro | 35 s |
| **Contragolpe** | Réplica (não construída) | 0,4 s de guarda; se for atingida, devolve 200 de dano em volta | 12 s |

Chefes sofrem o dano, mas não são empurrados, têm só 25% de lentidão no Recinto e voltam a se mover após 1,5 s no Tempo Parado.

### 4.4 Mana e níveis *(existe)*

Inimigos deixam **cristais de mana**, que voam até a heroína quando ela chega perto **[B]**. Os níveis se acumulam durante o bloco inteiro.

Custo para sair do nível `n`: `5 + 4(n−1) + 0,6(n−1)^1,8`, arredondado.

| Nível atual | 1 | 2 | 5 | 10 | 20 | 30 |
|---|---|---|---|---|---|---|
| Mana necessária | 5 | 10 | 28 | 72 | 201 | 378 |

Ritmo previsto por uma simulação simples, que supõe 90% dos inimigos abatidos e 85% da mana coletada:

| Minuto | 1 | 3 | 5 | 10 | 15 | 20 |
|---|---|---|---|---|---|---|
| Nível | 5 | 10 | 15 | 26 | 37 | 48 |

Se houver mais de 250 cristais no chão, os mais distantes se juntam em um só, sem perda de valor.

### 4.5 Esquiva *(existe)*

Desliza 60 px em 0,18 s sem levar dano, com recarga de 3 s. **Por um Fio:** esquivar no último instante deixa o tempo a 40% por 0,5 s, devolve a esquiva e dá +25% de dano por 3 s. Só conta uma vez a cada 5 s.

### 4.6 Despertar *(existe)*

Uma barra enche com os abates: 1 ponto por inimigo comum, 10 por elite e 50 por chefe. Com ela cheia, **E** ativa o Despertar por **10 segundos**: +50% de dano, +25% de velocidade e −30% de recarga dos poderes. Depois vem a exaustão, com −20% de velocidade por 3 s. O primeiro custa 200 pontos, e cada novo custa 100 a mais.

Cada herói tem a sua forma desperta. A de Asahi é a atual, com o cristal do cajado em chamas no lugar do sino.

### 4.7 Frenesi, o ritmo da matança *(existe)*

Cada abate soma 1 ponto. Ele perde 1 ponto mais 4% do total por segundo, e levar dano derruba um grau.

| Grau | Nome antigo | Pontos | Mana dos cristais |
|---|---|---|---|
| **Aquecido** | Andante | 25 | +10% |
| **Veloz** | Allegro | 75 | +20% |
| **Feroz** | Presto | 150 | +30% |
| **Lendário** | Fortíssimo | 280 | +40%, e os poderes ganham brilho extra |

### 4.8 Cartas *(existe)*

O jogo para, o pergaminho se abre e mostra 3 cartas diferentes.

1. **Fusão disponível:** uma das cartas é sempre dourada, com a fusão. Se houver duas ou mais, aparecem duas.
2. **Demais cartas:** peso 5 para poderes que você já tem, 2 para amuletos e 2 para poderes novos, se houver espaço.
3. Poderes e amuletos no máximo não aparecem. Se faltarem opções, entram cartas de reserva: +2% de dano, +5 de vida máxima ou curar 25%.
4. Há **2 novos sorteios** por partida, e cada chefe derrotado dá mais 1.

### 4.9 Amuletos *(existe)*

Melhorias passivas de 5 níveis, que não ocupam espaço de poder.

| Amuleto | Nome antigo | Efeito por nível |
|---|---|---|
| **Anel de Ferro** | Badalo de Ferro | +8% de dano |
| **Botas Leves** | Fita Ligeira | +5% de velocidade |
| **Runa de Pressa** | Pulso Rápido | −5% de recarga dos poderes |
| **Runa Ampla** | Eco Amplo | +8% de área |
| **Coração de Bronze** | O mesmo | +15 de vida máxima e cura de 15 |
| **Ímã de Mana** | Diapasão | +20% de raio de coleta |

### 4.10 Traços *(existe)*

Nos níveis **10, 20 e 30** você escolhe 1 entre 3. São únicos e mudam as regras da partida.

| Traço | Efeito | Mecânica vem de |
|---|---|---|
| **Teimosia** | Cair abaixo de 25% de vida dá +8% de dano até o fim da partida. Até 5 vezes, com 30 s de intervalo | *Dragon Ball* |
| **Olhar Desperto** | 15% de chance de desviar de um golpe; ao desviar, o tempo corre a 50% por 0,6 s | *Naruto* |
| **Corpo que Refaz** | Após 4 s sem levar dano, recupera 1,5% da vida por segundo | *Tokyo Ghoul* |
| **Golpe Final** (era Nota Final) | A cada 120 abates, o próximo ataque causa 15× de dano no inimigo mais forte da tela | *One Punch Man* |
| **Presença** | A cada 10 s, inimigos comuns a até 80 px ficam paralisados por 1,2 s | *One Piece* |
| **Chamado** | A cada 60 s surge uma missão curta. Cumprir enche metade da barra de nível | *Solo Leveling* |

### 4.11 Santuários

Lugares especiais que surgem perto da heroína, com uma seta na borda da tela, e somem após 45 s. No máximo 2 ao mesmo tempo.

| Santuário | Nome antigo | O que fazer | Recompensa |
|---|---|---|---|
| **Baú Selado** *(existe)* | Sino Rachado | Ficar 6 s no círculo enquanto a horda aperta | 1 entre 2 relíquias |
| **Fonte de Cura** *(existe)* | Lanterna de Papel | Só chegar até ela | Cura 20% e atrai a mana da tela |
| **Altar Proibido** | Altar Dissonante | Tocar e decidir | 1 entre 2 pactos, ou recusar |
| **Aldeão Perdido** | Morador Adormecido | Protegê-lo por 15 s; a horda vai atrás dele | Moedas e 1 novo sorteio |

### 4.12 Relíquias

Até **4** por partida. Vêm do Baú Selado e da primeira vitória sobre cada chefe. As oito primeiras já existem; as com ✦ são trazidas pela vila.

| Relíquia | Efeito | Combina com |
|---|---|---|
| **Cinza Viva** | Golpes de Fogo queimam por 2 s; quem morre queimando explode em 28 px | Fogo |
| **Frasco de Geada** | +35% de dano em congelados e paralisados | Gelo e Raio |
| **Sapato de Vento** | A cada 100 px andados, uma lâmina sai à frente | Quem corre |
| **Pedra do Sono** | 1,5 s parada cria um escudo para 1 golpe; volta em 12 s | Luz |
| **Fio de Marionete** | Soldados, clones e guardas causam +40% de dano | Sombra e Vento |
| **Ampulheta Rachada** (era Metrônomo) | A cada 10 s, as recargas correm 3× mais rápido por 2 s | Vários poderes |
| **Colar de Contas** | A cada 50 abates, cura 3 | Frenesi alto |
| **Pena de Grifo** (era Sino Pequeno) | A esquiva solta uma onda de 60 px com 25 de dano | Esquiva |
| **Vela Invertida** ✦ | Abaixo de 40% de vida, +30% de área | Teimosia |
| **Moeda de Duas Faces** ✦ | Dobro de elites; a cada 3 abatidos, uma carta extra | Partidas agressivas |
| **Espelho Rachado** ✦ | 20% do dano das fusões se repete 0,5 s depois | Fusões |
| **Estrela de Bolso** ✦ (era Caixa de Música) | Subir de nível solta uma onda de 120 px com 60 de dano | Mana |

---

## 5. As seis magias

A heroína tem **4 espaços de poder**. Cada poder vai do nível 1 ao **5, o máximo**, e todos atacam sozinhos **[B]**: o que muda é como você se move para tirar o melhor de cada regra. As seis já existem, e só a de Vento muda de nome.

| Elemento | Magia | Função | Mecânica vem de | Cor |
|---|---|---|---|---|
| Fogo | **Dança das Brasas** | Combo de perto | Formas de espada encadeadas (*Demon Slayer*) | Laranja |
| Gelo | **Lâmina Contida** | Controle em área | Espada selada que se liberta (*Bleach*) | Azul-claro |
| Raio | **Passo Relâmpago** | Atingir muitos e paralisar | Assassino elétrico veloz (*Hunter x Hunter*) | Amarelo |
| Vento | **Sopro Gêmeo** (era Dueto de Vento) | Dano concentrado | Clones e esfera giratória (*Naruto*) | Verde-água |
| Sombra | **Séquito** | Invocar aliados | Erguer os mortos como soldados (*Solo Leveling*) | Roxo |
| Luz | **Aurora Crescente** | Canhão de carga | Feixe de energia carregado (*Dragon Ball*) | Branco-dourado |

### 5.1 Como cada uma funciona

**Dança das Brasas (Fogo)**
- Três formas em sequência: corte em arco à frente, giro completo e onda que avança 140 px e explode.
- **Regra:** se as três acertarem alguém, você ganha 1 de *fôlego*. Cada um dá +10% de dano à dança, até +50%. Passar 3 s sem acertar zera tudo.
- **Como jogar:** ficar perto do perigo e não perder o ritmo.

**Lâmina Contida (Gelo)**
- Cortes curtos e rápidos à frente. Cada inimigo atingido racha um pouco o selo.
- **Regra:** com o selo rompido, a lâmina se liberta e congela tudo ao redor. Quem morre congelado se estilhaça e fere os vizinhos.
- **Como jogar:** acompanhar as rachaduras e entrar no meio da horda quando o selo estiver quase rompendo.

**Passo Relâmpago (Raio)**
- Uma imagem elétrica da heroína salta de inimigo em inimigo e volta. Ela mesma não sai do lugar.
- **Regra:** cada alvo fica paralisado por um instante, e cada salto certeiro dá à heroína +2% de velocidade por 2 s. Cada salto também solta faíscas que ferem quem está colado no alvo.
- **Como jogar:** abrir caminho e escapar por ele.

**Sopro Gêmeo (Vento)**
- Clones surgem ao lado da heroína, e cada um leva uma esfera giratória até um alvo.
- **Regra:** a esfera prende o alvo, tritura 4 vezes e estoura, lançando-o para trás. Um inimigo que toque o clone antes da partida faz a esfera estourar ali mesmo, com 80% da força e sem os giros.
- **Como jogar:** manter espaço livre ao redor para os clones agirem.

**Séquito (Sombra)**
- Uma adaga fere o inimigo mais próximo. A cada certo número de abates, de qualquer poder, o último a cair se ergue como soldado de sombra.
- **Regra:** soldados lutam sozinhos e atraem parte da horda. Um elite derrotado vira **capitão**, que vale por três. Com o grupo cheio, o novo substitui o mais antigo.
- **Como jogar:** encadear abates e usar o séquito como escudo.

**Aurora Crescente (Luz)**
- A heroína junta energia e dispara um feixe largo na direção com mais inimigos.
- **Regra:** parada, ela carrega **duas vezes mais rápido**. O feixe atravessa tudo, acompanha sua posição e empurra quem estiver colado.
- **Como jogar:** decidir quando vale a pena parar.

### 5.2 Valores

Ajustados na etapa 2 com partidas simuladas. A tabela completa, nível a nível, fica em `src/dados/poderes.js`.

| Poder | Dano nv. 1 → 5 | Ritmo nv. 1 → 5 | Particularidade nv. 1 → 5 |
|---|---|---|---|
| Dança das Brasas | Arco 10 → 20; giro 8 → 16; onda 16 → 34 | Uma dança a cada 1,8 → 1,4 s | Alcance do corte 60 → 80 px; explosão 28 → 40 px |
| Lâmina Contida | Corte 10 → 20; estilhaço 16 → 30 | Um corte a cada 0,85 → 0,65 s | Selo rompe com 26 → 16 acertos; congela 80 → 120 px por 1,6 → 2,4 s |
| Passo Relâmpago | 10 → 20 por alvo | 1,6 → 1,2 s | 4 → 9 alvos; paralisa por 0,4 → 0,7 s |
| Sopro Gêmeo | 4 × (5 → 9), mais estouro de 16 → 32 | 1,6 → 1,3 s | 1 → 3 clones |
| Séquito | Adaga 11 → 21; soldado 8 → 17 a cada 1,0 s | Adaga a cada 0,9 → 0,7 s | Ergue a cada 10 → 6 abates; até 2 → 6 soldados, por 18 → 26 s |
| Aurora Crescente | 5 pulsos de 9 → 16 | Carga de 1,6 → 1,3 s | Largura de 16 → 26 px; 260 px de alcance |

Congelamento e paralisia não param chefes: neles, viram 20% de lentidão pelo mesmo tempo. Para Gelo e Raio não ficarem fracos contra um alvo só, cada corte no chefe vale 4 rachaduras e o selo rompido estoura nele com 5× o estilhaço; a corrente elétrica pode voltar ao mesmo chefe com metade da força.

### 5.3 Caminhos: cada magia em duas versões (não construído)

Ao chegar ao **nível 3**, a magia oferece dois caminhos, e a escolha vale até o fim da partida. Quando ela é fundida, o caminho deixa uma **herança** na fusão. Como cada fusão tem dois pais, as 15 passam a ter **60 versões**.

| Poder | Caminho | O que muda | Herança na fusão |
|---|---|---|---|
| Fogo | **Rastro** | A onda deixa o chão em chamas por 2 s | Acertos queimam |
| Fogo | **Fôlego Fundo** | O fôlego vai até 8 e dura 5 s | +15% de dano |
| Gelo | **Geada Larga** | O selo congela uma área 40% maior | 8% de chance de congelar |
| Gelo | **Fio Nu** | O selo não congela: triplica os cortes por 4 s | +10% de crítico |
| Raio | **Corrente** | A imagem pode voltar aos mesmos alvos uma vez | 20% de chance de atingir um vizinho |
| Raio | **Descarga** | Metade dos alvos, com 2,5× de dano | +40% contra elites e chefes |
| Vento | **Redemoinho** | A esfera puxa quem está perto | Acertos puxam de leve |
| Vento | **Rajada** | A esfera atravessa a horda em linha reta | −15% de recarga |
| Sombra | **Multidão** | +3 soldados, cada um 30% mais fraco | 2% dos abates viram soldado por 8 s |
| Sombra | **Campeão** | Um único soldado gigante, que cresce com os abates | +25% em quem está com a vida cheia |
| Luz | **Prece** | Carregar parada cura 1 de vida por disparo | 2% de chance de curar 1 |
| Luz | **Alvorada** | O feixe varre 90° em vez de ficar fixo | +15% de área |

---

## 6. Diferencial 1: fusão de poderes

### 6.1 Regras *(existe)*

1. Dois poderes no nível 5 liberam a carta dourada **[B]**.
2. Ao fundir, os dois somem e a fusão ocupa **um** espaço. O outro fica livre **[B]**.
3. Os elementos usados voltam ao sorteio e podem ser aprendidos de novo, a partir do nível 1.
4. A mesma fusão não se repete na mesma partida.
5. Fusões têm 3 níveis. Cada nível extra dá +30% de dano e melhora sua característica principal.
6. Fusões não se fundem entre si. O auge é ter **3 fusões e 1 poder simples**.

**Ritmo esperado em um bloco:** primeira fusão no andar 1 ou 2; terceira no andar 4.

### 6.2 As 15 fusões *(existem)*

| Par | Fusão | Comportamento |
|---|---|---|
| Fogo + Vento | **Tornado Flamejante** | Dois clones dançam em círculo e erguem um tornado que caça aglomerações, puxa e queima. Cada fôlego o faz crescer |
| Gelo + Raio | **Cerca Supercondutora** | A imagem elétrica finca uma lâmina de gelo em cada parada. Arcos ligam as lâminas; quem cruza leva dano e congela |
| Sombra + Luz | **Eclipse** | Soldados de sombra se reúnem num disco que carrega puxando a horda e dispara luz em todas as direções |
| Fogo + Gelo | **Choque Térmico** | A dança alterna formas de gelo e fogo. Queimar um congelado o estoura em vapor |
| Fogo + Raio | **Relâmpago em Brasa** | A heroína solta de 5 a 7 cortes instantâneos em alvos distantes. Um fôlego cheio dobra os cortes |
| Fogo + Sombra | **Fogo-Fátuo** | Chama errante: agarra-se ao inimigo e, quando ele morre, salta para os vizinhos |
| Fogo + Luz | **Farol Solar** | O feixe gira ao redor da heroína como um farol e acelera enquanto ela fica parada |
| Gelo + Vento | **Coroa de Granizo** | Clones giram com lâminas de gelo em um anel que se abre e fecha. Ao romper o selo, o anel explode |
| Gelo + Sombra | **Guarda Abissal** | Soldados de gelo provocam a horda e, ao cair, congelam tudo em volta |
| Gelo + Luz | **Prisma** | Lâmina libertada vira cristal. O feixe bate nela e se divide em seis |
| Raio + Vento | **Passo do Trovão** | Quanto mais a heroína corre, mais clones elétricos ficam no caminho e atacam |
| Raio + Sombra | **Legião Voltaica** | Soldados trocam de lugar em um piscar, ligados por raios que ferem quem está entre eles |
| Raio + Luz | **Sentença Celeste** | Carrega e derruba pilares nos inimigos com mais vida. Parada, caem o dobro |
| Vento + Sombra | **Boca do Vazio** | A esfera vira um buraco que suga a horda e implode. Cada morto nele aumenta a implosão |
| Vento + Luz | **Revoada Clara** | Clones disparam pequenos feixes teleguiados. Cada acerto cura 1 de vida, até 3 por segundo |

### 6.3 Animação e Grimório *(existem)*

A animação dura 2,3 s e pode ser pulada com Espaço: o mundo escurece, os dois elementos giram ao redor da heroína, colidem, e o nome da fusão surge em letras grandes. O **Grimório** guarda as 15 fusões **[B]**, com pistas para as não descobertas, e ganha páginas novas para inimigos, chefes e heróis.

### 6.4 União dos Seis: o auge da partida (não construído)

Se as 3 fusões usarem **os seis elementos, sem repetir**, o Despertar vira **União dos Seis**: dura 14 s em vez de 10, e os seis heróis aparecem como luzes ao redor de você. A cada 2 s um deles solta na tela inteira o golpe do seu elemento; no sétimo, os seis atacam juntos. Há 15 formas de chegar lá, e o Grimório registra cada uma.

---

## 7. Diferencial 2: a torre que muda

### 7.1 Regras

- **Um evento por andar**, no minuto 3 **[B]**, com **60 segundos** de duração. *(existe)*
- O aviso vem **8 segundos** antes **[B]**, com nome e elementos favorecidos, e o cenário começa a mudar.
- Nenhum evento se repete dentro do bloco.
- Resistir até o fim cura 25% da vida.
- Elementos favorecidos causam **+40% de dano**. Fusões com um deles recebem +40%; com os dois, +60%.

### 7.2 Eventos

Os quatro primeiros já existem e formam o bloco 1. Do bloco 2 em diante, dois eventos são sempre os do lugar e os outros dois são sorteados.

| Evento | O que muda | Favorece | Próprio do bloco |
|---|---|---|---|
| **Lua Vermelha** *(existe)* | Horda 20% mais rápida e 30% maior; deixa +50% de mana | Sombra e Fogo | Ruínas e Reino Morto |
| **Nevasca** *(existe)* | Visão reduzida, placas escorregadias e cascas que absorvem o primeiro golpe | Gelo e Vento | Ruínas e Geleiras |
| **Tempestade Elétrica** *(existe)* | Raios em círculos marcados, que também ferem a horda | Raio e Vento | Ruínas e Forja |
| **Fendas** *(existe)* | O chão racha e solta elites; ficar 3 s sobre a fenda a fecha | Luz e Sombra | Ruínas e Cidade dos Céus |
| **Degelo** | Faixas de água empurram a heroína e a horda | Gelo e Raio | Geleiras |
| **Erupção** | Rochas caem e deixam poças de lava | Fogo e Gelo | Forja |
| **Procissão** | Uma fila de mortos cruza a tela; quebrar a fila dá mana extra | Luz e Fogo | Reino Morto |
| **Queda das Estrelas** | Estrelas marcadas caem; tocar numa apagada carrega o Despertar | Luz e Vento | Cidade dos Céus |

### 7.3 Convergência

No 4º andar de cada bloco, o chefe **absorve o evento** daquele andar e ganha a cor e um ataque dele *(existe)*.

---

## 8. Inimigos e dificuldade

### 8.1 Valores do bloco 1

O **Goblin** não estava no plano. Ele entrou porque o andar 2 só tinha inimigos que atiram ou investem, e faltava uma massa que cercasse o jogador.

| Inimigo | Andar | Vida | Vel. | Dano | Mana |
|---|---|---|---|---|---|
| **Slime** | 1 | 10 | 42 | 8 | 1 |
| **Morcego** | 1 | 6 | 68 | 5 | 1 |
| **Orc Blindado** | 1 | 60 | 28 | 14 | 4 |
| **Goblin** (novo) | 2 | 11 | 47 | 8 | 1 |
| **Goblin Xamã** | 2 | 22 | 38 | 8 | 3 |
| **Javali** | 2 | 30 | 45 | 10 | 3 |
| **Aranhinha** (novo) | 2, com a chefe | 6 | 60 | 5 | 1 |
| **Esqueleto** (novo) | 3 | 16 | 46 | 9 | 1 |
| **Ossuário** | 3 | 80 | 34 | 12 | 5 |
| **Cavaleiro de Vidro** (novo) | 4 | 70 | 40 | 14 | 5 |

A partir do andar 2, cerca de um terço da horda vem dos andares anteriores do bloco.

**Elite** *(existe)*: contorno dourado, tamanho 1,5×, 6× de vida, 1,5× de dano e 10× de mana. Surge 1 no andar 1 e 3 no andar 2.

### 8.2 Dificuldade crescente

`m` são os minutos de dificuldade: o relógio do andar, mais 5 por andar já vencido. Demorar num chefe não deixa os andares seguintes mais difíceis:

- **Surgimento por segundo:** `1,2 + 0,55m + 0,08m²`, até 14, com o alívio atual entre os minutos 4 e 10.
- **Vida:** multiplicada por `1 + 0,12m + 0,012m²`. **Dano:** +3% por minuto.
- **Bloco:** a vida da horda e dos chefes é multiplicada por 1 no bloco 1; 1,3 no 2; 1,6 no 3; 2 no 4; e 2,4 no 5.
- **Fúria da Torre** (era Madrugada): o aperto a partir do minuto 12 vale só para a subida sem fim *(existe)*. O fim de um bloco é o chefe, não a exaustão.
- **Limite de 300 inimigos na tela** **[B]**, como hoje.

### 8.3 Chefes do bloco 1

| Chefe | Andar | Vida base |
|---|---|---|
| **Golem de Cerco** | 1 | 4.800 |
| **Rainha Aranha** | 2 | 13.500 |
| **Lich** | 3 | 24.000 |
| **O Reflexo** (novo) | 4 | 45.000 |

- Todo ataque de chefe é sinalizado no chão por pelo menos 0,7 s e tem rota segura sem usar a esquiva.
- **Recompensa:** atrai toda a mana da tela, cura 30%, dá 1 novo sorteio, sobe 1 nível e rende uma relíquia.

As vidas do Golem e da Rainha subiram porque eles caíam em 13 e 21 s. Agora as lutas duram de 26 a 42 s.

**Meta de dificuldade:** o robô cuidadoso vence cada bloco em 40% a 60% das partidas.

---

## 9. A Vila da Torre: o progresso entre partidas (não construído)

Na base da torre há uma vila abandonada. Cada partida rende **moedas da torre**, usadas para trazer moradores de volta. As casas se acendem no fundo do menu.

| Fonte | Moedas |
|---|---|
| Tempo | 1 a cada 30 s |
| Cada chefe | 10 |
| Aldeão protegido em um santuário | 5 |
| Primeira vez com uma fusão, traço, relíquia ou União | 5 |
| Vencer um bloco | 30 |

Um bloco vencido em 20 minutos rende perto de 110; uma derrota aos 8 minutos, perto de 30. Trazer todos custa 1.120.

| Morador | Custo | O que traz |
|---|---|---|
| **Berta**, taverneira | 30 | Segunda Chance: uma vez por partida, um golpe fatal deixa você com 30% de vida |
| **Lina**, costureira | 40 | Banir 1 carta por partida |
| **Otto**, ferreiro | 50 | Relíquias: Vela Invertida e Moeda de Duas Faces |
| **Mirela**, maga | 60 | Habilidade Sobrecarga |
| **Vesna**, cartomante | 100 | Pactos: Transe e Promessa |
| **Orin**, relojoeiro | 110 | Provações (seção 10.1) |
| **Aia e Eni**, irmãs aventureiras | 130 | +1 novo sorteio no começo |
| **Haldo**, colecionador | 150 | Relíquias: Espelho Rachado e Estrela de Bolso |
| **Nara**, capitã da guarda | 200 | Habilidade Contragolpe |
| **O Arquimago** | 250 | Escolher o poder inicial, sem sorteio |

**Regras do progresso:**
- Libera **variedade e conforto**, nunca dano permanente.
- **Heróis e blocos não custam moedas:** vêm de vencer a torre.
- **Nada do que você já tem fica bloqueado.** Desistir no meio também rende as moedas ganhas até ali.
- O jogo **não usa** punição por ficar sem jogar, sequência diária, caixa surpresa, compra nem aviso chamando de volta.

### 9.1 Pactos: poder com preço (não construído)

O Altar Proibido oferece dois; aceitar é opcional. No máximo 3 por partida, e cada um dá +10% de moedas.

| Pacto | Ganha | Paga |
|---|---|---|
| **Sangue Emprestado** | +30% de dano | −25 de vida máxima |
| **Passo Pesado** | +40% de área | −12% de velocidade |
| **Pressa** | −25% de recarga | Inimigos 10% mais rápidos |
| **Fome** | Cristais valem +50% | Curas valem metade |
| **Olho Fechado** | +15% de crítico | −50% de raio de coleta |
| **Corda Bamba** | Esquiva recarrega na metade do tempo | +25% de dano recebido |
| **Transe** ✦ | Despertar dura mais 6 s | Exaustão dobrada |
| **Promessa** ✦ | Cada caçador abatido dá uma carta | Um elite caçador surge a cada 45 s |

---

## 10. Para voltar sempre (não construído)

### 10.1 Provações

Vencer um bloco na Provação atual libera a próxima, até a 10. As regras se somam, e cada nível dá +10% de moedas.

| Provação | Regra nova |
|---|---|
| 1 | Horda com +10% de vida |
| 2 | Elites surgem a cada 60 s |
| 3 | Eventos duram 80 s |
| 4 | Fontes de Cura curam metade |
| 5 | Chefes ganham um ataque a mais |
| 6 | Horda 10% mais rápida |
| 7 | Só 1 novo sorteio no começo |
| 8 | A escadaria não oferece a Fonte |
| 9 | Dois eventos por andar |
| 10 | Todo chefe chega com a Convergência |

### 10.2 Missões da Guilda e Andar do Dia

- **Missões:** 30 desafios visíveis no Grimório, 15 ligados a fusões e 15 de estilo, como "vença um chefe sem levar dano". Cada uma rende 15 moedas.
- **Andar do Dia:** uma partida com bloco, herói e 2 regras definidos pela data, com os mesmos sorteios em todas as tentativas. Perder um dia não custa nada.

---

## 11. Sensação de jogo e telas

As regras de impacto, tremor, partículas e números de dano continuam as da versão 0.3 *(existem)*.

**Prioridade visual, da frente para o fundo:** ataques inimigos, heroína, chefes, inimigos, efeitos dos poderes, mana, chão.

```text
┌──────────────────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ mana ▓▓▓▓▓▓▓▓▓▓░░░░░░░░░░  Nv. 14 │
│ [♥ 82/100]     2. FLORESTA INTERNA      ☠ 1.034  │
│ [F5][G3][R2][ ]     03:42 ▓▓▓▓▓▓▓░░ ♛            │
│ despertar ▓▓▓▓▓▓░░░                              │
│                                                  │
│                      Asahi                       │
│                                                  │
│          ⚠ NEVASCA EM 6 s · Gelo e Vento         │
│                                             (✦)  │
└──────────────────────────────────────────────────┘
```

| Tela | Conteúdo |
|---|---|
| **Menu inicial** | A torre em corte, a vila na base, Jogar, Grimório e Opções |
| **Preparação** | Bloco, herói e habilidade especial. As últimas escolhas ficam lembradas |
| **Cartas** | Pergaminho com 3 cartas: ícone, nome, nível e o que muda |
| **Escadaria** | Andar vencido, tempo e a escolha entre Fonte e Baú |
| **Resgate** | Retrato do herói, uma fala curta e o seu Dom |
| **Fim** | Andar alcançado, tempo, nível, abates, dano por poder, fusões, causa da morte e o que está perto de ser liberado |

Os recordes passam a ser **o andar mais alto** e **o melhor tempo de cada bloco**. O recorde atual de tempo sobrevivido continua guardado e passa a valer para a Torre Infinita.

---

## 12. Arte e som

### 12.1 Arte

- **Estilo:** o mesmo que você escolheu na opção B: 640×360, contorno escuro e proporção de anime.
- **Tamanhos:** heróis com cerca de 35 px; inimigos comuns entre 30 e 44 px; chefes entre 80 e 90 px.
- **Paleta por bloco:** Ruínas em pedra e musgo; Geleiras em azul e branco; Forja em carvão e laranja escuro; Reino Morto em roxo acinzentado; Cidade dos Céus em marfim e ouro pálido. Fundo sempre apagado, com cores vivas só para poderes, mana e perigos.
- **O que se aproveita:** o traço, as poses, o sistema de animação e os efeitos dos poderes.
- **O que se refaz no bloco 1:** roupa e cajado da heroína, 8 inimigos, 4 chefes, 4 cenários, santuários, tela de título e os ícones.

### 12.2 Som

- Os efeitos e a música continuam criados por código, e os poderes seguem tocando notas que combinam entre si.
- Saem as badaladas: o aviso de evento vira uma **trompa**, e o de chefe, **tambores**.
- Cada bloco ganha um tema próprio. O gosto da trilha depende do seu teste.

---

## 13. Tecnologia

Continua igual: arquivos JavaScript diretos, Phaser 4.3.0 na pasta do projeto, arte desenhada por código e colisão própria para a horda. Abre com `jogar.bat`.

**O que muda para caber uma torre:**

- **Andares como dados:** um arquivo por bloco em `src/dados/andares/`, com inimigos, pesos, chefe, evento, piso e perigo. Criar um andar não exige mexer na lógica.
- **Comportamentos em peças:** perseguir, investir, atirar, dividir, bloquear, saltar. Cada inimigo combina peças, para que 41 tipos não virem 41 códigos separados.
- **Desenhos por bloco:** só o bloco escolhido é desenhado ao entrar. Hoje, 454 desenhos levam cerca de 0,9 s; carregar a torre inteira de uma vez pesaria na memória e na abertura.
- **Progresso salvo:** o formato atual é ampliado, não trocado. Grimório, recordes e opções continuam.
- **Meta:** 60 FPS com 300 inimigos **[B]**, medida em toda etapa.

---

## 14. Etapas

Cada etapa termina com uma versão jogável. Só avanço depois do seu teste **[B]**.

### Já construídas

| Etapa | O que trouxe | Situação |
|---|---|---|
| 1 a 4 | Base, poderes, fusões, eventos, chefes, sons, menus | Aprovadas |
| 5 | Esquiva, Compasso, santuários e relíquias | Construída; falta a sua opinião |
| Sprites | Heroína, inimigos e chefes redesenhados em estilo anime | Construída; o traço continua, os temas mudam |

### Etapa 6: o novo mundo

**Entra:** amostra de Asahi, Slime, Orc e Golem para você aprovar primeiro. Depois, a troca de nomes, a história e os **andares 1 e 2** completos, com escadaria.

**Pronta quando:**
- [x] Nenhum texto ou desenho do jogo lembra sinos.
- [x] Dá para subir do andar 1 ao 2 levando níveis, poderes e relíquias.
- [x] O progresso antigo continua valendo.

**Entrou também:** depois do andar 2, a escolha entre encerrar com vitória e continuar sem fim, que estava prevista para a etapa 7. Por enquanto a subida sem fim repete os dois andares, com todos os inimigos misturados e chefes com 6 vezes mais vida a cada volta.

**Medido com robôs:** o cuidadoso venceu as 24 partidas, o distraído venceu 19 de 37, e o parado nunca passou do Golem. Sem fim, o cuidadoso aguenta de 17 a 25 min.

**Pergunta para você:** parece um mundo de fantasia que dá vontade de explorar?

### Etapa 7: o primeiro bloco completo

**Entra:** andares 3 e 4, O Reflexo, mapa da torre e o resgate de Nagi, já jogável.

**Pronta quando:**
- [ ] O robô cuidadoso vence o bloco entre 40% e 60% das partidas.
- [ ] Todo ataque do Reflexo pode ser evitado, com qualquer combinação de elementos.
- [ ] Jogar com Nagi é diferente de jogar com Asahi.

**Pergunta para você:** vencer o bloco deu vontade de ver o próximo?

### Etapa 8: montar o seu herói

**Entra:** 12 caminhos com herança, Altar Proibido com 6 pactos e União dos Seis.

**Pronta quando:**
- [ ] Nenhum caminho rende mais de 25% além do outro.
- [ ] Nenhum poder soma mais de 45% do dano de forma consistente.

**Pergunta para você:** duas partidas com o mesmo poder inicial ficaram diferentes?

### Etapas 9 a 13: o resto da torre

| Etapa | Entra | Pergunta para você |
|---|---|---|
| **9** | Geleiras (andares 5 a 8) e Setsu | O gelo mudou o seu jeito de andar? |
| **10** | A Vila da Torre, com moedas, moradores e os primeiros visuais | Há motivo para voltar mesmo depois de perder? |
| **11** | Forja (andares 9 a 12) e Rai | Os andares continuam surpreendendo? |
| **12** | Reino Morto (andares 13 a 16) e Yoru | A escuridão dá tensão sem irritar? |
| **13** | Cidade dos Céus (andares 17 a 20), Akari, Eira e o final | O final valeu a subida? |

**Cada bloco fica pronto quando:** cada andar pede um jeito próprio de se mover, todos os ataques de chefe têm rota segura, o robô cuidadoso vence entre 40% e 60% das partidas e a meta de 60 FPS se mantém.

### Etapa 14: para voltar sempre

**Entra:** Torre Infinita, 10 Provações, 30 missões, Andar do Dia e balanceamento final.

**Pergunta para você:** o jogo ainda surpreende depois de 20 partidas?

---

## 15. Riscos

| Risco | Como tratar |
|---|---|
| 41 inimigos e 20 chefes é muito conteúdo | Um bloco por etapa. Se um bloco não agradar, os seguintes mudam antes de serem feitos |
| Andares parecidos entre si | Todo bloco tem um perigo próprio, e todo inimigo novo precisa mudar como você se move |
| Repetir o mesmo bloco cansar | Começo direto em qualquer bloco liberado, eventos sorteados, heróis e caminhos diferentes |
| Seis heróis difíceis de equilibrar | Todos usam as mesmas magias; só mudam atributos e Dom. O simulador testa um por um |
| Desempenho e memória | Desenhos carregados por bloco; medição em toda etapa |
| Semelhança excessiva com uma obra | Seguir a seção 1.4 e revisar nomes e visuais a cada bloco |
| Nomes já usados por outros | Nenhum nome deste documento foi pesquisado; verificar o do jogo antes de publicar |

---

## 16. Para você decidir

1. **Nome da heroína:** Asahi, já em uso no jogo. Se preferir outro, é fácil trocar.
2. **Nome do jogo:** "Torre dos Seis" é provisório. Recomendo decidir depois de ver o primeiro bloco pronto.
3. **Ordem das etapas:** a vila vem depois do segundo bloco, para já haver lugares novos quando ela abrir. Recomendo manter.
