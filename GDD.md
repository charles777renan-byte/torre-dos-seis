# TORRE DOS SEIS (nome provisório)

**Documento de design do jogo (GDD), versão 0.10, 23/12/2026**
**Mais recente (28/12/2026): Rai já é jogável, com golpe, habilidade, três peças, conjunto, cinco conquistas e sete skins. O jogo tem 12 andares, 12 chefes e 4 heróis. Falta o seu teste com ele e com os andares 11 e 12. O desenho e as medidas estão em `docs/forja.md`.**

**Antes (27/12/2026): a Forja está completa, com os andares 11 (Oficina dos Autômatos) e 12 (Coração do Vulcão), o Colosso Sete, a Fênix Negra, a Erupção e o resgate de Rai. O jogo tem 12 andares, 12 chefes e 3 heróis. Falta o seu teste destes dois andares; depois dele vem a parte 3, com Rai jogável.**

**E antes (26/12/2026): Setsu já é jogável, com golpe, habilidade, três peças, conjunto, cinco conquistas e sete skins. O jogo tem 8 andares, 8 chefes e 3 heróis. Falta o seu teste com Setsu.** O resto desta situação é de 23/12.

Situação: **a etapa 9 está pronta, e a etapa 9.5 tem as cinco partes construídas: golpes de cada herói, visual mais forte, moedas e loja, conquistas e skins. Falta o seu teste.** Depois dela vieram a nova tela de vestir os heróis e o tamanho da interface da luta, também à espera do seu teste. **Da etapa 10, a parte 1 (os 20 caminhos) foi aprovada, e a parte 2 (a herança nas fusões) está construída, à espera do seu teste.** A interface Pedra e cristal foi aprovada. O jogo tem hoje **4 andares, 2 heróis, 10 magias com dois caminhos cada, 45 fusões, 12 técnicas com forma final, 12 traços, 12 Emblemas, 12 relíquias e 13 equipamentos em seis raridades, mais 2 Únicos e 3 Secretos**, além da **loja de Kuri**, com peças que mudam a cada subida e 6 melhorias permanentes, de **60 conquistas** com prêmio e de **14 skins**. A etapa 7.6 foi aprovada nas duas partes. A versão anterior está em `docs/GDD-v0.9.md`, e o desenho desta etapa, em `docs/etapa-9.md`. Os desenhos do tema antigo estão em `docs/guardado/`.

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

- **Visuais (skins):** cada herói tem sete, que mudam só a aparência: quatro se compram com as moedas do jogo, nunca com dinheiro real, e três vêm só de conquistas feitas com ele **[N]**. O pano vermelho, no cachecol ou nas fitas, fica em todas. A lista está na seção 9.0.1.

### 2.3 Os seis heróis **[N]**

Cada bloco da torre guarda um herói. Resgatado, ele vira personagem jogável e pode subir qualquer bloco já liberado. **Todos podem aprender as dez magias**, porque o pergaminho ligou os seis. O que muda é o começo e o jeito de jogar.

| Herói | Magia inicial | Vida | Velocidade | Dom | Onde está |
|---|---|---|---|---|---|
| **Asahi** *(existe)* | Fogo | 100 | 90 | **Faísca Teimosa:** a primeira fusão da partida já nasce no nível 2 | Desde o início |
| **Nagi** *(existe)* | Vento | 80 | 99 | **Dois Passos:** guarda 2 esquivas em vez de 1. Soma com o Manto de Penas Lendário | Andar 4 |
| **Setsu** *(existe)* | Gelo | 130 | 81 | **Abraço Frio:** quem encosta nela fica 55% mais lento por 1,5 s. Não vale para chefes | Andar 8 |
| **Rai** *(existe)* | Raio | 90 | 104 | **Embalo Elétrico:** a cada 300 px corridos, o golpe seguinte é crítico. Uma faísca nos pés avisa | Andar 12 |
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
| 2:15 | Surge o Altar Proibido, se você ainda tiver lugar para um pacto |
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
    ┌┴─────┴┐ 5-8  Geleiras           5 e 6 prontos, 7 e 8 a seguir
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

**Perigo do bloco:** chão que escorrega. Aprender a frear faz parte da luta. **Andares 5 e 6 construídos em 25/12/2026; depois deles você pediu para seguir. Andares 7 e 8 construídos em 26/12/2026, falta o seu teste.**

**Como o gelo funciona:** nele você corre até 40% mais. Para frear, aperte o lado contrário. Correndo rápido acende a **Disparada**: três faíscas, e cada uma atropela um inimigo comum sem ferir você, abrindo a horda em volta. Elites e chefes ferem como sempre. Um pedaço curto de neve (0,6 s) não a apaga.

**O tempo de cada andar** tem cenas marcadas: cristais em fila, a primeira alcateia, cerco, cardume, a sombra da Serpente, momentos de respiro e quietude antes do chefe.

**Dois jeitos de chegar:** depois do andar 4, "Subir para as Geleiras" leva tudo o que você montou; ou comece direto no andar 5, do nível 1, com duas cartas a mais.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **5. Gruta de Gelo** | **Slime Glacial:** deixa uma placa escorregadia ao morrer. **Lobo Branco:** caça em trio e cerca pelos lados *(existem)* | **Urso Ancestral:** patadas que levantam blocos de gelo. Se a investida bater num deles, ele cai e leva 35% a mais *(existe)* |
| **6. Lago Congelado** | **Peixe-lança:** salta de buracos marcados no gelo. **Ondina:** puxa você e a horda na direção dela; chegar perto a cala *(existem)* | **Serpente do Lago:** divide a tela com o corpo e encalha se você a atrair para uma ilha de neve *(existe)* |
| **7. Forte dos Gigantes** | **Escudeiro:** o escudo gasta na frente; nas costas ele leva 50% a mais. **Arremessador:** o bloco cai na marca e também fere a horda *(existem)* | **Rei Gigante:** cada pisão abre um buraco, que serve de abrigo contra a onda dele. Se pisar num buraco que já existe, o pé afunda e ele leva 80% a mais *(existe)* |
| **8. Ninho do Dragão** | **Filhote:** o sopro vira uma estrada de gelo, e ele cai sentado. **Cultista:** cura quem ele liga com fios; se cair antes, os ligados congelam *(existem)* | **Dragão Branco:** o sopro dele vira um leque de gelo em que ele não se firma. Bata nele ali com a Disparada acesa: ele cai e leva mais que o dobro de dano *(existe)* |

**Cada andar pede um jeito de andar:** no 5 você segue o trilho de gelo; no 6 vai de ilha em ilha; no 7 gira em volta (do escudo, da muralha e dos buracos do Rei); no 8 chama o sopro e volta deslizando por cima dele.

**Cenas do 7:** uma fila de escudos que cruza a tela, os passos do Rei que abrem buracos e uma muralha que sobe com arremessadores atrás. **Cenas do 8:** a sombra do Dragão no alto, três Cultistas em roda de um Filhote que dorme, e a Nevasca com um olho calmo onde as cascas caem.

**Resgate:** Setsu, dentro de um bloco de gelo no ninho. O bloco trinca durante a luta, abre-se quando o Dragão cai, e uma cena curta mostra Setsu a salvo na loja de Kuri. Ela acorda, se apresenta e passa a poder ser escolhida na Preparação *(existe)*. Quem já tinha vencido o bloco a recebe ao abrir o jogo.

### 3.6 Bloco 3: Forja (andares 9 a 12)

**Perigo do bloco:** lava que avança e recua. O espaço seguro muda de lugar.

| Andar | Inimigos novos | Chefe |
|---|---|---|
| **9. Minas** | **Kobold:** cava e surge perto, com a terra tremendo antes. **Barril Vivo:** corre e explode, ferindo também a horda | **Verme das Minas:** mergulha e emerge onde o chão racha |
| **10. Rio de Lava** | **Salamandra:** deixa um rastro de fogo. **Slime de Magma:** divide-se em dois e queima o chão | **Titã de Magma:** cresce com o tempo; bater forte o faz encolher |
| **11. Oficina dos Autômatos** | **Autômato:** anda em linha reta e vira em ângulo de 90°. **Torreta:** parada, atira em cruz | **Colosso Sete:** perde partes, e cada parte solta ganha um ataque |
| **12. Coração do Vulcão** | **Cavaleiro de Cinza:** escudo que só quebra com 6 acertos. **Centelha:** pequena, explode em cadeia com as vizinhas | **Fênix Negra:** renasce uma vez do ovo; destruir o ovo a tempo evita a volta |

**Resgate:** Rai, que virou a bateria da oficina *(existe)*. Na loja de Kuri ele conserta a caixa registradora, dorme em pé, acorda, se apresenta e passa a poder ser escolhido na Preparação. Quem já tinha visto a cena só até o sono volta direto para a hora em que ele acorda.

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

**Total: 41 tipos de inimigo e 20 chefes.** Hoje existem 15 inimigos, mais o casulo, e 6 chefes.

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
| Trocar de aba no Grimório e em Melhorar peças | Tab ou Q |
| No Arsenal: outro herói, espaço, vestir as melhores, melhorar | Tab ou Q; 1, 2 e 3; B; M |
| Pausar | Esc ou P |
| Ligar ou desligar o som | M |

O jogo pausa sozinho se a janela perder o foco.

### 4.3 Habilidades especiais

Você escolhe **uma** antes da partida: a própria do herói ou uma das que servem para todos.

| Habilidade | Nome antigo | Como funciona | Recarga |
|---|---|---|---|
| **Carga em Chamas** *(só Asahi)* **[N]** | | Avança 170 px sem se ferir, com 34 de dano (+4 por nível) em quem estiver no caminho, deixa o chão aceso e explode na chegada: 72 px, 60 de dano (+7 por nível) | 18 s |
| **Oito Ventos** *(só Nagi)* **[N]** | | Salta entre inimigos sem se ferir, com até 8 chutes de 36 (+4 por nível). Ninguém leva dois enquanto houver outro. A chegada solta uma rajada de 58 px | 17 s |
| **Bloco Eterno** *(só Setsu)* **[N]** | | Por 2,6 s, ela vira um bloco de gelo que desliza com as setas e não se fere. Atropela com 22 de dano (+2,1 por nível). No fim, ou com Espaço de novo, estoura: 60 px, 46 de dano (+4,4 por nível), e até 70% a mais conforme quantos atropelou. Quem sobrevive fica preso no gelo | 24 s |
| **Circuito Fechado** *(só Rai)* **[N]** | | Por 4 s, ele corre 40% mais e deixa um fio de luz no chão. Quando o fio se cruza, tudo dentro da volta leva 110 de dano (+11 por nível) e fica preso 0,8 s. Se o tempo acaba com ele aberto, o fio inteiro estoura, com 45% do dano | 20 s |
| **Pulso Arcano** | Badalada | Onda de 110 px com 40 de dano (+4 por nível), forte empurrão e 0,4 s de invulnerabilidade. Apaga projéteis | 14 s |
| **Recinto** | O mesmo | Cúpula fixa de 130 px por 5 s. Dentro dela, inimigos ficam 50% mais lentos e todo golpe seu é crítico | 40 s |
| **Tempo Parado** | Pausa Geral | O mundo para por 3 s, menos você. O dano se acumula e cai de uma vez no fim | 45 s |
| **Salto Espelhado** | Contratempo | Teleporta 130 px e deixa uma imagem que atrai inimigos por 2 s e explode, com 40 de dano (+4 por nível). Guarda 2 usos | 7 s por uso |
| **Sobrecarga** ✦ | Refrão | Por 4 s, as magias e o golpe recarregam em dobro. Uma roda no chão mostra os seus elementos. Mirela ensina | 35 s |
| **Contragolpe** ✦ | Réplica | 0,4 s de guarda. O golpe que vier não fere, devolve 200 de dano (+8 por nível) em 95 px e deixa você 0,6 s sem se ferir. Nara ensina | 12 s |

As com ✦ só podem ser escolhidas depois que essa pessoa volta para a Vila (seção 9.0.2).

Chefes sofrem o dano, mas não são empurrados, têm só 25% de lentidão no Recinto e voltam a se mover após 1,5 s no Tempo Parado.

#### Golpes corpo a corpo **[N]** *(existe)*

Cada herói tem um golpe só dele. Sai sozinho quando há alguém perto, não ocupa espaço de magia, sobe de grau nos níveis **5, 10, 16 e 24** e ganha +5% de dano por nível.

