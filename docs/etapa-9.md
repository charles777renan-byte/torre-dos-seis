# Etapa 9: o primeiro bloco completo

**Objetivo:** subir os quatro andares das Ruínas, vencer O Reflexo, resgatar Nagi e jogar com ele. O mapa da torre mostra o que já foi vencido.

**Pronta quando:** o robô atento (pensa 8 vezes por segundo e reage em 0,2 s) vence o bloco em 40% a 60% das partidas; todo ataque do Reflexo tem rota segura sem esquiva, com qualquer combinação de elementos; jogar com Nagi é diferente de jogar com Asahi.

## 1. Regras que valem para tudo

- 640 × 360, módulos ES nativos, Phaser 4.3.0, sem compilação e **sem Git**.
- Nomes de código em português, como no resto do projeto. Comentário só quando explica um porquê.
- Texto para o jogador: pt-BR simples, sem caixa alta, sem travessão e sem reticências. O jogador é "você", sem marcar gênero.
- Nenhum nome, visual ou frase pode lembrar uma obra existente. Poderes seguem só mecânicas.
- **Rosa é só perigo. Vermelho do cachecol (`q r R`) é só de herói.** Nenhum inimigo ou cenário usa os dois.
- Desenho: luz do alto à esquerda, contorno `K`, rampa de três tons. Heróis com ~35 px, inimigos comuns de 30 a 44, chefes de 80 a 90.
- O progresso real está em `http://localhost:5180/`. **Nunca abrir nem alterar.** Testes só em `http://127.0.0.1:5180/`.
- Nunca citar ao usuário o que está em `src/dados/segredos.js`.

## 2. Andar 3: Cripta (`cripta`)

Texto de entrada: "Os nomes nas lápides estão riscados. Alguém aqui dentro ainda responde por todos".

| Id | Nome | Vida / vel. / dano / mana | O que muda no jogo |
|---|---|---|---|
| `esqueleto` | Esqueleto | 16 / 46 / 9 / 1 | Na primeira queda vira um monte de ossos. Em 2 s se remonta, uma única vez, com metade da vida. A queda só conta como abate, mana e Frenesi na segunda. **Obriga a olhar para trás: o caminho que você abriu volta a se fechar** |
| `ossuario` | Ossuário | 80 / 34 / 12 / 5 | Carrega ossos demais. Ao cair, solta 3 esqueletos que já não se remontam |

O monte de ossos não fere e não pode ser ferido. Ele sai da horda (não ocupa vaga nem atrai poderes) e é desenhado por `src/entidades/Ossadas.js`. Se a horda estiver cheia, ele espera a vaga. Elites não viram monte.

**O que vale em cada queda:** na primeira valem os efeitos do corpo (estilhaços de gelo, salto da Pira Negra, Cinza Viva e Concha). Só na segunda valem os contadores: abate, mana, Frenesi, Despertar, traços, emblemas e os poderes que erguem mortos.

**Horda cheia:** filhotes do Ossuário e do Cavaleiro esperam até 3 s por uma vaga.

**Chefe: Lich** (`lich`), "o Contador de Ossos". Vida 36.000. Fala: "Ele contou cada osso desta cripta. Falta o seu".

**Visual:** o zelador da cripta, morto há tanto tempo que só sobrou o ofício. Alto e curvado, com cerca de 86 px, flutua um pouco. Capuz e manto de linho gasto em azul-ardósia (`И Й Ц`), com barra rasgada. Rosto de osso (`Б Д Ж`) comprido, dois olhos de luz verde-água (`O c`). Em vez de cajado, segura no alto um **ábaco de vértebras**, com contas de osso que correm sozinhas. Etiquetas de papel amarradas nos dedos e na barra. **Nada de coroa, ombreiras, joias, trono ou manto roxo.** Quando comanda, as contas do ábaco acendem.

