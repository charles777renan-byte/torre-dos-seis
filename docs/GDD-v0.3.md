# ACORDE: A Noite dos Seis Sinos

**Documento de design do jogo (GDD), versão 0.3, 22/12/2026**
Situação: as etapas 1 a 4 estão aprovadas. A expansão (seção 14) foi aprovada em 22/12/2026. A etapa 5 e a revisão dos sprites estão construídas e aguardam o seu teste; as etapas 6 a 9 ainda são projeto.

**Como ler:** o que veio do seu briefing está marcado com **[B]**. O restante é proposta minha e pode ser trocado. As seções 1 a 13 descrevem o jogo atual; a 14, o que ele pode virar. Os números de balanceamento são pontos de partida, a ajustar com testes.

---

## 1. Visão geral

| | |
|---|---|
| Gênero | Sobrevivência contra hordas infinitas, com ataque automático **[B]** |
| Plataforma | Navegador no PC, teclado **[B]** |
| Visual | Pixel art com tema de anime **[B]** |
| Idioma | Português do Brasil |
| Duração típica | 15 a 25 minutos por partida, sem limite |

**Em uma frase:** você herda seis técnicas de luta com a lógica dos grandes poderes de anime, funde pares em acordes devastadores e sobrevive a um mundo que se transforma a cada badalada.

### 1.1 O que torna o jogo próprio

Cada poder tem **regra própria**, como nos animes: um precisa ser carregado, outro cresce com os abates, outro se liberta depois de muitos golpes. Fundir é misturar duas dessas regras.

O som une tudo: cada poder é uma **nota**, cada fusão é um **acorde** e cada evento do mundo é anunciado por um **sino**. "Acorde" também é uma ordem: a heroína precisa acordar uma cidade adormecida.

### 1.2 Pilares

Uma ideia nova só entra se servir a pelo menos um pilar.

1. **Fundir é o grande momento.** A partida gira em torno de escolher qual par perseguir.
2. **O mundo obriga a mudar de plano.** Cada evento altera como se move, o que se enfrenta e quais poderes brilham.
3. **Poder com regra.** Cada técnica pede um jeito de jogar. Se dois poderes se jogam igual, um deles está errado.
4. **Caos legível.** Mesmo com 300 inimigos, dá para achar a heroína e entender o que causou dano.

### 1.3 Fora do escopo

- Celular, controle, multijogador, placar online e contas.
- Melhorias permanentes entre partidas: hoje ficam salvos recorde, grimório e opções. A seção 14.11 propõe mudar isso.
- Outros personagens jogáveis: usamos as mecânicas dos poderes, não os personagens.

### 1.4 O que pegamos dos animes e o que não pegamos

| Usamos | Não usamos |
|---|---|
| A função e a regra do poder: carregar, copiar-se, erguer mortos, parar o tempo | Nomes de personagens, golpes, obras ou organizações |
| A sensação: tensão, explosão, transformação | Visual, roupas, símbolos, poses ou cores que identifiquem um personagem |
| A fantasia que o fã reconhece | Falas, sons, músicas ou imagens das obras |

A coluna "Mecânica vem de" existe só neste documento, como guia de criação. Esses títulos **não aparecem no jogo**.

**Revisão de semelhanças (22/12/2026):** nomes, textos e desenhos foram conferidos. Oito itens lembravam demais uma obra quando nome, regra e imagem se somavam, e mudaram: cinco nomes de poderes, fusões e traços, o nome do primeiro chefe e os ícones de Olhar Desperto e Chamado. As regras continuam as mesmas. É uma revisão de design, não um parecer jurídico.

### 1.5 O que seria um fracasso

- Poderes que só mudam a cor do projétil.
- Fusões que são só "o mesmo poder com mais dano".
- Eventos que são só um filtro de cor na tela.
- Morrer sem entender o motivo.

---

## 2. Mundo e personagens

### 2.1 História

A cidade de **Amagane** dormia protegida por seis sinos. Cada um guardava o eco da técnica de um mestre lendário. Numa noite, os seis racharam juntos. O som que escapou ganhou corpo: são os **Dissonantes**, ecos famintos que tentam silenciar quem ainda está acordado. Só **Suzu**, aprendiz de sineira, continua de pé, com os estilhaços dos sinos presos ao seu bastão. Ao tocá-los, ela luta como os mestres lutavam.

A história aparece em textos curtos no menu, no grimório e na chegada dos chefes. Não interrompe a ação.

### 2.2 Suzu Amagane, a heroína

- **Silhueta:** cabelo curto azul-escuro com uma mecha clara, cachecol vermelho longo e bastão com um sino rachado na ponta.
- **Personalidade:** teimosa, sonolenta e corajosa.
- **Leitura na tela:** o vermelho do cachecol é reservado para ela. Nenhum inimigo usa esse tom.
- **Animações:** parada (6 quadros, com piscada), corrida (8), esquiva (2), dois golpes (3 cada), carga (4), badalada (4), dano (2) e queda (5). Todas existem também na forma desperta, em que o sino rachado do bastão se refaz, brilha e solta anéis de luz ao redor dela.

| Atributo | Valor inicial |
|---|---|
| Vida | 100 |
| Velocidade | 90 px/s |
| Raio de coleta | 36 px |
| Invulnerabilidade após dano | 0,5 s |

---

## 3. Como se joga

### 3.1 Ciclo

- **A cada segundo:** mover, desviar e se posicionar para os ataques automáticos acertarem.
- **A cada 20 a 40 segundos:** subir de nível e escolher 1 entre 3 cartas **[B]**.
- **A cada 3 minutos:** adaptar-se a um evento **[B]**.
- **A cada 2 minutos, mais ou menos:** decidir a hora de usar o Despertar.
- **A cada 5 minutos:** enfrentar um chefe **[B]**.
- **A cada partida:** descobrir fusões e bater o recorde.

### 3.2 Controles

| Ação | Tecla |
|---|---|
| Mover | WASD ou setas **[B]** |
| Habilidade especial | Espaço **[B]** |
| Esquiva | Q ou J |
| Despertar | E |
| Escolher carta | 1, 2, 3 ou mouse |
| Pausar | Esc ou P |
| Ligar ou desligar o som | M |

O jogo pausa sozinho se a janela perder o foco. O movimento diagonal tem a mesma velocidade dos demais.

### 3.3 Habilidades especiais

Você escolhe **uma** antes da partida. Todas ficam na barra de espaço **[B]** e a recarga aparece como um sino que se enche. As quatro já existem.

| Habilidade | Como funciona | Recarga | Mecânica vem de |
|---|---|---|---|
| **Badalada** | Onda de 110 px com 40 de dano (+4 por nível da heroína), forte empurrão e 0,4 s de invulnerabilidade. Apaga projéteis | 14 s | Original nossa |
| **Recinto** | Ergue uma cúpula fixa de 130 px por 5 s. Dentro dela, inimigos ficam 50% mais lentos e todo golpe seu é crítico | 40 s | Domínios de *Jujutsu Kaisen* |
| **Pausa Geral** | O mundo para por 3 s, menos você. O dano se acumula e cai de uma vez no fim | 45 s | Parada do tempo de *JoJo* |
| **Contratempo** | Teleporta 130 px na direção do movimento e deixa uma imagem que atrai inimigos por 2 s e explode no fim, com 40 de dano (+4 por nível). Guarda 2 usos | 7 s por uso | Passo instantâneo de *Bleach* e *Dragon Ball* |