| Herói | Golpe | Como funciona | O que cada grau traz |
|---|---|---|---|
| **Asahi** | **Cajadada em Brasa** | Duas cajadadas em leque e uma batida que racha o chão e deixa fogo. 11, 11 e 24 de dano a cada 2,2 s | Bate mais longe; vem mais depressa; o fogo cobre mais chão; a batida racha tudo em volta |
| **Nagi** | **Chute Ventania** | 2 chutes giratórios de 10 em toda a volta, a cada 1,7 s. Correndo, o descanso passa 1,5 vez mais rápido | Alcança mais longe; um chute a mais; vem mais depressa; quatro chutes seguidos |
| **Setsu** | **Martelo de Geada** | Uma martelada pesada à frente, de 27 de dano a cada 2,3 s. Dói 40% a mais em quem está lento ou preso, que leva um floco sobre a cabeça | Bate mais longe; vem mais depressa; pontas de gelo brotam à frente; duas marteladas seguidas |
| **Rai** | **Par de Faíscas** | Três estocadas estreitas à frente, a cada 1,3 s. Se a primeira for crítica, uma faísca salta para mais dois | Alcança mais longe; a faísca salta para mais um; vem mais depressa; cinco estocadas, e a última atravessa |

Yoru e Akari chegam com o golpe e a habilidade deles.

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
| **Golpe Já Visto** (novo) | Cada golpe de um tipo de inimigo tira 8% do dano que ele causa em você. Até 40% | *Saint Seiya* |
| **Clarão Negro** (novo) | Seus acertos críticos explodem e ferem quem estiver em volta | *Jujutsu Kaisen* |
| **Marcha Alta** (novo) | Depois de esquivar, você corre 20% mais e ataca 20% mais rápido por 3 s | *One Piece* |
| **Exagero** (novo) | A cada 40 s, uma explosão enorme cai no maior grupo. Por 2 s depois dela, você anda devagar | *KonoSuba* |
| **Análise** (novo) | Quem leva dano de 3 fontes diferentes fica exposto: recebe 20% mais dano de tudo | *Dr. Stone* |
| **Sombra Fiel** (novo) | Sua sombra repete cada golpe corpo a corpo com metade do dano | *JoJo* |

### 4.11 Santuários

Lugares especiais que surgem perto da heroína, com uma seta na borda da tela, e somem após 45 s. No máximo 2 ao mesmo tempo.

| Santuário | Nome antigo | O que fazer | Recompensa |
|---|---|---|---|
| **Baú Selado** *(existe)* | Sino Rachado | Ficar 6 s no círculo enquanto a horda aperta | 1 entre 2 relíquias |
| **Fonte de Cura** *(existe)* | Lanterna de Papel | Só chegar até ela | Cura 20% e atrai a mana da tela |
| **Altar Proibido** *(existe)* | Altar Dissonante | Tocar e decidir | 1 entre 2 pactos, ou recusar |
| **Aldeão Perdido** | Morador Adormecido | Protegê-lo por 15 s; a horda vai atrás dele | Moedas e 1 novo sorteio |

### 4.12 Relíquias

Até **4** por partida. Vêm do Baú Selado e da primeira vitória sobre cada chefe. As doze primeiras saem desde o começo; as com ✦ são trazidas pela Vila. Vela Invertida e Moeda de Duas Faces *(existem)* entram nos baús quando Otto volta; Espelho Rachado e Estrela de Bolso *(existem)*, quando Haldo volta.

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
| **Vela Invertida** ✦ | Abaixo de 40% de vida, +30% de área | Quem luta no limite |
| **Moeda de Duas Faces** ✦ | Dobro de elites; a cada 3 abatidos, uma carta extra | Partidas agressivas |
| **Espelho Rachado** ✦ | 20% do dano das fusões se repete 0,5 s depois | Fusões |
| **Estrela de Bolso** ✦ (era Caixa de Música) | Subir de nível solta uma onda de 120 px com 60 de dano | Mana |

### 4.13 Equipamentos **[N]** (construído)

Você escolhe **antes de subir**, na tela de preparação: um cajado, um manto e um par de luvas. As peças **ficam com você** entre as partidas. O equipamento dá o plano; as cartas dizem se ele deu certo.

São **145 peças** no plano para todos os heróis: 21 modelos que existem em seis raridades, 4 que nascem Míticos, 9 Únicos e 6 Secretos. Hoje há 117, com 17 modelos: os 13 da tabela abaixo, os dois das Geleiras e os dois da Forja. Faltam 4 modelos, dois por bloco novo (ver "Peças gerais dos próximos blocos"), e 4 Únicos, que chegam com os chefes desses blocos. Fora essa conta, cada herói tem três modelos só dele (ver "Peças dos heróis", na etapa 9.5).

**Cada herói lembra a própria roupa.** Uma peça comum pode estar em dois heróis, porque só um sobe por vez.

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

**Como cada raridade aparece (pedido e escolhido em 25/12/2026, falta o teste).** A casa da peça é que conta a raridade, com três sinais juntos: o metal da moldura, a joia no pé (que ganha um lado a cada degrau) e o fundo. Assim dá para reconhecer sem depender da cor.

| Raridade | Moldura | Joia | Fundo |
|---|---|---|---|
| Comum | Ferro fino | Círculo | Pedra lisa |
| Incomum | Verde, com cantoneiras | Triângulo | Listras |
| Raro | Azul, com cravos nas quinas | Losango | Faixa de luz |
| Épico | Roxa, com pontas | Pentágono | Redemoinho e estrelas |
| Lendário | Ouro, com coroa | Hexágono | Raios que giram |
| Mítico | Ferro em brasa, com lâminas e chama | Estrela | Fogo que sobe |
| Único | Argolas nas quinas | Olho | Ondas |
| Secreto | Partida, com cacos que flutuam e mudam de cor | Estrela de quatro pontas | Céu estrelado |

- Do Épico para cima a casa se mexe; as três primeiras ficam paradas, para o topo se destacar.
- A peça fica sempre dentro da moldura. Só os enfeites passam da borda, até 6 pontos.
- Vale no Arsenal, em Melhorar peças, na loja, na Preparação, no Grimório, nas peças dos chefes e no resumo. Casas muito pequenas (forja, dano por peça, Pausa) ficam só com a borda na cor.
- Cada desenho é feito uma vez, na primeira vez que aparece (`src/arte/raridades.js`).

#### Os 13 primeiros modelos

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

#### Peças gerais dos próximos blocos **[N]** (aprovado em 25/12/2026; as das Geleiras e as da Forja estão construídas, falta o seu teste)

Cada bloco novo traz **duas peças que qualquer herói pode vestir**, com o tema do lugar. Assim, quem joga sempre com o mesmo herói também encontra novidade do andar 5 ao 20.

| Bloco | Etapa | Tema das duas peças |
|---|---|---|
| **Geleiras** (5 a 8) | 11 | **Manto de Nevisco:** esquiva 15% mais longa e +3% de dano sofrido; no Épico, a esquiva deixa uma pista de gelo. **Luvas de Anzol:** coleta 20% maior e -4% de área; no Épico, puxam inimigos a cada 8 s *(existem)* |
| **Forja** (9 a 12) | 13 | **Cajado de Pavio:** +6% de dano e coleta 6% menor; no Épico, a cada 40 abates o próximo inimigo a cair explode como um Barril. **Manto de Fuligem:** 5% menos dano recebido e velocidade 3% menor; no Épico, levar um golpe deixa uma poça de lava que só fere a horda *(existem)* |
| **Reino Morto** (13 a 16) | 14 | Escuridão, almas e lanternas |
| **Cidade dos Céus** (17 a 20) | 15 | Altura, nuvens e luz |

- Seguem as regras dos 13 modelos: seis raridades, níveis, um ganho com preço, efeito próprio no Épico e segunda parte no Lendário.
- **Proposta:** começam a cair no bloco delas e, dali em diante, em todos. Na loja, só aparecem depois que o bloco for liberado.
- O efeito precisa servir em qualquer andar, e não só no bloco de onde a peça vem.
- Nomes, espaços e números são desenhados na etapa de cada bloco. Nenhuma pode ficar mais de 10 pontos acima da média da mesma raridade.
- **A conferir na etapa 11:** a página Peças do Grimório precisa comportar 21 modelos.

#### Níveis

- Toda peça vai do nível **1 ao 10**. Cada nível deixa o ganho 4% mais forte. As Luvas de Ferreiro e de Escriba ganham em unidades, que não crescem aos poucos. Por isso trazem também +3% de dano e +3% de área, e é esse número que o nível aumenta.
- Subir do nível `n` custa `10 × n` **moedas da torre** (seção 9). Do 1 ao 10 são 450.
- Os números ficam sob controle: um cajado vai de **+12%** (Comum, nível 1) a perto de **+29%** (Mítico, nível 10).

#### Como conseguir

- **Você começa** com três peças Comuns, uma de cada tipo.
- **Chefes:** cada um deixa escolher 1 entre 3. As duas recusadas viram moedas. Vale mesmo que você perca depois.
- **Forja:** gaste 2 peças da mesma raridade para subir uma terceira. Ela mantém o nível. Vai até Mítico. Peças equipadas ou trancadas nunca são gastas, e a tela mostra quais serão antes de você confirmar.
- **Loja de Kuri:** peças que mudam a cada subida, em troca de moedas (seção 9.0).
- **Vender:** 5 moedas no Comum, 12, 30, 75, 200 e 500 no Mítico. Únicos e Secretos não se vendem. Ao vender ou gastar uma peça na forja, metade das moedas postas nos níveis dela volta.
- **Limite:** 120 peças (eram 90 antes de Setsu). Com a coleção cheia, a peça nova vira moedas. Com os modelos novos, conferir se basta.
- **Sorte protegida:** a cada 8 escolhas sem nada Épico ou melhor (6 ou 4 com o Faro de Raposa), a próxima traz um. Se o herói ainda não tem uma das peças dele em Épico, é ela que vem.
- **Subida sem fim:** os andares seguem contando. A partir do 5º, as chances são as do bloco 2; do 9º, as do bloco 3.
- **Míticas de nascença [N]:** quatro modelos que só existem em Mítico, um de cada. Do andar 5 em diante, um guardião pode trazer uma no lugar de uma das três peças: 10% no bloco 2 e 16% no bloco 3. Depois de seis guardiões sem nenhuma, a próxima vem com certeza. Não se vendem, não vão para a forja e não contam no limite de uma Única ou Secreta.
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

#### Peças novas da segunda leva **[N]** (construída, falta o seu teste)

Quatro Míticas, três Únicas e três Secretas. Todas têm um efeito grande, que aparece na tela.

| Peça | Como se ganha | O que faz |
|---|---|---|
| **Cajado Estelar** | Mítica de nascença | **Constelação:** a cada 8 abates, uma estrela nasce onde o inimigo caiu. Com 6, elas se ligam e queimam quem está dentro do desenho. **II:** uma estrela cadente cai em cada ponta |
| **Manto Desmedido** | Mítica de nascença | **Grande Demais:** com 80 abates, você dobra de tamanho por 6 s, os comuns não ferem você e cada passo treme o chão. **II:** ao encolher, você cai com tudo e joga a horda longe |
| **Luvas da Sorte** | Mítica de nascença | **Sorte Lançada:** a cada 12 s, um dado rola: vento, gelo, mana, cura, fúria ou, no 6, tudo de uma vez. **II:** rolam dois dados, e iguais valem em dobro |
| **Manto do Prodígio** | Mítica de nascença | Mana (o que faz você subir de nível) +45%. **Salto de Nível:** cada nível que você sobe puxa toda a mana do chão e solta uma onda que joga a horda longe. **II:** a onda também fere |
| **Cajado da Goela** | Única: vença o Verme das Minas fazendo ele engolir um Barril Vivo e levando no máximo 3 golpes dele | **Fome de Pedra:** a cada 12 s, uma goela sai do chão sob o maior grupo e engole até 10 comuns. Com a Boca do Vazio, cabem 16 |
| **Manto do Ninho** | Única: vença a Fênix Negra quebrando o ovo antes que ele choque | **Berço de Cinzas:** com menos de 30% da vida, você vira um ovo por 2 s, choca em fogo e cura 20%. Volta em 60 s, ou em 40 s com a Brasa Eterna |
| **Luvas do Outro Lado** | Única: vença o Reflexo esquivando no máximo 3 vezes | **Linha do Espelho:** um espelho fica no chão, seu reflexo anda do outro lado, e a luz entre vocês corta a horda. Com o Prisma, ele fica 9 s |
| Um cajado | Secreta | Uma magia que você não tem luta do seu lado de tempos em tempos |
| Um manto | Secreta | Parado, o tempo da torre anda mais devagar que o seu |
| Um par de luvas | Secreta | De tempos em tempos, uma carta recusada vem junto |

