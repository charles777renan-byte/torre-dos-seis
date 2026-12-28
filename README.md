# Torre dos Seis (nome provisório)

Jogo de sobrevivência contra hordas, em pixel art com estilo anime, para jogar no navegador. Você sobe uma torre medieval andar por andar, junta magias, funde duas em uma e enfrenta um guardião no alto de cada andar.

Hoje: 12 dos 20 andares, 12 chefes, 4 heróis jogáveis (Asahi, Nagi, Setsu e Rai) e uma vila que cresce com o que você traz da torre.

## Jogar

Precisa do [Node.js](https://nodejs.org). No Windows, dois cliques em `jogar.bat`. Em qualquer sistema:

```
npm start
```

O jogo abre em `http://localhost:5180/`. O progresso fica guardado no navegador, nesse endereço.

## Testes

```
npm test
```

## Onde está cada coisa

| Pasta | O que tem |
|---|---|
| `src/` | O jogo: `cenas`, `entidades`, `chefes`, `poderes`, `dados` (todos os números), `arte` (desenhos feitos por código), `som` |
| `testes/` | Testes automáticos |
| `docs/` | Desenhos de cada etapa e fotos |
| `ferramentas/` | Robô que joga sozinho, para medir dificuldade |
| `GDD.md` | O documento de design |

## Trabalhar em várias partes ao mesmo tempo

A pasta principal guarda a versão boa, na branch `main`. Cada parte nova ganha uma pasta e uma branch só dela:

```
git worktree add ../torre-dos-seis-partes/bau -b parte/bau
```

1. A parte é feita e testada na pasta dela. Para jogar sem mexer no progresso, use outra porta: `PORT=5190 npm start` (no PowerShell: `$env:PORT=5190; npm start`).
2. Com os testes passando e a parte aprovada, ela entra na `main`.
3. A pasta da parte pode sair: `git worktree remove ../torre-dos-seis-partes/bau`.

Partes que mexem nos mesmos arquivos não devem andar juntas. Os que quase toda parte toca: `src/cenas/Jogo.js`, `src/entidades/Horda.js` e `GDD.md`.

## Feito com

[Phaser 4](https://phaser.io) (licença em `lib/phaser-LICENSE.md`). Desenhos e sons são gerados por código, próprios do jogo.