Chefes sofrem o dano, mas não são empurrados, têm só 25% de lentidão no Recinto e voltam a se mover após 1,5 s na Pausa Geral.

### 3.4 Energia e níveis

Inimigos deixam **ressonância**, cristais que voam até Suzu quando ela chega perto **[B]**.

Custo para sair do nível `n`: `5 + 4(n−1) + 0,6(n−1)^1,8`, arredondado.

| Nível atual | 1 | 2 | 5 | 10 | 20 | 30 |
|---|---|---|---|---|---|---|
| Energia necessária | 5 | 10 | 28 | 72 | 201 | 378 |

Ritmo previsto por uma simulação simples, que supõe 90% dos inimigos abatidos e 85% da energia coletada:

| Minuto | 1 | 3 | 5 | 10 | 15 | 20 |
|---|---|---|---|---|---|---|
| Nível | 5 | 10 | 15 | 26 | 37 | 48 |

Se houver mais de 250 cristais no chão, os mais distantes se juntam em um só, sem perda de valor.

### 3.5 Despertar, a transformação

Uma segunda barra enche com os abates: 1 ponto por inimigo comum, 10 por elite e 50 por chefe. Com ela cheia, **E** ativa o Despertar por **10 segundos**:

- +50% de dano, +25% de velocidade e −30% de recarga dos poderes.
- A aura toma a cor do poder que mais causou dano na partida.
- Ao terminar, vem a exaustão: −20% de velocidade por 3 s. Usar na hora errada tem preço.

O primeiro custa 200 pontos, e cada novo custa 100 a mais. O previsto é cerca de um a cada 2 minutos. *Mecânica vem de: transformações de Dragon Ball, Naruto e Bleach.*

### 3.6 Cartas de melhoria

O jogo para e mostra 3 cartas diferentes. Regras do sorteio:

1. **Fusão disponível:** uma das cartas é sempre dourada, com a fusão. Se houver duas ou mais disponíveis, aparecem duas.
2. **Demais cartas:** peso 5 para poderes que você já tem, 2 para amuletos e 2 para poderes novos, se houver espaço livre.
3. Poderes e amuletos no máximo não aparecem.
4. Se faltarem opções, entram cartas de reserva: +2% de dano, +5 de vida máxima ou curar 25%. Elas podem se repetir para sempre.
5. Há **2 novos sorteios** por partida, e cada chefe derrotado dá mais 1.

As cartas de poder mostram com quem ele se funde, em dourado se você já tem o par.

Recusar a fusão é permitido. Ela volta a ser oferecida no nível seguinte.

### 3.7 Amuletos

São melhorias passivas de 5 níveis e não ocupam espaço de poder.

| Amuleto | Efeito por nível |
|---|---|
| Badalo de Ferro | +8% de dano |
| Fita Ligeira | +5% de velocidade |
| Pulso Rápido | −5% de recarga dos poderes |
| Eco Amplo | +8% de área |
| Coração de Bronze | +15 de vida máxima e cura de 15 |
| Diapasão | +20% de raio de coleta |

### 3.8 Traços, as características

Nos níveis **10, 20 e 30**, além da carta normal, você escolhe 1 entre 3 traços. São únicos, sem níveis, e mudam as regras da partida.

| Traço | Efeito | Mecânica vem de |
|---|---|---|
| **Teimosia** | Cair abaixo de 25% de vida dá +8% de dano até o fim da partida. Até 5 vezes, com 30 s de intervalo | Ficar mais forte após quase morrer (*Dragon Ball*) |
| **Olhar Desperto** | 15% de chance de desviar de um golpe; ao desviar, o tempo corre a 50% por 0,6 s | Olhos que leem o movimento (*Naruto*) |
| **Corpo que Refaz** | Após 4 s sem levar dano, recupera 1,5% da vida por segundo | Regeneração (*Tokyo Ghoul*) |
| **Nota Final** | A cada 120 abates, o próximo ataque causa 15× de dano no inimigo mais forte da tela | Vencer com um só soco (*One Punch Man*) |
| **Presença** | A cada 10 s, inimigos comuns a até 80 px ficam paralisados por 1,2 s | Vontade que derruba os fracos (*One Piece*) |
| **Chamado** | A cada 60 s surge uma missão curta, como "40 abates sem levar dano". Cumprir enche metade da barra de energia | Missões do sistema (*Solo Leveling*) |

---

## 4. Os seis poderes

Suzu tem **4 espaços de poder**. Cada partida começa com a escolha de 1 entre 3 poderes sorteados. Cada poder vai do nível 1 ao **5, o máximo**, e todos atacam sozinhos **[B]**: o que muda é como você se move para tirar o melhor de cada regra.

| Elemento | Técnica | Função | Mecânica vem de | Nota | Cor |
|---|---|---|---|---|---|
| Fogo | **Dança das Brasas** | Combo de perto | Formas de espada encadeadas (*Demon Slayer*) | Dó | Laranja |
| Gelo | **Lâmina Contida** | Controle em área | Espada selada que se liberta (*Bleach*) | Ré | Azul-claro |
| Raio | **Passo Relâmpago** | Atingir muitos e paralisar | Assassino elétrico veloz (*Hunter x Hunter*) | Mi | Amarelo |
| Vento | **Dueto de Vento** | Dano concentrado | Clones e esfera giratória (*Naruto*) | Sol | Verde-água |
| Sombra | **Séquito** | Invocar aliados | Erguer os mortos como soldados (*Solo Leveling*) | Lá | Roxo |
| Luz | **Aurora Crescente** | Canhão de carga | Feixe de energia carregado (*Dragon Ball*) | Dó agudo | Branco-dourado |

### 4.1 Como cada um funciona

**Dança das Brasas (Fogo)**
- Três formas em sequência: corte em arco à frente, giro completo e onda que avança 140 px e explode.
- **Regra:** se as três acertarem alguém, você ganha 1 de *fôlego*. Cada um dá +10% de dano à dança, até +50%. Passar 3 s sem acertar zera tudo.
- **Como jogar:** ficar perto do perigo e não perder o ritmo.

**Lâmina Contida (Gelo)**
- Cortes curtos e rápidos à frente. Cada inimigo atingido racha um pouco o selo.
- **Regra:** com o selo rompido, a lâmina se liberta e congela tudo ao redor. Quem morre congelado se estilhaça e fere os vizinhos.
- **Como jogar:** acompanhar as rachaduras e entrar no meio da horda quando o selo estiver quase rompendo.

**Passo Relâmpago (Raio)**
- Uma imagem elétrica de Suzu salta de inimigo em inimigo e volta. Ela mesma não sai do lugar.
- **Regra:** cada alvo fica paralisado por um instante, e cada salto certeiro dá a Suzu +2% de velocidade por 2 s. Cada salto também solta faíscas que ferem quem está colado no alvo.
- **Como jogar:** abrir caminho e escapar por ele.

**Dueto de Vento (Vento)**
- Clones surgem ao lado de Suzu, e cada um leva uma esfera giratória até um alvo.
- **Regra:** a esfera prende o alvo, tritura 4 vezes e estoura, lançando-o para trás. Um inimigo que toque o clone antes da partida faz a esfera estourar ali mesmo, com 80% da força e sem os giros.
- **Como jogar:** manter espaço livre ao redor para os clones agirem.

**Séquito (Sombra)**
- Uma adaga fere o inimigo mais próximo. A cada certo número de abates, de qualquer poder, o último a cair se ergue como soldado de sombra.
- **Regra:** soldados lutam sozinhos e atraem parte da horda. Um elite derrotado vira **capitão**, que vale por três. Com o grupo cheio, o novo substitui o mais antigo.
- **Como jogar:** encadear abates e usar o séquito como escudo.

