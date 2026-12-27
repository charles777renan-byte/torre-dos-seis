# Plano da interface Pedra e cristal

**Objetivo:** trocar a aparência e a organização das telas pelo estilo Pedra e cristal, sem mudar regras nem progresso.

**Projeto:** [interface-pedra-e-cristal.md](interface-pedra-e-cristal.md). **Desenhos:** `docs/propostas/cristal.js`, `cristalTelas.js` e `cristalPecas.js`. As medidas e cores dos desenhos valem como especificação.

**Como construir:** peças novas em `src/cenas/ui.js`, sobre Phaser 4.3.0, e cada cena refeita por cima delas. A lógica das cenas (escolher, confirmar, navegar) permanece.

## Regras para todas as partes

- 640 × 360, módulos ES nativos, sem compilação, sem Git.
- Nenhum valor de jogo muda. Os 134 testes atuais continuam passando.
- Progresso real em `localhost:5180`: nunca alterar. Testes em `127.0.0.1:5180`.
- Toda parte termina com o jogo inteiro funcionando e com você testando.

## Parte 1. Peças, início, preparação e opções (pronta em 22/12/2026)

**1.1 Letras lisas.** Em `src/arte/gerar.js`, `gerarFonte(cena, chave, contorno, escala)` cria também `fonte2`, `fonte4` e as versões com contorno, com a função de suavizar levada de `docs/propostas/base.js` para `src/arte/fonte.js` como `alisar(mapa)`. `texto()` escolhe a fonte pela escala 1, 2 ou 4; outras escalas continuam esticadas.
- Teste: `alisar` dobra largura e altura, mantém um quadrado cheio cheio, e todas as letras existem nos três tamanhos.

**1.2 Peças.** Em `src/cenas/pecas.js` (separado do `ui.js`, que segue servindo às telas antigas até a parte 4). Foco, mouse e teclado de todas as telas novas passam por `navegar(cena, itens)`:
- `painel(g, x, y, l, a, { titulo, cena })` com moldura e rebites; as opções antigas continuam aceitas até a parte 4;
- `bloco(g, x, y, l, a, tom, foco)`, `botao(cena, x, y, l, { tecla, nome, tom, conta, usar })`, `cantos(g, x, y, l, a, tempo)`, `vaga(g, x, y, l, { borda, fundo })`, `barra(g, x, y, l, a, parte, cor)`, `pano(g, x, y, l, a)`, `pontos(g, x, y, n, total, cor)`;
- `menu()` passa a usar `bloco` e `cantos`, com a mesma saída `{ mover, escolher }`.
- Teste: `menu` e `vizinho` levam de qualquer item a qualquer outro.

**1.3 Metas.** `src/sistemas/metas.js`: `metas(salvo)` devolve até três `{ icone, nome, feito, total }`, da mais perto de completar para a mais longe, sem as completas.
- Testes: progresso vazio, uma coleção completa, todas completas (lista vazia), nenhum Único ou Secreto na conta.

**1.4 Opção nova.** `festa: true` em `src/sistemas/opcoes.js`.
- Teste: opções salvas antes desta versão carregam com `festa` ligada e sem perder os volumes.

**1.5 Telas.** `Titulo.js`, `Preparo.js`, `Opcoes.js` e o aviso de `Historia.js`.

*Você testa:* navegar por mouse e teclado do início até começar a subir.

## Parte 2. A luta (pronta em 22/12/2026)

**2.1** `Interface.js` com a disposição de "Luta" e "Luta com chefe": tudo o que existe hoje continua, incluindo escudo do Cálice, medidor de cada poder, contas dos traços, missão, dois chefes, evento, frenesi, faixa, dicas, setas e SEM SOM.

**2.2** `src/cenas/radar.js`: `pontosDoRadar(jogador, alvos, alcance = 420, raio = 28)` devolve as posições dentro do círculo; o desenho é refeito 10 vezes por segundo.
- Testes: alvo fora do alcance fica de fora; alvo em cima do jogador fica no centro.

**2.3** Vida e esquiva sob Asahi, em `Jogador.js`, acima da aura do Despertar (que as escondia) e atrás de Asahi.

**Verificação:** 300 inimigos em tempo real, média da interface até 1 ms.

*Você testa:* uma subida inteira. É a parte em que sua opinião mais conta.

## Parte 3. As escolhas (pronta em 22/12/2026)

**3.1** `src/sistemas/mudancas.js`: `mudancasDaCarta(carta, estado)` devolve `[{ nome, antes, depois }]` a partir dos `rotulos` e `niveis` do poder. Poder novo e fusão devolvem uma lista vazia: a carta mostra o que eles fazem, porque números soltos não dizem nada a quem ainda não os viu. A coluna de atributos usa `fichaCom(carta, estado)` para a prévia.
- Testes: os dez poderes, em todos os níveis, mostram só o que mudou; fusões e amuletos também.

**3.2** `src/cenas/festa.js`: raios e até 46 cristais. Com `opcoes.festa` desligada, raios parados e sem cristais.

**3.3** `Cartas.js` em linhas empilhadas com os painéis laterais, para todos os tipos de escolha, inclusive as quatro relíquias quando os espaços enchem. As setas para cima e para baixo escolhem; esquerda e direita continuam valendo. As teclas 1 a 4 continuam.

**3.4** `Fusao.js` com faixa, raios nas duas cores e o mesmo tempo de hoje.

*Você testa:* subir alguns níveis, abrir um baú, vencer o chefe do andar 1 e fazer uma fusão.

## Parte 4. Arsenal, Grimório, pausa e finais (pronta em 22/12/2026)

**4.1** `Arsenal.js`: grade 6 × 4 que rola, detalhe com agora e próximo nível, forja desenhada.

**4.2** `Grimorio.js`: seis abas clicáveis; Q e Tab continuam trocando.

**4.3** `Pausa.js`, `Vitoria.js`, `Fim.js`.

**4.4** Limpeza: sai de `ui.js` o que ninguém mais usa; `GDD.md` ganha a versão 0.8 com a interface nova, e a 0.7 vai para `docs/`.

*Você testa:* tudo junto, em duas subidas.

## Casos que costumam quebrar

Cada um vira uma verificação na parte indicada:

1. **Nome mais comprido** (Luvas de Colecionadora, Cerca Supercondutora) sai do painel: partes 1, 3 e 4. Um teste mede todos os nomes na fonte e compara com o espaço.
2. **Tudo cheio na luta** (5 poderes, 2 emblemas, 3 traços, 4 relíquias, missão, 2 chefes e evento) se sobrepõe: parte 2.
3. **Tudo vazio** (primeira vez no jogo, sem recorde e com três peças): partes 1 e 4.
4. **Mouse parado sobre uma opção** quando a tela abre e a pessoa usa o teclado: o foco não pode pular. Parte 3.
5. **Tecla apertada na luta** no instante em que a escolha aparece não pode escolher sozinha: a espera de hoje (`pronto`) continua. Parte 3.
