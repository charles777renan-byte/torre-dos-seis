# TORRE DOS SEIS (nome provisório)

**Documento de design do jogo (GDD), versão 0.9, 23/12/2026**
Situação: **a etapa 9 está construída e espera o seu teste: o primeiro bloco da torre, com quatro andares, e Nagi, o segundo herói.** A interface Pedra e cristal foi aprovada. O jogo tem hoje **4 andares, 2 heróis, 10 magias, 45 fusões, 12 Emblemas, 12 relíquias e 13 equipamentos em seis raridades, mais 2 Únicos e 3 Secretos**. A etapa 7.6 foi aprovada nas duas partes. A versão anterior está em `docs/GDD-v0.8.md`, e o desenho desta etapa, em `docs/etapa-9.md`. Os desenhos do tema antigo estão em `docs/guardado/`.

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

**Em uma frase:** você foi invocada para outro mundo com um pergaminho de dez magias, e sobe uma torre viva fundindo poderes para encontrar os outros cinco e voltar para casa.

### 1.1 O que torna o jogo próprio

- **Variedade de poderes é o centro do jogo [N].** São 10 magias, 45 fusões feitas à mão e 12 Emblemas que mudam o jeito de jogar. Duas partidas seguidas devem pedir decisões diferentes.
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

Celular, controle, multijogador, placar online, contas e compras. Um 11º elemento também: ele criaria 10 fusões novas, e a prioridade depois das 45 é a torre.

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
- Fusões que são só "o mesmo poder com mais dano", ou duas fusões que se jogam igual.
- Ter 10 magias e uma única build que vale a pena.
- Repetir muitas vezes os mesmos andares para chegar aos novos.
- Morrer sem entender o motivo.

---

## 2. Mundo e personagens

### 2.1 História

No meio do reino de **Valdória** existe uma torre que ninguém construiu. A cada geração ela cresce, bebe a magia da terra e solta monstros. Para detê-la, o reino invoca seis pessoas de outro mundo, uma para cada magia. A promessa é simples: quem chegar ao topo volta para casa.

Desta vez, cinco heróis entraram antes e desapareceram. O poder deles não se perdeu: correu para a última a chegar, **Asahi**, que agora carrega as seis magias num pergaminho preso ao cinto. Enquanto ele brilhar, os outros cinco estão vivos em algum lugar lá em cima.

**As quatro páginas apagadas [N]:** o reino só conhece seis magias, mas o pergaminho tem dez páginas. As outras quatro, **Terra, Água, Sangue e Tempo**, são dos **Quatro Primeiros**, os heróis da primeira geração, de quem ninguém mais fala. Dentro da torre, essas páginas acordam. Por isso a história continua com seis heróis, e o nome do jogo continua valendo.

**A virada, no andar 20:** alguém já chegou ao topo antes. **Eira**, dona do Tempo e líder dos Quatro Primeiros, descobriu que a torre só deixa um voltar se outro ficar no lugar. Ela ficou. O final depende de os seis heróis quebrarem essa regra juntos.

Um pergaminho conta o começo da história antes da primeira partida *(existe)*. Depois ela aparece em textos curtos na entrada dos andares, na chegada dos chefes e nos resgates. Não interrompe a ação.

### 2.2 Asahi, a primeira heroína

- **Origem:** estudante do nosso mundo. É a antiga Suzu, com nome novo, porque "suzu" quer dizer sininho em japonês. "Asahi" quer dizer sol da manhã.
- **Silhueta:** mantém o rosto, o cabelo curto azul-escuro com mecha clara e o cachecol vermelho longo. Usa moletom e tênis por baixo de uma capa curta de aventureira, e um cajado com um cristal de fogo no lugar do bastão de sino.
- **Personalidade:** teimosa, sonolenta e corajosa.
- **Leitura na tela:** o vermelho do cachecol continua reservado para ela. Nenhum inimigo usa esse tom.
- **Animações:** as mesmas de hoje *(existe)*: parada, corrida, esquiva, dois golpes, carga, magia especial, dano e queda, também na forma desperta.

- **Visuais (skins):** os heróis principais terão vários visuais, e o desenho já é feito de partes para aceitar roupas e cores novas. Eles mudam só a aparência, são ganhos jogando e nunca comprados. O vermelho do cachecol continua reservado aos heróis. Entram junto com a vila.

### 2.3 Os seis heróis **[N]**

Cada bloco da torre guarda um herói. Resgatado, ele vira personagem jogável e pode subir qualquer bloco já liberado. **Todos podem aprender as dez magias**, porque o pergaminho ligou os seis. O que muda é o começo e o jeito de jogar.

| Herói | Magia inicial | Vida | Velocidade | Dom | Onde está |
|---|---|---|---|---|---|
| **Asahi** *(existe)* | Fogo | 100 | 90 | **Faísca Teimosa:** a primeira fusão da partida já nasce no nível 2 | Desde o início |
| **Nagi** *(existe)* | Vento | 80 | 99 | **Dois Passos:** guarda 2 esquivas em vez de 1. Soma com o Manto de Penas Lendário | Andar 4 |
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
| **3. Cripta** | **Esqueleto:** cai e se remonta uma vez, com metade da vida. **Ossuário:** ao cair, divide-se em 3 esqueletos *(existem)* | **Lich, o Contador de Ossos:** chama a horda em formação, corta a tela com faixas, sopra almas e abre covas *(existe)* |
| **4. Salão dos Espelhos** | **Cavaleiro de Vidro:** ao quebrar, solta 3 estilhaços lentos. **Estilhaço:** vidro que enche o chão. Voltam também os mais fortes dos andares 1 a 3 *(existem)* | **O Reflexo:** uma cópia sua, que ataca com até quatro dos elementos que você usou na partida *(existe)* |

**Resgate:** Nagi, do outro lado de um espelho *(existe)*.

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
| **20. Topo da Torre** | **Eco de Herói:** usa a magia de uma das seis invocações passadas | **Eira, a Primeira:** três fases, com os dez elementos e fusões próprias |

**Resgate:** Akari, logo antes da luta final.

**Total: 41 tipos de inimigo e 20 chefes.** Hoje existem 11 inimigos, mais o casulo, e 4 chefes.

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
| Escolher carta | 1, 2, 3, setas ou mouse |
| Sortear de novo / banir a carta em foco | R / B |
| Seguir a fusão da carta / abrir o Grimório | F / G |
| Trocar de aba no Grimório e no Arsenal | Tab ou Q |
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

O jogo para e mostra 3 opções diferentes, uma embaixo da outra.

1. **Fusão disponível:** uma das cartas é sempre dourada, com a fusão. Se houver duas ou mais, aparecem duas.
2. **Demais cartas:** peso 5 para poderes que você já tem, 2 para amuletos e 2 para poderes novos, se houver espaço.
3. Poderes e amuletos no máximo não aparecem. Se faltarem opções, entram cartas de reserva: +2% de dano, +5 de vida máxima ou curar 25%.
4. Há **2 novos sorteios** por partida, e cada chefe derrotado dá mais 1.
5. **Banir [N]:** 3 vezes por partida você tira uma carta do sorteio até o fim, e outra entra no lugar. Serve para perseguir a build que você quer. Um poder que já é seu não pode ser banido, para ninguém ficar preso.

Simulei 3.000 partidas com 10 magias e os pesos de hoje. O ritmo não muda: a primeira fusão sai perto do nível 15, e são duas até o nível 35. O que muda é a repetição: duas partidas seguidas dividem 56% das magias, contra 82% com 6.

Medi também se dá para montar uma build de propósito. Um robô que escolhe uma fusão no começo e usa os sorteios e os banimentos para chegar nela conseguiu em **97% das partidas** (166 de 171). Sem usar essas duas ferramentas, foram 73%.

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