**Aurora Crescente (Luz)**
- Suzu junta energia e dispara um feixe largo na direção com mais inimigos.
- **Regra:** parada, ela carrega **duas vezes mais rápido**. O feixe atravessa tudo, acompanha sua posição e empurra quem estiver colado.
- **Como jogar:** decidir quando vale a pena parar.

### 4.2 Valores

Ajustados na etapa 2 com partidas simuladas. A tabela completa, nível a nível, fica em `src/dados/poderes.js`.

| Poder | Dano nv. 1 → 5 | Ritmo nv. 1 → 5 | Particularidade nv. 1 → 5 |
|---|---|---|---|
| Dança das Brasas | Arco 10 → 20; giro 8 → 16; onda 16 → 34 | Uma dança a cada 1,8 → 1,4 s | Alcance do corte 60 → 80 px; explosão 28 → 40 px |
| Lâmina Contida | Corte 10 → 20; estilhaço 16 → 30 | Um corte a cada 0,85 → 0,65 s | Selo rompe com 26 → 16 acertos; congela 80 → 120 px por 1,6 → 2,4 s |
| Passo Relâmpago | 10 → 20 por alvo | 1,6 → 1,2 s | 4 → 9 alvos; paralisa por 0,4 → 0,7 s |
| Dueto de Vento | 4 × (5 → 9), mais estouro de 16 → 32 | 1,6 → 1,3 s | 1 → 3 clones |
| Séquito | Adaga 11 → 21; soldado 8 → 17 a cada 1,0 s | Adaga a cada 0,9 → 0,7 s | Ergue a cada 10 → 6 abates; até 2 → 6 soldados, por 18 → 26 s |
| Aurora Crescente | 5 pulsos de 9 → 16 | Carga de 1,6 → 1,3 s | Largura de 16 → 26 px; 260 px de alcance |

Congelamento e paralisia não param chefes: neles, viram 20% de lentidão pelo mesmo tempo. Para Gelo e Raio não ficarem fracos contra um alvo só, cada corte no chefe vale 4 rachaduras e o selo rompido estoura nele com 5× o estilhaço; a corrente elétrica pode voltar ao mesmo chefe com metade da força.

---

## 5. Diferencial 1: fusão de poderes

### 5.1 Regras

1. Dois poderes no nível 5 liberam a carta dourada **[B]**.
2. Ao fundir, os dois somem e o acorde ocupa **um** espaço. O outro fica livre **[B]**.
3. Os elementos usados voltam ao sorteio e podem ser aprendidos de novo, a partir do nível 1.
4. O mesmo acorde não se repete na mesma partida.
5. Acordes têm 3 níveis. Cada nível extra dá +30% de dano e melhora sua característica principal.
6. Acordes não se fundem entre si.

**Consequência:** com 4 espaços, o auge é ter **3 acordes e 1 poder simples**. Depois de três fusões só resta um espaço, e uma quarta exigiria dois.

**Ritmo esperado:** primeira fusão entre os minutos 4 e 7; terceira por volta do minuto 16, para quem focar nisso.

### 5.2 Os 15 acordes

Seis elementos formam 15 pares, e todos têm fusão. Cada acorde **mistura as regras** dos dois poderes. Os três marcados com ★ chegaram na etapa 2; os demais, na etapa 4.

Cada acorde tem também um fator próprio contra chefes, para que os especialistas em horda não fiquem inúteis no duelo.

| Par | Acorde | Comportamento |
|---|---|---|
| Fogo + Vento ★ | **Tornado Flamejante** | Dois clones dançam em círculo e erguem um tornado que caça aglomerações, puxa e queima. Cada fôlego o faz crescer |
| Gelo + Raio ★ | **Cerca Supercondutora** | A imagem elétrica finca uma lâmina de gelo em cada parada. Arcos ligam as lâminas; quem cruza leva dano e congela |
| Sombra + Luz ★ | **Eclipse** | Soldados de sombra se reúnem num disco que carrega puxando a horda e dispara luz em todas as direções |
| Fogo + Gelo | **Choque Térmico** | A dança alterna formas de gelo e fogo. Queimar um congelado o estoura em vapor |
| Fogo + Raio | **Rufar do Trovão** | Suzu solta de 5 a 7 cortes instantâneos em alvos distantes. Um fôlego cheio dobra os cortes |
| Fogo + Sombra | **Fogo-Fátuo** | Chama errante: agarra-se ao inimigo e, quando ele morre, salta para os vizinhos |
| Fogo + Luz | **Farol Solar** | O feixe gira ao redor de Suzu como um farol e acelera enquanto ela fica parada |
| Gelo + Vento | **Coroa de Granizo** | Clones giram com lâminas de gelo em um anel que se abre e fecha. Ao romper o selo, o anel explode |
| Gelo + Sombra | **Guarda Abissal** | Soldados de gelo provocam a horda e, ao cair, congelam tudo em volta |
| Gelo + Luz | **Prisma** | Lâmina libertada vira cristal. O feixe bate nela e se divide em seis |
| Raio + Vento | **Passo do Trovão** | Quanto mais Suzu corre, mais clones elétricos ficam no caminho e atacam |
| Raio + Sombra | **Legião Voltaica** | Soldados trocam de lugar em um piscar, ligados por raios que ferem quem está entre eles |
| Raio + Luz | **Sentença Celeste** | Carrega e derruba pilares nos inimigos com mais vida. Parada, caem o dobro |
| Vento + Sombra | **Boca do Vazio** | A esfera vira um buraco que suga a horda e implode. Cada morto nele aumenta a implosão |
| Vento + Luz | **Revoada Clara** | Clones disparam pequenos feixes teleguiados. Cada acerto cura 1 de vida, até 3 por segundo |

### 5.3 Animação de fusão

Dura 2,3 s, contando o tempo para ler o nome, e pode ser pulada com Espaço:

1. O mundo congela e escurece (0,2 s).
2. Os dois elementos orbitam Suzu, cada um tocando sua nota (0,6 s).
3. Eles colidem, as notas viram acorde e a tela pulsa nas duas cores (0,3 s).
4. O nome do acorde surge em letras grandes (1,2 s). Ao voltar, uma onda limpa os inimigos comuns próximos.

### 5.4 Grimório de Acordes

- Grade triangular com os 15 pares, aberta pelo menu ou pela pausa **[B]**.
- **Não descoberto:** silhueta, os dois elementos e uma pista poética.
- **Descoberto:** ícone, nome, descrição e número de vezes usado.
- Traz também os traços e as habilidades especiais já usados.
- Mostra o progresso, por exemplo "4 de 15", e fica salvo no navegador.

---

## 6. Diferencial 2: mundo que muda

### 6.1 Regras

- Um evento a cada 3 minutos (3:00, 6:00, 9:00…) **[B]**, com **60 segundos** de duração.
- O aviso vem **8 segundos** antes **[B]**: um sino toca, surge uma faixa com nome e elementos favorecidos, e o cenário começa a mudar.
- Os quatro eventos saem em ordem sorteada e nenhum se repete antes de todos aparecerem.
- Resistir até o fim de um evento cura 25% da vida.
- Elementos favorecidos causam **+40% de dano**. Acordes com um deles recebem +40%; com os dois, +60%.

### 6.2 Eventos

