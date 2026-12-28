# Visual das fusões

Feito em 28/12/2026, a seu pedido: "eu quero que todas sejam únicas e diferentes e cada uma com sua identidade visual". Filmei as 45 com a mesma horda e comparei lado a lado. **24 foram refeitas e 21 ficaram como estavam.** As marcas das fusões não mudaram.

## 1. O que deixava uma fusão sem graça

- **Apagada:** formas finas passavam pela camada que o contraste clareia quando a tela enche, e sumiam justo na hora da luta.
- **Pequena:** o desenho era menor que o inimigo.
- **Emprestada:** usava o desenho de outra. A Dívida de Sangue usava o anel da Fúria Rubra; o Retrocesso, o vento da Coroa de Granizo; a Guarda Abissal e o Instante Zero, a flor de gelo da Coroa.

## 2. As 24 refeitas

| Fusão | O problema | Como ficou |
|---|---|---|
| Relâmpago em Brasa | apagada | O raio cai grosso e em fogo, e o corte esfria no ar como ferro em brasa |
| Fogo-Fátuo | pequena | Crânios voam até a vítima, e a chama em cima dela tem rosto |
| Passo do Trovão | apagada | Clones acesos, ligados por uma corrente no chão, que estouram em roda de vento e raio |
| Legião Voltaica | apagada | Raios grossos em roxo e amarelo, e uma garra no lugar em que cada soldado chega |
| Revoada Clara | pequena | Os clones têm asas, as aves deixam fita de luz e o acerto solta penas |
| Ferro Magnético | apagada | Ímãs grandes, linhas de campo entre os dois e limalha desenhando o choque |
| Gêiser | pequena | O chão racha em brasa e uma coluna alta sobe por trás de quem é lançado |
| Enguias de Raio | pequena | Corpo inteiro e contínuo, com a carga correndo por ele e mandíbula que abre |
| Monção | apagada | Nuvem de tempestade, cortina de chuva e o chão girando |
| Abismo | pequena | Um olho abre no fundo da poça, e os tentáculos são altos, com ventosas |
| Batimento | pequena | Uma onda em forma de coração, e a descarga é a linha do batimento |
| Dança das Foices | apagada | Lâmina de aço larga, com disco e rastro de sangue |
| Bando Noturno | pequena | Morcegos de asa aberta, dentes que se fecham na presa e a volta pingando |
| Martírio | pequena | Auréola atrás de você, com as lanças guardadas em volta, e lanças compridas |
| Maré Rubra | apagada | Redemoinho aos pés, e uma crista branca na onda |
| Brasa Eterna | explosão comum | Doze chamas de relógio acendem em volta de um miolo branco |
| Instante Zero | emprestada | A redoma racha, e os cacos de vidro voam |
| Trovão Adiado | apagada | Um relógio enche sobre cada alvo; o raio cai largo, em cima de um mostrador |
| Retrocesso | emprestada | Setas giram ao contrário, e cada inimigo deixa um vulto no caminho de volta |
| Exército de Ontem | só um anel | Portão de relógio no chão, uma coluna de luz por soldado e bandeiras |
| Meio-Dia | tela cinza | Relógio de sol aos seus pés, com a sombra marcando a hora, e um leque de luz ao meio-dia |
| Era de Pedra | apagada | Camadas de rocha se abrem no chão, e as estátuas caem em blocos |
| Dívida de Sangue | emprestada | Selo cercado de corrente; na cobrança, dez correntes com ponta disparam |
| Guarda Abissal | emprestada | Lâminas compridas de gelo negro, com o fundo roxo |

## 3. As 21 que ficaram

| Fusão | Por que fica |
|---|---|
| Tornado Flamejante | O funil é enorme e só dela |
| Cerca Supercondutora | Lâminas ligadas em volta da tela |
| Eclipse | Disco escuro que vira sol |
| Choque Térmico | Fogo em roda e vapor que esfria |
| Farol Solar | Feixes que giram |
| Coroa de Granizo | Agora é a única com o vento e a flor de gelo juntos |
| Prisma | Feixes coloridos |
| Sentença Celeste | Miras e colunas de luz |
| Boca do Vazio | Implosão roxa grande |
| Coração de Magma | Vulcão com rochas |
| Glaciar | Muralha que se fecha |
| Tempestade de Areia | Nuvem em espiral |
| Golem Tumular | Personagem próprio |
| Obelisco | Círculo dourado e a pedra no meio |
| Mar Congelado | Placas de gelo |
| Arco-Íris | Sete faixas |
| Bosque Faminto | Plantas que mordem |
| Fúria Rubra | Agora é a única com o anel de labaredas |
| Rosa de Rubi | Rosas e pétalas |
| Trono de Espinhos | Campo de espinhos |
| Rio Circular | Anel de água |

## 4. Como foi feito

- **Camadas:** forma fina fica logo acima da horda (`CONTRASTE.nitida`), e forma grande logo abaixo dela (`CONTRASTE.fundo`). As duas ficam fora da camada que o contraste apaga. Os avisos rosa dos inimigos seguem por cima de tudo.
- **Desenhos:** `src/arte/efeitosDeFusaoRefeita.js` e `efeitosDeFusaoRefeita2.js`. Cada fusão pinta os dela quando nasce, em até 0,1 s, durante a animação da fusão. A abertura do jogo não ficou mais lenta.
- **Traços à mão:** `src/poderes/tracos.js` (fitas, correntes e linhas).
- **Teste:** `testes/visual-das-fusoes.test.js` garante que nenhum desenho novo é usado por duas fusões e que nenhum usa rosa.

## 5. Medido

- **Força:** com a mesma sorte, por 14 segundos cada, as 24 dão o mesmo dano e os mesmos abates de antes.
- **Velocidade:** com 300 inimigos, 12 das refeitas levaram em média perto de 2 ms por quadro, igual a antes. Sem placa de vídeo aqui, os 60 FPS só o seu PC confirma.
- **Tela cheia:** com 3 fusões e 110 inimigos, o Fogo-Fátuo era o que mais tampava. As chamas dele clareiam quando a tela enche.