**Emblemas [N]** *(existem)*: no **nível 5** e no **nível 25** você escolhe 1 entre 3. Cada partida tem no máximo dois, e são eles que dão o rumo da build. Todos têm um preço ou uma condição.

| Emblema | Ganha | Preço ou condição |
|---|---|---|
| **Vidro** | +40% de dano | −30 de vida máxima |
| **Muralha** | +30 de vida máxima e −10% de dano recebido | −10% de velocidade e de dano |
| **Invocador** | Aliados e clones causam +40% de dano e duram 30% mais | Os outros poderes causam −10% |
| **Andarilho** | Dano sobe até +30% enquanto você corre | Parar zera o bônus |
| **Raiz** | +25% de dano e de área | Só com você parada |
| **Carrasco** | +40% de dano em elites e chefes | −10% nos comuns |
| **Ceifador** | +1% de dano a cada 25 abates, até +30% | Levar um golpe tira 3% |
| **Falcão** | +10% de chance de crítico, e o crítico causa 2,5× | Golpes sem crítico causam −8% |
| **Alquimista** | Queimar, congelar, paralisar e encharcar duram 50% mais; quem está sob efeito leva +12% | −8% de dano em quem não está |
| **Sanguessuga** | Cura 2 a cada 30 abates | As Fontes curam metade |
| **Eremita** | Cada espaço de poder vazio dá +18% de dano e −6% de recarga | Você abre mão de poderes |
| **Forjador** | As fusões pedem nível 4 em vez de 5 | Poderes simples causam −10% |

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

Até **4** por partida. Vêm do Baú Selado e da primeira vitória sobre cada chefe. As dez primeiras já existem; as com ✦ são trazidas pela vila.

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
| **Semente de Pedra** **[N]** | Cada golpe recebido ergue espinhos em 60 px, com 60 de dano, mesmo que uma rocha segure o golpe | Terra |
| **Concha do Fundo** **[N]** | Quem morre encharcado encharca os vizinhos, que levam +20% de dano | Água |
| **Cálice Escuro** **[N]** | A cura que sobra vira escudo, até 20 | Sangue |
| **Ponteiro Perdido** **[N]** | Uma vez por partida, um golpe fatal faz você voltar 5 s, com a vida que tinha | Tempo |
| **Vela Invertida** ✦ | Abaixo de 40% de vida, +30% de área | Teimosia |
| **Moeda de Duas Faces** ✦ | Dobro de elites; a cada 3 abatidos, uma carta extra | Partidas agressivas |
| **Espelho Rachado** ✦ | 20% do dano das fusões se repete 0,5 s depois | Fusões |
| **Estrela de Bolso** ✦ (era Caixa de Música) | Subir de nível solta uma onda de 120 px com 60 de dano | Mana |

### 4.13 Equipamentos **[N]** (construído)

Você escolhe **antes de subir**, na tela de preparação: um cajado, um manto e um par de luvas. As peças **ficam com você** entre as partidas. O equipamento dá o plano; as cartas dizem se ele deu certo.

São **87 peças** no plano: 13 modelos que existem em seis raridades, 6 Únicos e 3 Secretos. Hoje há 83: faltam 4 Únicos, que chegam com os chefes dos próximos blocos.

#### As oito raridades

Cada raridade soma o próprio diferencial aos das anteriores. Subir de raridade muda o que a peça **faz**, não só o número.

| Raridade | Cor | Diferencial | Força do ganho |
|---|---|---|---|
| **Comum** | Cinza | Um ganho e um preço | ×1 |
| **Incomum** | Verde | Traz um atributo extra sorteado: vida, área, recarga, crítico, coleta ou velocidade. Ele nunca repete nem anula o que a peça já faz | ×1,15 |
| **Raro** | Azul | O preço cai pela metade | ×1,3 |
| **Épico** | Roxo | Acorda o **efeito próprio** do modelo | ×1,45 |
| **Lendário** | Dourado | O preço some e o efeito ganha a segunda parte | ×1,6 |
| **Mítico** | Vermelho | **Peça viva:** cada chefe vencido na partida deixa os ganhos e o efeito 10% mais fortes, até +50% | ×1,8 |
| **Único** | Turquesa | Só existe um de cada. Tem nome, história e uma fusão ligada a ele. Não sai na forja | Própria |
| **Secreto** | Preto, com brilho que muda de cor | **Quebra uma regra do jogo.** O Grimório mostra só um enigma | Própria |

Único e Secreto não somam os diferenciais anteriores: cada um é feito à mão. Só dá para usar **uma** peça Única ou Secreta por vez. A raridade aparece também escrita e por estrelas, nunca só pela cor.

#### Os 13 modelos

| Peça | Ganha | Preço | Efeito próprio (Épico) | Segunda parte (Lendário) |
|---|---|---|---|---|
| Cajado **de Raiz** | Terra e Água +12% de dano | Os outros −3% | Acertos podem prender o inimigo por 0,5 s | Quem está preso leva +15% de dano |
| Cajado **da Forja** | Fogo e Raio +12% de dano | Os outros −3% | A cada 25 abates, o próximo golpe explode | A explosão também queima |
| Cajado **do Crepúsculo** | Sombra e Luz +12% de dano | Os outros −3% | Aliados que somem soltam um clarão | O clarão recupera 1 de vida |
| Cajado **do Inverno** | Gelo e Vento +12% de dano | Os outros −3% | Empurrar um inimigo contra outro fere os dois | Os dois ficam lentos por 1 s |
| Cajado **do Juramento** | Sangue e Tempo +12% de dano | Os outros −3% | Perder vida, até por magia, dá +15% de dano por 4 s | Enquanto dura, recupera 1 de vida a cada 2 s |
| Manto **de Penas** | A esquiva volta 0,6 s antes | −8 de vida | A esquiva deixa uma lufada que empurra | Guarda uma esquiva a mais |
| Manto **de Viagem** | +6% de velocidade | −8% de dano | Correr 4 s seguidos dá +15% de dano | O bônus dura 2 s depois de parar |
| Manto **de Musgo** | Recupera 0,3 de vida por segundo parada | −5% de velocidade | Parada por 2 s, ganha um escudo | O escudo, ao quebrar, prende em volta |
| Manto **de Brasas** | −4% de dano recebido | −5% de área | Levar um golpe solta uma onda de fogo | A onda também recarrega a esquiva |
| Luvas **de Ferreiro** | +1 sorteio, e mais 1 no Raro e no Lendário | −1 banimento | Sortear de novo sempre mostra uma carta do seu alvo | O primeiro sorteio de cada andar é grátis |
| Luvas **de Escriba** | +1 banimento, e mais 1 no Raro e no Lendário | −1 sorteio | Banir uma carta rende um novo sorteio | A carta banida vira mana |
| Luvas **de Aprendiz** | +5% de mana | −20% de raio de coleta | O primeiro poder começa no nível 2 | Começa com dois poderes |
| Luvas **de Colecionadora** | Relíquias 6% mais fortes | Só 3 espaços de relíquia | Começa com uma relíquia | Começa com duas |

No cajado, uma fusão com os dois elementos ganha o bônus inteiro, e com um só, metade.

#### Níveis

- Toda peça vai do nível **1 ao 10**. Cada nível deixa o ganho 4% mais forte. As Luvas de Ferreiro e de Escriba ganham em unidades, que não crescem aos poucos. Por isso trazem também +3% de dano e +3% de área, e é esse número que o nível aumenta.
- Subir do nível `n` custa `10 × n` **moedas da torre** (seção 9). Do 1 ao 10 são 450.
- Os números ficam sob controle: um cajado vai de **+12%** (Comum, nível 1) a perto de **+29%** (Mítico, nível 10).