| Evento | Cenário | Inimigos | Favorece |
|---|---|---|---|
| **Lua Vermelha** | Chão em carmesim escuro e apagado, para o cachecol de Suzu continuar visível; sombras longas | 20% mais rápidos e 30% mais numerosos; deixam +50% de energia | Sombra e Fogo |
| **Nevasca** | Neve cobre o chão; visão reduzida nas bordas; placas de gelo escorregadias | Ganham casca de gelo, que absorve o primeiro golpe | Gelo e Vento |
| **Tempestade Elétrica** | Chuva e clarões; raios caem em círculos marcados 1 s antes | Atingidos por raio morrem ou, se forem de elite, ficam sobrecarregados | Raio e Vento |
| **Fendas** | O chão racha em 3 pontos, com luz roxa | Cada fenda solta 1 inimigo de elite a cada 12 s; ficar 3 s sobre ela a fecha, dá energia e cura 8% | Luz e Sombra |

Os raios da tempestade causam 11 de dano a Suzu. Atraí-los para a horda é uma tática válida.

### 6.3 Evento e chefe ao mesmo tempo

O evento do minuto 9 termina às 10:00, quando chega o chefe. A coincidência real só ocorre a cada 15 minutos, e é proposital: na **Convergência**, o chefe absorve o evento e ganha a cor e um ataque dele.

---

## 7. Inimigos

### 7.1 Dissonantes comuns

| Nome | Entra em | Vida | Vel. | Dano | Energia | Papel |
|---|---|---|---|---|---|---|
| **Murmúrio** | 0:00 | 10 | 42 | 8 | 1 | Massa básica; vulto com boca costurada |
| **Traça-surda** | 1:30 | 6 | 68 | 5 | 1 | Enxame rápido que cruza a tela |
| **Grilhão** | 3:30 | 60 | 28 | 14 | 4 | Lento e resistente; bloqueia caminhos |
| **Vaia** | 5:30 | 22 | 38 | 8 | 3 | Para a distância e cospe projéteis lentos |
| **Estilhaço** | 7:30 | 30 | 45 | 10 | 3 | Prepara por 0,6 s e investe em linha reta |
| **Coro** | 10:30 | 80 | 34 | 12 | 5 | Ao morrer, divide-se em 3 Murmúrios |

**Animações:** cada tipo tem 6 ou 8 quadros de movimento e 4 de morte, em que o corpo se desfaz onde caiu. Murmúrio, Grilhão e Coro atacam quando chegam perto; a Vaia abre a boca ao cuspir; o Estilhaço se encolhe antes de investir e aponta para onde voa. A Traça-surda não tem pose de ataque.

**Elite:** qualquer tipo acima com contorno dourado, tamanho 1,5×, 6× de vida, 1,5× de dano e 10× de energia. Além das Fendas, surge um a cada 90 s a partir do minuto 4.

### 7.2 Dificuldade crescente

`m` é o tempo em minutos:

- **Surgimento por segundo:** `1,2 + 0,55m + 0,08m²`, até 14. Entre os minutos 4 e 10 a subida é mais lenta, com 25% a menos no minuto 7.
- **Vida:** multiplicada por `1 + 0,12m + 0,012m²`. Na Madrugada, a partir do minuto 12, cresce mais 32% a cada minuto.
- **Dano:** +3% por minuto, e mais 20% por minuto na Madrugada.
- **Velocidade:** +4,5% por minuto na Madrugada, até +60%.
- **Limite de 300 inimigos na tela.** Com o limite cheio, os novos surgimentos se acumulam como vida extra nos próximos, até 2×.

Inimigos surgem fora da câmera. Os que ficam muito longe reaparecem à frente do jogador, para que fugir em linha reta não funcione. Aos 2:00, e depois a cada 4 minutos, a horda vem em formação de cerco ou parede.

### 7.3 Chefes

Chegam aos 5, 10 e 15 minutos, com aviso de 5 segundos **[B]**. Durante a luta, o surgimento comum cai pela metade.

Cada um tem 8 quadros de movimento, uma pose por tipo de ataque e 5 quadros de queda. Os ataques com golpe marcado têm também uma pose de preparo, que avisa junto com a área no chão.

| Chefe | Vida base | Ataques |
|---|---|---|
| **Bonsho, o Badalo Caído** (5:00): gigante de bronze que arrasta um badalo | 2.800 | Golpe com onda em anel, que tem uma brecha; giro com o badalo; investida quando está com menos de 40% da vida |
| **Yomori, a Tecelã do Silêncio** (10:00): mariposa imensa de véu rasgado | 8.000 | Zonas de silêncio que dobram a recarga dos poderes; chuva de pó; casulos que liberam Traças |
| **O Maestro Oco** (15:00): casaca vazia que rege a horda | 24.000 | Comanda inimigos em formação; linhas de pauta cortam a tela; rouba o ritmo e alterna ataques rápidos e lentos |

- Todo ataque de chefe é sinalizado no chão por pelo menos 0,7 s.
- A partir de 20:00, o ciclo recomeça. O chefe tem 2,5× a vida que teve da última vez e um ataque a mais.
- No máximo 2 chefes ao mesmo tempo. Se já houver 2, o próximo espera.
- **Recompensa:** atrai toda a energia da tela, cura 30%, dá 1 novo sorteio e sobe 1 nível. A primeira vitória sobre cada chefe na partida também rende uma relíquia.

---

## 8. Sensação de jogo

| Elemento | Especificação |
|---|---|
| Números de dano | Cor do elemento; críticos maiores; no máximo 60 na tela, somando golpes próximos |
| Crítico | 5% de chance, dobro do dano |
| Tremor de tela | 1 a 2 px em explosões e 4 px em chefes; nunca se acumula |
| Partículas | Até 400 ativas; acima disso, as mais antigas são recicladas |
| Impacto | Inimigo pisca em branco por 60 ms e recua |
| Pausa de impacto | 40 ms ao matar elites e 120 ms em chefes |
| Dano sofrido | Bordas vermelhas, som abafado e pisca-pisca |

**Prioridade visual, da frente para o fundo:** ataques inimigos, Suzu, chefes, inimigos, efeitos dos poderes, energia, chão. Efeitos grandes que precisem passar por cima dos inimigos, como tornado e feixes, ficam semitransparentes.

---

## 9. Telas

```text
┌──────────────────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓ ressonância ▓▓▓▓▓▓░░░░░░░░░  Nv. 14  │
│ [♥ 82/100]            07:42             ☠ 1.034  │
│ [F5][G3][R2][ ]                                  │
│ despertar ▓▓▓▓▓▓░░░                              │
│                                                  │
│                    ·  ☗  ·                       │
│                      Suzu                        │
│                                                  │
│          ⚠ NEVASCA EM 6 s · Gelo e Vento         │
│                                             (🔔) │
└──────────────────────────────────────────────────┘
```

| Tela | Conteúdo |
|---|---|
| **Menu inicial** | Jogar, Grimório, Opções e recorde; cidade adormecida ao fundo |
| **Preparação** | Escolha da habilidade especial, que fica lembrada. O poder inicial é escolhido logo ao entrar |
| **Subida de nível** | 3 cartas com ícone, nome, nível e o que muda ("dano 14 → 18") |
| **Pausa** | Continuar, Grimório, Opções e Desistir; lista de poderes, habilidade, traços e amuletos |
| **Fim** | Tempo, nível, abates, chefes, melhor grau do Compasso, dano por poder, acordes, traços e relíquias usados, causa da morte e comparação com o recorde |
| **Opções** | Volume de música e de efeitos, tremor, clarões, números de dano e tela cheia |

