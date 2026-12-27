# Equipamentos dos heróis

Aprovado em 23/12/2026. **As três entregas estão construídas**: Asahi, Nagi e os conjuntos com o Combina com. Na volta da Carga em Chamas, o chão não acende de novo, para os fogos antigos não sumirem. Na construção, o dano dos efeitos de Asahi subiu depois de medido: queda da lâmina 90 + 9 por nível, asas 44 + 4,4, penas 50 + 5 e fila de fogo 36 + 3,6. Nos de Nagi: a vela enche com 800 px a até 75 px de alguém, cajado solto 120 + 12, toque do dragão 32 + 3,2, volta 160 + 16, selos 80 + 8 numa faixa de 38 px, e 4 selos devolvem a esquiva. Os valores atuais estão em `src/dados/equipamentos.js`. Os outros números daqui são pontos de partida.

Cada herói ganha três peças só dele, uma por espaço, e cada espaço muda sempre a mesma parte do personagem: o cajado muda o golpe, o manto traz uma transformação e as luvas dão um segundo uso à esquiva. Quem aprende com um herói já sabe o que esperar dos outros.

São 6 modelos novos agora: 3 de Asahi e 3 de Nagi, do Comum ao Mítico. Os quatro heróis que faltam trazem os deles quando chegarem, até 18.

- Asahi planta fogo e luta no meio da horda: a lâmina cresce, as asas queimam os lados, e a esquiva detona o fogo do chão.
- Nagi desenha curvas em volta da horda: surfa no cajado, um dragão de vento nasce do caminho dele, e a esquiva marca quem foi atravessado.

As peças de hoje deixam suas magias mais fortes. As do herói quase não mexem nas magias: elas mudam como você joga com aquele corpo. Isso já se sente no Comum: uma batida a mais no golpe, um Despertar mais longo, uma esquiva que vai mais longe, um fogo que dura mais. A escolha fica clara: mais magia, mais herói, ou duas do herói com uma comum no espaço que sobra.

O que mudou nesta versão: a volta do dragão pede uma volta de verdade, os ganhos dos cajados e dos mantos aparecem desde o Comum, a tela de fim mostra quanto cada peça rendeu, e as peças do herói já saem dos chefes na primeira entrega.


## Regras

- Três peças por herói: cajado muda o golpe, manto traz uma transformação, luvas mudam a esquiva.
- Só o dono veste. Com outro herói, o Arsenal mostra a peça apagada e o texto: Só Asahi veste. Ela ainda serve de material na forja.
- Seguem as regras de hoje: seis raridades, níveis 1 a 10, atributo extra no Incomum, efeito no Épico, segunda parte no Lendário, peça viva no Mítico.
- Cada peça tem um preço só, leve e fora das magias, para nunca custar mais do que rende. Mantos e luvas têm um ganho. Os cajados têm dois, uma batida fixa e um dano que cresce, como as Luvas de Ferreiro já fazem hoje. Cabe no Arsenal.
- Cada herói lembra o que veste. A mesma peça comum pode estar em dois heróis, porque só um sobe por vez. Trocar de herói na Preparação troca as três peças, a vida e a velocidade na hora.
- Progresso antigo: a roupa de hoje é copiada para cada herói livre. Quem for resgatado depois começa com uma cópia das peças de Asahi. Onde ela usar uma peça só dela, entra a sua melhor peça comum daquele espaço.
- Peça vestida por qualquer herói livre não é vendida nem gasta na forja. A forja também nunca gasta a última cópia de uma peça de herói.
- Asas e dragão abrem sempre que você desperta. Por elite, só uma vez a cada 12 s, contados da abertura. A espera está escrita na peça e aparece no corpo: a marca nas costas brilha quando está pronta e fica apagada enquanto não volta.
- Conjunto de duas peças: vale em qualquer raridade e é pequeno. Conjunto de três: pede as três Raras ou melhores.
- Duas do herói mais uma comum deve ser tão boa quanto o trio. Se o trio dominar nas medições, o bônus de três é o primeiro a diminuir.
- Nenhuma das seis peças depende da habilidade da barra de espaço. Só o bônus de três depende, e a Preparação avisa: Pede Carga em Chamas, ou Pede Oito Ventos.
- Acerto do golpe é só o da cajadada, da batida no chão ou do chute. A queimadura do chão não conta.
- Para ver aonde a escolha leva: o Grimório ganha a aba Heróis, com uma fileira por herói livre e as três peças dele em silhueta, com nome e efeito do Épico mesmo antes de achar. Depois entra a linha Combina com, em 3 ou 4 ícones. A Preparação mostra o conjunto: Sol da Manhã, 2 de 3.
- Tela de fim: a última linha do quadro de dano é reservada para as suas três peças, cada uma com o ícone e a parte do dano, mesmo que fiquem fora das maiores fontes. O dano da lâmina aberta e do surfe aparece na peça e sai da linha do golpe, para nada contar duas vezes. Peça sem efeito de dano fica apagada.
- Desde o Comum a peça já muda o visual do golpe, da aura ou da esquiva. O efeito que muda o jogo acorda no Épico.
- Ordem de construção, com o seu teste entre uma e outra: 1) roupa por herói, peças do herói nos chefes (só para o dono, com estreia e lugar garantido), tela de fim, botão do Treino, aba Heróis e as três de Asahi; 2) as três de Nagi, que entram nos chefes do mesmo jeito; 3) conjuntos e Combina com. Na primeira entrega, Nagi segue recebendo só peças comuns.