#### Como conseguir

- **Você começa** com três peças Comuns, uma de cada tipo.
- **Chefes:** cada um deixa escolher 1 entre 3. As duas recusadas viram moedas. Vale mesmo que você perca depois.
- **Forja:** gaste 2 peças da mesma raridade para subir uma terceira. Ela mantém o nível. Vai até Mítico. Peças equipadas ou trancadas nunca são gastas, e a tela mostra quais serão antes de você confirmar.
- **Vender:** 5 moedas no Comum, 12, 30, 75, 200 e 500 no Mítico. Únicos e Secretos não se vendem. Ao vender ou gastar uma peça na forja, metade das moedas postas nos níveis dela volta.
- **Limite:** 90 peças. Com a coleção cheia, a peça nova vira moedas.
- **Sorte protegida:** a cada 8 escolhas sem nada Épico ou melhor, a próxima traz um.
- **Subida sem fim:** os andares seguem contando. A partir do 5º, as chances são as do bloco 2; do 9º, as do bloco 3.
- **Únicos:** cada um pertence a um chefe e só sai ao vencê-lo cumprindo uma condição escrita no Grimório.
- **Secretos:** só pelo enigma. As respostas ficam fora deste documento, para você também poder descobrir. No código, elas estão em `src/dados/segredos.js`, com um aviso no topo.

| Raridade da peça | Bloco 1 | Bloco 2 | Bloco 3 | Bloco 4 | Bloco 5 |
|---|---|---|---|---|---|
| Comum | 60% | 35% | 15% | 5% | – |
| Incomum | 30% | 38% | 33% | 20% | 10% |
| Raro | 9% | 20% | 32% | 35% | 30% |
| Épico | 1% | 6% | 15% | 27% | 35% |
| Lendário | – | 1% | 5% | 12% | 20% |
| Mítico | – | – | – | 1% | 5% |

#### Únicos e Secretos da primeira leva

| Peça | Raridade | O que faz |
|---|---|---|
| **Coração do Golem**, manto | Único: vença o Golem de Cerco levando no máximo 1 golpe dele | Parada, você recebe 30% menos dano, e cada golpe solta um tremor em volta. O Golem Tumular nasce já crescido |
| **Tear da Rainha**, luvas | Único: vença a Rainha Aranha sem deixar nenhum casulo se abrir | Até 5 inimigos feridos ficam ligados por fios: 15% do dano de um passa para os outros. O Bosque Faminto ganha +2 plantas |
| Um cajado | Secreto | Um quinto espaço de poder |
| Um manto | Secreto | Uma vez por partida, a morte não é o fim |
| Um par de luvas | Secreto | A primeira fusão não gasta os elementos |

Os outros quatro Únicos chegam com os chefes dos próximos blocos.

---

## 5. As dez magias

A heroína tem **4 espaços de poder**. Cada poder vai do nível 1 ao **5, o máximo**, e todos atacam sozinhos **[B]**: o que muda é como você se move para tirar o melhor de cada regra. As dez já existem. As quatro magias desta revisão **[N]** cobrem o que faltava: defesa, mover a horda, risco e repetição.

| Elemento | Magia | Função | Mecânica vem de | Cor |
|---|---|---|---|---|
| Fogo | **Dança das Brasas** | Combo de perto | Formas de espada encadeadas (*Demon Slayer*) | Laranja |
| Gelo | **Lâmina Contida** | Controle em área | Espada selada que se liberta (*Bleach*) | Azul-claro |
| Raio | **Passo Relâmpago** | Atingir muitos e paralisar | Assassino elétrico veloz (*Hunter x Hunter*) | Amarelo |
| Vento | **Sopro Gêmeo** (era Dueto de Vento) | Dano concentrado | Clones e esfera giratória (*Naruto*) | Verde-água |
| Sombra | **Séquito** | Invocar aliados | Erguer os mortos como soldados (*Solo Leveling*) | Roxo |
| Luz | **Aurora Crescente** | Canhão de carga | Feixe de energia carregado (*Dragon Ball*) | Branco-dourado |
| Terra **[N]** | **Guarda de Pedra** | Defesa que revida | Areia que protege sozinha (*Naruto*) | Verde-musgo |
| Água **[N]** | **Maré Viva** | Empurrar e juntar a horda | Cortes fluidos de água (*Demon Slayer*) | Azul profundo |
| Sangue **[N]** | **Lança Carmesim** | Risco: vida por dano | Sangue como arma, à custa do próprio (*Jujutsu Kaisen*) | Vinho escuro |
| Tempo **[N]** | **Relógio Partido** | Repetir o dano dos outros poderes | Relógio que controla o tempo (*Date A Live*) | Prata |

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

**Guarda de Pedra (Terra)** **[N]**
- Blocos de rocha giram ao seu redor e ferem quem encosta. Cada bloco segura parte de um golpe no seu lugar: de 14 de dano no nível 1 a 32 no nível 5.
- **Regra:** o bloco que se quebra vira espinhos que brotam em volta. Com todos inteiros, o próximo a nascer é arremessado na maior aglomeração e rola por ela.
- **Como jogar:** aguentar pressão de propósito, ou ficar intacta para lançar rochas.

**Maré Viva (Água)** **[N]**
- Uma onda larga sai na direção em que você anda, empurra a horda, e depois recua trazendo todos de volta.
- **Regra:** quem é pego na ida e na volta fica **encharcado** por 3 s e leva +20% de dano de qualquer poder.
- **Como jogar:** usar a volta da onda para juntar a horda no lugar em que o próximo golpe vai cair.

**Lança Carmesim (Sangue)** **[N]**
- Cada disparo gasta 1 de vida e lança estacas que atravessam a horda. Quem morre por elas deixa uma gota que cura ao ser recolhida.
- **Regra:** quanto menos vida você tem, maior o dano, até o dobro com 25%. Abaixo de 25% a lança não cobra mais nada, então ela nunca mata você.
- **Como jogar:** decidir quanto risco vale a pena e buscar as gotas no meio da horda.

**Relógio Partido (Tempo)** **[N]**
- Um grande relógio aparece no chão ao seu redor. O ponteiro gira e fere quem toca.
- **Regra:** ao completar a volta, ele **repete 25%** de todo o dano que os seus outros poderes causaram dentro do relógio.
- **Como jogar:** juntar a horda dentro do círculo antes do fim da volta. É a magia que melhora qualquer build, mas sozinha é a mais fraca.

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
| Guarda de Pedra **[N]** | Toque 9 → 17; espinhos 22 → 44; rocha 27 → 54 | Um bloco a cada 3,6 → 2,4 s | 2 → 4 blocos; cada um segura 14 → 32 de dano |
| Maré Viva **[N]** | 11 → 22 na ida e na volta | Uma onda a cada 2,6 → 2 s | Largura 90 → 140 px; encharca +20% → +30% |
| Lança Carmesim **[N]** | 14 → 26 por estaca | 1,1 → 0,8 s | 1 → 3 estacas; gota cura 1 → 2 |
| Relógio Partido **[N]** | Ponteiro 13 → 24 | Uma volta a cada 3,6 → 2,8 s | Repete 25% → 40%; raio de 90 → 118 px |

Os valores das dez magias foram ajustados com simulação.

Congelamento e paralisia não param chefes: neles, viram 20% de lentidão pelo mesmo tempo. Para Gelo e Raio não ficarem fracos contra um alvo só, cada corte no chefe vale 4 rachaduras e o selo rompido estoura nele com 5× o estilhaço; a corrente elétrica pode voltar ao mesmo chefe com metade da força.

### 5.3 Caminhos: cada magia em duas versões (não construído)