O recorde principal é o **tempo sobrevivido**. Também ficam salvos o maior número de abates e o maior nível.

**Acessibilidade:** tremor e clarões podem ser desligados. Cada elemento tem ícone próprio, sem depender só da cor.

---

## 10. Arte e som

### 10.1 Arte

- **Tela interna:** 640×360, ampliada para caber na janela. Em tela cheia 1080p, cada pixel vira exatamente 3×3.
- **Tamanhos:** Suzu com cerca de 35 px de altura, em proporção de anime (opção B, escolhida por você em 22/12/2026); inimigos comuns entre 30 e 44 px; chefes entre 80 e 90 px, contando a sombra. A área que recebe dano não mudou com os desenhos novos.
- **Paleta:** noite em azul e violeta dessaturados, com cores vivas só para poderes, energia e perigos.
- **Anime:** olhos expressivos, cachecol em movimento, linhas de velocidade e retrato nos momentos de fusão.
- **Cenário:** pátio de templo e ruas de Amagane, sem fim. Pedra, grama, lanternas e pedaços de sino como decoração, sem obstáculos sólidos.

### 10.2 Som

- Efeitos criados por código no navegador, com limite de 12 sons simultâneos.
- As notas dos poderes formam uma escala em que quaisquer duas combinam, então o combate soa musical.
- A música tem camadas que entram conforme o perigo cresce. Cada evento muda o tom, e cada chefe acrescenta percussão.

- Um limitador suave no fim impede que a soma de muitos sons estoure. A tecla M liga e desliga tudo.

O nível de cada som foi medido por ferramenta (`ferramentas/audio.js`), não de ouvido. O gosto da trilha depende do seu teste.

---

## 11. Tecnologia

### 11.1 Caminhos considerados

| Decisão | Opções | Escolha e motivo |
|---|---|---|
| **Estrutura** | (a) Arquivos JavaScript diretos; (b) Vite com etapa de montagem | **(a)**. Sem `node_modules`, que pesaria na sincronização do OneDrive. Em troca, não há recarga automática |
| **Arte** | (a) Desenhada por código; (b) gerada por IA de imagem; (c) pacotes prontos | **(a)**. Original, leve e com paleta consistente. (b) gasta créditos e varia entre quadros; (c) contraria a originalidade pedida. Em troca, é mais simples que arte feita à mão |
| **Física da horda** | (a) Física pronta do Phaser; (b) colisão própria com grade espacial | **(b)**. Cada inimigo só é comparado aos vizinhos, o que favorece a meta de 300 |

**Phaser 4.3.0**, a versão estável atual, guardado na pasta do projeto para funcionar sem internet. Se ele falhar no teste de desempenho da etapa 1, a alternativa é a linha 3.x.

### 11.2 Como abrir

Dois cliques em `jogar.bat`, que inicia um pequeno servidor local e abre o navegador. Navegadores bloqueiam jogos com arquivos separados abertos direto do disco. Usa o Node.js, já instalado neste PC.

### 11.3 Organização

```text
Teste Game/
├─ GDD.md
├─ jogar.bat
├─ servidor.js
├─ index.html
├─ lib/phaser.min.js
├─ src/
│  ├─ main.js              configuração e início
│  ├─ dados/               números: poderes, fusões, traços, inimigos, eventos, amuletos
│  ├─ cenas/               Inicio, Titulo, Preparo, Opcoes, Jogo, Interface, Cartas, Fusao, Pausa, Grimorio, Fim
│  ├─ entidades/           jogador, inimigos, chefes, projéteis, energia
│  ├─ poderes/             um arquivo por poder e por fusão
│  ├─ especiais/           as habilidades da barra de espaço
│  ├─ eventos/, chefes/    um arquivo por evento e por chefe
│  ├─ sistemas/            surgimento, colisão, níveis, eventos, efeitos, traços, som, música, opções, salvamento
│  └─ arte/                desenhos em pixel e paleta; boneco.js (traço), suzu.js, inimigos.js, chefes.js
├─ ferramentas/            simulador de partidas e medidor de áudio
└─ testes/                 regras testadas sem abrir o jogo
```

**Princípio:** todo número de balanceamento fica em `dados/`. Ajustar o jogo não exige mexer na lógica.

### 11.4 Desempenho

- Meta de **60 FPS com 300 inimigos** **[B]**.
- Inimigos, projéteis, cristais, números e partículas são reaproveitados, nunca criados durante a ação **[B]**.
- Imagens agrupadas em uma única textura de 2048×1024, sem as bordas vazias de cada quadro.
- A lógica usa o tempo real decorrido, limitado a 50 ms por quadro, para manter a velocidade em qualquer monitor.
- **Modo de teste** com `?teste=1`: mostra FPS e permite criar 300 inimigos, avançar o tempo e subir de nível.
- **Critério:** média de 58 FPS ou mais por 60 segundos com 300 inimigos e poderes ativos, no seu PC.

### 11.5 Salvamento

No próprio navegador, com número de versão. Se os dados estiverem corrompidos, o jogo recomeça do zero sem travar. Limpar os dados do navegador apaga o progresso.

---

## 12. Etapas

Cada etapa termina com uma versão jogável. Só avanço depois do seu teste **[B]**.

### Etapa 1: base jogável (construída)

**Entra:** movimento, câmera, chão infinito, Brasa Viva (5 níveis), Murmúrio, energia, cartas, os 6 amuletos, Badalada, morte com reinício e modo de teste.

**Pronta quando:**
- [x] Dá para jogar 3 minutos sem erros e subir ao menos 5 níveis.
- [x] As 3 cartas são sempre diferentes e funcionam por teclado e mouse.
- [x] O critério de desempenho é atingido.

Medido em 21/12/2026: média de 144 FPS por 60 s com 300 inimigos (pior 1%: 137).

**Pergunta para você:** andar e atacar já é gostoso?

### Etapa 2: poderes e fusões (construída)

**Entra:** os 6 poderes da seção 4, 4 espaços, escolha inicial, Tornado Flamejante, Cerca Supercondutora, Eclipse, animação de fusão, grimório e salvamento. Também Traça-surda e Grilhão, para os poderes terem alvos variados.

**Muda da etapa 1:** a Dança das Brasas substitui a Brasa Viva. A explosão atual vira a terceira forma da dança.

**Pronta quando:**
- [ ] Dá para reconhecer cada poder só pelo comportamento.
- [x] A fusão libera um espaço e o grimório continua salvo ao reabrir.

Medido em 21/12/2026: média de 144 FPS por 25 s com 300 inimigos, as 3 fusões e o Séquito no máximo (pior 1%: 138). Em simulações, a primeira fusão costuma sair entre 4 e 7 minutos.

**Pergunta para você:** deu vontade de perseguir uma fusão específica?

### Etapa 3: mundo e chefes (construída)

**Entra:** Despertar, 4 eventos, avisos, 3 chefes, elites (e com eles os capitães do Séquito), Vaia, Estilhaço, Coro, formações e Convergência.

**Pronta quando:**
- [x] Cada evento muda o cenário, os inimigos e os elementos favorecidos.
- [x] Todos os ataques de chefe podem ser evitados.

Medido em 21/12/2026: média de 144 FPS por 30 s com 300 inimigos, um chefe, a Nevasca e 3 fusões (pior 1%: 139). Uma busca automática achou rota sem dano em todas as 1.650 tentativas, com 0,3 s de reação. Em simulações, metade das partidas do robô cuidadoso passa de 11 minutos com Gelo, Raio ou Luz e de 15 com Fogo, Vento ou Sombra; essa diferença fica para o balanceamento da etapa 4.