## Peças

### Cajado do Amanhecer (Asahi, cajado)

- **Ganho:** +1 batida no golpe e +20% de dano do golpe
- **Preço:** -3% de velocidade
- **Épico:** Lâmina do Amanhecer: A cada 70 acertos do golpe, abre uma lâmina de fogo enorme por 6 s
- **Lendário:** Ao fechar, a lâmina cai e racha o chão em linha à sua frente
- **Números:** Batida a mais: uma terceira cajadada em leque antes da batida no chão. É fixa em 1 em todas as raridades; o dano de 20% cresce com raridade e nível. Conta 1 acerto por inimigo atingido, uns 15 s de luta densa para encher. Não há pausa escondida: aberta, o cristal se esvazia durante os 6 s e volta a contar ao fechar. Aberta: alcance das cajadadas x1,5 e abertura do leque de 1,15 para 1,6, cerca de 3 vezes a área. Dano por acerto igual. Queda no Lendário: faixa de 190 x 44 px na direção em que você anda, dano 55 + 5 por nível, empurrão 160. A força da peça aumenta só o dano da queda. Pela conta, o golpe vai de uns 6% para perto de 8% do dano total no Comum, 10% no Épico e 13% no Mítico nível 10 com cinco chefes; falta medir.
- **Como muda o jogo:** Desde o Comum, a sequência fica mais longa e segura a horda por mais tempo. No Épico, você entra no grupo para encher o cristal e depois corta fileiras inteiras sem encostar nelas. No Lendário, vale virar para a maior fila antes de a lâmina cair. Combina com Manto de Viagem, Emblema do Vidro e tudo que junta inimigos, como Boca do Vazio.
- **Visual:** Ícone: haste escura em diagonal, com um sol nascente partido na ponta e uma lâmina curta de fogo saindo dele. Em jogo: o arco do golpe fica dourado desde o Comum; o cristal ganha 3 anéis conforme enche, e eles se apagam um a um com a lâmina aberta. A lâmina tem 60 px, em branco, ouro e laranja, presa ao cajado. Na queda ela cresce até 190 px e deixa 4 rachaduras acesas. É uma imagem solta do corpo, para servir em todas as skins.

### Manto da Ave Solar (Asahi, manto)

- **Ganho:** O Despertar dura 2 s a mais
- **Preço:** +2% de dano recebido
- **Épico:** Asas Abertas: Despertar ou vencer um elite abre asas que queimam os lados. Volta em 12 s
- **Lendário:** Quando o Despertar acaba, chovem penas em brasa e você não perde o fôlego
- **Números:** Despertar a mais: de 2 s no Comum a 3,6 s no Mítico, 4,9 s no nível 10, e no máximo 6 s com a peça viva. As asas duram o Despertar inteiro, ou 4 s depois de um elite. Os 12 s contam da abertura e valem só para elites: despertar abre sempre. São 11 elites marcados nos quatro andares, uns 44 s. O evento Fendas pode soltar até 15 elites em 60 s; com a espera, as asas abrem no máximo 5 vezes nele, 20 s em vez do evento inteiro. Uma batida a cada 0,9 s em dois leques de 85 px, um para cada lado, com abertura 0,9, dano 26 + 2,6 por nível e empurrão 120. Final do Lendário, só no Despertar: 10 penas nos inimigos mais perto, até 220 px, raio 24, dano 30 + 3 por nível cada, e sem os 3 s de cansaço.
- **Como muda o jogo:** Todo Despertar rende mais desde a primeira peça. No Épico, você luta com a horda dos lados, não na frente: atravessar o grupo rende mais do que fugir dele. Elites viram alvos que vale a pena buscar, mas deixar uma fenda aberta só para colher elites não compensa. No Lendário, acabar perto da multidão é a jogada final. Combina com o Emblema do Carrasco e com o Cajado do Amanhecer.
- **Visual:** Ícone: capa vista de costas em laranja e ouro, com a barra cortada em forma de penas. Desde o Comum: ao despertar, duas asinhas de luz fechadas aparecem nas costas, sem ferir. No Épico: asas de fogo de 46 px, em 5 quadros, atrás do corpo, que abrem e fecham a cada batida. Fora dali, a marca nas costas brilha quando as asas estão prontas. O cachecol vermelho continua por cima. No fim, as asas viram penas que sobem, param um instante e caem em linha reta.