Ao chegar ao **nível 3**, a magia oferece dois caminhos, e a escolha vale até o fim da partida. Quando ela é fundida, o caminho deixa uma **herança** na fusão. Como cada fusão tem dois pais, as 45 passam a ter **180 versões**.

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
| Terra | **Bastião** | +2 blocos, que não são mais arremessados | −8% de dano recebido |
| Terra | **Avalanche** | Os blocos não protegem; todos são arremessados | Acertos atordoam elites por 0,3 s |
| Água | **Ressaca** | A volta puxa o dobro e fere 50% mais | 15% de chance de encharcar |
| Água | **Nascente** | A onda sai em todas as direções, mais curta | +20% de alcance |
| Sangue | **Banquete** | As gotas curam o dobro; o dano não passa de +50% | Cura 1 a cada 40 abates da fusão |
| Sangue | **Voto de Sangue** | Cada disparo gasta 3 de vida e solta 2 estacas a mais | Até +30% de dano com pouca vida |
| Tempo | **Meia-Noite** | Uma volta duas vezes mais lenta que repete 90% | O primeiro ataque a cada 8 s causa o triplo |
| Tempo | **Pressa Antiga** | Cada volta acelera todos os poderes em 3%, até 15% | −12% de recarga |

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

### 6.1.1 A marca de cada fusão (construída em uma branch, falta o seu teste)

Cada fusão deixa no inimigo uma **marca** só dela, e o efeito muda com o tipo de quem a recebe. Moles espalham, Bichos perdem o rumo, Gente erra o golpe, Duros racham e Guardiões enchem uma barra que solta um golpe especial. As marcas somam no máximo 15% ao dano da fusão. As 45, as regras e as medidas estão em `docs/marcas-das-fusoes.md`.

### 6.2 As 45 fusões

Cada fusão tem uma pergunta própria para o jogador: onde ficar, quando parar, quanto arriscar. Se duas se jogarem igual, uma delas é refeita antes da entrega.

**As 15 primeiras** *(existem)*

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

**13 com Terra e Água [N]** *(existem)*

| Par | Fusão | Comportamento | Estilo |
|---|---|---|---|
| Fogo + Terra | **Coração de Magma** | Um vulcão brota onde você está. Quanto mais inimigos morrem perto dele, mais rochas em brasa ele cospe | Território |
| Gelo + Terra | **Glaciar** | Muralhas de gelo cercam um grupo, fecham-se aos poucos e esmagam quem ficou dentro | Controle |
| Raio + Terra | **Ferro Magnético** | Marca inimigos com ferro e os atrai uns contra os outros. Quanto mais longe estavam, mais forte a batida | Controle |
| Vento + Terra | **Tempestade de Areia** | Uma nuvem de areia segue você, cega e desgasta. Cresce enquanto você corre e encolhe quando para | Movimento |
| Sombra + Terra | **Golem Tumular** | Os mortos se juntam num único golem, que cresce a cada abate. Ao cair, desaba sobre a horda | Invocação |
| Luz + Terra | **Obelisco** | Finca um círculo de luz. Dentro dele você leva 40% menos dano, e o que ele absorve volta em clarão | Defesa |
| Fogo + Água | **Gêiser** | Jatos arremessam inimigos para o alto. Quem cai fere os que estão embaixo | Área |
| Gelo + Água | **Mar Congelado** | A onda congela ao recuar e vira uma faixa de gelo. Quebrar uma ponta quebra tudo em cadeia | Controle |
| Raio + Água | **Enguias de Raio** | Três enguias nadam pela horda. Ao acertar alguém encharcado, uma se divide em duas | Invocação |
| Vento + Água | **Monção** | Uma nuvem segue a maior aglomeração. Quanto mais juntos os inimigos, mais forte a chuva | Área |
| Sombra + Água | **Abismo** | Tentáculos saem de poças escuras, agarram e afundam de vez quem está com menos de 15% da vida (22% no nível 3) | Execução |
| Luz + Água | **Arco-Íris** | Um arco cruza a tela com sete faixas, e cada cor aplica um efeito diferente: queima, congela, paralisa, encharca... | Efeitos |
| Terra + Água | **Bosque Faminto** | Inimigos mortos viram sementes. Delas brotam vinhas que prendem, mordem e deixam novas sementes | Território |

**17 com Sangue e Tempo [N]**

| Par | Fusão | Comportamento | Estilo |
|---|---|---|---|
| Fogo + Sangue | **Fúria Rubra** | Você queima a própria vida para incendiar tudo em volta. Cada inimigo em chamas devolve um pouco dela | Risco |
| Gelo + Sangue | **Rosa de Rubi** | Congelados florescem em cristais. Passar por eles cura você e espalha pétalas cortantes | Movimento |
| Raio + Sangue | **Batimento** | Um coração pulsa e solta descargas em volta. Quanto menos vida você tem, mais rápido ele bate | Risco |
| Vento + Sangue | **Dança das Foices** | Foices vão e voltam, maiores a cada corte. Pegá-las na volta faz a próxima sair na hora | Movimento |
| Sombra + Sangue | **Bando Noturno** | Morcegos mordem e trazem vida. Com a vida cheia, o que sobra vira mais morcegos | Invocação |
| Luz + Sangue | **Martírio** | Cada ponto de vida que você perde ou recupera vira uma lança de luz | Risco |
| Terra + Sangue | **Trono de Espinhos** | Com você parada, espinhos crescem em círculos cada vez maiores e seguram parte dos golpes. Levar um golpe os faz avançar | Defesa |
| Água + Sangue | **Maré Rubra** | Os abates enchem uma maré. Cheia, ela varre a tela inteira e recomeça. Os abates da própria onda não contam | Área |
| Fogo + Tempo | **Brasa Eterna** | Todo lugar que queimou volta a queimar 3 s depois, mais forte | Território |
| Gelo + Tempo | **Instante Zero** | Um círculo onde nada se move, nem projéteis. O dano se acumula lá dentro e cai de uma vez, 30% maior | Controle |
| Raio + Tempo | **Trovão Adiado** | Marca inimigos, e 1,5 s depois o raio cai com a soma dos golpes que eles levaram | Chefes |
| Vento + Tempo | **Retrocesso** | A horda volta pelo caminho de onde veio e se fere pela distância percorrida | Controle |
| Sombra + Tempo | **Exército de Ontem** | A cada 16 s, o que morreu nos últimos 5 s volta para lutar por você durante 6 s, até 18 soldados | Invocação |
| Luz + Tempo | **Meio-Dia** | Um sol nasce, sobe e se põe em 12 s. Os feixes crescem até o meio-dia, quando ele clareia a tela inteira | Área |
| Terra + Tempo | **Era de Pedra** | Envelhece inimigos até virarem estátuas, que travam a passagem da horda e depois desabam | Defesa |
| Água + Tempo | **Rio Circular** | Um rio corre em círculo ao seu redor e leva a horda junto. Cada volta completa fere mais | Área |
| Sangue + Tempo | **Dívida de Sangue** | Por 4 s nenhum golpe custa vida. Depois você paga metade, e a horda paga o dobro | Risco |

**Exemplos de build**

| Build | Peças | Como se joga |
|---|---|---|
| **Rei dos Mortos** | Exército de Ontem, Golem Tumular, Bando Noturno, Emblema do Invocador, Fio de Marionete | Você quase não ataca: cuida do exército e escolhe onde ele luta |
| **Última Gota** | Batimento, Martírio, Fúria Rubra, Emblema do Vidro, traço Teimosia | Viver com pouca vida, porque é aí que tudo dispara |
| **Jardim Imóvel** | Trono de Espinhos, Obelisco, Farol Solar, Emblema da Raiz, Pedra do Sono | Achar um bom lugar e não sair dele |
| **Vento nos Pés** | Tempestade de Areia, Passo do Trovão, Rosa de Rubi, Emblema do Andarilho, Sapato de Vento | Nunca parar de correr |
| **Alquimista** | Arco-Íris, Mar Congelado, Choque Térmico, Emblema do Alquimista, Frasco de Geada | Empilhar efeitos e estourar tudo junto |
| **Caçador de Guardiões** | Trovão Adiado, Prisma, Relógio Partido, Emblema do Carrasco | Sofre com a horda e derrete chefes |
| **Eremita** | Uma fusão, um poder, Emblemas do Eremita e do Falcão | Dois espaços vazios de propósito |