| Ataque | O que faz | Como evitar |
|---|---|---|
| `formacao` (só com 8 vagas ou mais na horda) | Chama uma parede ou um cerco de esqueletos. Os montes de ossos se erguem na hora, e quem está em campo marcha na mesma direção | Achar o vão da formação |
| `linhas` | 4 faixas paralelas de magia cortam a tela, em um de quatro ângulos | Ficar no espaço entre duas faixas |
| `almas` | Um leque de 7 almas lentas | Sair do leque ou passar entre duas |
| `covas` (abaixo de 60% da vida) | 6 covas se abrem em sequência, seguindo a direção em que você corre | Mudar de direção |
| `cruz` (só na subida sem fim) | Faixas deitadas e, depois, em pé | Os quadrados entre elas |

## 3. Andar 4: Salão dos Espelhos (`espelhos`)

Texto de entrada: "Mil espelhos, e em um deles alguém bate do outro lado".

| Id | Nome | Vida / vel. / dano / mana | O que muda no jogo |
|---|---|---|---|
| `cavaleiro` | Cavaleiro de Vidro | 70 / 40 / 14 / 5 | Ao quebrar, solta 3 estilhaços |
| `estilhaco` | Estilhaço | 8 / 26 / 7 / 1 | Lento, mas muitos. **O chão vai se enchendo de coisa que corta**. Os que ficam longe somem, em vez de reaparecer à sua frente |

Voltam os mais fortes: Orc, Xamã, Javali, Ossuário e Esqueleto. A massa das formações é o Estilhaço.

**Chefe: O Reflexo** (`reflexo`), "o Outro Lado do Vidro". Vida 85.000. Fala: "Cada magia que você usou na subida, ele guardou".

**Visual:** um espelho de pé, de moldura antiga e rachada, com cerca de 86 px, que flutua. Dentro dele está a sua cópia: os mesmos quadros do herói em jogo, tingidos de azul frio e com o olhar invertido. Quando ele se prepara para atacar, o vidro acende na cor do elemento que vem. A moldura é do atlas (`reflexo_*`); o herói dentro é uma segunda imagem.

**Aprendizado:** ao chegar, guarda os até quatro elementos que mais deram dano na partida. Uma fusão conta para os dois elementos dela, metade para cada.

| Id | Ataque | Rota segura |
|---|---|---|
| `estilhacos` (sempre) | 5 faixas finas saem do espelho em leque | Entre duas faixas |
| `fogo` | 4 explosões caminham do espelho até você, uma por vez | Sair de lado |
| `gelo` | 8 raios de gelo em estrela, presos ao espelho | Entre dois raios |
| `raio` | 3 traços em zigue-zague, um depois do outro, cada um mirado onde você está quando ele aparece | Não parar de andar |
| `vento` | Dois leques opostos: um em você e outro atrás | Andar para o lado |
| `sombra` | 7 círculos em volta de você, com uma abertura; depois um no centro | Sair pela abertura |
| `luz` | Uma faixa larga em você e, em seguida, outra atravessada | Um dos quatro cantos |
| `terra` | Duas fileiras de colunas formam um corredor, que se fecha no fim | Correr pelo corredor ou por cima da ponta |
| `agua` | Uma onda em anel, com uma brecha em azul | Passar pela brecha |
| `sangue` | Um círculo grande em volta do espelho | Afastar-se |
| `tempo` | O chão repete os seus últimos 2 segundos: 6 marcas no caminho que você fez, na mesma ordem | Não voltar por onde veio |

| `cruzado` (só na subida sem fim) | Dois leques de `estilhacos`, o segundo girado para o meio dos vãos | O vão de cada um, com tempo entre os dois |

Todo perigo do Reflexo é rosa, como o dos outros chefes, até o do evento absorvido. A cor do elemento, ou a do evento, aparece só no vidro.

**Convergência:** no andar 4 o chefe sempre absorve o evento daquele andar, mesmo que ele já tenha terminado, e soma o ataque `absorvido`. A faixa mostra primeiro o nome e a fala; depois, o evento e os elementos copiados. Na Nevasca, em vez de projéteis, o Reflexo usa faixas de gelo em estrela, que têm fim certo.

**Regra de justiça:** um ataque só começa quando os perigos do anterior terminaram. O teste de rota segura inclui os ataques absorvidos.