### Luvas Rasteiras (Asahi, luvas)

- **Ganho:** +40% de duração do seu fogo no chão
- **Preço:** -15% de raio de coleta
- **Épico:** Fogo em Fila: Esquivar acende uma fila: seu fogo no chão explode, um depois do outro
- **Lendário:** Esquivar por cima do seu fogo devolve a esquiva. Volta em 6 s
- **Números:** Até 8 fogos por esquiva, a até 260 px, do mais perto ao mais longe, um a cada 0,07 s. Cada explosão: raio 36, dano 24 + 2,4 por nível, empurrão 90. Um inimigo leva no máximo 2 explosões por esquiva. O fogo que explode se apaga. O normal é explodir 1 ou 2; depois da Carga em Chamas, uns 5. Segunda parte: vale se o caminho da esquiva passar a até 14 px do centro de um fogo seu. O ganho vale para Cajadada, Carga em Chamas e Estopim. A espera subiu de 5 para 6 s, porque com Manto de Penas Mítico nível 10 a soma passava de 20% do tempo sem poder ser ferido. O preço deixou de ser crítico, que enfraquecia todas as magias e custava mais do que o fogo rendia.
- **Como muda o jogo:** O fogo no chão vira armadilha: você planta, atrai a horda e detona. Gastar a esquiva no ataque é ficar sem fuga, a não ser que você esquive por cima do próprio fogo. Combina com Estopim, Carga em Chamas e Emblema do Alquimista, que já faz o fogo durar mais. No começo, o fogo da cajadada passa de 2 para 2,8 s, quase até a sequência seguinte.
- **Visual:** Ícone: luvas de couro escuro chamuscado, com as pontas dos dedos em brasa e um risco de fogo embaixo. Desde o Comum, o fogo do chão tem a borda dourada. No Épico: Asahi passa a mão no chão ao deslizar, uma linha fina e tremida corre de fogo em fogo, e cada um estoura com a explosão que já existe, em tamanho menor. O fogo que devolve a esquiva apaga com um sopro dourado.

### Cajado Veleiro (Nagi, cajado)

- **Ganho:** +1 batida no golpe e +20% de dano do golpe
- **Preço:** -15% de raio de coleta
- **Épico:** Vela Aberta: Correr perto de inimigos enche a vela. Cheia, você surfa chutando por 5 s
- **Lendário:** Ao descer, o cajado segue sozinho e atropela quem está na frente
- **Números:** Batida a mais: um chute a mais por sequência, fixo em 1. Só ele deixa o golpe de 12% a 34% mais forte, mais no começo da subida. O dano de 20% cresce com raridade e nível. Enche com 1.200 px corridos com alguém a até 60 px, uns 12 s. A esquiva não conta, e surfando não enche. Surfe: +20% de velocidade, um chute a cada 0,2 s (com a recarga da build) no raio do golpe, empurrão 60. Cada um vale, do grau 1 ao 5, 67%, 67%, 81%, 95% e 114% do dano de um chute: cerca de 1,6 vez o ritmo normal, já contando o chute a mais. O golpe comum descansa, e você ainda pode levar dano. Cajado solto: 240 px, faixa de 30 px, dano 45 + 4 por nível, uma vez por inimigo.
- **Como muda o jogo:** Desde o Comum, a sequência de chutes dura mais e protege melhor a corrida. No Épico, em vez de círculos largos de fuga, você desenha curvas fechadas raspando na multidão. O prêmio por correr perto é correr ainda melhor. No Lendário, a direção em que você termina escolhe quem o cajado atropela. Asahi enche batendo, Nagi enche correndo: as duas peças não se parecem. Combina com Emblema do Andarilho, Manto de Viagem e as Luvas do Mensageiro.
- **Visual:** Ícone: haste com uma vela triangular verde-água inflada e uma corda enrolada. Em jogo: o giro do chute ganha pás de vela desde o Comum; uma velinha ao lado de Nagi infla conforme enche; no surfe, o cajado deita sob os pés, com a vela aberta atrás e duas linhas brancas no chão. Usa os quadros de deslizar que já existem.