### 6.3 Animação e Grimório *(existem)*

A animação dura 2,3 s e pode ser pulada com Espaço: o mundo escurece, os dois elementos giram ao redor da heroína, colidem, e o nome da fusão surge em letras grandes. O **Grimório** guarda as fusões **[B]** numa tabela que cresce com os elementos, com pistas para as não descobertas, e tem páginas para traços e habilidades, Emblemas e relíquias *(existem)*. Faltam as páginas de inimigos, chefes e heróis.

### 6.4 União dos Seis: o auge da partida (não construído)

Se as 3 fusões usarem **seis elementos diferentes**, entre os dez, o Despertar vira **União dos Seis**: dura 14 s em vez de 10, e seis luzes giram ao redor de você, uma para cada elemento que você uniu. A cada 2 s uma delas solta na tela inteira o golpe do seu elemento; no fim, as seis atacam juntas. Há 3.150 formas de chegar lá.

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
| **Lua Vermelha** *(existe)* | Horda 20% mais rápida e 30% maior; deixa +50% de mana | Sombra, Fogo e Sangue | Ruínas e Reino Morto |
| **Nevasca** *(existe)* | Visão reduzida, placas escorregadias e cascas que absorvem o primeiro golpe | Gelo, Vento e Tempo | Ruínas e Geleiras |
| **Tempestade Elétrica** *(existe)* | Raios em círculos marcados, que também ferem a horda | Raio, Vento e Água | Ruínas e Forja |
| **Fendas** *(existe)* | O chão racha e solta elites; ficar 3 s sobre a fenda a fecha | Luz, Sombra e Terra | Ruínas e Cidade dos Céus |
| **Degelo** | Faixas de água empurram a heroína e a horda | Gelo, Raio e Água | Geleiras |
| **Erupção** | Rochas caem e deixam poças de lava | Fogo, Gelo e Terra | Forja |
| **Procissão** | Uma fila de mortos cruza a tela; quebrar a fila dá mana extra | Luz, Fogo e Sangue | Reino Morto |
| **Queda das Estrelas** | Estrelas marcadas caem; tocar numa apagada carrega o Despertar | Luz, Vento e Tempo | Cidade dos Céus |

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
| **Estilhaço** (novo) | 4 | 8 | 26 | 7 | 1 |

A partir do andar 2, cerca de um terço da horda vem dos andares anteriores do bloco.

**Elite** *(existe)*: contorno dourado, tamanho 1,5×, 6× de vida, 1,5× de dano e 10× de mana. Surge 1 no andar 1 e 3 no andar 2.

### 8.2 Dificuldade crescente

`m` são os minutos de dificuldade: o relógio do andar, mais 5 por andar já vencido. Demorar num chefe não deixa os andares seguintes mais difíceis:

- **Surgimento por segundo:** `1,2 + 0,55m + 0,08m²`, até 14, com o alívio atual entre os minutos 4 e 10.
- **Vida:** multiplicada por `1 + 0,12m + 0,012m²`. **Dano:** +3% por minuto e mais 6% por minuto a partir do minuto 10, ou seja, do andar 3.
- **Bloco:** a vida da horda e dos chefes é multiplicada por 1 no bloco 1; 1,3 no 2; 1,6 no 3; 2 no 4; e 2,4 no 5.
- **Fúria da Torre** (era Madrugada): o aperto vale só para a subida sem fim e começa 2 minutos depois do último andar pronto, hoje no minuto 22 *(existe)*. Ali, cada chefe tem 25% mais vida que o anterior. O fim de um bloco é o chefe, não a exaustão.
- **Limite de 300 inimigos na tela** **[B]**, como hoje.

### 8.3 Chefes do bloco 1

| Chefe | Andar | Vida base |
|---|---|---|
| **Golem de Cerco** | 1 | 4.800 |
| **Rainha Aranha** | 2 | 13.500 |
| **Lich** | 3 | 36.000 |
| **O Reflexo** (novo) | 4 | 85.000 |

- Todo ataque de chefe é sinalizado no chão por pelo menos 0,7 s e tem rota segura sem usar a esquiva.
- **Recompensa:** atrai toda a mana da tela, cura 30%, dá 1 novo sorteio, sobe 1 nível e rende uma relíquia.

As vidas do Golem e da Rainha subiram porque eles caíam em 13 e 21 s. Agora as lutas duram de 26 a 42 s.

**Meta de dificuldade:** o robô **atento** vence cada bloco em 40% a 60% das partidas. Ele pensa 8 vezes por segundo e demora 0,2 s para reagir, como uma pessoa concentrada. A meta usava o robô cuidadoso, que reage a cada quadro e vence quase sempre: para ele perder metade, o jogo ficaria impossível para uma pessoa.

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
| **Otto**, ferreiro | 50 | Relíquias: Vela Invertida e Moeda de Duas Faces. A forja passa a mostrar o atributo extra antes de gastar |
| **Mirela**, maga | 60 | Habilidade Sobrecarga |
| **Vesna**, cartomante | 100 | Pactos: Transe e Promessa |
| **Orin**, relojoeiro | 110 | Provações (seção 10.1) |
| **Aia e Eni**, irmãs aventureiras | 130 | +1 novo sorteio no começo |
| **Haldo**, colecionador | 150 | Relíquias: Espelho Rachado e Estrela de Bolso |
| **Nara**, capitã da guarda | 200 | Habilidade Contragolpe |
| **O Arquimago** | 250 | Escolher o poder inicial, sem sorteio |

**Regras do progresso:**
- **Os moradores** liberam variedade e conforto, nunca dano.
- **Os equipamentos dão força permanente [N]**, com teto (seção 4.13). Os andares altos contam com ela: a dificuldade dos blocos 2 a 5 é medida com o equipamento que se espera ter ali. O bloco 1 continua vencível com peças Comuns.
- As moedas pagam moradores e níveis de equipamento. Elas entram no jogo já na etapa 7.6.
- **Heróis e blocos não custam moedas:** vêm de vencer a torre.
- **Nada do que você já tem fica bloqueado.** Desistir no meio também rende as moedas ganhas até ali.
- O jogo **não usa** punição por ficar sem jogar, sequência diária, caixa surpresa paga, compra nem aviso chamando de volta.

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

### 11.1 Interface: Pedra e cristal **[N]** *(existe)*

Todas as telas usam o mesmo estilo, aprovado por você em desenho antes de ser construído. O desenho completo está em `docs/interface-pedra-e-cristal.md`.

- **Materiais:** painéis de ardósia com moldura de pedra e rebites de bronze, a faixa vermelha do cachecol de Asahi nos títulos, e botões de pedra que afundam.
- **Cor diz o que o botão faz:** azul é a ação principal, dourado melhora algo, vermelho gasta ou encerra, cinza é o resto.
- **Foco:** quatro cantos dourados em volta do item. Setas, mouse e a tecla desenhada no botão funcionam em todas as telas.
- **Mudança em números:** ao escolher, a tela mostra "antes → depois". Verde melhora, vermelho piora.
- **Festa:** raios girando e cristais caindo nas escolhas, na fusão, na vitória e nos recordes. Pode ser desligada nas Opções.