**Pergunta para você:** os eventos mudaram seu jeito de jogar?

### Etapa 4: conteúdo e acabamento (construída e aprovada)

**Entra:** outras 12 fusões, os 6 traços, as 3 habilidades especiais restantes, sons, música, menu inicial, opções, pausa e tela de fim completas, recordes, efeitos finais e balanceamento.

**Pronta quando:**
- [x] Os 15 acordes funcionam e têm visual próprio.
- [x] Nenhum poder soma mais de 45% do dano total de forma consistente.
- [ ] Partidas típicas duram de 15 a 25 minutos. Vale para o robô; falta confirmar com pessoas.

Medido em 21/12/2026, com partidas simuladas:
- **Duração:** robô cuidadoso com mediana de 21 minutos (19 de 24 partidas entre 15 e 25). Robô distraído, que reage devagar, com cerca de 8 minutos.
- **Dano:** a maior fatia média foi 39%, da Sentença Celeste. Em partidas isoladas, um acorde pode passar de 50%.
- **FPS:** média de 144 com 300 inimigos, um chefe e a Nevasca, em quatro combinações que cobrem os 15 acordes (pior 1%: entre 114 e 140).

**Mudou no balanceamento:** a partir do minuto 12 começa a **Madrugada**, com aviso na tela. Cada minuto deixa a horda mais resistente, forte e rápida, para a partida ter um fim. O Passo Relâmpago ganhou faíscas em volta de cada salto, o que corrigiu as partidas curtas da etapa 3.

**Pergunta para você:** a dificuldade está justa, e a música agrada?

### Etapa 5: ritmo e exploração (construída, aguarda o seu teste)

**Entra:** Esquiva com Por um Fio, Compasso, Santuários (Sino Rachado e Lanterna de Papel), 8 relíquias, melhoria do Contratempo, dicas da primeira partida e começo mais suave.

**Pronta quando:**
- [ ] As 8 relíquias funcionam e mudam o jeito de jogar. Todas funcionam; se mudam o jeito de jogar, só o seu teste diz.
- [x] O robô distraído passa de 11 minutos sem que o cuidadoso passe de 25.
- [x] A meta de 60 FPS com 300 inimigos se mantém.

Medido em 22/12/2026:

- **Duração:** robô distraído com mediana de 12,7 min em 37 partidas (era 8,5 na etapa 4). Cuidadoso com mediana de 20,1 min em 20 partidas; 2 delas passaram de 25.
- **FPS:** média de 144 com 300 inimigos, chefes, Nevasca, 4 acordes e 4 relíquias (pior 1%: 140).
- **Chefes sem esquiva:** oito ataques conferidos. O golpe do Bonsho ficou sem rota em 1 de cerca de 2.370 tentativas; os outros sete, em nenhuma de 15 cada.
- **Metrônomo:** quase não ajuda o Tornado e o Fogo-Fátuo, que já ferem sem parar.

**Mudou no balanceamento:** com esquiva e relíquias Suzu ficou mais forte. Por isso os chefes ganharam vida (o Bonsho caía em 8 s) e a Madrugada aperta mais. O raio da Tempestade, que mais matava no começo, enfraqueceu.

**Por um Fio:** só conta uma vez a cada 5 s, e encostar em inimigo comum só vale no comecinho da esquiva. Sem isso, atravessar a horda daria o bônus sempre.

**Pergunta para você:** a esquiva e os santuários deixaram cada minuto mais interessante?

### Revisão dos sprites (construída, aguarda o seu teste)

**Entra:** Suzu, os seis inimigos, o Casulo e os três chefes redesenhados, com as animações das seções 2.2, 7.1 e 7.3. Aliados, clones, título e animação de fusão usam os desenhos novos.

Medido em 22/12/2026:

- **FPS:** média de 144 com 300 inimigos, dois chefes, Nevasca e 4 poderes (pior 1%: 139).
- **Dificuldade:** nenhum número de vida, dano, velocidade ou área mudou. Robô distraído com mediana de 12,1 min em 34 partidas (era 12,7); cuidadoso com 18,9 min em 13 partidas (era 20,1).
- **Abertura:** os 451 desenhos levam cerca de 0,35 s para serem gerados.

**Pergunta para você:** no meio da horda, você encontra a Suzu e reconhece cada inimigo sem esforço?

### Etapa 6: montar a sua Suzu (proposta)

**Entra:** 12 caminhos com herança, Altar Dissonante com 6 pactos e Sinfonia.

**Pronta quando:**
- [ ] Os dois caminhos de cada poder são escolhidos por motivos diferentes, e nenhum rende mais de 25% além do outro.
- [ ] As 15 formas de Sinfonia funcionam.
- [ ] Nenhum poder soma mais de 45% do dano de forma consistente.

**Pergunta para você:** duas partidas com o mesmo poder inicial ficaram diferentes?

### Etapa 7: o fim da noite (proposta)

**Entra:** a Muda, vitória, Noite sem fim, lembranças, a cidade no menu, Morador Adormecido e os moradores Hisa, Kiku, Jiro, Mei, Ume, Aya e Emi, Haru, Nao e o Sineiro-mor.

**Pronta quando:**
- [ ] Todo ataque da Muda pode ser evitado, com qualquer combinação de elementos.
- [ ] O robô cuidadoso vence entre 40% e 60% das partidas.
- [ ] O progresso antigo continua valendo.

**Pergunta para você:** vencer deu vontade de começar outra?

### Etapa 8: cidade maior (proposta)

**Entra:** Mercado das Lanternas e Canais de Vidro, com 4 inimigos, 2 chefes e 2 eventos, e os moradores Taro e Ren.

**Pronta quando:**
- [ ] Cada distrito pede um jeito próprio de se mover.
- [ ] A duração típica dos três distritos difere em no máximo 20%.

**Pergunta para você:** qual distrito você escolhe, e por quê?

### Etapa 9: para voltar sempre (proposta)

**Entra:** 10 Vigílias (com o morador Sota), 30 pedidos, Noite do Dia, sons e músicas novos, balanceamento final.

**Pronta quando:**
- [ ] Cada Vigília é mais difícil que a anterior nas simulações.
- [ ] A Noite do Dia é idêntica em duas tentativas na mesma data.
- [ ] Os 30 pedidos podem ser cumpridos.

**Pergunta para você:** o jogo ainda surpreende depois de 20 partidas?

---

## 13. Riscos

| Risco | Como tratar |
|---|---|
| Desempenho com 300 inimigos | Medir já na etapa 1, antes de criar conteúdo |
| Phaser 4 é recente e tem menos exemplos | Isolar o uso do Phaser; ter a linha 3.x como alternativa |
| Tela poluída com vários acordes | Transparência, limites de partículas e ordem de prioridade visual |
| 15 fusões é muito conteúdo | Peças reutilizáveis (projétil, zona, feixe, corrente), mas comportamento próprio em cada uma |
| Muitas regras para aprender | Uma frase por carta; a regra de cada poder aparece na tela como barra, contador ou aliado |
| Séquito e clones pesarem no desempenho | No máximo 6 soldados e 3 clones por poder; medir de novo na etapa 2 |
| Semelhança excessiva com uma obra | Seguir a seção 1.4; revisar nomes e visuais antes de publicar |
| Alguma fusão dominar o jogo | Estatística de dano por poder na tela de fim |
| Nome já usado por outro jogo | "Acorde" não foi pesquisado; verificar antes de publicar |