### Manto do Vendaval (Nagi, manto)

- **Ganho:** O Despertar dura 2 s a mais
- **Preço:** -4 de vida máxima
- **Épico:** Dragão de Vento: Despertar ou vencer um elite faz do seu caminho um dragão. Volta em 12 s
- **Lendário:** Dê uma volta em um grupo, e o dragão esmaga quem ficou dentro
- **Números:** Despertar a mais: os mesmos valores do Manto da Ave Solar, até 6 s. O dragão dura o Despertar inteiro, ou 5 s depois de um elite, com a mesma espera de 12 s só para elites. 24 partes, uma a cada 16 px do caminho andado: 384 px de corpo. Toque: raio 13, dano 12 + 1,2 por nível, uma vez a cada 0,5 s por inimigo. A volta fecha com duas condições: a cabeça passa a até 28 px de uma parte pelo menos 9 partes atrás, e o laço tem área de 3.000 px² ou mais. Na conta feita por fora, vaivém reto, vaivém ondulado e zigue-zague não fecharam nenhuma vez, e círculos de 35 a 65 px de raio fecharam sempre. O corpo passou de 20 para 24 partes porque, com 20, um círculo de 60 px já não fechava. Esmagar: centro e raio médios do laço, até 80 px, dano 60 + 6 por nível, também em chefes, e puxão ao centro nos comuns. Uma volta a cada 2 s.
- **Como muda o jogo:** A transformação vira um desenho no chão: você laça a horda correndo em volta dela. Balançar de um lado para o outro não vale; é preciso cercar. Asahi quer estar no meio, Nagi quer dar a volta. Também dá uma tarefa clara contra chefes, que podem ser laçados. Combina com Emblema do Carrasco, Cajado Veleiro e fusões que prendem ou puxam.
- **Visual:** Ícone: capa verde-água com a barra em ondas e um olho de dragão claro na gola. Desde o Comum: ao despertar, uma fita de vento curta sai da capa, sem ferir. No Épico: cabeça de 22 px com bigodes de vento logo atrás de Nagi e corpo que afina até a cauda, em três tons chapados de verde e branco. O olho na gola brilha quando o dragão está pronto. Quando falta pouco para fechar uma volta válida, a cabeça e a parte mais próxima piscam juntas. Ao fechar, o corpo vira um anel, brilha e se aperta com o estouro de vento. Fica abaixo dos avisos de perigo.

### Luvas do Mensageiro (Nagi, luvas)

- **Ganho:** A esquiva vai 20% mais longe
- **Preço:** -1 banimento (some no Raro)
- **Épico:** Entrega Expressa: Quem você atravessa na esquiva ganha um selo, que estoura 1 s depois
- **Lendário:** Estourar 5 selos de uma vez devolve uma esquiva. Volta em 6 s
- **Números:** Distância da esquiva: de 60 para 72 px no Comum, 77 no Épico, 82 no Mítico e 89 no nível 10. Dura os mesmos 0,18 s e protege os mesmos 0,24 s: mais alcance, sem mais tempo a salvo. Faixa de 30 px ao longo do caminho da esquiva. Selo: dano 28 + 2,6 por nível só em quem o tem. Atravessar de novo antes do estouro dobra o selo e recomeça a conta; esse é o máximo. Até 20 selados. Elites e chefes também recebem. A esquiva devolvida não passa do limite guardado: 2, ou 3 com o Manto de Penas Lendário. Esquivando sempre que dá, com Penas Lendário nível 10, são 18% do tempo sem poder ser ferido; só com Penas já são 14%.
- **Como muda o jogo:** As duas esquivas viram ida e volta: atravessa o grupo, vira, atravessa de novo, e tudo estoura junto. A distância maior faz cada travessia pegar mais gente. É forte para quem arrisca e quase nada para quem só foge. Combina com Manto de Penas, Emblema do Falcão e, no conjunto, com Oito Ventos.
- **Visual:** Ícone: luvas sem dedos cor de areia, com tira verde e um selo de carta no punho. Desde o Comum, a esquiva deixa um risco verde fino do começo ao fim do caminho. No Épico: um selinho branco e verde gira sobre cada marcado e fecha como um relógio. No fim, o tempo segura por 40 ms e um risco claro corta todos no mesmo quadro. O selo dobrado tem borda dourada.

## Conjuntos

