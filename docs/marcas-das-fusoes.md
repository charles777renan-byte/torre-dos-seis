# Marcas das fusões (construídas na branch parte/marcas-das-fusoes, falta o teste)

Pedido de 27/12/2026: cada fusão deixa nos inimigos um efeito só dela, e esse efeito muda conforme o tipo do inimigo.

## A ideia

Quando uma fusão acerta um inimigo, ela deixa nele uma **marca**. São 45 fusões e 45 marcas, todas diferentes. A mesma marca age de um jeito em cada tipo de inimigo. O que cada fusão já faz hoje continua igual: a marca se soma.

## Os tipos de inimigo

| Tipo | Quem é | O que a marca costuma fazer |
|---|---|---|
| **Moles** | Slime, Slime Glacial, Slime de Magma, Magminha, Centelha | Espalha: algo acontece com os vizinhos ou no lugar onde ele cai |
| **Bichos** | Morcego, Javali, Aranhinha, Casulo, Lobo Branco, Peixe-lança, Filhote, Salamandra | Muda o jeito de andar: foge, tropeça, corre para o lado errado |
| **Gente** | Goblin, Goblin Xamã, Orc Blindado, Kobold, Ondina, Escudeiro, Arremessador, Cultista | Atrapalha o ataque: larga a arma, erra ou acerta os colegas |
| **Duros** | Esqueleto, Ossuário, Cavaleiro de Vidro, Estilhaço, Cavaleiro de Cinza, Barril Vivo, Autômato, Torreta, Prensa | Quebra: racha, perde a proteção, solta lascas |
| **Guardiões** | Os 12 chefes | Acumula: a marca enche uma barra e, cheia, solta um golpe especial |

Assim você aprende cinco regras simples, e cada fusão dá um sabor diferente a elas.

## Regras para não virar bagunça

- **Uma marca por inimigo.** A fusão que acertou por último troca a marca da anterior. Só os guardiões guardam mais de uma.
- **Guardião nunca fica preso nem perde a luta de graça.** A barra enche com vários acertos e, depois do golpe especial, espera alguns segundos.
- **Marca não gera marca.** O dano de uma marca não cria outra, para não haver reação sem fim.
- **Elites sofrem metade** do que atrapalha andar ou atacar.
- **Quem não anda** (Casulo, Torreta e Prensa) leva um pouco de dano no lugar dos efeitos que mexem no andar.

## Riscos e como cuidar deles

- **Equilíbrio:** as fusões já são o ponto alto da partida, e a marca as deixa mais fortes. A meta é que ela some no máximo uns 15% ao dano da fusão. Robôs medem antes e depois. Se passar, o dano da fusão desce um pouco. Marcas que fazem a horda errar valem como defesa e precisam de medida própria.
- **Leitura da tela:** com 300 inimigos, 300 desenhos virariam poluição. O sinal da marca é pequeno, na cor da fusão, e só aparece nos inimigos perto de você. O rosa continua só para perigo.
- **Velocidade do jogo:** a marca é só uma anotação no inimigo. O efeito acontece no acerto ou na queda, com um limite por segundo. A meta continua sendo 60 quadros por segundo com 300 inimigos.
- **Aprender:** a página de cada fusão no Grimório mostra os cinco efeitos, e a sala de testes permite ver cada um.

## Em que ordem fazer

1. **Parte 1:** os cinco tipos e 6 fusões bem diferentes entre si. É o teste da ideia: o pedido seguinte foi seguir direto até a parte 4.
2. **Parte 2:** as 12 que faltam de Fogo, Gelo, Raio, Vento, Sombra e Luz.
3. **Parte 3:** as 12 que faltam com Terra e Água.
4. **Parte 4:** as 15 que faltam com Sangue e Tempo.

As quatro partes foram construídas em 27/12/2026, nesta ordem. Os textos abaixo já são os do jogo: alguns mudaram da proposta para dizer exatamente o que a marca faz.

## O que as medidas mostraram

Robôs jogaram as mesmas subidas com e sem as marcas, fusão por fusão.

| Medida | Resultado |
|---|---|
| Quanto as marcas somam ao dano da fusão | de 0% a 15%, e o jogo não deixa passar de 15% |
| Inimigos vencidos | quase igual: no máximo 4% para mais ou para menos em cada fusão |
| Golpes que você leva | 4% a 14% menos em cada parte, na média das fusões |
| Tempo de cada quadro com 300 inimigos e cinco fusões | cerca de 0,2 ms a mais (de 2,0 para 2,2 ms; o limite para 60 quadros por segundo é 16,7 ms) |