As fichas moram em `src/dados/equipamentos.js`; os efeitos, em `PecasMiticas.js`, `PecasUnicas.js` e `PecasSecretas.js`, na pasta `src/entidades`. Cada uma só é criada para quem a veste. Na sala de testes, o botão **Raras** passa pelas duas da Forja, por três Míticas juntas, pelo Manto do Prodígio e por cada Única. As Secretas não aparecem lá.

**Medidas com robôs** (sair do andar 9 com uma magia só e passar de 10 minutos, 41 a 67 subidas por peça): sem peça, de 67% a 78% conforme a rodada. O Manto do Prodígio não mudou quantas subidas deram certo (83%, contra 82% sem peça), mas levou ao nível 44 em 10 minutos, contra 34. Míticas: Sorte 88%, Desmedido 85%, Estelar 77%. Únicas: Ninho 88%, Goela 83%, Outro Lado 82%. Secretas: de 72% a 76%, porque elas mudam uma regra em vez de dar força. A Goela e o Estelar foram reforçados e a Sorte foi contida depois da primeira medida.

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

### 5.3 Caminhos: cada magia em duas versões e herança (construídos, falta o seu teste)

Ao chegar ao **nível 3**, a magia oferece dois caminhos, e a escolha vale até o fim da partida. Ela aparece logo depois da carta do nível 3, não pode ser trocada nem banida e mostra em verde o que melhora e em vermelho o que o caminho cobra. Se a magia for fundida e voltar, a carta do nível 3 avisa "Volta como", com o nome do caminho, e já mostra os números dele. Uma subida guardada de antes desta novidade recebe a escolha ao continuar. A Pausa mostra o caminho de cada magia, e o Grimório tem uma aba com os 20.

**Herança.** Quando a magia é fundida, o caminho dela continua dentro da fusão, com outro efeito. Como cada fusão tem dois pais, as 45 passam a ter **180 versões**. A carta do caminho já mostra o que ele deixa ("Na fusão: ..."), a carta da fusão diz o que ela herda, a animação conta de novo, e a Pausa e o Grimório guardam a explicação. A herança não gasta espaço nem precisa de escolha nova, e uma subida guardada de antes passa a tê-la sozinha, porque ela nasce do caminho que já estava salvo.

Regras: o que a herança causa por conta própria (chamas, rochas, jorros e saltos) não acorda a herança outra vez, e nada disso, nem os soldados dela, usa o fator contra chefes. Em cinco fusões, recarregar antes ou crescer quase não rende. Nelas a herança vira dano, e o texto acompanha: Rajada dá +18% no Tornado, na Coroa de Granizo, na Dança das Foices e no Retrocesso (onde Pressa Antiga dá +14%), e Alvorada dá +20% no Martírio. Soldados herdados contam como aliados para o Fio de Marionete e o Invocador.

**O que mudou do primeiro desenho.** Algumas heranças não fariam diferença, porque a fusão já fazia aquilo: quase toda fusão de Gelo congela, e quase toda de Água encharca. Por isso Rastro, Geada Larga, Campeão, Avalanche, Ressaca, Nascente e Meia-Noite ganharam efeitos novos, e os números de Multidão, Alvorada, Banquete, Prece e Fio Nu foram afinados.

| Poder | Caminho | O que muda | Herança na fusão |
|---|---|---|---|
| Fogo | **Rastro** | A onda deixa o chão em chamas por 2 s | Acertos deixam o chão em chamas |
| Fogo | **Fôlego Fundo** | O fôlego vai até 8 e dura 5 s | +15% de dano |
| Gelo | **Geada Larga** | O gelo alcança 40% mais longe e fere 40% mais, mas derrete 20% antes | +25% em quem está preso, lento ou atordoado |
| Gelo | **Fio Nu** | O selo não congela: triplica os cortes por 4 s, com 15% mais dano | +12% de crítico |
| Raio | **Corrente** | No fim, a imagem volta e acerta de novo quem ficou para trás, com metade do dano | 20% dos acertos saltam para um vizinho |
| Raio | **Descarga** | Metade dos alvos, com 2,5× de dano | +40% contra elites e chefes |
| Vento | **Redemoinho** | A esfera puxa quem está perto | Acertos juntam quem está perto do alvo |
| Vento | **Rajada** | A esfera atravessa a horda em linha reta, fere 5× e estoura no fim | −15% de recarga |
| Sombra | **Multidão** | +3 soldados, 30% mais fracos, que se erguem na metade dos abates | A cada 8 abates dela, um soldado se ergue por 10 s |
| Sombra | **Campeão** | Um único soldado gigante, que atrai a horda, fere mais três junto do alvo e cresce até 8 vezes | Até +35%, quanto mais vida o alvo tem |
| Luz | **Prece** | Carregar parada cura 1 de vida por disparo | Acertos curam 1, no máximo a cada 3 s |
| Luz | **Alvorada** | O feixe varre 90° em vez de ficar fixo | +20% de área |
| Terra | **Bastião** | +2 rochas, com 40% mais dano no toque, que não são mais arremessadas | −8% de dano recebido |
| Terra | **Avalanche** | As rochas não protegem, nascem 20% mais rápido e rolam todas juntas | A cada 2 s, uma rocha cai no alvo, fere e atordoa em volta |
| Água | **Ressaca** | A volta puxa o dobro e fere 50% mais | Encharca mais: o alvo sofre +30% de tudo |
| Água | **Nascente** | A onda sai em todas as direções, mais curta e 28% mais fraca | Um em cada quatro abates dela jorra água, que fere e encharca |
| Sangue | **Banquete** | As gotas curam o dobro; o dano fica sempre em +50% | Cura 1 a cada 15 abates dela |
| Sangue | **Voto de Sangue** | Cada disparo gasta 3 de vida e solta 2 estacas a mais, cada uma 40% mais fraca | Até +30% de dano com pouca vida |
| Tempo | **Meia-Noite** | Uma volta duas vezes mais lenta que repete 90% | A cada 8 s, dobra o dano por 1 s |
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
| Gelo + Sangue | **Rosa de Rubi** | Planta rosas no caminho da horda, como minas. Quem pisa numa delas a faz explodir: o gelo prende em volta e as pétalas se partem em duas menores a cada acerto | Controle |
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

### 6.4 União dos Seis: o auge da partida *(existe)*

Se as 3 fusões usarem **seis elementos diferentes**, entre os dez, o Despertar vira **União dos Seis**: dura 14 s em vez de 10, e seis luzes giram ao redor de você, uma para cada elemento que você uniu. A cada 2 s uma delas solta na tela inteira o golpe do seu elemento; no fim, as seis atacam juntas. Há 3.150 formas de chegar lá.

O golpe é uma onda que sai de você e fere cada inimigo da tela uma vez. Contra chefes ele vale 1,6 vez. Além do dano, cada elemento faz uma coisa:

| Elemento | O que o golpe faz |
|---|---|
| Fogo | Põe fogo na horda por 3 s |
| Gelo | Congela por 1,6 s |
| Raio | O golpe mais forte de todos |
| Vento | Empurra a horda para longe |
| Sombra | Derruba de vez os inimigos comuns com menos de 25% da vida |
| Luz | Cura 8 de vida |
| Terra | Atordoa por 1,5 s |
| Água | Encharca por 4 s: a horda sofre 30% mais dano |
| Sangue | Devolve até 8 de vida, um pouco por inimigo ferido |
| Tempo | Deixa a horda lenta por 3 s |

**Como você sabe que está pronta:** a carta de fusão avisa antes, uma faixa anuncia quando os seis se juntam, o botão do Despertar troca de ícone, e a Pausa explica.

### 6.5 Fusões Despertas *(as 45 existem, falta o seu teste)*

Cada fusão no nível 3 ganha uma **prova** própria, ligada ao jeito de jogar dela. Quem cumpre **desperta** a forma final até o fim da subida, com golpe e visual novos. O progresso aparece no quadro da fusão durante a luta, na Pausa e no Grimório. As 45 fusões despertam. Ao despertar, a forma cura 30% da vida e joga a horda para longe. A lista, as medidas e as escolhas estão em `docs/fusoes-despertas.md`.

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
| **Degelo** *(existe)* | Faixas de água levam quem está nelas e depois congelam, prendendo a horda. O gelo da última onda fica até o fim do andar | Gelo, Raio e Água | Geleiras |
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
- **Vida:** multiplicada por `1 + 0,15m + 0,022m²`. **Dano:** +3% por minuto e mais 22% por minuto a partir do minuto 10, ou seja, do andar 3. Os dois subiram quando as doze técnicas entraram (eram 0,012 e 13%).
- **Começar num bloco mais alto** *(existe nas Geleiras)*: os minutos recomeçam, com vida 1,45 vez maior e dano 1,35 vez maior.
- **Do quinto andar da subida em diante** *(existe)*: a vida média da horda é levada a 38 por inimigo e o dano recebe +15%. Depois do minuto 22, o dano cresce 15% por minuto, e não 25%. Um golpe nunca tira mais de 45% da sua vida (chefe) ou 25% (os outros).
- **Vida do guardião** *(existe)*: do quinto da subida em diante, acompanha a da horda. O sétimo aguenta 40% a mais, o oitavo, que fecha o bloco, 80%, e os seguintes, 50%.
- **Fúria da Torre** (era Madrugada): o aperto vale só para a subida sem fim e começa 5 minutos depois do último andar pronto, hoje no minuto 45 *(existe)*. A vida da horda sobe 15% por minuto (eram 32%, o que apagava a sua força em poucos minutos). O fim de um bloco é o chefe, não a exaustão.
- **Limite de 300 inimigos na tela** **[B]**, como hoje.

### 8.2.1 Crescer depois do teto **[N]** (construído em 25/12/2026, falta o seu teste)

Você notou que, com magias e fusões no máximo, o herói ficava fraco. A medida confirmou: no minuto 39, a força dele era cerca de 1% da que tinha no 19. Do andar 5 em diante entram três peças:

- **Ruptura:** magia no nível 5 ou fusão no nível 3 pode romper uma vez, de um jeito, com 3 níveis. São oito: Maré Alta, Estouro, Arremate, Insistência, Galope, Trinca, Anteparo e Sede. Cada uma só existe em uma magia por subida. Na fusão, a mais alta dos pais é herdada.
- **Lume:** do 4º guardião da subida em diante, cada um vencido dá +20% de dano e +15% de vida.
- **Brilho:** nível sem carta útil dá +2% de dano, +3 de vida e cura 5%, sem abrir tela. Do andar 7 em diante, o primeiro de cada andar e depois um em cada três abrem a tela com um prêmio pequeno a mais, à sua escolha.
- **Ruptura de nível 4:** só do andar 7 em diante, para quem vem do 1 continuar tendo o que escolher.

Os andares 1 a 4 não mudam: comparados quadro a quadro com a versão anterior, deram o mesmo resultado.

### 8.3 Chefes do bloco 1

| Chefe | Andar | Vida base |
|---|---|---|
| **Golem de Cerco** | 1 | 6.800 |
| **Rainha Aranha** | 2 | 17.000 |
| **Lich** | 3 | 45.000 |
| **O Reflexo** (novo) | 4 | 104.000 |

- Todo ataque de chefe é sinalizado no chão por pelo menos 0,7 s e tem rota segura sem usar a esquiva.
- **Recompensa:** atrai toda a mana da tela, cura 30%, dá 1 novo sorteio, sobe 1 nível e rende uma relíquia.

As vidas subiram de novo porque, com as técnicas, os chefes caíam depressa demais (o Golem em 17 s). Agora, na metade das lutas do robô, o Golem dura até 25 s, a Rainha, 33, o Lich, 45 e o Reflexo, 65.

**Meta de dificuldade:** o robô **atento** vence cada bloco em 40% a 60% das partidas. Ele pensa 8 vezes por segundo e demora 0,2 s para reagir, como uma pessoa concentrada. A meta usava o robô cuidadoso, que reage a cada quadro e vence quase sempre: para ele perder metade, o jogo ficaria impossível para uma pessoa.