| Tela | Conteúdo |
|---|---|
| **Início** *(existe)* | A torre, o herói escolhido, Subir, Torre, Arsenal, Grimório, Opções e o que está mais perto de completar. A vila chega com a etapa dela |
| **Mapa da torre** *(existe)* | A torre em corte, com as janelas acesas nos andares vencidos, e a ficha do andar em foco: chefe, inimigos, melhor tempo e quem está preso ali |
| **Preparação** *(existe)* | Os seis heróis, a habilidade especial e as três peças. As últimas escolhas ficam lembradas |
| **Luta** *(existe)* | Vida e coleção à esquerda, relógio no alto, radar e fusão seguida à direita, habilidades embaixo |
| **Escolhas** *(existe)* | Três opções empilhadas. À esquerda, o que está com você; à direita, os atributos com a prévia |
| **Fusão** *(existe)* | Os dois elementos se chocam, e o nome da fusão surge numa faixa |
| **Pausa** *(existe)* | A ficha da build: poderes com nível e parte do dano, coleção, atributos, fusões ao alcance e a explicação do item em foco |
| **Arsenal** *(existe)* | Grade das peças por tipo e a página da peça: agora, próximo nível, efeito e a forja desenhada |
| **Grimório** *(existe)* | Seis abas: fusões, traços e habilidades, emblemas, relíquias, peças e raras |
| **Escadaria** *(existe)* | Andar vencido, tempo e a escolha entre Fonte e Baú |
| **Vitória** *(existe)* | Os andares vencidos com os chefes, e a escolha entre seguir sem fim e encerrar |
| **Fim** *(existe)* | Números da subida com o recorde, dano por poder, moedas e peças ganhas, fusões e achados |
| **Resgate** *(existe)* | O herói sai do espelho, com uma fala curta, o seu Dom, vida e velocidade |

Os recordes são **o andar mais alto** e **o melhor tempo de cada bloco** *(existe)*. O recorde atual de tempo sobrevivido continua guardado e passa a valer para a Torre Infinita.

---

## 12. Arte e som

### 12.1 Arte

- **Estilo:** o mesmo que você escolheu na opção B: 640×360, contorno escuro e proporção de anime.
- **Tamanhos:** heróis com cerca de 35 px; inimigos comuns entre 30 e 44 px; chefes entre 80 e 90 px.
- **Paleta por bloco:** Ruínas em pedra e musgo; Geleiras em azul e branco; Forja em carvão e laranja escuro; Reino Morto em roxo acinzentado; Cidade dos Céus em marfim e ouro pálido. Fundo sempre apagado, com cores vivas só para poderes, mana e perigos.
- **O que se aproveita:** o traço, as poses, o sistema de animação e os efeitos dos poderes.
- **O que se refaz no bloco 1:** roupa e cajado da heroína, 8 inimigos, 4 chefes, 4 cenários, santuários, tela de título e os ícones.

### 12.2 Som

**Situação:** efeitos sonoros aprovados em 22/12/2026.

- Os efeitos e a música continuam criados por código, e os poderes seguem tocando notas que combinam entre si.
- **Oficina de som** *(existe)*: cada efeito é fabricado com materiais (vidro, metal, pedra, madeira, fogo, água, eletricidade), em até 6 variações, enquanto o jogo abre. São 150 sons.
- **Todo golpe responde** *(existe)*: há som de acerto, de acerto em couraça e de crítico, e cada inimigo morre do seu jeito.
- **O som tem lugar** *(existe)*: vem do lado em que a coisa acontece, enfraquece de longe e ecoa conforme o andar. A masmorra ecoa mais que a floresta.
- **A música abre espaço** *(existe)*: ela recua nos golpes grandes, nas fusões e nos momentos de escolha.
- **Regra para não cansar** *(existe)*: um som repetido muito rápido vai ficando mais baixo, e nunca toca a mesma variação duas vezes seguidas.
- Cada andar novo precisa de quatro coisas: som de passo, som de fundo, detalhe solto (gota, pássaro) e eco. Cada inimigo novo precisa do som de morte.
- Saem as badaladas: o aviso de evento vira uma **trompa**, e o de chefe, **tambores**.
- Cada bloco ganha um tema próprio. O gosto da trilha depende do seu teste.

---

## 13. Tecnologia

Continua igual: arquivos JavaScript diretos, Phaser 4.3.0 na pasta do projeto, arte desenhada por código e colisão própria para a horda. Abre com `jogar.bat`.

**O que muda para caber uma torre:**

- **Andares como dados:** um arquivo por bloco em `src/dados/andares/`, com inimigos, pesos, chefe, evento, piso e perigo. Criar um andar não exige mexer na lógica.
- **Comportamentos em peças:** perseguir, investir, atirar, dividir, bloquear, saltar. Cada inimigo combina peças, para que 41 tipos não virem 41 códigos separados.
- **Desenhos por bloco:** só o bloco escolhido é desenhado ao entrar. Hoje, 454 desenhos levam cerca de 0,9 s; carregar a torre inteira de uma vez pesaria na memória e na abertura.
- **Progresso salvo:** o formato atual é ampliado, não trocado. Grimório, recordes e opções continuam. A subida em andamento fica numa gaveta à parte (`src/sistemas/subida.js`).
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

**Entrou também:** depois do andar 2, a escolha entre encerrar com vitória e continuar sem fim, que estava prevista para o fim do primeiro bloco. Por enquanto a subida sem fim repete os dois andares, com todos os inimigos misturados e chefes com 6 vezes mais vida a cada volta.

**Medido com robôs:** o cuidadoso venceu as 24 partidas, o distraído venceu 19 de 37, e o parado nunca passou do Golem. Sem fim, o cuidadoso aguenta de 17 a 25 min.

**Pergunta para você:** parece um mundo de fantasia que dá vontade de explorar?

### Etapa 7: Terra e Água **[N]**

**Entra:** 2 magias e 13 fusões (o jogo passa a 8 e 28), os 12 Emblemas, banir cartas, 2 relíquias, eventos que favorecem 3 elementos e o Grimório maior.

**Pronta quando:**
- [x] Todo par das 8 magias tem fusão.
- [x] Nenhum poder passa de 45% do dano de forma consistente em partidas sem alvo, e nenhuma fusão fica abaixo da metade da média.
- [x] Cada Emblema foi testado por robôs e muda o resultado sem dominar.
- [x] Com 300 inimigos, o custo por quadro continua abaixo de 16,7 ms.

**Medido com robôs:**

- **Partidas inteiras:** o cuidadoso venceu 24 de 24, e o distraído, 24 de 40 (na etapa 6 eram 19 de 37).
- **Fusões, sem alvo:** quando o robô pega o que aparece, a maior fatia média de uma fusão foi 37% do dano. É aqui que o limite de 45% está cumprido.
- **Fusões, de propósito:** quem persegue uma fusão tira dela, em média, metade do dano depois de fundir. Revoada Clara, Sentença Celeste e Relâmpago em Brasa chegam a dois terços, e a Legião Voltaica, a 59%. Cortar o dano delas quase não muda isso, porque elas alcançam a horda antes dos outros poderes. Fica para observar no seu teste: se uma delas deixar o resto da build sem graça, o caminho é mudar o alcance ou o ritmo.
- **Mudança nas antigas:** Legião Voltaica, Relâmpago em Brasa, Sentença Celeste, Revoada Clara e Farol Solar perderam de 12% a 36% de dano. Guarda Abissal ganhou cerca de 34%, e Boca do Vazio, 18%.
- **Emblemas:** sem nenhum, o robô distraído vence cerca de 42% das vezes. Com um deles, vence de 40% a 65%. O Invocador só vale a pena com aliados: sem eles, 30%; com a Legião Voltaica, 71%. A Muralha foi enfraquecida em relação à proposta, porque vencia 90%.
- **Velocidade:** com 300 inimigos e quatro poderes no máximo, um quadro custa 1,3 ms em média e 2 ms no pior 1%.

