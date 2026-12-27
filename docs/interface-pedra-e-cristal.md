# Interface nova: Pedra e cristal

Projeto da mudança de interface pedida em 22/12/2026, antes da etapa 9. Os desenhos vivos ficam em `docs/propostas/index.html` (aba "Pedra e cristal", 13 telas). O plano de construção está em [plano-interface.md](plano-interface.md).

## Por que mudar

O jogo tem 13 telas feitas em épocas diferentes, todas com o mesmo painel azul e muito texto pequeno. Você pediu uma mudança brusca, de aparência e de uso, com a interface do Megabonk como inspiração.

**Deu certo se:**

- na luta, dá para saber a vida sem tirar o olho de Asahi;
- ao subir de nível, dá para ver em números o que cada carta muda, sem fazer conta;
- o Arsenal, a pausa e a preparação se usam do mesmo jeito: opções de um lado, detalhe do outro, ações embaixo;
- cada tela parece parte do mesmo mundo.

## O que não muda

- Regras, valores, sorteios, equipamentos e progresso salvo. Nada do que você já tem se perde.
- As teclas de hoje. As telas novas mostram a tecla dentro do botão.
- Nenhum desenho, nome ou marca do Megabonk é copiado: só a lógica de organizar as telas.

## Caminhos considerados

**Aparência.** Foram desenhados oito estilos: torre, livro, cachecol, janela do sistema, mangá, arcano, aventura e pedra e cristal. Você escolheu **Pedra e cristal**.

**Construção:**

| Caminho | A favor | Contra |
|---|---|---|
| **1. Peças novas no `ui.js`, telas refeitas uma a uma (escolhido)** | A lógica testada de cada tela continua, e o jogo funciona ao fim de cada parte | Durante as partes, telas velhas e novas convivem |
| 2. Usar o desenho do protótipo direto, como imagem refeita a cada quadro | Igual ao desenho sem esforço | Pesado na luta e duplicaria mouse e teclado |
| 3. Refazer tudo de uma vez | Sem mistura no meio | Muito tempo sem nada para testar e mais risco |

## O estilo

| Peça | Como é |
|---|---|
| Painel | Ardósia `#1b1a2c`, moldura de pedra `#6f7090`, rebites de bronze `#d89a4c` nos cantos |
| Título do painel | Faixa do pano do cachecol `#8c2340`, com costura de bronze |
| Botão | Bloco de pedra que afunda. Azul: ação principal. Dourado: melhorar ou seguir. Vermelho: gastar ou sair. Cinza: o resto |
| Foco | Quatro cantos dourados que respiram |
| Texto | A fonte do jogo. Tamanhos 2 e 4 com curvas lisas, em vez de quadrados esticados |
| Cor | Verde melhora, vermelho cobra, dourado é nível e moeda. A cor de elemento e raridade continua a de hoje |

As palavras deixam de ser em maiúsculas. A raridade continua com estrelas, para não depender só da cor.

## As telas

1. **Início.** Cenário vivo com Asahi e a torre, menu no centro, três metas à esquerda, seus recordes à direita. "Jogar" vira "Subir". O `!` no Arsenal avisa que dá para subir de nível uma peça equipada ou forjar.
2. **Preparação.** Asahi diante da torre. À esquerda, quem sobe (cinco vagas trancadas até as etapas dos personagens) e a habilidade. À direita, as três peças e "Subir". Escolher uma peça abre o Arsenal nela.
3. **Luta.** XP no topo, seus itens à esquerda, relógio e chefe no centro, nível, radar e evento à direita, ações embaixo. Vida e esquiva também sob Asahi.
4. **Subir de nível.** Três linhas com "antes → depois", o que está com você de um lado, atributos do outro, raios e cristais atrás.
5. **Outras escolhas** (primeira magia, emblema, traço, relíquia, peça do chefe, Única e Secreta): a mesma tela, com a cor da ocasião.
6. **Arsenal.** Grade de 6 por 4 com a peça grande, "agora" ao lado de "próximo nível" e a forja desenhada: o que você tem e o que falta.
7. **Grimório.** Seis abas no topo. Nas fusões, a linha e a coluna do foco acendem.
8. **Opções.** Volume em cristais, chaves de ligar e desligar e a opção nova "Festa ao subir de nível".
9. **Pausa.** As mesmas três colunas de subir de nível, com o texto do item em foco e cinco ações.
10. **Fusão, vitória e fim.** Faixa de pano com o nome grande. No fim, resumo, dano por poder e o que ficou com você.
11. **História.** Fica o pergaminho, que faz parte do enredo. Só o aviso de tecla usa o botão novo.

## Novidades de uso, além da aparência

- **Radar:** inimigos, chefes, baús, fontes e escadaria em volta. As setas na borda continuam.
- **Metas no início:** as três coleções mais perto de completar, entre fusões, relíquias, emblemas, traços e peças comuns. São só uma lembrança: não dão prêmio. Únicos e Secretos não entram, para não entregar nada.
- **Atributos à vista** ao subir de nível, que hoje só aparecem na pausa.
- **Festa ao subir de nível:** desligada, os raios ficam parados e os cristais somem.

## Limites

- 60 quadros por segundo com 300 inimigos. A interface da luta pode gastar até 1 ms por quadro em média, e a festa até 3 ms.
- Tudo precisa caber em 640 por 360, com o texto mais longo de cada tipo.
- Mouse e teclado funcionam em todas as telas.
- Testes feitos em `127.0.0.1`, sem tocar no seu progresso.

## Decisões minhas, para você conferir

- As moedas não aparecem na luta, porque só são contadas no fim da subida.
- Os abates ficam no canto esquerdo, junto do que é seu.
- Emblemas e traços dividem a mesma fileira, com borda de bronze nos emblemas.
- "Sorteios" passa a se chamar "trocas" nos botões, que é o que a ação faz.