- **As que somam menos** (Areia, Instante Zero, Era de Pedra, Retrocesso) atrapalham em vez de ferir.
- **Fusões lentas no guardião:** cada golpe delas enche até metade da barra. Sem isso, o golpe especial quase não saía.
- **No Grimório,** a tecla E ou o botão no alto da página troca entre a fusão e a marca dela.
- **Na sala de testes,** cada inimigo diz de que tipo é.

## Parte 1: o teste da ideia

### Tornado Flamejante (Fogo + Vento)

Hoje: Um tornado caça a horda, puxa e queima. Acertando sem parar, ele cresce.

Marca nova: **Rodopio**

- **Moles:** Ao cair, vira um redemoinho pequeno que puxa os vizinhos.
- **Bichos:** Corre em círculos por 2 s, sem achar você.
- **Gente:** Gira com a arma na mão e acerta os colegas do lado.
- **Duros:** Solta lascas para os lados enquanto gira.
- **Guardiões:** Um tornado pequeno gira em volta dele por 3 s.

### Choque Térmico (Fogo + Gelo)

Hoje: Corte de gelo, giro de fogo. Queimar um congelado o estoura em vapor.

Marca nova: **Trinca de Vapor**

- **Moles:** Ferve: ao cair, espalha uma nuvem quente.
- **Bichos:** Foge do vapor, para longe de você.
- **Gente:** Fica com a visão embaçada e erra o próximo ataque.
- **Duros:** Racha de quente e frio: leva 30% mais dano por 4 s.
- **Guardiões:** O vapor preso estoura e abre uma falha: 15% mais dano por 3 s.

### Boca do Vazio (Vento + Sombra)

Hoje: Um buraco suga a horda e implode. Cada morto dentro dele aumenta a implosão.

Marca nova: **Peso do Vazio**

- **Moles:** É esticada e puxa os vizinhos junto.
- **Bichos:** Cai no chão e perde 1 s. Se voa, perde 2 s.
- **Gente:** Se agarra a um colega, e os dois são puxados.
- **Duros:** É amassado: perde a proteção e leva mais dano por 3 s.
- **Guardiões:** O buraco abre dentro dele, guarda parte do dano e solta 3 s depois.

### Coração de Magma (Fogo + Terra)

Hoje: Um vulcão brota onde você está. Quanto mais inimigos caem perto dele, mais rochas ele cospe.

Marca nova: **Pedra Quente**

- **Moles:** Endurece por fora: anda na metade da velocidade e quebra em brasas.
- **Bichos:** Pula de dor, e cada pulo o leva para longe.
- **Gente:** A bota derrete e gruda no chão por 2 s.
- **Duros:** Derrete: perde escudo, casca ou armadura.
- **Guardiões:** Uma rocha nasce debaixo dele, maior a cada inimigo que caiu por perto.

### Bando Noturno (Sombra + Sangue)

Hoje: Morcegos mordem a horda e trazem vida. Com a vida cheia, o que sobra vira mais morcegos.

Marca nova: **Cheiro de Sangue**

- **Moles:** Um morcego nasce dela quando cai.
- **Bichos:** Reconhece o bando e segue os morcegos por 3 s.
- **Gente:** Fica tonto e entrega um pouco de vida a mais.
- **Duros:** Os morcegos não mordem: derrubam pedras nele.
- **Guardiões:** O bando inteiro morde ao mesmo tempo, e cura no máximo 5.

### Brasa Eterna (Fogo + Tempo)

Hoje: O lugar que queimou volta a queimar 3 s depois, cada vez mais forte.

Marca nova: **Lembrança do Fogo**

- **Moles:** Quando cai, queima de novo no mesmo lugar 3 s depois.
- **Bichos:** Tem medo do lugar que queimou e não passa ali.
- **Gente:** Volta a queimar cada vez que tenta atacar.
- **Duros:** Guarda o calor: esquenta até estourar em cacos.
- **Guardiões:** O fogo volta 1 s depois e cobra parte do dano que já fez.

## Parte 2: os seis primeiros elementos

### Cerca Supercondutora (Gelo + Raio)

Hoje: Lâminas de gelo ligadas por raios. Quem cruza leva dano e congela.

Marca nova: **Fio Gelado**