---

## 14. Expansão: a cidade desperta (aprovada)

Tudo nesta seção é proposta minha e ainda não está no jogo. Os números são pontos de partida, a ajustar com simulação e com o seu teste.

### 14.1 O que falta hoje

| Quando | O que falta | O que entra |
|---|---|---|
| A cada segundo | Só andar; a habilidade especial demora a voltar | Esquiva e Compasso |
| A cada minuto | O chão é infinito, mas não há motivo para ir a lugar nenhum | Santuários e Relíquias |
| Na evolução | O mesmo poder evolui sempre igual | Caminhos, Pactos e Sinfonia |
| No fim | A partida só termina em derrota | Chefe final e amanhecer |
| Entre partidas | Nada muda, além do recorde e do grimório | Moradores que acordam, distritos e Vigílias |

### 14.2 Viciante do jeito certo

A vontade de jogar "só mais uma" deve vir de quatro coisas:

1. **Curiosidade:** sempre há algo por descobrir.
2. **Domínio:** jogar melhor aparece na tela, na hora.
3. **Escolha:** duas partidas com o mesmo poder inicial seguem rumos diferentes.
4. **Progresso visível:** toda partida, mesmo curta, avança alguma coisa.

O jogo **não usa** punição por ficar sem jogar, sequência diária, caixa surpresa, compra, contagem regressiva nem aviso chamando de volta. Dá para parar a qualquer momento sem perder o que já foi salvo.

### 14.3 Esquiva

- **Tecla Q ou J.** Suzu desliza 60 px na direção do movimento, em 0,18 s, sem levar dano. Recarga de 3 s.
- **Por um Fio:** esquivar no último instante de um golpe (0,2 s antes) deixa o tempo a 40% por 0,5 s, devolve a esquiva e dá +25% de dano por 3 s.
- Shift ficou de fora porque apertá-lo várias vezes abre um aviso do Windows.
- **Contratempo**, a habilidade mais fraca nas simulações, muda para continuar especial: o salto vai a 130 px e a imagem explode no fim, com 40 de dano.

### 14.4 Compasso, o ritmo da matança

Cada abate soma 1 ao Compasso. Ele perde 1 ponto mais 4% do total por segundo, então só fica alto com abates constantes. Levar dano derruba um grau.

| Grau | Pontos | Exige cerca de | Energia dos cristais |
|---|---|---|---|
| Andante | 25 | 2 abates/s | +10% |
| Allegro | 75 | 4 abates/s | +20% |
| Presto | 150 | 7 abates/s | +30% |
| Fortíssimo | 280 | 12 abates/s | +40%, e os poderes ganham brilho extra |

A música acompanha: cada grau acrescenta uma camada à trilha. O melhor grau da partida aparece na tela de fim.

### 14.5 Santuários: um motivo para andar

A cada 60 s, um lugar especial surge entre 300 e 500 px de Suzu, com uma seta na borda da tela. Ele some após 45 s. No máximo 2 ao mesmo tempo.

| Santuário | O que fazer | Recompensa |
|---|---|---|
| **Sino Rachado** | Ficar 6 s dentro do círculo enquanto a horda aperta | 1 entre 2 relíquias |
| **Altar Dissonante** | Tocar e decidir | 1 entre 2 pactos, ou recusar |
| **Lanterna de Papel** | Só chegar até ela | Cura 20% e atrai a energia da tela |
| **Morador Adormecido** | Protegê-lo por 15 s; a horda vai atrás dele | Lembranças (ver 14.10) e 1 novo sorteio |

O Altar entra na etapa 6, e o Morador, na etapa 7.

### 14.6 Relíquias: itens que mudam regras

Suzu carrega até **4**. Vêm do Sino Rachado e do primeiro abate de cada chefe na partida. Com os espaços cheios, dá para trocar uma. São 8 no começo; as 4 com ✦ são trazidas por moradores.

| Relíquia | Efeito | Combina com |
|---|---|---|
| **Cinza Viva** | Golpes de Fogo passam a queimar por 2 s; quem morre queimando explode em 28 px | Fogo |
| **Frasco de Geada** | +35% de dano em congelados e paralisados | Gelo e Raio |
| **Sapato de Vento** | A cada 100 px andados, uma lâmina sai à frente | Quem corre |
| **Pedra do Sono** | 1,5 s parada cria um escudo para 1 golpe; volta em 12 s | Luz |
| **Fio de Marionete** | Soldados, clones e guardas causam +40% de dano | Sombra e Vento |
| **Metrônomo** | A cada 10 s, as recargas correm 3× mais rápido por 2 s | Vários poderes |
| **Colar de Contas** | A cada 50 abates, cura 3 | Compasso alto |
| **Sino Pequeno** | A esquiva solta uma onda de 60 px com 25 de dano | Esquiva |
| **Vela Invertida** ✦ | Abaixo de 40% de vida, +30% de área | Teimosia |
| **Moeda de Duas Faces** ✦ | Dobro de elites; cada um deixa uma carta extra a cada 3 abatidos | Partidas agressivas |
| **Espelho Rachado** ✦ | 20% do dano dos acordes se repete 0,5 s depois | Acordes |
| **Caixa de Música** ✦ | Subir de nível solta uma onda de 120 px com 60 de dano | Energia |

### 14.7 Caminhos: cada poder em duas versões

Ao chegar ao **nível 3**, o poder oferece dois caminhos. A escolha vale até o fim da partida. Quando o poder é fundido, o caminho deixa uma **herança** no acorde. Como cada acorde tem dois pais, os 15 acordes passam a ter **60 versões**.

| Poder | Caminho | O que muda | Herança no acorde |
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

### 14.8 Pactos: poder com preço

O Altar oferece dois; aceitar é sempre opcional. No máximo 3 por partida, e cada um dá +10% de lembranças. Os dois marcados com ✦ são trazidos por uma moradora.

| Pacto | Ganha | Paga |
|---|---|---|
| **Voz Emprestada** | +30% de dano | −25 de vida máxima |
| **Passo Pesado** | +40% de área | −12% de velocidade |
| **Pressa** | −25% de recarga | Inimigos 10% mais rápidos |
| **Fome** | Cristais valem +50% | Curas valem metade |
| **Olho Fechado** | +15% de crítico | −50% de raio de coleta |
| **Corda Bamba** | Esquiva recarrega na metade do tempo | +25% de dano recebido |
| **Transe** ✦ | Despertar dura mais 6 s | Exaustão dobrada |
| **Promessa** ✦ | Cada caçador abatido dá uma carta | Um elite caçador surge a cada 45 s |

### 14.9 Sinfonia: o auge da partida

Hoje o auge é ter 3 acordes. Se eles usarem **os seis elementos, sem repetir**, o Despertar vira **Sinfonia**:

- Dura 14 s em vez de 10, e seis sinos giram ao redor de Suzu.
- A cada 2 s um sino toca e solta na tela inteira o golpe do seu elemento: queimar, congelar, paralisar, lançar, erguer soldados e varrer com luz. No sétimo toque, os seis soam juntos.
- Há 15 formas de dividir os seis elementos em 3 pares, e todas funcionam. O Grimório registra cada uma.

É a história virando mecânica: Suzu reúne as seis vozes. As cartas indicam quando uma fusão ainda permite chegar à Sinfonia.

### 14.10 Um fim para a noite