---

## 9. O progresso entre partidas: moedas, loja e a Vila da Torre

Na base da torre há uma vila abandonada. Cada partida rende **moedas da torre**. A primeira luz a voltar é a da **loja de Kuri** *(existe)*; os moradores voltam um por um (seção 9.0.2).

### 9.0 Moedas e a loja de Kuri **[N]** *(existe)*

| Fonte | Moedas |
|---|---|
| Tempo | 1 a cada 10 s |
| Cada guardião | 50 no primeiro da subida, 60 no segundo, e assim por diante: quem vai mais longe ganha mais |
| Primeira vez com uma fusão, técnica, traço, relíquia ou Emblema | 5 |
| Vencer um bloco | 60 |
| Bolso Fundo, uma melhoria da loja | +10% a +30% de tudo |

Medido com os tempos de 456 partidas de robôs, sem contar novidades nem peças vendidas:

| Onde a subida terminou | Antes | Agora |
|---|---|---|
| Andar 1, no guardião | 10 | 31 |
| Andar 2 | 28 | 107 |
| Andar 3 | 48 | 196 |
| Andar 4 | 72 | 308 |
| Bloco vencido | 115 | 456 |

A tela de fim mostra de onde veio cada parte. O aviso de quando um guardião cai diz quanto ele rendeu.

**Kuri**, de orelhas e cauda de raposa, junta o que a torre deixa cair e vende para quem sobe. A loja abre no início, no fim da subida e na sala de testes. Ela tem duas prateleiras.

**Peças: mudam a cada subida**

- Quatro por vez, até seis com a melhoria. São de modelos diferentes, uma é sempre do herói que vai subir (de preferência uma que falta) e pelo menos uma é Rara ou melhor. Uma delas sai 30% mais barata.
- **Preços:** Comum 25, Incomum 60, Raro 150, Épico 400, Lendário 1.000, Mítico 2.500. Vender devolve no máximo um quinto do preço cheio, então comprar para revender nunca dá lucro.
- **Guardar:** uma peça por vez pode ficar na vitrine até você ter as moedas, mesmo que o resto mude. É o que permite juntar para algo caro.
- **Renovar:** troca a vitrine na hora por 30 moedas, e o preço dobra a cada vez até a próxima subida.
- Subidas com menos de 2 minutos não trocam a vitrine, para que renovar não vire abrir e fechar partidas.
- Únicos e Secretos nunca aparecem. As chances melhoram com o bloco mais alto que você já alcançou:

| Vitrine | Bloco 1 | Bloco 2 | Bloco 3 | Bloco 4 | Bloco 5 |
|---|---|---|---|---|---|
| Comum | 30% | 15% | 5% | – | – |
| Incomum | 38% | 34% | 24% | 14% | 5% |
| Raro | 24% | 34% | 38% | 36% | 30% |
| Épico | 7% | 14% | 24% | 33% | 38% |
| Lendário | 1% | 3% | 8% | 15% | 22% |
| Mítico | – | – | 1% | 2% | 5% |

**Melhorias: ficam para sempre e valem para todos os heróis**

| Melhoria | Preços | O que faz |
|---|---|---|
| **Bolso Fundo** | 250, 500, 900 | +10%, +20% e +30% de moedas por subida |
| **Cartas na Manga** | 200, 600 | +1 e +2 trocas de cartas no começo da subida |
| **Tesoura de Kuri** | 150, 450 | +1 e +2 banimentos no começo da subida |
| **Página Aberta** | 500 | Na primeira escolha da subida, trocar as cartas não gasta nada |
| **Prateleira Nova** | 250, 600 | A loja mostra 5 e depois 6 peças. A peça nova chega na hora |
| **Faro de Raposa** | 350, 900 | O Épico garantido dos chefes vem depois de 6 e de 4 escolhas, em vez de 8 |

Todas somam 5.650 moedas, perto de 20 subidas com ganho médio de 270. Com os níveis das peças (450 cada) e as skins (4.900 por herói), há o que comprar por muito mais tempo. Nenhuma dá dano nem vida.

### 9.0.1 Skins **[N]** *(construído, falta o seu teste)*

Sete por herói. **Mudam só a aparência:** a luta usa os mesmos números, tamanhos e tempos. Cada uma é uma roupa desenhada de novo em todas as poses, com arma própria e uma forma desperta.

| Asahi | Como se consegue | O que muda |
|---|---|---|
| **Gorro de Neve** | 300 moedas | Gorro com pompom, casaco felpudo, botas de pelo |
| **Chapéu de Bruxa** | 700 moedas | Chapéu pontudo, vestido da cor da noite, lua no cajado |
| **Cavaleira da Brasa** | 1.400 moedas | Armadura de prata, tiara, rabo de cavalo, lança de fogo |
| **Sangue de Dragão** | 2.500 moedas | Chifres, asas de couro e cauda, garra segurando a chama |
| **Sol da Manhã** | Conquista: vencer com o conjunto dela completo | Manto branco e dourado, sol às costas |
| **Primeira Chama** | Conquista: vencer com 3 fusões de Fogo | Cabelo de fogo, que fica azul no Despertar |
| **Passo na Sombra** | Conquista: vencer levando no máximo 10 golpes | Capuz, rosto coberto, cachecol duas vezes mais longo |

| Nagi | Como se consegue | O que muda |
|---|---|---|
| **Entrega na Chuva** | 300 moedas | Capa e chapéu amarelos, guarda-chuva que gira |
| **Corsário do Céu** | 700 moedas | Chapéu de três pontas, casaco azul, timão de navio |
| **Cavaleiro Alado** | 1.400 moedas | Elmo com asas, armadura leve, lança de quatro lâminas |
| **Raposa do Vento** | 2.500 moedas | Orelhas, duas caudas, leque de folhas |
| **Rota dos Ventos** | Conquista: vencer com o conjunto dele completo | Touca e óculos de voo, rosa dos ventos de ouro |
| **Filho da Ventania** | Conquista: vencer com 3 fusões de Vento | Cabelo e asas de vento, redemoinho na ponta da haste |
| **Entrega Expressa** | Conquista: vencer em menos de 22 minutos | Roupa preta com raios, capacete com visor |

| Setsu | Como se consegue | O que muda |
|---|---|---|
| **Cochilo** | 300 moedas | Pijama de nuvens, touca torta, travesseiro no lugar do martelo |
| **Sorveteira** | 700 moedas | Avental listrado, chapéu de papel, picolé gigante |
| **Guerreira do Norte** | 1.400 moedas | Pele nos ombros, elmo de chifres, martelo de pedra com runas |
| **Rainha da Geada** | 2.500 moedas | Coroa de pontas, capa longa, cetro com um floco inteiro |
| **Primeira Neve** | Conquista: vencer as Geleiras com o conjunto dela completo | Quimono branco e dourado, floco aceso às costas |
| **Coração de Gelo** | Conquista: vencer as Geleiras com 3 fusões de Gelo | Cabelo e mãos de cristal |
| **Guardiã do Ninho** | Conquista: vencer as Geleiras esquivando no máximo 20 vezes | Armadura de escamas do Dragão, asas pequenas no elmo |

| Rai | Como se consegue | O que muda |
|---|---|---|
| **Dia de folga** | 300 moedas | Regata, bermuda, chinelo e um controle em cada mão |
| **Piloto de Kart** | 700 moedas | Macacão xadrez, capacete aberto, duas bandeirinhas de chegada |
| **Ladrão de Relâmpagos** | 1.400 moedas | Capa curta escura, máscara de couro, raios presos em garrafas |
| **Rei do Fliperama** | 2.500 moedas | Coroa de botões acesos, casaco de luzes, duas alavancas douradas |
| **Linha Viva** | Conquista: vencer a Forja com o conjunto dele completo | Traje de cobre trançado, com correntes que acendem ao correr |
| **Coração de Bobina** | Conquista: vencer a Forja com 3 fusões de Raio | Corpo de vidro escuro, com um raio preso dentro |
| **Aprendiz da Fênix** | Conquista: vencer a Forja sem ficar parado mais de 60 s ao todo | Casaco de penas negras com a beira em brasa |

- **Onde se vê e se compra:** a tela **Skins** mostra o herói grande, nas poses dele, na forma comum ou na desperta. Abre pela Preparação (V), pela loja (V) e pela conquista que dá a skin.
- **Comprar pede a tecla duas vezes** e já veste. Cada herói lembra a sua.
- **As raras aparecem desde o começo**, com a conquista que as dá e o quanto falta. Quem já tinha recebido o prêmio na parte 4 já tem a skin.
- **Regra de desenho:** toda skin mantém o pano vermelho, para você se achar no meio de 300 inimigos, e nenhuma usa o rosa dos ataques.
- **Por dentro:** cada skin é uma roupa em `src/arte/skinsDeAsahi.js`, `skinsDeNagi.js`, `skinsDeSetsu.js` ou `skinsDeRai.js` (as de conquista de Setsu e Rai ficam em `skinsRarasDe...`), sobre as poses que já existiam. A folha dela só é desenhada quando alguém a veste, em cerca de 80 ms, então a abertura do jogo não ficou mais lenta. Herói novo chega com sete.

### 9.0.2 A Vila da Torre **[N]** *(completa, aprovada em 27/12/2026)*

O desenho completo, com preços e regras, está em `docs/vila.md`. Cada morador volta em dois passos: você acha na torre o que ele perdeu e paga a reforma da casa. **O que você acha fica guardado na hora, mesmo se a subida acabar.**

| Morador | Perdeu | Andares | Moedas | O que traz | Situação |
|---|---|---|---|---|---|
| **Berta**, taverneira | 2 canecas | 1 e 2 | 100 | Um prato antes de cada subida: Ensopado Forte (segura um golpe fatal), Torta de Amora (a escadaria cura) ou Mingau de Cristal (primeiros níveis pela metade) | *existe* |
| **Otto**, ferreiro | 2 martelos | 2 e 3 | 150 | As relíquias Vela Invertida e Moeda de Duas Faces. A forja mostra o atributo extra antes de gastar | *existe* |
| **Lina**, costureira | 2 novelos | 3 e 4 | 150 | Três trajes por herói: peças, habilidade e skin trocam juntas na Preparação | *existe* |
| **Mirela**, maga | 3 páginas | 2, 3 e 4 | 250 | Habilidade Sobrecarga | *existe* |
| **Nara**, capitã da guarda | 3 medalhas | 1, 3 e 4 | 300 | Habilidade Contragolpe | *existe* |
| **Vesna**, cartomante | 3 cartas | 4, 5 e 6 | 350 | Pactos Transe e Promessa | *existe* |
| **Haldo**, colecionador | 3 estatuetas | 5, 6 e 7 | 350 | Relíquias Espelho Rachado e Estrela de Bolso | *existe* |
| **Aia e Eni**, exploradoras | 3 mapas | 5, 6 e 7 | 400 | Expedições: vão a um andar vencido e voltam quando a sua subida acaba, com moedas e, às vezes, uma peça ou um objeto perdido | *existe* |
| **Orin**, relojoeiro | 3 engrenagens | 6, 7 e 8 | 450 | Provações 1 a 5 (seção 10.1) | *existe* |
| **O Arquimago** | 3 lentes | 4, 7 e 8 | 700 | Escolher a primeira magia da subida. Só se deixa achar com seis moradores na vila | *existe* |

- **Na luta:** aos 90 segundos do andar, o objeto surge a uns 450 px, com coluna de luz, seta e ponto no radar. É um por andar em cada subida, espera até o fim do andar e não tira a vaga de baús e fontes.
- **Na tela:** uma rua que você percorre de porta em porta. No Início, o botão Vila entrou no lugar de Loja e já abre em Kuri: Enter duas vezes chega à loja.
- **Na Preparação:** a Provação, a Magia e o Prato que vão com você, à esquerda do herói, e os trajes à direita.
- **Na sala de testes:** a aba Vila visita a rua com moedas de mentira, chama os objetos, serve os pratos e liga as Provações.
- **Por dentro:** `src/dados/vila.js`, `src/sistemas/vila.js`, `src/entidades/Pratos.js`, `src/arte/vila.js`, `src/arte/moradores.js` e as telas `Vila.js`, `Taverna.js`, `Trajes.js`, `Expedicao.js`, `Provacoes.js` e `PrimeiraMagia.js`. O progresso ganhou o grupo `vila`; quem já jogava abre com ele vazio.