- **Moles:** Ao cair, deixa no chão uma poça que dá choque.
- **Bichos:** As patas grudam: leva um choque a cada passo.
- **Gente:** A arma gruda na mão, e ele não ataca por 2 s.
- **Duros:** Vira um poste: passa um raio para outro inimigo duro por perto.
- **Guardiões:** Quatro lâminas se ligam em volta dele e fecham de uma vez.

### Eclipse (Sombra + Luz)

Hoje: Um disco puxa a horda na sombra e explode em feixes de luz.

Marca nova: **Sombra Curta**

- **Moles:** Derrete na própria sombra e reaparece mais longe, ferido.
- **Bichos:** Acha que é noite e dorme até levar o próximo golpe.
- **Gente:** Confunde a própria sombra com você e ataca o chão.
- **Duros:** A luz entra pelas frestas: o próximo golpe conta em dobro.
- **Guardiões:** Um disco pequeno cobre o guardião e explode em seis feixes.

### Relâmpago em Brasa (Fogo + Raio)

Hoje: Cortes instantâneos em alvos distantes. O fôlego cheio dobra os cortes.

Marca nova: **Corte em Brasa**

- **Moles:** Ao cair, divide-se em duas metades em brasa, que correm até os vizinhos.
- **Bichos:** Um segundo corte o alcança meio segundo depois.
- **Gente:** Larga a arma quente e fica 2 s sem ferir você.
- **Duros:** A lâmina acha a emenda: um corte em cada quatro vale o triplo.
- **Guardiões:** Os últimos cinco cortes se repetem ao mesmo tempo.

### Fogo-Fátuo (Fogo + Sombra)

Hoje: Chama errante que segue a vítima. Quando ela cai, salta para os vizinhos.

Marca nova: **Vela Acesa**

- **Moles:** Queima devagar e ilumina: os vizinhos levam mais dano perto dela.
- **Bichos:** Corre com a chama e a passa para quem encosta.
- **Gente:** Entra em pânico e corre para o meio dos colegas.
- **Duros:** A chama mora por dentro e demora três vezes mais para apagar.
- **Guardiões:** A chama se divide em três, que voltam nele uma por uma.

### Farol Solar (Fogo + Luz)

Hoje: Feixes giram ao seu redor e aceleram enquanto você não se move.

Marca nova: **Olho Queimado**

- **Moles:** Seca e encolhe: fica com metade do tamanho e do dano.
- **Bichos:** Fica cego e segue reto, sem virar.
- **Gente:** Cobre os olhos e anda para trás por 1,5 s.
- **Duros:** Reflete o feixe em outro inimigo.
- **Guardiões:** Um feixe extra fica preso nele por 3 s.

### Coroa de Granizo (Gelo + Vento)

Hoje: Um anel de lâminas abre e fecha. Ao romper o selo, ele explode em gelo.

Marca nova: **Gelo Fino**

- **Moles:** Ao cair, estoura em três pedrinhas de granizo.
- **Bichos:** Escorrega e desliza para longe.
- **Gente:** Cai sentado e derruba quem está atrás.
- **Duros:** Ganha uma casca de gelo que quebra e leva um pedaço da vida junto.
- **Guardiões:** O granizo cai só em cima dele por 2 s.

### Guarda Abissal (Gelo + Sombra)

Hoje: Guardas de gelo provocam a horda e, ao cair, congelam tudo em volta.

Marca nova: **Toque do Fundo**

- **Moles:** Vira uma estátua de gelo que a horda precisa contornar.
- **Bichos:** Rosna para o guarda mais próximo e esquece você por 3 s.
- **Gente:** Treme de frio e ataca na metade do ritmo.
- **Duros:** Ao cair, levanta como um guarda de gelo por 4 s.
- **Guardiões:** Um guarda bate nele e segura metade do próximo golpe que você levar dele.

### Prisma (Gelo + Luz)

Hoje: O feixe bate em um cristal e se divide em seis. Sem você se mover, carrega em dobro.

Marca nova: **Cor Partida**

- **Moles:** Brilha em seis cores: ao cair, solta seis raios curtos.
- **Bichos:** Persegue o brilho no chão em vez de você.
- **Gente:** Fica encantado com as cores e para por 1,5 s.
- **Duros:** Vira um cristal: o próximo feixe que bater nele se divide.
- **Guardiões:** Os seis feixes voltam e se encontram nele.

### Passo do Trovão (Raio + Vento)