- **Sol da Manhã (Asahi).** Duas: A Cajadada em Brasa fica um grau à frente. No último grau, ela causa +15% de dano. Vale em qualquer raridade. Três: Ida e Volta: Use a Carga em Chamas de novo em até 2 s para voltar pelo rastro. Pede as três Raras ou melhores. A volta vai em linha reta ao ponto de partida, até 260 px, sem se ferir, e explode na chegada com 50% do dano da ida. Não gasta outro uso, e a recarga corre desde a ida. O ícone da habilidade vira de lado enquanto dá para voltar.
- **Rota dos Ventos (Nagi).** Duas: O Chute Ventania fica um grau à frente. No último grau, ele causa +15% de dano. Vale em qualquer raridade. Três: Rota Marcada: Oito Ventos vai primeiro em quem você cruzou, com até 3 chutes a mais. Pede as três Raras ou melhores. Quem você atravessa na esquiva fica anotado por 6 s, até 3 por vez, mesmo antes de as luvas serem Épicas. O salto os alcança a até 200 px, e esses chutes não gastam os oito. A última pisada ganha o visual de um pé gigante de vento, sem dano a mais.

## Heróis futuros

Todos seguem o mesmo molde: cajado no golpe, manto na transformação, luvas na esquiva. As peças entram junto com o herói, já com o filtro por dono, a estreia nos chefes e a fileira na aba Heróis prontos desde a primeira entrega.

Setsu (gelo): a espada de gelo cresce com cada inimigo congelado, a armadura se monta placa a placa, e a esquiva deixa uma estátua que racha em quem encosta.
Rai (raio): o golpe dispara em trilho reto, o corpo vira relâmpago em ziguezague, e a esquiva solta moedas que ricocheteiam.
Yoru (sombra): a foice sai da própria sombra, ela se levanta e copia os golpes, e a esquiva mergulha no chão e sai atrás do mais forte.
Akari (luz): o arco engrossa a flecha com a fila de inimigos, um anel de luz julga a cada volta, e a esquiva deixa espelhos ligados por um feixe.

Reservas para dar um segundo modelo a Asahi e Nagi, se esta leva agradar: Tacada (Asahi rebate o próprio fogo) e Carona (a esquiva de Nagi leva inimigos e os joga na frente).

## Como se consegue

Nada muda na tela do chefe: três cartas, você escolhe uma. Tudo abaixo já vale na primeira entrega para Asahi, e na segunda para Nagi.

- Só do dono: a peça de um herói nunca aparece para outro.
- Estreia: enquanto o herói não tiver nenhuma peça dele, o próximo chefe que ele vencer oferece as três. Vale também para quem já joga.
- Lugar do herói: depois disso, nos andares pares a terceira carta é sempre dele, de preferência um modelo que você ainda não tem. Nos andares ímpares, saem só os 13 modelos de hoje.
- Diluição: das 12 cartas de um bloco, 2 passam a ser do herói e 10 seguem comuns. A conta não piora com seis heróis.
- Raridade: a tabela de hoje. No bloco 1 o Épico sai em 1% das cartas, então a sorte protegida, depois de 8 ofertas sem Épico, dá uma peça do herói que ele ainda não tenha em Épico. Se já tiver as três, vale a regra de hoje. São 4 chefes por subida: o primeiro Épico garantido chega na terceira.
- Forja: igual. Duas peças quaisquer da mesma raridade sobem a do herói, então as comuns repetidas também servem. Uma cópia basta para ir até o Mítico.
- Sem Únicos novos: os 4 que faltam já estão reservados aos chefes dos próximos blocos.

Para testar sem esperar a sorte: na sala de Treino, o botão de peças passa a girar entre nenhuma, as suas, e as do herói em Épico, Lendário ou Mítico. O endereço com ?mostruario ganha os modelos novos sozinho e passa a soltar Nagi.

## Riscos