**Aos 20:00 chega a Muda, o reflexo de Suzu.** Ela luta com os elementos que você usou na partida: cada elemento tem um ataque sinalizado, e ela usa até quatro dos seus. Quem monta uma partida diferente enfrenta um chefe diferente.

Vencê-la faz o sol nascer. Você então escolhe:

- **Amanhecer:** a partida termina em vitória, com tela própria.
- **Noite sem fim:** continua nas hordas infinitas do briefing **[B]**, pelo recorde de tempo. O ciclo de chefes volta aos 25:00.

### 14.11 Amagane desperta: o progresso entre partidas

O menu passa a mostrar a cidade de verdade. Cada partida rende **lembranças**, usadas para acordar moradores. A janela de cada um se acende no fundo e ele ganha uma fala curta.

| Fonte | Lembranças |
|---|---|
| Tempo | 1 a cada 30 s |
| Cada chefe | 10 |
| Morador protegido em um santuário | 5 |
| Primeira vez com um acorde, traço, relíquia ou Sinfonia | 5 |
| Vitória | 30 |

Uma partida de 15 minutos com 2 chefes rende perto de 65; uma de 8 minutos com 1 chefe, perto de 35. Acordar todos custa 1.230: cerca de 20 partidas, ou menos com os pedidos da etapa 9.

| Morador | Custo | O que traz |
|---|---|---|
| **Hisa**, da casa de chá | 30 | Segunda Xícara: uma vez por partida, um golpe fatal deixa Suzu com 30% de vida |
| **Taro**, lanterneiro | 30 | Distrito: Mercado das Lanternas |
| **Kiku**, costureira | 40 | Banir 1 carta por partida |
| **Jiro**, ferreiro | 50 | Relíquias: Vela Invertida e Moeda de Duas Faces |
| **Mei**, musicista | 60 | Habilidade **Refrão**: por 4 s, os poderes recarregam em dobro (recarga de 35 s) |
| **Ren**, barqueiro | 80 | Distrito: Canais de Vidro |
| **Ume**, contadora de histórias | 100 | Pactos: Transe e Promessa |
| **Sota**, relojoeiro | 110 | Vigílias |
| **Aya e Emi**, irmãs | 130 | +1 novo sorteio no começo |
| **Haru**, colecionador | 150 | Relíquias: Espelho Rachado e Caixa de Música |
| **Nao**, vigia | 200 | Habilidade **Réplica**: 0,4 s de guarda; se for atingida, devolve 200 de dano em volta |
| **O Sineiro-mor** | 250 | Escolher o poder inicial, sem sorteio |

**Regras do progresso:**
- Libera **variedade e conforto**, nunca dano permanente. O jogo não fica fácil por insistência.
- **Nada do que você já tem fica bloqueado.**
- Desistir no meio também rende as lembranças ganhas até ali.

### 14.12 Dois distritos novos

Cada distrito tem chão, enfeites, regra, 2 inimigos, 1 chefe e 1 evento próprios. O pátio atual vira o primeiro.

| Distrito | Regra | Inimigos novos | Chefe novo | Evento novo |
|---|---|---|---|---|
| **Pátio do Templo** | Como hoje | Nenhum | Nenhum | Nenhum |
| **Mercado das Lanternas** | Lanternas penduradas caem quando atingidas e queimam o chão por 4 s | **Pavio:** corre e explode, ferindo também a horda. **Cambista:** rouba cristais e foge; abatido, devolve o dobro | **Akari, a Lanterna Cega** (5:00): apaga a luz e ataca de dentro do escuro | **Festival:** favorece Fogo e Luz |
| **Canais de Vidro** | Faixas de água empurram tudo que está nelas, Suzu e horda | **Poça:** deixa um rastro que atrasa. **Remador:** investe pela correnteza e carrega Murmúrios | **Nagare, a Correnteza** (10:00): serpente que divide a tela | **Maré:** favorece Gelo e Raio |

O evento novo entra no sorteio junto com os quatro atuais. Os outros horários de chefe seguem iguais.

### 14.13 Vigílias: dificuldade para quem domina

Vencer na Vigília atual libera a próxima, até a 10. As regras se somam e cada nível dá +10% de lembranças.

| Vigília | Regra nova |
|---|---|
| 1 | Horda com +10% de vida |
| 2 | Elites surgem a cada 60 s |
| 3 | Eventos duram 80 s |
| 4 | Lanternas de Papel curam metade |
| 5 | Chefes ganham um ataque a mais |
| 6 | Horda 10% mais rápida |
| 7 | Só 1 novo sorteio no começo |
| 8 | A Madrugada começa no minuto 10 |
| 9 | Dois eventos podem se sobrepor |
| 10 | A Muda usa seis elementos |

### 14.14 Pedidos e Noite do Dia

**Pedidos:** 30 desafios dos moradores, visíveis no Grimório. São 15 ligados a acordes, como "abata 200 inimigos com um único Tornado Flamejante", e 15 de estilo, como "vença um chefe sem levar dano" ou "chegue ao Fortíssimo antes do minuto 8". Cada um rende 15 lembranças. Três ficam em destaque no menu.

**Noite do Dia:** uma partida com distrito, poder inicial e 2 regras especiais definidos pela data. Todos os sorteios de cartas são iguais a cada tentativa, então dá para aprender e melhorar. As tentativas são livres, há recorde próprio e perder um dia não custa nada.

### 14.15 Primeiros minutos

O robô que reage devagar dura cerca de 8 minutos, sinal de que o começo pode ser duro para iniciantes.

- Dicas curtas na primeira partida, uma por vez, quando cada coisa acontece.
- O surgimento sobe mais devagar entre os minutos 5 e 9.
- A tela de fim mostra o que a partida rendeu e o que está perto de ser liberado. "Tentar de novo" volta à ação em menos de 2 s.

### 14.16 Cuidados

| Risco | Como tratar |
|---|---|
| Muita regra de uma vez | Cada sistema surge em um momento próprio: esquiva no começo, relíquia por volta de 1:00, caminho no nível 3, pacto a partir de 4:00 |
| Tela cheia de informação | O Compasso fica no alto e só aparece a partir do primeiro grau; relíquias em fila pequena; uma única seta por santuário |
| Combinações fortes demais | O simulador passa a montar partidas com relíquias, caminhos e pactos sorteados; vale a regra dos 45% de dano |
| Esquiva deixar o jogo fácil | Golpes de chefe ganham ritmo, não velocidade; continua existindo rota segura sem esquiva |
| Desempenho | Mesma meta de 60 FPS com 300 inimigos, medida em toda etapa |
| Progresso salvo | O formato atual é ampliado, não trocado: grimório e recordes continuam |

### 14.17 Continua fora

Celular, controle, multijogador, placar online, contas, compras e outros personagens jogáveis. Um sétimo elemento também: ele criaria 6 acordes novos, mas quebraria os seis sinos da história e a Sinfonia.

---

## 15. Para você decidir

As decisões da versão 0.2 (seis poderes, sistemas extras e Suzu como única heroína) foram aprovadas. Agora são três:

1. **Progresso entre partidas:** a versão 0.2 dizia que só recordes e grimório ficariam salvos. A proposta é liberar variedade e conforto, sem dano permanente. Recomendo aceitar: é o que mais dá motivo para voltar.
2. **Vitória aos 20 minutos:** a noite passa a ter um final, e as hordas infinitas continuam como escolha. Recomendo aceitar.
3. **Ordem das etapas:** a etapa 5 melhora cada minuto de jogo antes de aumentar o conteúdo. Recomendo manter.

**Resposta em 22/12/2026:** as três foram aprovadas.