**Regras do progresso:**
- **Os moradores e as melhorias da loja** liberam variedade e conforto, nunca dano.
- **Os equipamentos dão força permanente [N]**, com teto (seção 4.13). Os andares altos contam com ela: a dificuldade dos blocos 2 a 5 é medida com o equipamento que se espera ter ali. O bloco 1 continua vencível com peças Comuns.
- As moedas pagam peças e melhorias da loja, níveis de equipamento e, mais tarde, skins e moradores.
- **Heróis e blocos não custam moedas:** vêm de vencer a torre.
- **Nada do que você já tem fica bloqueado.** Desistir no meio também rende as moedas ganhas até ali.
- O jogo **não usa** punição por ficar sem jogar, sequência diária, caixa surpresa paga, compra nem aviso chamando de volta.

### 9.1 Pactos: poder com preço *(existem os oito)*

O Altar Proibido oferece dois; aceitar é opcional. No máximo 3 por partida, e cada um dá +10% de moedas. O Altar surge **uma vez por andar, aos 2 min 15 s**, fora do sorteio do Baú e da Fonte, e deixa de surgir quando você já tem três pactos. Assim, quem quer pactos sempre encontra.

| Pacto | Ganha | Paga |
|---|---|---|
| **Sangue Emprestado** | +30% de dano | −25 de vida máxima |
| **Passo Pesado** | +40% de área | −12% de velocidade |
| **Pressa** | −25% de recarga | Inimigos 10% mais rápidos |
| **Fome** | Cristais valem +50% | Curas valem metade |
| **Olho Fechado** | +15% de crítico | −50% de raio de coleta |
| **Corda Bamba** | Esquiva recarrega na metade do tempo | +25% de dano recebido |
| **Transe** ✦ | Despertar dura mais 6 s, por cima do limite das peças | Exaustão dobrada: de 3 para 6 s |
| **Promessa** ✦ | Cada caçador abatido dá uma carta | Um elite caçador surge a cada 2 min, com uma marca verde: 15% mais rápido, 50% mais vida e 30% mais dano que um elite comum. No máximo dois ao mesmo tempo |

A Promessa era para mandar um caçador a cada 45 s. Nas medições isso subia as vitórias em 16 pontos, acima do limite de 10, então o intervalo passou a 2 min.

Os dois com ✦ só saem no altar depois que Vesna volta para a Vila.

---

## 10. Para voltar sempre (não construído)

### 10.1 Provações *(1 a 5 existem, aprovadas)*

Orin as liga, na Vila. Vencer um bloco na Provação atual libera a próxima, bloco a bloco, até a 10. As regras se somam, e cada nível dá +10% de moedas. As cinco últimas entram na etapa 16.

| Provação | Regra nova |
|---|---|
| 1 | Horda com +10% de vida |
| 2 | Elites surgem a cada 60 s |
| 3 | Eventos duram 80 s |
| 4 | Fontes de Cura curam metade |
| 5 | Horda 10% mais rápida |
| 6 | Chefes ganham um ataque a mais |
| 7 | Só 1 novo sorteio no começo |
| 8 | A escadaria não oferece a Fonte |
| 9 | Dois eventos por andar |
| 10 | Todo chefe chega com a Convergência |

### 10.2 Conquistas **[N]** *(construído, falta o seu teste)*

São **68**: dez em cada um dos grupos Torre, Combate, Magias, Coleção e Desafios, três da Vila e cinco por herói. A aba Heróis mostra as de um herói por vez. Cada uma diz o que pede, até onde você já chegou e o que paga.

| Medalha | Prêmio | Quantas | Exemplo |
|---|---|---|---|
| **Bronze**, redonda | 25 ou 50 moedas | 9 | Vença o Golem de Cerco |
| **Prata**, de seis lados | 75 ou 100 | 20 | Abra 4 Baús Selados em uma subida |
| **Ouro**, estrela | 150 a 300 | 28 | Vença as Ruínas sem esquivar nenhuma vez |
| **Cristal**, lapidada | 500 ou uma skin | 11 | Vença as Ruínas com Nagi em menos de 22 minutos |

- **Somam 8.725 moedas**, perto de 19 subidas vencidas. As melhorias da loja custam 5.650, e as skins vão levar o resto.
- **Nove delas dão uma skin**, três por herói. Receber o prêmio já solta a skin, e a mesma tela leva até ela.
- **O que você já fez conta.** Guardiões vencidos, fusões feitas, recordes e peças saem na primeira vez que o jogo abre. O que ninguém contava antes, como golpes levados, começa do zero.
- **O prêmio é recebido por você**, na tela de Conquistas ou no fim da subida. Nada se perde se a página fechar: o progresso já fica salvo quando a conquista sai.
- **O aviso** entra pela direita, embaixo do radar, por três segundos, e não para a luta. Mais de três juntas viram um aviso só.
- **Quem ainda está preso não aparece:** as conquistas dele ficam com um cadeado.
- **Peças Secretas:** há uma conquista por ganhar uma, mas o texto não diz como. Nenhuma outra dá pista.
- As metas foram medidas com robôs: 25 vitórias em 49 subidas, com e sem peças. Uma vitória rende perto de 15.700 abates, três fusões e 22 minutos. De sete a dez conquistas saem em qualquer primeira vitória; as outras, em 10% a 70% das vitórias dos robôs, ou em nenhuma. Três fusões da mesma magia, que valem skin, dão certo em metade das subidas de quem só busca isso. Cada herói novo ganha as suas cinco quando chegar.

Uma conquista nova é uma linha em `src/dados/conquistas.js`: nome, texto, ícone, prêmio e a conta.

### 10.3 Missões da Guilda e Andar do Dia

- **Missões** *(existem, falta o seu teste)*: três por subida, num pergaminho da Guilda, uma de fusão e duas de estilo, sorteadas entre 30. Cada uma vale 15 moedas, pagas no fim mesmo com a queda. Depois da subida chegam outras três, para não repetir as conquistas, que saem uma vez só. A lista, as medidas e as escolhas estão em `docs/missoes-da-guilda.md`.
- **Andar do Dia** *(existe, falta o seu teste)*: uma subida de um bloco só, com bloco, herói e duas regras definidos pela data, uma que aperta e uma que ajuda, e os mesmos sorteios em todas as tentativas. A primeira vitória de cada dia rende 60 moedas. Perder um dia não custa nada. Abre pelo início, depois do primeiro bloco vencido. As regras, as medidas e as escolhas estão em `docs/andar-do-dia.md`.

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
- **Tamanho da interface da luta (pedido seu):** Pequena, Normal ou Grande, em Opções. Cada parte fica presa ao seu canto. Os menus não mudam, porque já ocupam a tela toda. Em Pequena e Grande, o jogo é desenhado com três pontos por ponto (1920 por 1080), para as letras ficarem nítidas; em Normal, continua em 640 por 360. A conta dos lugares está em `src/sistemas/tela.js`.
- **Contraste da luta (pedido seu):** Desligado, Automático, Forte ou Vivo, em Opções ou pela tecla **C** no meio da luta. Não tira nenhum inimigo. O Automático, que já vem ligado, conta os inimigos e as magias à vista e age aos poucos conforme a tela enche: as magias por cima da horda viram uma camada só, com metade da força, e por isso não somam brilho quando se empilham; o chão, os enfeites e as marcas escurecem; e sobram só os números dos críticos, dos elites, dos chefes e os seus, no máximo 14 por vez. O herói e os chefes ganham contorno claro (os elites já têm o dourado). O Forte faz tudo isso o tempo todo, com as magias em 35%. O Vivo age como o Automático, mas em vez de clarear as magias ele as passa para baixo da horda, com quase toda a cor: vê-se a magia e quem está dentro dela, e com a horda muito fechada ela fica quase coberta. Em qualquer modo, os avisos de perigo e os tiros inimigos passam por cima da horda e das magias grandes. A ideia veio de outros jogos de horda, que deixam as magias do jogador mais transparentes. Com 300 inimigos, segue acima de 130 quadros por segundo.
- **Feito para muitos heróis (pedido seu):** Arsenal e Skins usam o mesmo seletor, uma fileira de seis rostos com os presos em sombra, que rola quando houver mais. Testado com 6 e com 10 heróis fingidos. Com a chegada de Setsu, a sala de testes, as Conquistas, o Grimório e a Loja também passaram a servir seis. Falta só a Preparação, quando houver mais de seis.
- **Festa:** raios girando e cristais caindo nas escolhas, na fusão, na vitória e nos recordes. Pode ser desligada nas Opções.

| Tela | Conteúdo |
|---|---|
| **Início** *(existe)* | A torre, o herói escolhido, Subir, Torre, Arsenal, Vila, Grimório, Opções, Conquistas e as duas que estão mais perto de sair |
| **Vila** *(existe)* | A rua com uma casa por morador, em ruínas ou acesa, e um painel com o que falta, o que cada um traz e o botão. Dela se abrem a loja, a taverna, a forja, o ateliê, a casa das irmãs, a oficina de Orin e o observatório |
| **Taverna** e **Ateliê** *(existem)* | Os três pratos de Berta; os três trajes de cada herói, com as peças, a habilidade e a skin. Na Preparação, o prato e os trajes ficam à mão |
| **Mapa da torre** *(existe)* | A torre em corte, com as janelas acesas nos andares vencidos, e a ficha do andar em foco: chefe, inimigos, melhor tempo e quem está preso ali |
| **Preparação** *(existe)* | Os seis heróis, a habilidade especial, as três peças e as skins. As últimas escolhas ficam lembradas |
| **Luta** *(existe)* | Vida e coleção à esquerda, relógio no alto, a barra do chefe com a vida em número embaixo dele, radar e fusão seguida à direita, habilidades embaixo. A vida do chefe e o dano da tela de fim abreviam a partir de 100 mil (189,7 mil, 612 mi, 7,6 bi), e o dano que salta na luta, a partir de 10 mil |
| **Escolhas** *(existe)* | Três opções empilhadas. À esquerda, o que está com você: as magias pelo nome, com níveis e Ruptura, as relíquias e, embaixo, a fusão ou os quatro níveis da Ruptura da carta em foco; à direita, os atributos com a prévia |
| **Fusão** *(existe)* | Os dois elementos se chocam, e o nome da fusão surge numa faixa |
| **Andar do Dia** *(existe)* | Quem sobe hoje, o bloco e os andares dele, as duas regras, as tentativas, o melhor tempo e o prêmio |
| **Missões** *(existe)* | O pergaminho da Guilda com as três da próxima subida ou, vindo da Pausa, as desta, com quanto falta |
| **Pausa** *(existe)* | A ficha da build: poderes com nível e parte do dano, coleção, atributos, fusões ao alcance e a explicação do item em foco. Cada magia é uma linha com nome, níveis em blocos dourados e a Ruptura em cristais logo depois; o fundo da linha enche conforme o dano, e a que mais fere enche inteira. Embaixo, seis grupos de ícones em duas colunas (Técnicas e Peças, Traços e Relíquias, Amuletos e Pactos), em casas sempre quadradas, com o nível em blocos embaixo do desenho |
| **Arsenal** *(existe)* | Vestir. O herói no meio, com a skin dele e os três espaços ao lado; à direita, só as peças que cabem ali, e o que muda ao trocar, em verde e vermelho. "Equipar melhores" veste as mais fortes sem desmontar o conjunto dele. Olhar outro herói não muda quem vai subir |
| **Melhorar peças** *(existe)* | Aberta pelo Arsenal: subir de nível, forjar, vender e trancar, com o próximo nível e a forja desenhada |
| **Opções** *(existe)* | Volumes, tremor, clarões, festa, números, tela cheia, o contraste da luta e o tamanho da interface da luta, com uma amostra |
| **Loja** *(existe)* | Kuri no balcão, que fala e reage; ao lado, as peças ou as melhorias, com o preço, o que cada uma faz e se você já a tem |
| **Skins** *(existe)* | O herói no palco, em movimento, com a skin em foco; ao lado, as sete dele e a de sempre, com o preço ou a conquista de cada uma |
| **Conquistas** *(existe)* | Seis abas com dez medalhas cada: o que pedir, a barra até lá e o prêmio, com o botão de receber uma ou todas |
| **Grimório** *(existe)* | Sete abas: fusões, técnicas e habilidades, emblemas e traços, relíquias, peças, heróis e raras |
| **Escadaria** *(existe)* | Andar vencido, tempo e a escolha entre Fonte e Baú |
| **Vitória** *(existe)* | Os andares vencidos com os chefes, e a escolha entre seguir sem fim e encerrar |
| **Fim** *(existe)* | Números da subida com o recorde, dano por poder, moedas (e de onde vieram), peças ganhas, fusões e achados. Uma faixa mostra as conquistas desta subida. A loja e as conquistas abrem daqui |
| **Resgate** *(existe)* | O herói sai do espelho, com uma fala curta, o seu Dom, vida e velocidade |