Hoje: Correr deixa clones elétricos pelo caminho. Eles atacam e depois estouram.

Marca nova: **Pegada Elétrica**

- **Moles:** Fica carregada: ao cair, dá choque em quem pisar ali.
- **Bichos:** Quanto mais corre, mais dano leva.
- **Gente:** Persegue o clone em vez de você.
- **Duros:** Atrai o próximo clone, que estoura colado nele.
- **Guardiões:** Um clone fica preso nele e ataca por 3 s.

### Legião Voltaica (Raio + Sombra)

Hoje: Soldados trocam de lugar ligados por raios. Cada abate adianta a troca.

Marca nova: **Alvo da Legião**

- **Moles:** Um soldado sai de dentro dela quando cai.
- **Bichos:** Troca de lugar com um soldado, no meio da legião.
- **Gente:** Não sabe quem é amigo e ataca o vizinho mais próximo.
- **Duros:** O raio que liga os soldados passa por ele e fere em dobro.
- **Guardiões:** Todos os soldados saltam para perto dele de uma vez.

### Sentença Celeste (Raio + Luz)

Hoje: Pilares caem sobre quem tem mais vida. Sem você se mover, caem o dobro.

Marca nova: **Dedo do Céu**

- **Moles:** Se encolhe de medo e anda devagar.
- **Bichos:** Olha para cima e para por 1 s.
- **Gente:** Ajoelha: não ataca enquanto o pilar não cai.
- **Duros:** Com menos de 15% da vida, um pilar o parte ao meio.
- **Guardiões:** Um pilar maior cai nele, mais forte quanto mais vida ele tiver.

### Revoada Clara (Vento + Luz)

Hoje: Clones soltam aves de luz teleguiadas. Cada acerto cura 1 de vida.

Marca nova: **Pena de Luz**

- **Moles:** Ao cair, vira uma ave de luz a mais.
- **Bichos:** Fica manso por 2 s e não ataca.
- **Gente:** Segue a ave com os olhos e anda na direção errada.
- **Duros:** As aves pousam nele: cada uma fere outra vez ao sair.
- **Guardiões:** Dez aves pousam nele e levantam voo juntas.

## Parte 3: Terra e Água

### Glaciar (Gelo + Terra)

Hoje: Muralhas de gelo cercam um grupo, fecham-se aos poucos e esmagam quem ficou dentro.

Marca nova: **Aperto**

- **Moles:** Congela junto com as vizinhas num bloco só, que quebra de uma vez.
- **Bichos:** Procura uma saída e bate na parede de gelo.
- **Gente:** Empurra os colegas para tentar sair.
- **Duros:** Trinca com a pressão: cada empurrão tira vida.
- **Guardiões:** Duas paredes de gelo se fecham nele e o esmagam.

### Ferro Magnético (Raio + Terra)

Hoje: Marca pares de inimigos e lança um contra o outro. Quanto mais longe estavam, mais forte a batida.

Marca nova: **Ímã**

- **Moles:** Vira uma bola grudenta que carrega os vizinhos.
- **Bichos:** Leva puxões para trás quando tenta avançar.
- **Gente:** A arma voa da mão e bate em outro inimigo.
- **Duros:** É o melhor ímã: puxa todos os duros por perto e bate neles.
- **Guardiões:** Pedaços de metal vêm de todo lado e batem nele.

### Tempestade de Areia (Vento + Terra)

Hoje: Uma nuvem de areia segue você, atordoa e desgasta. Cresce enquanto você corre e encolhe quando para.

Marca nova: **Areia nos Olhos**

- **Moles:** A areia a seca: fica parada e quebradiça.
- **Bichos:** Espirra e perde a investida.
- **Gente:** Tosse por 3 s: não atira nem conjura, e erra o próximo ataque.
- **Duros:** A areia entra nas juntas, e ele anda cada vez mais devagar.
- **Guardiões:** Fica mais áspero a cada segundo na nuvem: até 20% mais dano.

### Golem Tumular (Sombra + Terra)

Hoje: Os mortos formam um golem que cresce a cada abate. Quando ele cai, desaba sobre a horda.

Marca nova: **Nome na Lápide**

- **Moles:** O golem a engole e recupera vida.
- **Bichos:** Fareja o golem e corre para ele.
- **Gente:** Tem medo do golem e foge dele.
- **Duros:** Ao cair, seus pedaços giram em volta do golem e ferem quem chega perto.
- **Guardiões:** Um soco de pedra cai nele, maior a cada inimigo que caiu por perto.

