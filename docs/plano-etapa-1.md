# Plano da etapa 1: base jogável

**Objetivo:** versão jogável com movimento, Brasa Viva, Murmúrio, cartas, amuletos, Badalada e modo de teste.
**Especificação:** [GDD.md](../GDD.md), seções 3, 4, 7, 11 e 12.
**Execução:** direta, nesta sessão, sem repositório git (nenhum foi pedido).

## Regras gerais

- Módulos JavaScript nativos, sem etapa de montagem; Phaser 4.3.0 em `lib/`.
- Toda regra de jogo avança por `Jogo.avancar(dt)`. Animações do Phaser só enfeitam. Assim é possível simular minutos em segundos.
- Números de balanceamento só em `src/dados/`.
- Regras puras (`dados/`, `sistemas/niveis|cartas|surgimento|grade|atributos`) não usam o Phaser e são testadas com `node --test`.

## Tarefas

- [x] **1. Servidor:** `servidor.js`, `jogar.bat`. Só atende este PC; recusa caminhos fora da pasta; troca de porta se a primeira estiver ocupada.
- [x] **2. Regras:** curva de energia, surgimento, sorteio de cartas, atributos e grade espacial, com testes.
- [x] **3. Arte:** paleta, fonte em pixel com acentos, Suzu, Murmúrio, efeitos, ícones e chão.
- [x] **4. Jogo:** jogador, horda, energia, Brasa Viva, Badalada, efeitos.
- [x] **5. Telas:** título, interface, cartas, pausa e fim.
- [x] **6. Verificação:** partida real no navegador, simulação com robô e medição com 300 inimigos.

## Casos que merecem atenção

1. Subir vários níveis de uma vez: as cartas aparecem uma após a outra, sem perder nenhuma.
2. Tecla de movimento segurada enquanto as cartas estão abertas: Suzu não fica presa andando nem parada.
3. Tudo no nível máximo: ainda há 3 cartas diferentes.
4. Morrer no mesmo instante em que sobe de nível: vale a morte.
5. Janela perde o foco: o jogo pausa e nenhuma tecla fica presa.