Os recordes são **o andar mais alto** e **o melhor tempo de cada bloco** *(existe)*. O recorde atual de tempo sobrevivido continua guardado e passa a valer para a Torre Infinita.

### 11.2 O peso dos golpes **[N]** *(construído, falta o seu teste)*

Vale para magias, golpes, habilidades, fusões e técnicas. Só muda o que se vê: nenhum dano, alcance ou ritmo.

| O que se vê | Como funciona |
|---|---|
| **Clarão no acerto** | Uma forma por elemento no ponto em que o golpe entra: línguas de fogo, lascas de gelo, garras de sombra, mostrador do tempo. Crítico é maior. O inimigo dá um branco curto e depois acende na cor do elemento, com o rosto à vista |
| **Cada elemento mata do seu jeito** | Fogo vira cinza, gelo quebra como vidro, raio racha ao meio, vento leva embora, sombra afunda no chão, luz sobe num fio, terra esmaga, água vira poça, sangue vira gotas e tempo some em faixas. Vale o último elemento que feriu. Quem estava preso no gelo sempre quebra. Usa o desenho do próprio inimigo, então serve para todo inimigo novo. Tudo acaba em menos de 1 segundo |
| **Marcas no chão** | Queimado, geada, rachadura, poça e outras, uma por elemento. Ficam de 2 a 6 segundos e se desfazem. São escuras ou apagadas, para ninguém confundir com perigo |
| **Peso** | O corpo cede ao golpe, quem cai solta pedaços da própria cor, e os restos vão para o lado da pancada. O esqueleto que vai virar monte de ossos não voa, porque o monte mostra onde ele levanta. Nos golpes grandes a tela dá um tranco curto. Quando 9 ou mais caem juntos, o jogo segura 40 milésimos, no máximo uma vez a cada 2,2 segundos |
| **Subida de nível** | Uma coluna de luz cai em você por 0,45 segundo, e só então as cartas abrem. O nível que traz técnica, emblema, traço ou caminho dura 0,65 segundo e ganha uma onda dourada e mana girando. O mundo espera parado: nada fere você e a horda não é empurrada. Níveis com menos de 2 segundos entre um e outro, e o que vem logo depois da queda de um guardião, abrem as cartas direto |
| **Séquito, Guarda de Pedra e Passo Relâmpago** | O chão se abre num poço roxo e o soldado sobe dele; cada golpe da sombra deixa três riscos. As rochas são maiores, claras e com um veio aceso, e a que rola levanta lajes do chão. O raio deixa um corte claro a cada salto e, quando a corrente acaba, todos os alvos estouram juntos: é só desenho, o dano já entrou em cada salto. As formas finas das três ficam fora do que o contraste clareia |
| **Rastro da arma** | O cajado, os chutes e o martelo deixam um risco de luz cheio e nítido, que corre de ponta a ponta e se desfia na cauda. Ele vai até onde o golpe alcança, e o contraste não o apaga. O Cajado do Amanhecer e a Lâmina do Amanhecer têm cores próprias; o Cajado Veleiro mantém as velas, e o risco passa por cima delas |
| **Luz e sombra** | A cena é mais clara em volta de você e escurece nas bordas, com cores próprias em cada andar. O escuro forte fica só no chão: sobre a horda ele é fraco, e os avisos de perigo passam sempre por cima. Cada inimigo faz sombra no chão, e quem voa faz a dela mais longe do corpo. Braseiros, velas, cogumelos, lampiões, cristais e brasas do cenário iluminam em volta |
| **Queda do guardião** | O tempo para e a tela escurece. O corpo racha em luz por 0,75 segundo e estoura em pedaços do próprio desenho, e uma onda corre dali e leva a horda. As cartas só abrem depois, em 1,75 segundo ao todo. Nada fere você nesse tempo nem no 0,8 segundo seguinte, para dar tempo de sair da lava, e o prêmio já está salvo antes. Enter ou um clique pula a partir de 0,35 segundo. Se ele cair longe, a tela vai até lá e volta. Com outro guardião de pé, a horda fica |
| **Fusões** | Cada uma das 45 tem forma e movimento próprios. Em 28/12/2026, 24 foram refeitas: a lista e os motivos estão em `docs/visual-das-fusoes.md` |
| **Último nível** | O golpe acende o chão por baixo, 16% maior. Cada magia ganha ainda uma forma só dela |

| Magia no nível 5 | O que ela ganha |
|---|---|
| Fogo | Um pilar de fogo sobe onde a onda estoura |
| Gelo | Cristais em pé cercam quem foi congelado |
| Raio | Raio mais grosso e um estouro em cada alvo |
| Vento | Esferas maiores e um redemoinho no estouro |
| Sombra | Garras no acerto da adaga e dos soldados |
| Luz | Dois fios trançados em volta do feixe |
| Terra | Uma segunda roda de espinhos e um rastro de rachaduras atrás da rocha |
| Água | Uma segunda onda por baixo e jatos no ponto em que ela vira |
| Sangue | Uma flor escura em quem cai |
| Tempo | Ponteiro largo, e o mostrador se parte ao fechar a volta |

**Para não confundir:** os avisos dos chefes continuam por cima de tudo. Nada novo é rosa. Um mesmo inimigo só clareia a cada 0,16 segundo, e só 6 clareiam por instante. O branco do corpo dura 0,05 segundo, descansa 0,3 em cada inimigo e aparece em no máximo 10 ao mesmo tempo. Se mais de 14 caem no mesmo instante, os outros só dão um estalo de cor. Os números de dano novos também param em 9 por instante, menos críticos, elites e chefes. "Clarões" desligado nas opções apaga os do acerto, o branco do corpo e o vulto aceso de quem cai, e "Tremor" desligado tira o tranco.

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
- **Forja** *(existe, falta o seu ouvido)*: 52 sons de terra, madeira oca, pavio, pólvora, lava e ferro que bate e cala. O aviso da maré são três rachadas que apertam o passo. As bolhas ao fundo crescem com a lava, e a trilha ganha dois martelos abafados que batem mais com o guardião. Receitas em `src/dados/sonsDaForja.js`.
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
- [x] O robô atento vence o bloco entre 40% e 60% das partidas. Na etapa 9, Asahi passava um pouco; com a dificuldade nova da etapa 9.5, os dois estão na faixa (74 de 135, 55%).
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

### Etapa 9.5: força, estilo e recompensa **[N]** (em construção)

Cinco pedidos seus, feitos antes da etapa 10. Cada parte é testada por você antes da seguinte. Os números das partes 3 a 5 são pontos de partida.

| Parte | Entra | Pergunta para você |
|---|---|---|
| **1** | Um golpe corpo a corpo automático e uma habilidade própria para cada herói | Asahi e Nagi ficaram mesmo diferentes de jogar? |
| **2** | Visual mais forte: clarão no acerto, marcas no chão, peso nos golpes, magias maiores no nível máximo | As magias ficaram mais fortes de ver, sem confundir? |
| **3** | Moedas: cerca de 110 ao cair no andar 2 e 450 ao vencer os quatro andares. Loja com peças que mudam a cada subida, melhorias de conforto e skins | Sempre há algo por que juntar? |
| **4** | Cerca de 60 conquistas, com prêmios de 25 a 500 moedas ou uma skin, contando o progresso já salvo | Alguma conquista fez você jogar de outro jeito? |
| **5** | 7 skins por herói: 4 na loja, de 300 a 2.500 moedas, e 3 só por conquistas com ele | Qual você quis primeiro? |

**Parte 1, medida com robôs** (sem equipamento, robô atento, que agora também usa a barra de espaço): Asahi venceu 66 de 94 (70%) e Nagi, 26 de 44 (59%). O mesmo robô no jogo sem golpes: 36 de 47 (77%) e 25 de 55 (45%). A dificuldade geral ficou igual, e os dois heróis, mais próximos. Para isso, os inimigos ganharam um pouco de vida, e do andar 3 em diante batem mais forte. Asahi ainda passa da meta de 40% a 60%. O golpe rende perto de 7% do dano para um robô que foge; quem luta de perto tira mais. Com 300 inimigos: de 137 a 144 FPS.

**Parte 2, construída, falta o seu teste.** Está descrita em 11.2. Medida com 300 inimigos e quatro magias no nível 5: média de 142 a 143 FPS, e de 55 a 84 nos piores momentos. De quebra, dois sons que tocavam trocados foram corrigidos: o da Lâmina Contida e o do Clarão Negro.

**Parte 3, construída, falta o seu teste.** Está descrita na seção 9.0. As skins são a terceira prateleira da loja. Na sala de testes, **Herói → Loja** abre uma cópia com 9.999 moedas de mentira e liga todas as melhorias.

**Parte 4, construída, falta o seu teste.** Está descrita na seção 10.2. Na sala de testes, **Herói → Conquistas** abre uma lista só da sala, com cinco prêmios para experimentar, e o que você faz lá conta para ela, com o aviso na luta. Com 300 inimigos e quatro magias no nível 5, a média ficou em 143 FPS. Falta resolver um caso antigo: com o jogo aberto em duas abas, a mesma subida pode ser somada duas vezes.

**Parte 5, construída, falta o seu teste.** Está descrita na seção 9.0.1. Na sala de testes, **Herói → Skins** solta todas, até as raras; trocar recomeça a sala com a mesma build. Com 300 inimigos e quatro magias no nível 5, a média com skin ficou em 143 FPS, igual à de antes.

**Regras:** skin não dá força; a loja não aceita dinheiro real; nada do que você já tem fica bloqueado. A Vila da Torre (etapa 12) cresce em volta desta loja.

#### Técnicas **[N]** (12 de 12 construídas, falta o seu teste)

Pedido seu, feito entre as partes 1 e 2: mais poderes, ligados aos outros heróis e a mecânicas de outros animes. São doze, duas por herói, em duas entregas.

- **Espaço próprio.** Uma no nível 3 e outra no nível 15. Não ocupam vaga de magia e não entram em fusões.
- **Todos podem usar todas.** Nas mãos do dono, ela já começa no nível 2, e a técnica do seu herói sempre aparece entre as três opções.
- **Crescem sozinhas:** um nível a cada 4 níveis do herói, até 5. Assim não enchem as cartas nem atrasam as fusões.
- Contam como o elemento do dono para eventos e equipamentos.

| Herói | Técnica | O que faz | Mecânica de | Entrega |
|---|---|---|---|---|
| Asahi | **Estopim** | Correr junta faíscas; parar explode tudo em volta | My Hero Academia | 1 |
| Nagi | **Chute Elástico** | Estica até longe e volta, batendo duas vezes | One Piece | 1 |
| Setsu | **Mil Lascas** | Nuvem de lascas que segue seus passos e gira em volta de quem para | Bleach | 1 |
| Rai | **Tiro de Moeda** | Raio raro que atravessa a tela na linha com mais inimigos | Railgun | 1 |
| Yoru | **Caderno de Nomes** | O inimigo mais forte cai no fim da conta; chefes perdem de 3% a 4% da vida | Death Note | 1 |
| Akari | **Distância Infinita** | Quanto mais perto, mais lentos os inimigos e os projéteis | Jujutsu Kaisen | 1 |
| Asahi | **Devolução** | Guarda o dano levado e devolve em dobro | Seven Deadly Sins | 2 |
| Nagi | **Vento Contrário** | Projéteis que chegam perto voltam para quem atirou | A Certain Magical Index | 2 |
| Setsu | **Voto de Gelo** | O dano cresce enquanto você não esquiva; esquivar solta tudo | Hunter x Hunter | 2 |
| Rai | **Adagas-Farol** | Ficam no chão, e a esquiva leva até elas | Naruto | 2 |
| Yoru | **Devorar** | Engole um inimigo e usa o poder dele por um tempo | Slime isekai | 2 |
| Akari | **Arsenal Celeste** | Portais lançam armas; quanto mais variada a build, mais armas | Fate | 2 |