**Pergunta para você:** você montou uma build de propósito, ou só pegou o que apareceu?

**Sua resposta (22/12/2026):** "Peguei o que apareceu". A variedade existia, mas a tela não mostrava aonde cada carta levava. Daí vêm as duas etapas seguintes.

### Etapa 7.5: builds à vista **[N]**

**Situação:** construída, esperando o seu teste.

**Entra:** a pausa vira a ficha da build, com explicação de cada item, atributos e fusões possíveis; fusão-alvo com progresso na luta; cartas que mostram qual fusão nasce delas; Grimório aberto na hora da escolha; recomeçar pela pausa; dicas sobre fusões, Emblemas e banir.

**Muda no Grimório:** uma fusão se revela assim que você tem um dos dois elementos dela na partida. As outras continuam só com a pista.

**Pergunta para você:** você conseguiu escolher uma fusão e chegar nela?

### Etapa 7.6: equipamentos **[N]**

Dividida em duas, para você testar a base antes do topo.

**Parte 1, a coleção (aprovada):** os 12 modelos do Comum ao Raro, níveis, moedas, escolha na preparação, recompensa dos chefes, forja e a página de equipamentos.

**Parte 2, o que brilha (aprovada):** os 12 efeitos próprios, Lendário, Mítico, os 2 primeiros Únicos e os 3 Secretos, com brilho e som próprios para cada raridade.

**Pronta quando:**
- [x] O bloco 1 com três peças Comuns continua tão difícil quanto hoje, com diferença de até 5 pontos nos robôs.
- [x] Cada raridade vence mais que a anterior, e nenhuma peça vence sozinha: a melhor de cada tipo fica até 10 pontos acima da média da mesma raridade.
- [x] Seu progresso atual continua valendo.

**Medido com robôs na parte 1**, com o piloto distraído e 120 partidas por conjunto (margem de uns 9 pontos):

| Peças | Vitórias no bloco 1 |
|---|---|
| Nenhuma | 54% |
| Três Comuns iniciais | 58% |
| Outras três Comuns (Raiz, Brasas, Aprendiz) | 59% |
| Três Incomuns | 63% |
| Três Raras | 72% |
| Três Raras no nível 10 | 73% |

- Na primeira medida, as três iniciais **pioravam** o jogo (37% contra 57%). Por isso o preço dos cajados caiu de −5% para −3% e o do Manto de Penas, de −15 para −8 de vida.
- Peças Raras sozinhas ficam entre 52% e 70% de vitórias; a melhor de cada tipo fica até 8 pontos acima da média. Cajados e luvas foram medidos em 40 a 50 partidas cada, com margem maior.
- **A observar:** o ganho dos níveis não aparece nesta medida. Do 1 ao 10 a peça melhora 36%, mas isso é pouco perto do que uma raridade traz. Se subir de nível parecer sem graça no seu teste, o número por nível sobe na parte 2.
- Os robôs não escolhem magias pensando no cajado, então uma pessoa que combine os dois ganha mais que isso.

**Medido com robôs na parte 2**, com o piloto distraído. O bloco 1 quase não separa mais as raridades altas, então há uma segunda régua: quantos minutos o robô aguenta na subida sem fim.

| Peças | Raiz, Brasas e Aprendiz: vitórias no bloco 1 | Forja, Penas e Ferreiro: vitórias no bloco 1 | Forja, Penas e Ferreiro: minutos sem fim |
|---|---|---|---|
| Três Raras | 67% | 72% (parte 1) | 16,2 |
| Três Épicas | 86% | 70% | 15,6 |
| Três Lendárias | 95% | 77% | 17,3 |
| Três Míticas | 93% (só 14 partidas) | 76% | 17,9 |

- Margens: de 9 a 17 pontos nas vitórias e de 2 min nos minutos. Sem peças, o robô vence 64% e aguenta 13,8 min.
- **A escada só aparece com clareza no primeiro trio.** No segundo, Raro e Épico empatam: a Mão Certa pede um alvo de fusão, e esse robô não marca alvo. Uma pessoa que marca deve ganhar mais.
- Lendárias sozinhas vencem de 56% a 78%. A melhor de cada tipo fica até 8 pontos acima da média do tipo.
- Únicos e Secretos sozinhos vencem de 72% a 84%, com 64 partidas cada.
- O nível 10 continua discreto: três Míticas no nível 10 aguentam 17,8 min, contra 17,9 no nível 1.
- Com 300 inimigos e três efeitos ligados, a lógica do jogo gasta 0,2 ms por quadro, com pico de 2,4 ms.

**Pergunta para você:** você escolheu o equipamento pensando na build, e quis jogar mais uma para melhorar uma peça?

**Para testar sem esperar a sorte:** o endereço `http://localhost:5180/?mostruario` abre o jogo com as peças altas e os 2 Únicos liberados, numa gaveta separada do seu progresso. As Secretas não aparecem ali.

**Pergunta da parte 2:** quando uma peça Épica ou melhor apareceu, você sentiu que ela mudou o jeito de jogar?

### Etapa 8: Sangue e Tempo **[N]** (construída, falta o seu teste)

**Entra:** 2 magias e 17 fusões (o jogo passa a 10 e 45), as relíquias Cálice Escuro e Ponteiro Perdido e o Cajado do Juramento.

**Pronta quando:**
- [x] Todo par das 10 magias tem fusão.
- [x] Nenhum poder passa de 45% do dano de forma consistente em partidas sem alvo, e nenhuma fusão nova fica abaixo da metade da média quando perseguida.
- [x] As sete builds de exemplo da seção 6.2 vencem os andares 1 e 2 com o robô cuidadoso. Seis vencem sempre; a Última Gota, quatro em cada cinco.
- [x] Com 300 inimigos, o custo por quadro continua abaixo de 16,7 ms.

**Medido com robôs:**

- **Partidas inteiras:** o cuidadoso venceu 35 de 36, e o distraído, 59 de 100. Na etapa 7, o distraído vencia 24 de 40, então a dificuldade não mudou. Uma vitória dura cerca de 11 minutos.
- **Builds de exemplo:** Rei dos Mortos, Jardim Imóvel, Vento nos Pés, Alquimista, Caçador de Guardiões e Eremita venceram 8 de 8 cada uma. A Última Gota venceu 13 de 16: ela vive com pouca vida, e perder às vezes faz parte dela.
- **Fusões, sem alvo:** a maior fatia média de uma fusão, entre as que apareceram em pelo menos quatro partidas, foi 40% do dano (Magma, na mão do cuidadoso). Entre as novas, a maior foi 26% nessa rodada final.
- **Fusões novas, de propósito:** depois de fundir, elas fazem de 28% a 64% do dano. Martírio e Maré Rubra são as mais altas, como já acontecia com as três mais fortes da etapa 7. Trono de Espinhos e Fúria Rubra são as mais baixas, e foram reforçadas. A Fúria ganhou mais 12% depois dessa medida, e a fatia dela não foi medida de novo.
- **Magia inicial:** o distraído que começa com Tempo vence 26 de 60, e com Sangue, 14 de 40. Fogo, Água, Raio e Gelo ficaram entre 35% e 55%.
- **Velocidade:** com 300 inimigos e quatro poderes no máximo, a lógica gasta de 1,3 a 1,7 ms por quadro em média, com pico de 5,9 ms.

**Pergunta para você:** duas partidas seguidas pareceram jogos diferentes?

### Interface nova: Pedra e cristal **[N]** (construída e aprovada)