**Na subida sem fim:** cada chefe tem 25% mais vida que o do andar anterior, a partir da vida do Reflexo. A Fúria da Torre começa 2 minutos depois do andar 4.

## 4. Nagi e os heróis

`src/dados/herois.js` guarda todos os números. Asahi: 100 de vida, 90 de velocidade, 1 esquiva, três magias sorteadas no começo. Nagi: 80, 99, 2 esquivas, começa com Vento.

- **Dom de Asahi, "Faísca Teimosa":** a primeira fusão da partida já nasce no nível 2.
- **Dom de Nagi, "Dois Passos":** guarda 2 esquivas em vez de 1. Soma com o Manto de Penas Lendário, que dá mais uma.

**Quem é Nagi:** o mensageiro do grupo. No mundo de origem entregava encomendas de bicicleta; chegou à torre antes de todos e, por isso, ficou preso primeiro. Fala rápido, ri fácil, não sabe ficar parado.

**Visual:** magro, um pouco mais alto que Asahi. Cabelo cor de cobre (`П Ю Я`), liso, preso num rabinho curto que o vento puxa. **Boné de ciclista** de aba curta virada para cima e **bolsa de carteiro** atravessada no peito. Jaqueta verde-água curta (`W B D`), de gola alta, calça escura e tênis leves. **Duas fitas vermelhas compridas presas na cintura**, que fazem o papel do cachecol. Arma: um **bastão com cata-vento de papel** na ponta, que gira mais rápido quando ele corre. Nada de óculos na testa, cabelo espetado, leque gigante, faixa na testa, capa ou espada.

**Resgate:** quando o Reflexo cai, o espelho se parte e Nagi sai dele. O herói fica salvo na hora. A tela `Resgate` abre depois da escadaria e segue para a Vitória. Ela só conta como vista quando abre (dica `resgate_nagi`): se a partida for fechada antes, aparece ao apertar Subir no início e segue para a Preparação. Com Nagi já livre, o espelho só se parte. Fala: "Dez voltas nesta sala e nenhuma porta. Obrigado por quebrar a parede. Agora me deixa correr na frente".

**Preparação:** os seis quadros viram itens de foco. Herói livre: Enter escolhe, e a pessoa vê vida, velocidade e texto dele no painel da direita e o corpo dele no meio. O Dom aparece na caixa do meio, ao focar. Herói preso: "Ainda preso em algum lugar da torre".

**Textos que mudam:** Vitória ("No pergaminho, quatro luzes ainda chamam lá de cima", com o número vindo dos heróis presos), Fim (nome do herói em jogo) e Fusão (a primeira de Asahi diz "Nasce no nível 2").

## 5. Mapa da torre (`Mapa`)

Botão **Torre** no início. A torre inteira em corte, do chão às nuvens: 20 andares em 5 blocos (Ruínas, Geleiras, Forja, Reino Morto, Cidade dos Céus).

- Cabem uns 15 px por andar: na torre vão só o número e a janela. O nome aparece no andar em foco.
- Andar vencido: janela acesa.
- O próximo, se já existe: pulsa. Com o bloco vencido, nada pulsa, e a névoa das Geleiras diz "O caminho ainda está fechado".
- Não vencido, mas já construído: janela apagada.
- Blocos ainda não construídos: silhueta na névoa, só com o nome do bloco.
- O rosto do herói resgatado aparece na janela do andar dele (recorte 18 × 12, como na Preparação). Quem falta aparece como uma luz fraca na cor da sua magia.
- Ao lado, a ficha do andar em foco: nome, frase, chefe, inimigos do andar e melhor tempo ("vencido", se não houver tempo). Andar não vencido mostra nome e frase, e "?" no chefe e nos inimigos.
- Setas ou mouse **mostram** o andar; não há ação de escolher. No pé: "Cada subida começa no andar 1". Esc volta.
- Melhor tempo do bloco, ao pé das Ruínas.

## 6. Dados salvos (o formato é ampliado, nunca trocado)

`carregar()` passa a devolver também:

- `heroi: 'asahi'`: o último escolhido, sempre um que já está livre.
- `herois: { nagi: 1 }`: os resgatados. Asahi não entra, porque sempre está livre.
- `andares: { masmorra: 187 }`: melhor tempo em segundos, da entrada até a queda do chefe. **0 significa vencido sem tempo marcado.**
- `blocos: { ruinas: 1290 }`: melhor tempo da partida até vencer o 4º andar.

Quem já jogou: se não existe `andares` no que foi lido, `recordes.andar > 1` marca `masmorra: 0`, e `recordes.andar > 2` marca `floresta: 0`.

Funções novas em `src/sistemas/salvamento.js`: `escolherHeroi(id)`, `registrarAndar(andar, tempo, tempoDoBloco)`, `libertar(id)` e `porApresentar()` (herói livre cuja tela de resgate ainda não foi vista). O modo de teste não salva nada.

**Subida em andamento** (`src/sistemas/subida.js`, chave `torre.subida`, separada do progresso): `{ versao, ponto, agora }`. `ponto` é a fotografia do começo do andar ou da escadaria (null no andar 1); `agora` é o que a partida já rendeu. `Jogo.guardar()` grava ao trocar de andar, quando o guardião cai, a cada carta escolhida, na pausa, a cada 10 s e ao fechar a página. `Jogo.encerrar()` fecha a conta e apaga a chave. Um campo novo do estado entra sozinho; o que ficar fora do estado e precisar voltar tem de entrar em `fotografar()` e `Jogo.retomar()`.

## 7. Contrato entre as partes

- **Quadros do herói:** o código fala em poses (`corre_1`, `corte_0`) e quem dá o prefixo é `cena.quadro(pose)`. Nagi tem exatamente as mesmas poses que Asahi, na mesma tela de 76 × 76 e com os pés no mesmo lugar.
- **Quadros novos:** `nagi_*` (e `_d`), `esqueleto_*`, `ossuario_*`, `cavaleiro_*`, `estilhaco_*` (passo, `_a`, `_m`, `_s`, `_e`), `esqueleto_pilha_0..3`, `lich_*`, `reflexo_*`, `chao_*` dos enfeites.
- **Sons novos:** `abate_esqueleto`, `abate_ossuario`, `abate_cavaleiro`, `abate_estilhaco`, `ossosCaem`, `ossosVoltam`, `passo_`/`chao_`/`detalhe_` de `cripta` e `espelhos`, `chefe_` de cada ataque novo, `espelhoQuebra`, `resgate`.
- **Cenas novas:** `Mapa` e `Resgate`.

## 8. Contas de justiça (de uma busca de rotas a 81 px/s, com 0,3 s de reação)

- Leques: `(raio + 5) × sen(a) / (1 + sen(a)) <= 81 × (aviso − 0,3)`, com `a` igual a `abertura` (meio ângulo). Por isso o Vento é estreito e longo.
- Círculos centrados no chefe: o contato começa em `raio do chefe + 6`; sair pede `raio + 5 − contato`.
- Raio: cada traço erra a mira em até `desvio` (18, no máximo 22), para quem anda reto escapar.
- Terra: `corredor` é a **meia** distância, do eixo ao centro das colunas. O corredor só se fecha 0,8 s depois da última coluna.
- **Projéteis contam:** no Lich e no Reflexo, `livre()` usa `this.limpo` (em `Chefe.js`), que olha perigos e projéteis próprios a menos de 300 px. As almas do Lich vivem 2,8 s: `projeteis.disparar` aceita `vida` no fim.
- `evitavel` do simulador precisa: velocidade 81; barrar o corpo do chefe (`raio + 6`); gravar o voo de todo projétil com dono; em `tempo`, andar 2 s de verdade antes do ataque; em `raio`, testar andar numa das 8 direções com a cena rodando; devolver "não medido" quando não há perigo nenhum. `formacao` se mede com `duelo`.
- Quem se levanta de um monte de ossos treme 0,4 s, ergue-se em 0,5 s e só fere 0,4 s depois.