As obras ficam só neste documento: nomes e visuais do jogo são próprios. A entrega 2 trouxe também as formas finais, abaixo, e seis traços novos (seção 4.10).

**O que mudou da proposta:** o Caderno cobra o nome em 7 a 10 segundos, e não em 40, porque 40 quase nunca chegavam ao fim no meio da horda. Se o alvo cai antes, a mesma conta passa para o próximo mais forte.

**Formas finais.** Com a técnica no nível 5 e a magia do mesmo elemento no máximo (ou já dentro de uma fusão), ela muda de forma, com um anúncio na tela. A magia continua com você.

| Técnica | Forma final | O que muda |
|---|---|---|
| Estopim | **Rastro de Pólvora** | O caminho por onde você correu explode junto |
| Chute Elástico | **Chuva de Chutes** | Uma rajada de cinco chutes, cada um para um lado da horda |
| Mil Lascas | **Nevasca de Lascas** | Uma segunda nuvem sai à caça do maior grupo |
| Tiro de Moeda | **Três Moedas** | A moeda se parte no ar, e saem três raios |
| Caderno de Nomes | **Caderno Aberto** | Os quatro inimigos mais perto do alvo também são riscados |
| Distância Infinita | **Céu Sem Fim** | De tempos em tempos o espaço se abre, e tudo em volta para |
| Devolução | **Troco de Fogo** | Três ondas, cada uma mais longe, que apagam projéteis |
| Vento Contrário | **Olho do Furacão** | Cada projétil volta como três, e quem é jogado longe derruba os outros |
| Voto de Gelo | **Voto Eterno** | Esquivar solta o gelo, mas metade do voto fica |
| Adagas-Farol | **Constelação de Adagas** | No salto, um raio liga todas as adagas, e cada uma explode |
| Devorar | **Fome Sem Fim** | Engole dois de uma vez e guarda dois poderes |
| Arsenal Celeste | **Arsenal Completo** | As armas ficam cravadas e explodem em luz |

**Devorar, um poder por tipo de inimigo:** Slime e casulo curam aos poucos; Morcego e Aranhinha dão velocidade; Orc, Ossuário e Cavaleiro de Vidro cortam o dano que você leva; Xamã, Esqueleto e Estilhaço atiram; Goblin e Javali atropelam. Elites e chefes levam só a mordida.

**Medida com robôs** (robô atento, sem equipamento). Com as doze técnicas, o robô passou a vencer 33 de 42 (79%). Por isso a vida da horda e a dos chefes subiram, e o dano dos andares 3 e 4 também (seção 8). Agora Asahi vence 38 de 67 (57%) e Nagi, 36 de 68 (53%), dentro da meta de 40% a 60%. As técnicas rendem de 2% a 12% do dano. As mais altas são Três Moedas, Chuva de Chutes e Caderno Aberto. O Voto de Gelo quase não aparece na conta porque o robô esquiva sempre, e a força dele está em não esquivar. Com 300 inimigos e duas formas finais: 144 FPS.

**Revisão independente:** achou um defeito grave, já corrigido: derrubar o chefe com um projétil devolvido congelava o jogo. Outros oito pontos menores também foram acertados, e os nove têm teste.

**Pergunta para você:** qual técnica você quis pegar de novo, e qual não fez diferença?

#### Peças dos heróis **[N]** (as 9 e os conjuntos construídos, falta o seu teste)

Pedido seu: equipamentos feitos para cada personagem jogável. Cada herói ganha três, e cada espaço muda sempre a mesma parte: o cajado muda o golpe, o manto muda o Despertar e as luvas mudam a esquiva. O desenho completo está em `docs/equipamentos-dos-herois.md`.

| Peça de Asahi | Ganha | Preço | Efeito próprio (Épico) | Segunda parte (Lendário) |
|---|---|---|---|---|
| **Cajado do Amanhecer** | 1 batida a mais no golpe e +20% de dano dele | −3% de velocidade | **Lâmina do Amanhecer:** a cada 70 acertos do golpe, abre uma lâmina de fogo enorme por 6 s | Ao fechar, a lâmina cai e racha o chão à sua frente |
| **Manto da Ave Solar** | Despertar 2 s mais longo (no máximo 6) | +2% de dano recebido | **Asas Abertas:** despertar ou vencer um elite abre asas que queimam os lados. Por elite, volta em 12 s | No fim do Despertar, chovem penas em brasa e o fôlego não acaba |
| **Luvas Rasteiras** | Fogo no chão dura 40% mais | −15% de raio de coleta | **Fogo em Fila:** esquivar faz o fogo do chão explodir, um depois do outro | Esquivar por cima do fogo devolve a esquiva. Volta em 6 s |

| Peça de Nagi | Ganha | Preço | Efeito próprio (Épico) | Segunda parte (Lendário) |
|---|---|---|---|---|
| **Cajado Veleiro** | 1 chute a mais e +20% de dano do golpe | −15% de raio de coleta | **Vela Aberta:** correr perto de inimigos enche a vela. Cheia, Nagi surfa chutando por 5 s | Ao descer, o cajado atropela quem está na frente |
| **Manto do Vendaval** | Despertar 2 s mais longo (no máximo 6) | −4 de vida | **Dragão de Vento:** despertar ou vencer um elite faz do caminho um dragão que morde. Por elite, volta em 12 s | Dar uma volta em um grupo faz o dragão esmagar quem ficou dentro |
| **Luvas do Mensageiro** | A esquiva vai 20% mais longe | −1 banimento (some no Raro) | **Entrega Expressa:** quem é atravessado na esquiva ganha um selo, que estoura 1 s depois. Atravessar de novo dobra | Estourar 4 selos de uma vez devolve uma esquiva. Volta em 6 s |

| Peça de Setsu | Ganha | Preço | Efeito próprio (Épico) | Segunda parte (Lendário) |
|---|---|---|---|---|
| **Cajado Quebra-Gelo** | 1 martelada a mais e +10% de dano do golpe | −15% de raio de coleta | **Fenda Branca:** a cada 30 acertos em inimigos lentos, o martelo abre uma fenda de pontas de gelo, com quase 200 px | As pontas ficam 4 s de pé e estouram com o martelo |
| **Manto do Gigante Branco** | Despertar 2 s mais longo (no máximo 6) | −2% de velocidade | **Costas Largas:** despertar ou vencer um elite ergue um gigante de gelo que esmurra a horda. Por elite, dura 5 s e volta em 12 s | Ao ir embora, o gigante cai para a frente e congela quem ficar embaixo |
| **Luvas de Boneco de Neve** | A lentidão que você causa dura 40% mais | −1 banimento (some no Raro) | **Bola de Neve:** a esquiva empurra uma bola que cresce com quem pega e estoura no fim | Pegar 8 ou mais de uma vez devolve a esquiva. Volta em 6 s |

| Peça de Rai | Ganha | Preço | Efeito próprio (Épico) | Segunda parte (Lendário) |
|---|---|---|---|---|
| **Cajado Para-Raios** | 1 estocada a mais e +10% de dano do golpe | −8% de área | **Raio Chamado:** a cada 6 golpes do Embalo, um raio cai no inimigo mais forte da tela | A haste do raio fica 4 s, ligada a você por uma corrente que fere |
| **Manto de Bobinas** | Despertar 2 s mais longo (no máximo 6) | −5 de vida | **Bobina Acesa:** despertar ou vencer um elite liga duas bobinas, que ferem os 4 mais próximos. Por elite, dura 5 s e volta em 12 s | Ao desligar, soltam um anel de choque |
| **Luvas de Cobre** | O Embalo enche 20% mais depressa | −1 banimento (some no Raro) | **Fio Solto:** a esquiva deixa um fio esticado por 3 s, e quem cruza leva choque | O fio dura 6 s, e dois que se tocam prendem quem está entre eles |

**Conjuntos.** Vestir peças do mesmo herói soma um bônus:

| Conjunto | 2 peças, de qualquer raridade | 3 peças, todas Raras ou melhores |
|---|---|---|
| **Sol da Manhã** (Asahi) | A Cajadada em Brasa fica um grau à frente. No último grau, causa +15% de dano | **Ida e Volta:** usar a Carga em Chamas de novo em até 2 s volta ao ponto de partida (até 260 pixels), com metade do dano e sem gastar outro uso |
| **Rota dos Ventos** (Nagi) | O Chute Ventania fica um grau à frente. No último grau, causa +15% de dano | **Rota Marcada:** Oito Ventos vai primeiro nos 3 últimos que a esquiva cruzou em 6 s, com até 3 chutes a mais. No fim, um pé gigante de vento |
| **Primeira Neve** (Setsu) | O Martelo de Geada fica um grau à frente. No último grau, causa +15% de dano | **Três Irmãos:** ao estourar, o Bloco Eterno solta 3 blocos menores, que deslizam atrás da horda e estouram |
| **Linha Viva** (Rai) | O Par de Faíscas fica um grau à frente. No último grau, causa +15% de dano | **Volta Dupla:** o Circuito Fechado pode fechar duas voltas antes de acabar |

- **Onde aparecem:** a Preparação mostra quantas peças faltam e avisa se a habilidade certa não foi escolhida. O Arsenal, a pausa e a escolha do chefe também mostram a conta.
- **Combina com:** no Grimório, cada peça de herói aponta três coisas que rendem com ela. Uma fusão que você ainda não fez aparece só pelos elementos.
- **Só o dono veste.** Com outro herói, a peça não aparece no Arsenal, mas está em Melhorar peças e ainda serve na forja, que nunca gasta a última cópia dela.
- **Como conseguir:** quem não tem nenhuma recebe as três no próximo chefe, para escolher uma. Depois, nos andares pares, a terceira opção é sempre do herói, de preferência uma que falte.
- **Desde o Comum** a peça muda o visual: em Asahi, arco dourado no golpe, asinhas no Despertar e fogo dourado no chão; em Nagi, pás de vela no chute, uma fita de vento no Despertar e um risco verde na esquiva; em Setsu, lascas ao lado da martelada, o vulto do gigante no Despertar e neve na esquiva; em Rai, beira de cobre na estocada, as bobinas nas costas e um fio na esquiva.
- **Perigo sempre à vista:** lâmina, asas, dragão, prancha e selos ficam abaixo dos avisos de ataque.
- **Tela de fim:** a última linha mostra quanto cada peça rendeu.
- **Grimório:** a aba Heróis mostra o que cada peça faz antes mesmo de achar.

**Medidas com robôs** (Asahi, robô atento, três peças no nível 1): em Épico, as dele venceram 23 de 26 (88%) e as comuns, 20 de 24 (83%). Em Lendário, 51 de 60 (85%) e 18 de 22 (82%). A diferença está dentro do acaso: mudam o jeito de jogar sem serem mais fortes. Depois da medida em Épico, o dano dos efeitos subiu, porque rendia só 1% do total; as Lendárias já foram medidas com os números novos. Quem esquiva sempre que pode fica invulnerável de 3% a 7% do tempo. Com 300 inimigos e as três Míticas disparando sem parar: 144 FPS.

**As de Nagi** (robô atento, nível 1): em Épico, 21 de 29 (72%) contra 23 de 30 (77%) com as comuns. Em Lendário, 37 de 62 (60%) contra 43 de 63 (68%), diferença dentro do acaso. O robô não dá a volta de propósito nem mergulha com a esquiva, então as peças devem render mais nas suas mãos. Depois de medir, a vela passou a encher com 800 pixels de corrida, e não 1.200, os selos pedem 4, e não 5, e o dano dos efeitos subiu. Assim o surfe vem cerca de uma vez por minuto e o dragão, umas 22 vezes por partida.

**Conjuntos medidos com robôs** (atento, nível 1, vitórias):

| Herói e raridade | Três comuns | Duas do herói e uma comum | As três do herói |
|---|---|---|---|
| Asahi, Raras | 27 de 33 | 26 de 32 | 29 de 34 |
| Asahi, Lendárias | 26 de 29 | 20 de 26 | 25 de 30 |
| Nagi, Raras | 23 de 29 | 20 de 28 | 24 de 28 |
| Nagi, Lendárias | 17 de 28 | 21 de 27 | 16 de 31 |
| **Total** | **78%** | **77%** | **76%** |