**Entrou, em quatro partes:** início, preparação, opções e história; a luta; as escolhas e a fusão; Arsenal, Grimório, pausa, vitória e fim. Detalhes na seção 11.1 e em `docs/plano-interface.md`.

**Pergunta para você:** alguma tela ainda faz você parar para procurar onde está a informação?

### Etapa 9: o primeiro bloco completo (construída, falta o seu teste)

**Entrou:** andares 3 e 4 com quatro inimigos, o Lich, O Reflexo, o mapa da torre, o resgate de Nagi, já jogável, e os tempos de cada andar e do bloco.

**Pronta quando:**
- [ ] O robô atento vence o bloco entre 40% e 60% das partidas. **Quase:** Nagi está na faixa, e Asahi fica um pouco acima.
- [x] Todo ataque do Reflexo pode ser evitado, com qualquer combinação de elementos.
- [x] Jogar com Nagi é diferente de jogar com Asahi.

**Medido com robôs**, em partidas inteiras de quatro andares e sem peças:

| Robô | Vitórias com Asahi | Vitórias com Nagi |
|---|---|---|
| Cuidadoso (reage a cada quadro) | 13 de 13 | 12 de 13 |
| Atento (reage como uma pessoa) | 47 de 74 (64%) | 45 de 76 (59%) |
| Distraído | 5 de 44 (11%) | 2 de 44 (5%) |

- A margem do atento é de uns 11 pontos. Somando os dois heróis, ele vence 61%. As quedas se espalham: 1 no andar 1, 13 no 2, 28 no 3 e 16 no 4.
- Subir mais o dano dos andares 3 e 4 não mudou esse resultado, por isso ficou como está. Se o seu teste disser que está fácil, o caminho é outro, como mais elites.
- **Chefes, com o atento:** o Lich dura uns 45 s, e O Reflexo, cerca de 1 min (na mediana).
- **Justiça:** os 4 ataques do Lich e os 16 do Reflexo, contando os do evento absorvido, tiveram saída a pé em 150 de 150 tentativas cada, a 81 px/s e com 0,3 s de reação. A formação do Lich é feita de inimigos e foi medida só em luta. Um segundo verificador, feito à parte, chegou ao mesmo resultado.
- **Nagi e Asahi:** no primeiro segundo de fuga, Nagi percorre 183 px com duas esquivas, e Asahi, 134 px com uma. Em troca, Nagi aguenta 4 golpes de 22 de dano, e Asahi, 5.
- **Velocidade:** com 300 inimigos, chefe e três fusões, 128 e 129 quadros por segundo nos andares 3 e 4, no meu teste.

**Subida guardada [N]** (acrescentada depois da entrega)

Antes, fechar a página no meio de uma subida perdia os recordes, as moedas e as descobertas dela. Agora:

- **A cada andar novo, a subida fica guardada.** Fechou a página ou escolheu "Sair" na pausa? "Continuar", no início, volta para o começo do andar em que você estava, com a vida, as magias, as relíquias e as peças com que chegou nele.
- **Com o guardião vencido, a volta é na escadaria.** Peça, relíquia, Fonte ou Baú já escolhidos não se repetem, e a oferta de três peças é a mesma.
- **No andar 1 não há de onde continuar.** Se a página fechar ali, a subida se encerra e o que ela rendeu fica com você.
- **"Nova subida"** encerra a guardada, com os ganhos, e pede um segundo toque.
- **Cair continua sendo cair:** a subida guardada some, mesmo se a página fechar durante a queda.
- **O que é aceito:** quem fecha a página antes de cair recomeça o andar. Num jogo de navegador, perder a subida por acidente seria pior do que essa brecha.
- **De onde veio:** Enter the Gungeon guarda a partida entre um andar e outro, e Returnal, num ponto que some quando se volta. Só a ideia de guardar ali foi aproveitada.

**Pergunta para você:** vencer o bloco deu vontade de ver o próximo?

### Etapa 10: montar o seu herói

**Entra:** 20 caminhos com herança, Altar Proibido com 6 pactos e União dos Seis.

**Pronta quando:**
- [ ] Nenhum caminho rende mais de 25% além do outro.
- [ ] Nenhum poder soma mais de 45% do dano de forma consistente.

**Pergunta para você:** duas partidas com o mesmo poder inicial ficaram diferentes?

### Etapas 11 a 15: o resto da torre

| Etapa | Entra | Pergunta para você |
|---|---|---|
| **11** | Geleiras (andares 5 a 8) e Setsu | O gelo mudou o seu jeito de andar? |
| **12** | A Vila da Torre, com moedas, moradores e os primeiros visuais | Há motivo para voltar mesmo depois de perder? |
| **13** | Forja (andares 9 a 12) e Rai | Os andares continuam surpreendendo? |
| **14** | Reino Morto (andares 13 a 16) e Yoru | A escuridão dá tensão sem irritar? |
| **15** | Cidade dos Céus (andares 17 a 20), Akari, Eira e o final | O final valeu a subida? |

**Cada bloco fica pronto quando:** cada andar pede um jeito próprio de se mover, todos os ataques de chefe têm rota segura, o robô atento vence entre 40% e 60% das partidas e a meta de 60 FPS se mantém.

### Etapa 16: para voltar sempre

**Entra:** Torre Infinita, 10 Provações, 30 missões, Andar do Dia e balanceamento final.

**Pergunta para você:** o jogo ainda surpreende depois de 20 partidas?

---

## 15. Riscos

| Risco | Como tratar |
|---|---|
| 41 inimigos e 20 chefes é muito conteúdo | Um bloco por etapa. Se um bloco não agradar, os seguintes mudam antes de serem feitos |
| 45 fusões: algumas saírem fracas, iguais ou inúteis | Entram em duas etapas, sempre com todos os pares completos. O simulador compara todas, e a que se jogar igual a outra é refeita |
| Tela confusa com tantos efeitos | Cor própria por elemento, limite de efeitos por poder e conferência com 300 inimigos |
| Vinho do Sangue confundir com os avisos de perigo, que são rosa | O Sangue usa um tom escuro com contorno claro; o rosa continua só para perigo |
| Andares parecidos entre si | Todo bloco tem um perigo próprio, e todo inimigo novo precisa mudar como você se move |
| Repetir o mesmo bloco cansar | Começo direto em qualquer bloco liberado, eventos sorteados, heróis e caminhos diferentes |
| Equipamento forte deixar o jogo fácil ou obrigar a repetir partidas | Teto de força, blocos medidos com o equipamento esperado, sorte protegida e forja que aproveita toda peça |
| Seis heróis difíceis de equilibrar | Todos usam as mesmas magias; só mudam atributos e Dom. O simulador testa um por um |
| Desempenho e memória | Desenhos carregados por bloco; medição em toda etapa |
| Semelhança excessiva com uma obra | Seguir a seção 1.4 e revisar nomes e visuais a cada bloco |
| Nomes já usados por outros | Nenhum nome deste documento foi pesquisado; verificar o do jogo antes de publicar |

---

## 16. Para você decidir

1. **Nome da heroína:** Asahi, já em uso no jogo. Se preferir outro, é fácil trocar.
2. **Nome do jogo:** "Torre dos Seis" é provisório. Recomendo decidir depois de ver o primeiro bloco pronto.
3. **As quatro magias novas:** Terra, Água, Sangue e Tempo. Recomendo estas porque cada uma joga de um jeito que ainda não existe. Trocar uma delas agora é fácil; depois de pronta, não.
4. **Os Quatro Primeiros como personagens secretos:** Eira e mais três, liberados depois do andar 20. Recomendo decidir só quando os seis heróis estiverem prontos.
5. **Ordem das etapas:** a vila vem depois do segundo bloco, para já haver lugares novos quando ela abrir. Recomendo manter.