### Obelisco (Luz + Terra)

Hoje: Finca um círculo de luz. Dentro dele você leva 40% menos dano, e o que ele segura volta em clarões.

Marca nova: **Hora Marcada**

- **Moles:** Evapora aos poucos dentro do círculo.
- **Bichos:** Não entra no círculo: dá a volta por fora.
- **Gente:** Abaixa a cabeça e fica desarmado por 2,5 s.
- **Duros:** Devolve a luz como um espelho e fere quem está perto.
- **Guardiões:** A luz fica guardada e cai nele quando ele acerta você, ou 5 s depois.

### Gêiser (Fogo + Água)

Hoje: Jatos arremessam inimigos para o alto. Quem cai fere os que estão embaixo.

Marca nova: **Fervura**

- **Moles:** Ao cair, incha e estoura em chuva quente.
- **Bichos:** Cai de costas e leva 2 s para virar.
- **Gente:** Cai em cima de um colega e derruba os dois.
- **Duros:** Cai com o peso todo: a queda fere em dobro.
- **Guardiões:** Um jato sai debaixo dele e o fere duas vezes, na subida e na descida.

### Mar Congelado (Gelo + Água)

Hoje: A onda vira uma faixa de gelo e prende a horda. Encoste numa ponta: ela se quebra em cadeia, 40% mais forte.

Marca nova: **Pele de Gelo**

- **Moles:** Ao cair, vira uma placa de gelo que prende quem pisa nela.
- **Bichos:** Escorrega pela faixa até a outra ponta.
- **Gente:** Fica preso pela cintura e leva mais dano.
- **Duros:** Quando a faixa quebra, ele quebra junto e solta estilhaços.
- **Guardiões:** O gelo sobe por ele e se parte de uma vez.

### Enguias de Raio (Raio + Água)

Hoje: Enguias nadam pela horda e a encharcam. Ao morder quem já está encharcado, uma se divide em duas.

Marca nova: **Isca Molhada**

- **Moles:** Uma enguia mora dentro dela e sai quando ela cai.
- **Bichos:** A enguia morde a pata e o puxa para os outros.
- **Gente:** Larga tudo e bate na água, sem atacar você.
- **Duros:** Enferruja: leva mais dano a cada mordida.
- **Guardiões:** Três enguias se enrolam nele e mordem juntas.

### Monção (Vento + Água)

Hoje: Uma nuvem segue a horda. Cada gota respinga em quem está colado: quanto mais juntos, mais forte a chuva.

Marca nova: **Encharcado de Nuvem**

- **Moles:** Cresce com a água e estoura quando fica grande demais.
- **Bichos:** O pelo e a asa pesam: anda bem mais devagar.
- **Gente:** Procura abrigo embaixo de outro inimigo.
- **Duros:** Funciona como para-raios: a nuvem solta um raio nele.
- **Guardiões:** A nuvem para em cima dele por 3 s.

### Abismo (Sombra + Água)

Hoje: Tentáculos saem de poças escuras, agarram e afundam de vez quem está quase sem vida.

Marca nova: **Mão na Canela**

- **Moles:** É puxada para baixo e volta mais longe, ferida.
- **Bichos:** Fica com medo de poças e de sombras, e recua.
- **Gente:** É arrastado aos poucos para a poça mais próxima.
- **Duros:** É pesado: afunda e fica preso até o joelho.
- **Guardiões:** Um tentáculo se prende nele e bate a cada ataque que ele fizer.

### Arco-Íris (Luz + Água)

Hoje: Sete faixas cruzam a tela: queimam, empurram, paralisam, curam, encharcam e congelam. A última pune cada efeito.

Marca nova: **Sete Cores**

- **Moles:** Ao cair, passa uma cor diferente para cada vizinho.
- **Bichos:** Recebe duas cores: fica lento e queima.
- **Gente:** Troca de lado e luta por você por 2,5 s.
- **Duros:** Cada cor abre uma trinca. Com três, ele quebra.
- **Guardiões:** Sete cores estouram nele, uma depois da outra.

### Bosque Faminto (Terra + Água)

Hoje: Inimigos mortos viram sementes. Delas brotam vinhas que prendem, mordem e deixam novas sementes.

Marca nova: **Semente**