- Dificuldade: o robô já vence 74% com Asahi e 68% com Nagi sem equipamento, acima da meta de 40% a 60%. A peça do herói não pode render mais do que a comum da mesma raridade. Se passar, corte o dano do efeito, nunca o tamanho nem o espetáculo.
- O robô mede mal estas peças: foge da horda e só esquiva quando está apertado, sem mirar. O número dele é um piso. O seu teste, de perto, decide.
- Roupa por herói mexe no progresso salvo, na venda, na forja, no Arsenal, na Preparação e na escolha do chefe. É a parte com mais chance de erro. Construir primeiro, com testes de progresso antigo, peça comum em dois heróis e subida guardada no meio.
- A primeira entrega ficou maior, porque agora leva também as ofertas dos chefes e a tela de fim. Em troca, você já testa ganhando a peça numa subida de verdade.
- O trio pode virar escolha óbvia. Freios: quase não ajuda as magias, que fazem a maior parte do dano, tira o lugar de trocas, relíquias e escudo, e o bônus de três pede Raro ou melhor.
- Tempo sem poder ser ferido: com Manto de Penas Mítico nível 10 e cinco chefes vencidos, já são 24% hoje, sem as peças novas. As luvas do herói somam até 4 pontos. Nos outros casos o teto é 20%. Se passar, subir a espera da devolução para 8 s; se ainda passar, o excesso vem do Manto de Penas, e a decisão é sua.
- Despertar mais longo também aumenta dano, velocidade e recarga por mais tempo. No Mítico nível 10 são quase 5 s a mais por uso. Se pesar, baixar de 2 s para 1,5 s antes de mexer nas asas ou no dragão.
- A batida a mais do golpe vale mais no começo da subida, sobretudo para Nagi: até 34% no grau 1. Conferir o andar 1 à parte.
- Ampulheta Rachada e cartas de recarga também apressam o golpe e o surfe. Conferir a Vela Aberta com as duas juntas.
- Cabem 16 fogos no chão, e agora eles duram 40% mais. Com Carga, Ida e Volta e Estopim, os mais velhos podem sumir cedo. Se você notar, subir para 24 e medir de novo.
- A área mínima do laço foi conferida só em caminhos perfeitos. Mão de verdade faz curvas tortas: se uma volta clara for negada, baixar de 3.000 para 2.000 px², que ainda recusou todos os vaivéns da conta.
- Tela cheia: lâmina, asas, dragão e selos junto de fusões. Tudo abaixo dos avisos de ataque, só em ouro, laranja, verde-água e branco, nunca no rosa de perigo.
- No andar 1 o elite só surge aos 4 minutos. Se os mantos parecerem parados, dar 3 s de asas ou dragão também no começo de cada andar.
- Semelhança com obras: as inspirações ficam só no documento. Evitar estalo de dedos, luva clara com círculo e qualquer pose que lembre um personagem.
- Quem usa outra habilidade perde o bônus de três. Sem o aviso na Preparação, vai parecer defeito.
- Com seis heróis serão 18 modelos. O mostruário passaria do limite de 90 peças: subir para 120 quando Setsu chegar.

## Como medir

Meta: a peça do herói fica igual ou um pouco abaixo da comum da mesma raridade. Zero acima, não cinco. Antes de cada entrega ir para você, com o robô atento, na mesma versão do jogo:

1. O que decide: dano por minuto, tempo para derrubar cada guardião e minutos na subida sem fim, a régua já usada na etapa 7.6. Cada número sai com a margem ao lado, tirada da própria variação das partidas.
2. Vitórias servem só de alarme. Perto de 70%, a diferença entre dois casos tem margem de 16 pontos com 60 partidas e de 12 com 120. Diferença menor que isso não aprova nem reprova nada.
3. Sementes: o jogo hoje sorteia sem semente. A ferramenta de medição passa a fixar a mesma lista de sementes para os dois lados, o que iguala eventos e primeiras cartas. Depois disso as partidas se separam, então ainda é preciso repetir.
4. Ponto de partida: refazer sem peças, porque os 74% e 68% são de 46 e 44 partidas.
5. Peça sozinha, em Comum, Incomum, Raro, Épico e Mítico nível 10: cada cajado contra o Cajado da Forja, cada manto contra o Manto de Penas, cada luva contra as Luvas de Ferreiro. Teto: a média não passa da comum em nenhuma das medidas do item 1. Piso: não fica mais de 10% abaixo dela, nem pior do que jogar sem peça.
6. Cajado comum pede as magias certas, e o robô não escolhe pensando nele. Medir o Cajado da Forja com Fogo e Raio garantidos, senão a comparação favorece o do herói.
7. Trio do herói contra Forja, Penas e Ferreiro, do Comum ao Lendário, e contra duas do herói mais uma comum. Mesmo teto e mesmo piso.
8. Robô de perto, que fica a uns 40 px da horda, só para comparar peças entre si.
9. Parte do dano, lida da nova conta da tela de fim: golpe com o cajado do herói em até 15% do total, lâmina aberta e surfe separados do golpe comum, e cada efeito em até 10%.
10. Frequência: quantas lâminas, surfes, Despertares, voltas do dragão e esquivas devolvidas por andar. Medir o andar com Fendas à parte: asas em até 20 s do evento e dragão em até 25 s.
11. Tempo sem poder ser ferido, no pior caso: esquivar sempre que possível, e não só como o robô faz. Teto de 20%, ou 5 pontos acima do Manto de Penas sozinho quando ele já passa disso.
12. Desempenho com 300 inimigos, dragão, lâmina e 16 fogos juntos: ficar acima de 120 FPS. Hoje fica entre 132 e 144.