Nenhuma escolha domina: misturar vale tanto quanto fechar o trio.

| Entrega | Entra | Pergunta para você |
|---|---|---|
| **1** | Roupa por herói, ofertas dos chefes e as três de Asahi | Qual das três mudou mais o seu jeito de jogar com Asahi? |
| **2** | As três de Nagi | Nagi ficou tão diferente quanto Asahi? |
| **3** | Conjuntos e o aviso "Combina com" | Você preferiu o trio ou misturou? |

### Etapa 10: montar o seu herói

**Entra:** 20 caminhos com herança, Altar Proibido com 6 pactos e União dos Seis. Em três partes, cada uma com o seu teste:

| Parte | Entra | Situação |
|---|---|---|
| **1** | Os 20 caminhos, no nível 3 de cada magia | Testada e aprovada |
| **2** | A herança: o caminho escolhido também muda a fusão | Testada e aprovada |
| **3** | Altar Proibido, com 6 pactos, e a União dos Seis | Construída, falta o seu teste |

**Medição da parte 1.** Cada par foi medido nos níveis 3 e 5, contra uma horda resistente e contra um chefe. Na média das duas situações, os pares ficam perto do limite de 25%; em uma situação só, alguns passam dele de propósito: Geada Larga e Ressaca são melhores contra chefes, e Rajada vence Redemoinho contra eles. Alvorada fica uns 15% acima de Prece, que em troca cura. Depois, o robô jogou 488 partidas de até 15 minutos, umas 24 por caminho: a duração ficou entre 864 e 900 segundos em todos, e o poder mais forte somou de 30% a 37% do dano em média. A magia do começo quase sempre acaba fundida, então o caminho pesa no começo da subida e pouco no fim. É a herança que deve mudar isso. Com 300 inimigos e quatro magias com caminho no nível 5, a média ficou entre 133 e 143 FPS, como antes. Nos conferidos dois a dois depois da revisão, Luz ficou em 0,91 contra a horda e 0,78 contra chefes, e Água em 0,94 e 1,39.

**Medição da parte 2.** Cada herança foi medida em todas as fusões que podem recebê-la. As de dano somam em geral de 10% a 25%, na horda, no chefe ou nos dois; as outras curam, protegem ou juntam a horda. Em 110 partidas completas do robô, metade com heranças e metade sem, o poder mais forte somou 34% do dano com elas e 33% sem elas, e passou de 45% em 11% das partidas com elas e em 13% sem elas. A Maré Rubra é a exceção antiga: chega perto de 50% com ou sem herança, e ainda precisa de ajuste.

**Medição da parte 3.** O robô jogou 79 partidas de até 15 minutos, umas 10 por situação: sem pacto, com cada pacto desde o começo e aceitando o que o Altar oferece. Nenhum pacto disparou: o dano por segundo ficou entre 630 e 737, contra 684 sem pacto. Com Fome você termina uns 7 níveis acima. Quem aceita tudo cai mais: 2 em 10, contra 0 em 10 sem pacto. São poucas partidas, então vale como sinal, não como prova. A União somou no máximo 6% do dano da partida, em média, e foi depois reforçada contra chefes. Com 300 inimigos e ela acesa, a média ficou entre 136 e 143 FPS.

**Rosa de Rubi refeita (pedido seu, 25/12/2026).** Antes era você quem passava pelas rosas; agora elas são minas. Cada pétala que acerta se parte em duas, com 65% da força da anterior, e a divisão nunca volta a ferir quem a pétala de origem já cortou. São 1, 2 e 3 divisões nos níveis 1, 2 e 3. Cada explosão ainda cura 1 de vida. No nível 3, o dano medido subiu de 1.021 para 1.436 por segundo contra a horda (era a 35ª das 45 fusões e passou para perto do meio) e de 92 para 261 contra chefe (era a 43ª, agora entre as dez primeiras). Em 17 partidas completas ela somou 32% do dano em média e 44% na maior, dentro do limite de 45%.

**Pronta quando:**
- [ ] Nenhum caminho rende mais de 25% além do outro.
- [ ] Nenhum poder soma mais de 45% do dano de forma consistente.

**Pergunta para você:** duas partidas com o mesmo poder inicial ficaram diferentes?

### Etapa 11, parte 1: Gruta de Gelo e Lago Congelado (construída em 25/12/2026, falta o seu teste)

Feita por 22 agentes: nove de desenho, oito construtores, um integrador e quatro revisores.

- **Robô atento, começando no 5:** venceu os dois andares em 25 de 31 partidas (81%).
- **Robô atento, subindo do 1:** 17 de 21 chegaram ao fim do 6. É amostra pequena.
- **Para olhar no seu teste:** se os dois andares novos ficaram fáceis, se o gelo diverte e se o Peixe-lança é justo. A Disparada rende pouco com o robô, que quase não a usa.
- **Conquistas do Urso e da Serpente:** existem, no grupo Guardiões (até 20 por grupo).

### Etapa 11, parte 2: Forte dos Gigantes e Ninho do Dragão (construída em 26/12/2026, falta o seu teste)

Feita por 22 agentes: seis de desenho, sete construtores, um integrador, um de acabamento, quatro revisores, dois de conserto e um conferente. O desenho completo está em `docs/andares-7-e-8.md`.

| Medida, com o robô atento | Resultado | Meta |
|---|---|---|
| Vence do 5 ao 8 (129 partidas) | 50% (Asahi 65%, Nagi 39%) | 45% a 65% |
| Chega ao 7, começando no 5 | 71% | 72% a 87% |
| Vence do 1 ao 8 (76 partidas) | 62%; todos os 47 que chegaram ao 7 venceram | sem meta |
| Metade das lutas, começando no 5 | Rei 37 s, Dragão 58 s; a mais longa, 116 s | 35 a 50 s e 50 a 70 s |
| Metade das lutas, vindo do 1 | Rei 32 s, Dragão 44 s | sem meta |
| 300 inimigos na tela | 132 quadros por segundo no 7 e 143 no 8 | 60 |
| Abrir o jogo | 1,8 s (era 2,7 s) | não piorar |

O robô joga sem peças nem melhorias da loja.

- **Vida dos chefes:** Rei Gigante 75.000 e Dragão Branco 130.000 na ficha, antes de crescer com a subida.
- **Andares 1 a 6:** comparados quadro a quadro com a versão anterior, deram o mesmo resultado.
- **Para olhar no seu teste:** se dá para descobrir sozinho o truque do Rei e o do Dragão, se o escudo irrita ou diverte, e se o Ninho ficou calmo demais para quem vem do andar 1.
- **O rastro azul protege mais do que fere:** nos andares 7 e 8 quase não atropela ninguém, porque a horda cai longe. O papel dele ali é derrubar o Dragão. Uma ideia em aberto é ele dar um pouco mais de dano às magias enquanto está aceso.
- **O truque do Rei muda pouco a duração da luta**, mesmo com o bônus maior.
- **Do andar 9 em diante** ainda não há andares novos: a subida sem fim repete os prontos.
- **Conquistas dos quatro chefes das Geleiras:** existem, no grupo Guardiões.

**Setsu jogável (26/12/2026), medida com robôs** (jogador atento):

| O que foi medido | Setsu | Comparação |
|---|---|---|
| Vence do 5 ao 8, sem peças | 45% (10 de 22) | Asahi 63% (20 de 32), Nagi 61% (20 de 33) |
| Vence do 5 ao 8, com as Lendárias | 63% (15 de 24) | Asahi 62% (16 de 26) |
| Vence do 1 ao 8, sem peças | 69% (25 de 36) | Asahi 39% (9 de 23), Nagi 46% (11 de 24) |
| 300 inimigos na tela, com as três peças | 132 a 140 quadros por segundo | Asahi 135; meta 60 |

- **O jeito dela:** é mais lenta e aguenta mais. Compensa deixar a horda encostar, porque quem encosta fica lento e apanha mais do martelo.
- **Ajuste feito:** ela vencia 83% das subidas do andar 1. Os primeiros graus do martelo baixaram, e o Bloco Eterno passou a voltar em 24 s. Ainda é a mais segura nos andares baixos.
- **Andares 1, 5 e 8 com Asahi:** comparados quadro a quadro com a versão anterior, deram o mesmo resultado.
- **O desenho completo** está em `docs/setsu.md`.
- **Falta na etapa 11:** só o seu teste.

### Etapas 11 a 15: o resto da torre

| Etapa | Entra | Pergunta para você |
|---|---|---|
| **11** | Geleiras (andares 5 a 8), Setsu e 2 peças gerais | O gelo mudou o seu jeito de andar? |
| **12** | A Vila da Torre, em três partes: **1)** a rua, Berta, Otto e Lina *(no jogo)*; **2)** Mirela, Nara, Vesna e Haldo *(no jogo)*; **3)** Aia e Eni, Orin e o Arquimago *(no jogo)*. **Aprovada em 27/12/2026** | Há motivo para voltar mesmo depois de perder? |
| **13** | Forja e Rai, em três partes (`docs/forja.md`): **1)** maré de lava, Têmpera, Bigorna, andares 9 e 10 *(aprovada em 27/12/2026)*; **2)** andares 11 e 12, Erupção, resgate de Rai e 2 peças gerais *(no jogo, falta o seu teste)*; **3)** Rai jogável *(no jogo, falta o seu teste)* | A lava dá vontade de arriscar? Os andares continuam surpreendendo? Rai é diferente dos outros? |
| **14** | Reino Morto (andares 13 a 16), Yoru e 2 peças gerais | A escuridão dá tensão sem irritar? |
| **15** | Cidade dos Céus (andares 17 a 20), Akari, Eira, 2 peças gerais e o final | O final valeu a subida? |

**Cada bloco fica pronto quando:** cada andar pede um jeito próprio de se mover, todos os ataques de chefe têm rota segura, o robô atento vence entre 40% e 60% das partidas e a meta de 60 FPS se mantém.

### Etapa 16: para voltar sempre

**Entra:** Torre Infinita, 10 Provações, 30 missões *(no jogo, falta o seu teste)*, Andar do Dia *(no jogo, falta o seu teste)* e balanceamento final.

**Pergunta para você:** o jogo ainda surpreende depois de 20 partidas?

---

### Modo de testes **[N]** (construído, falta o seu teste)

O botão **Testes**, no alto à direita do início, abre uma sala vazia onde dá para montar qualquer situação. A tecla **T** abre o painel e para a luta.

- **Herói:** quem luta, habilidade, nível, velocidade do jogo, não cair, tudo recarregado, cartas ao subir de nível, vida e Despertar. Em **Peças** dá para lutar sem nada, com a sua roupa ou com as três do herói em Épico, Lendário ou Mítico. Em **Loja**, uma cópia da loja com moedas de mentira e um botão que liga todas as melhorias. Em **Conquistas**, uma lista só da sala, que começa em branco e some quando você sai.
- **Magias:** as 10 magias e as 45 fusões, em qualquer nível, até cinco juntas. Embaixo de cada magia ficam os **dois caminhos** dela: um clique entra (e sobe a magia ao nível 3), outro sai, para comparar. Se a magia já virou fusão, o mesmo clique troca só a **herança** dela. Com duas no máximo, a tecla **F** ou o painel faz a fusão, com a animação. O botão **União dos Seis** põe três fusões de seis elementos sorteados e enche o Despertar: é só voltar e apertar E.
- **Build:** técnicas (até duas), traços, emblemas, relíquias (até quatro), pactos (até três) e amuletos. O botão **Formas finais** leva as suas técnicas ao nível 5 e as magias delas ao máximo.
- **Torre:** ir a qualquer andar e momento, chamar evento, chefe, fonte, baú ou altar, vencer o chefe, abrir a escadaria. A torre também pode agir sozinha.
- **Inimigos:** chamar 1, 10 ou 50 de cada tipo, de elite ou não, encher a sala, cerco, parede, inimigos que não caem e mundo parado.

Embaixo, à esquerda, aparecem o dano por segundo (média de 5 segundos), os inimigos e os quadros por segundo.

**Nada da sala é salvo.** Enquanto ela está aberta, o progresso fica travado num lugar só (`travarProgresso`, em `src/sistemas/salvamento.js`): moedas, recordes, peças e a subida guardada ficam como estavam. As Opções continuam valendo. As peças Secretas não aparecem no painel. Todo conteúdo novo entra nele sozinho, porque as listas vêm de `src/dados/`.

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