- **Moles:** Ao cair, vira adubo: brota uma vinha que morde e prende.
- **Bichos:** As vinhas o prendem pela pata e o usam de isca.
- **Gente:** Vinhas crescem na roupa e puxam os colegas.
- **Duros:** As raízes entram nas frestas e o abrem por dentro.
- **Guardiões:** Uma planta cresce nele e morde por 4 s.

## Parte 4: Sangue e Tempo

### Fúria Rubra (Fogo + Sangue)

Hoje: Gasta 2 de vida para incendiar tudo em volta. Cada inimigo em chamas devolve um pouco dela.

Marca nova: **Sangue Quente**

- **Moles:** Ferve e solta uma gota que cura você.
- **Bichos:** Fica furioso e ataca qualquer um por perto.
- **Gente:** Sangra fogo e deixa um rastro que queima os outros.
- **Duros:** Não tem sangue para dar: queima por dentro durante 5 s.
- **Guardiões:** Queima por 5 s, e ferir ele nesse tempo cura você um pouco.

### Rosa de Rubi (Gelo + Sangue)

Hoje: Planta rosas no caminho da horda. Quem pisa numa delas a faz explodir em pétalas, que se partem em menores a cada acerto.

Marca nova: **Espinho de Rubi**

- **Moles:** Uma rosa brota onde ela cai.
- **Bichos:** Fica com um espinho na pata e manca.
- **Gente:** Colhe a rosa, e ela explode na mão.
- **Duros:** Cada pétala que o corta solta outra, que voa até um vizinho.
- **Guardiões:** Uma rosa cresce nele e explode em pétalas a cada 3 s.

### Batimento (Raio + Sangue)

Hoje: Seu coração pulsa e solta descargas na horda. Quanto menos vida, mais rápido ele bate.

Marca nova: **Mesmo Pulso**

- **Moles:** Pulsa junto com você e fere os vizinhos a cada batida.
- **Bichos:** O coração dispara: ele corre e se cansa, depois para.
- **Gente:** Fica sem ar e perde o próximo ataque.
- **Duros:** Sem coração, vibra: cada batida racha mais que a anterior.
- **Guardiões:** Quatro batidas seguidas, cada uma mais forte.

### Dança das Foices (Vento + Sangue)

Hoje: Foices vão e voltam, maiores a cada corte. Pegue uma na volta e a próxima sai na hora.

Marca nova: **Fome do Vento**

- **Moles:** Ao cair, faz crescer a foice que a cortou.
- **Bichos:** Sangra mais se correr.
- **Gente:** Perde o equilíbrio e gira para o lado.
- **Duros:** A foice bate, volta e corta outra vez.
- **Guardiões:** Duas foices ficam girando nele por 3 s.

### Martírio (Luz + Sangue)

Hoje: Cada ponto de vida que você perde ou recupera vira uma lança de luz. Algumas saem sozinhas.

Marca nova: **Vela da Dor**

- **Moles:** Ao cair, acende uma vela que vira lança depois.
- **Bichos:** Sente a sua dor e recua quando você é ferido.
- **Gente:** Se fere você, leva uma lança na hora.
- **Duros:** A lança fica cravada e fere outra vez quando você se cura.
- **Guardiões:** As lanças cravadas nele estouram juntas.

### Trono de Espinhos (Terra + Sangue)

Hoje: Se você não se move, espinhos crescem em círculos e seguram parte dos golpes. Cada golpe os faz avançar.

Marca nova: **Raiz de Espinho**

- **Moles:** Fica espetada e vira parte do círculo de espinhos.
- **Bichos:** Não pisa nos espinhos: para na borda.
- **Gente:** Se fere você, se corta e larga a arma por 2 s.
- **Duros:** O espinho entra na fresta e cresce a cada golpe seu.
- **Guardiões:** Um círculo de espinhos nasce em volta dele.

### Maré Rubra (Água + Sangue)

Hoje: Os abates enchem a maré aos seus pés. Cheia, ela varre a tela inteira e recomeça.

Marca nova: **Sal na Ferida**

- **Moles:** Ao cair, enche a maré um pouco mais que os outros.
- **Bichos:** Nada contra a maré e perde a força.
- **Gente:** É levado e bate nos colegas.
- **Duros:** Enferruja e fica para trás, preso no chão.
- **Guardiões:** A maré quebra nele duas vezes.

### Instante Zero (Gelo + Tempo)

Hoje: Um círculo onde nada se move, nem projéteis. O dano feito ali acumula e cai de uma vez, 30% maior.