Ordem dos cortes: bônus de três, depois dano do efeito, depois o ganho. Se faltar força antes do Épico, sobe primeiro o dano do golpe.

Perguntas para você: na entrega de Asahi, você sentiu a peça ainda no Comum? Entrou na horda para abrir a lâmina, ou ela abriu sozinha? Na de Nagi, você deu a volta de propósito para o dragão fechar? Alguma volta que você viu fechar foi negada? Na última, você ficou com as três do herói ou trocou uma por peça comum?

## Mudanças no código

- src/dados/equipamentos.js: 6 modelos novos com o campo dono: amanhecer, aveSolar, rasteiras (asahi); veleiro, vendaval, mensageiro (nagi). Entradas em EFEITOS com os números, campo combina (ids dos ícones, na entrega 3) e nova tabela CONJUNTOS por herói. Nos cajados, a batida é uma lista de seis valores iguais a 1; o banimento das luvas segue a lista das Luvas de Ferreiro.
- src/sistemas/equipamentos.js, soma e textos: bonusDe ganha golpe, batidas, despertar, fogoNoChao e longe (distância da esquiva), todos começando em 0, senão viram NaN, e conjunto { dono, quantas, tres }, calculado das próprias peças. Os cinco entram em textoDoValor, numeroDoValor, resumoDoValor, NOMES, CURTOS e TITULOS: batidas em DE_UNIDADE, despertar em segundos. A subida guardada já refaz essa soma ao voltar.
- src/sistemas/equipamentos.js, coleção: equipado vira { asahi: {...}, nagi: {...} }. lerColecao recebe os heróis livres; se achar cajado, manto ou luvas direto em equipado, é o formato antigo e copia para todos. equipadas, equipar, estaEquipada e temNovidade recebem o herói; podeSair olha todos. A regra de uma só peça feita à mão vale por herói.
- src/sistemas/equipamentos.js, ofertas (entrega 1): ofertaDoChefe recebe o herói e a coleção, tira do sorteio os modelos com dono, aplica estreia, lugar dos andares pares e Épico garantido. Herói ainda sem modelos recebe só comuns. paraForjar pula a última cópia de peça com dono.
- src/sistemas/salvamento.js: carregar lê os heróis antes da coleção, e assim quem for solto ganha roupa na próxima leitura, sem mudar libertar. encherMostruario solta os jogáveis.
- src/sistemas/metas.js: a meta Equipamentos conta só modelos sem dono ou de herói já livre, para a coleção poder se completar.
- src/golpes/Golpe.js: forca multiplica por 1 + equipamento.golpe, único ponto do dano do golpe. O grau soma 1 com o conjunto de duas, até 5; no último, +15% de dano. src/cenas/Pausa.js (linhas 85 a 87) mostra o mesmo grau.
- src/golpes/Cajadada.js: quantas soma as batidas da peça; a batida no chão deixa de ser a de número 2 e passa a ser sempre a última, e as cajadadas alternam os dois primeiros danos e as duas poses. Alcance e abertura multiplicados enquanto a lâmina está aberta, nos dois pontos que usam n.alcance (linhas 6 e 18). A lâmina usa horda.naFaixa ao cair, na direção do jogador, e não na mira automática.
- src/golpes/Ventania.js: quantas soma as batidas da peça, e o teste do último chute, que hoje usa n.chutes - 1, passa a usar quantas - 1. Estado de surfe que troca a sequência por chutes a cada 0,2 s e guarda a sequência normal até descer.
- src/entidades/Jogador.js: a esquiva usa distância x (1 + equipamento.longe), com a mesma duração e a mesma proteção. A faixa dos selos acompanha a distância real.
- src/entidades/Dons.js: contador de acertos em aoFerir, só com a fonte do golpe e empurrão maior que zero, porque a queimadura usa a mesma fonte com empurrão 0. aoAbater passa a receber o inimigo, para saber se é elite, e guarda a espera de 12 s de asas e dragão. aoEsquivar trata a fila de fogo e o fogo no caminho. avancar cuida de asas, dragão, vela e de quem foi atravessado, comparando a posição de antes e a de agora com naFaixa. A fila ganha uma espera por item, para a cadeia do fogo. O visual do Comum lê cena.pecas, porque efeitos só existe do Épico em diante.
- Volta do dragão: a conta que decide se fechou (distância, partes e área do laço) fica numa função pura em src/sistemas/geometria.js, para ser testada sem o jogo.
- src/entidades/Brasas.js: acender multiplica o tempo por 1 + fogoNoChao, e um apagar(b) novo para o fogo que explodiu.
- src/dados/despertar.js, src/sistemas/despertar.js e src/cenas/Jogo.js: ativar recebe os segundos a mais, até 6, e guarda a duração daquele uso em d.dura. Jogo avisa Dons quando o Despertar começa e quando avancarDespertar devolve verdadeiro, onde caem as penas e o cansaço zera.
- src/cenas/Interface.js (linha 329): a barra do Despertar divide por d.dura, e não mais pelos 10 s fixos; subida guardada antiga, sem o campo, usa 10. Sem isso, a barra ficaria parada no cheio nos primeiros segundos.
- src/cenas/Jogo.js: equipadas recebe estado.heroi, não o herói salvo, porque o Treino pode usar outro. dons.aoAbater(e). Em danificar, o dano do golpe com a lâmina aberta ou no surfe também soma em estado.danoComPeca, só para o relatório: a fonte continua sendo o golpe, para não mudar emblemas, relíquias nem o contador de acertos.
- src/sistemas/estado.js: danoComPeca começa vazio; a leitura aceita subida guardada sem ele.
- src/cenas/Fim.js: hoje a lista corta nas 6 maiores fontes. Com alguma peça vestida, mostra as 5 maiores que não são peças e reserva a sexta linha: Peças, com os três ícones e a parte de cada um, somando as fontes peca_ e danoComPeca. A linha do golpe desconta o que foi para danoComPeca. Sem peças, fica como hoje.
- src/especiais/CargaEmChamas.js: guarda a origem e aceita um uso extra por 2 s com o conjunto de três. src/especiais/OitoVentos.js: proximo consulta os anotados antes da regra de hoje, e mirar não gasta salto com eles.
- src/cenas/Preparo.js: a linha 163 lê colecao.equipado[espaco] direto e passa a ler a roupa de this.heroi; a linha 28 também. escolherQuemSobe refaz bonus e os três painéis de peças. Na entrega 3, a linha Equipamento mostra à direita o conjunto e quantas faltam, com o aviso da habilidade ao passar por cima.
- src/cenas/Cartas.js: a linha 140 passa herói e coleção para ofertaDoChefe; a linha 404, em detalharPeca, chama equipadas com this.jogo.estado.heroi, senão Com você agora quebra no formato novo. A carta mostra o dono.
- src/cenas/Arsenal.js: usa o herói salvo; peça de outro herói apagada com Só Asahi veste; rosto de quem usa cada peça. Continua mostrando só o efeito Épico antes da hora, porque a forja começa na linha 264 e mais texto cairia sobre ela.
- src/cenas/Grimorio.js: aba nova Heróis, entre Peças e Raras. As sete abas passam a 68 px, uma a cada 74, e terminam em 524, antes do botão Voltar. Uma fileira por herói livre, com o nome e três casas de 40 px, a cada 43 px: as seis fileiras terminam em 332, dentro do painel. A aba Peças fica só com os 13 modelos sem dono. A página mostra nome e efeito mesmo da peça ainda não achada, o que paginaDeItem hoje não faz. Conferir os números de aba já usados em grupos, na linha que testa aba < 3 e nos testes.
- src/cenas/Treino.js: botão de peças em cinco estados. src/cenas/Titulo.js: temNovidade com o herói atual.
- src/arte: 6 ícones em iconesDePecas.js e os efeitos (lâmina, asas, penas, vela, cajado solto, dragão, selo, fila de fogo) como imagens soltas do corpo, para servirem nas skins. src/dados/sons.js: um som para abrir, um para cair e um para o selo.
- testes: ajustar as contagens fixas em equipamentos.test.js, raridades.test.js e interface.test.js e os casos que montam equipado à mão. Novos: progresso antigo; peça comum em dois heróis; oferta do chefe aberta com Nagi depois de converter um progresso antigo; peça de um herói nunca oferecida a outro; última cópia na forja; conjunto; contagem que ignora queimadura; ordem das batidas com uma a mais; laço (vaivém reto de 70 e 140 px não fecha, círculo de 50 px fecha); espera de 12 s com elites seguidos; soma da tela de fim igual ao total de dano.
- GDD.md: o plano passa de 87 para 123 peças com os 6 modelos (13 viram 19). Registrar esta entrega na etapa 9.5 e rodar graphify update . depois de mudar o código.