Marca nova: **Segundo Parado**

- **Moles:** O tempo dela para no ar, e ela serve de barreira.
- **Bichos:** Dispara com atraso, no rumo errado.
- **Gente:** Repete o mesmo passo por 2 s.
- **Duros:** Fica frágil como vidro quando o tempo volta.
- **Guardiões:** O tempo fecha em volta dele, e o dano guardado cai de uma vez.

### Trovão Adiado (Raio + Tempo)

Hoje: Marca os mais fortes por perto. Depois de 1,5 s cai um raio com parte de todo o dano que eles levaram.

Marca nova: **Conta Aberta**

- **Moles:** Passa a conta para as vizinhas quando cai antes da hora.
- **Bichos:** Sente o raio chegando e corre para o meio da horda.
- **Gente:** Olha para o céu e esquece de atacar.
- **Duros:** Junta tudo o que leva por 1,5 s, e um raio só dele cobra uma parte.
- **Guardiões:** O raio cai duas vezes, a segunda com metade da força.

### Retrocesso (Vento + Tempo)

Hoje: A horda volta pelo caminho por onde veio e se fere pela distância que andou.

Marca nova: **Passo Desfeito**

- **Moles:** Volta para onde estava 1 s antes e se fere pelo caminho.
- **Bichos:** Refaz a corrida inteira de costas.
- **Gente:** O tiro dele some no ar, e ele fica desarmado por 2 s.
- **Duros:** Volta inteiro, mas as peças não: chega rachado.
- **Guardiões:** O último ataque dele volta contra ele, com parte da força.

### Exército de Ontem (Sombra + Tempo)

Hoje: De tempos em tempos, tudo que morreu nos últimos 5 s volta e luta por você por 6 s.

Marca nova: **Memória**

- **Moles:** Ao cair, volta duas vezes, menor na segunda.
- **Bichos:** Ao cair, volta em dupla e corre na frente.
- **Gente:** Ao cair, volta e convence um colega vivo a lutar por você.
- **Duros:** Ao cair, volta por mais tempo e empurra a horda.
- **Guardiões:** Seis dos que voltaram caem em cima dele ao mesmo tempo.

### Meio-Dia (Luz + Tempo)

Hoje: Um sol nasce, sobe e se põe em 12 s. Os feixes crescem até o meio-dia, quando a tela inteira clareia.

Marca nova: **Sombra Nenhuma**

- **Moles:** Seca aos poucos, e mais depressa perto do meio-dia.
- **Bichos:** Procura sombra e se junta em grupos.
- **Gente:** Tem sede e anda na metade da velocidade por 4 s.
- **Duros:** Esquenta: queima os inimigos que encostam nele.
- **Guardiões:** Ao meio-dia, todos os feixes param nele por 1 s.

### Era de Pedra (Terra + Tempo)

Hoje: Envelhece os mais próximos até virarem estátuas. Elas travam a passagem e depois desabam.

Marca nova: **Mil Anos**

- **Moles:** Vira fóssil e quebra no próximo toque.
- **Bichos:** Fica velho: perde a velocidade e os botes.
- **Gente:** Fica velho e larga a arma e o escudo.
- **Duros:** Já é velho: vira pó aos poucos.
- **Guardiões:** Uma camada de pedra cresce nele e desaba.

### Rio Circular (Água + Tempo)

Hoje: Um rio em círculo leva a horda em volta de você. Cada volta completa fere mais.

Marca nova: **Volta Completa**

- **Moles:** Derrete no rio, e ele leva junto os vizinhos dela.
- **Bichos:** Nada na contramão, se cansa e fica lento.
- **Gente:** Se agarra ao vizinho, e os dois rodam juntos.
- **Duros:** Rola no fundo e bate em quem está na frente.
- **Guardiões:** O rio passa por ele, e cada volta fere mais.

### Dívida de Sangue (Sangue + Tempo)

Hoje: Por 4 s nenhum golpe custa vida. Depois você paga metade, e a horda inteira paga o dobro.

Marca nova: **Fiador**

- **Moles:** Divide a conta com os vizinhos.
- **Bichos:** Tenta fugir da conta e paga no fim da corrida.
- **Gente:** Paga por você: o próximo golpe dele fere a ele, e não a você.
- **Duros:** Não paga com sangue: perde um pedaço da proteção.
- **Guardiões:** Paga de uma vez uma parte de tudo o que a dívida já tirou dele.
