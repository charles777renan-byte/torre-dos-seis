# Esboços da Forja: regras comuns

Jogo de horda em pixel art, câmera de cima em ângulo, tema fantasia isekai com cara de anime. A Forja são os andares 9 a 12 da torre: minas, rio de lava, oficina de autômatos e vulcão.
Este é um esboço de arte para o dono do jogo aprovar. O arquivo deve servir depois de base para a animação, então desenhe com peças articuladas, como o jogo já faz.

**Pasta de trabalho:** esta. Só crie o SEU arquivo em `arte/` e imagens com o nome dele em `arte/`. Não mude `src/` (é cópia, só para ler e importar), nem os arquivos dos outros. Não toque na pasta real do projeto.

**Formato:** `arte/<nome>.js`, módulo ES, exporta `quadros()` que devolve `{ nome: matriz }`. Matriz = lista de linhas, cada uma lista de letras; '.' é vazio. As cores estão em `cores.js` (leia `src/arte/paleta.js` e as novas em `cores.js`). Use só essas letras.
**Ferramentas de desenho:** `src/arte/boneco.js` (Tela, capsula, elipse, poligono, ponta, trocarCores...) e `acabar`, `sombrearChao` de `src/arte/geleiras.js`. Contorno externo 'K', sombra no chão '_'.
**Ver o resultado:** `node mostra.mjs arte/<nome>.js arte/<nome>.png 5` e abra a imagem com Read. Olhe de verdade, ache o que está feio ou ilegível e corrija. Faça de 3 a 5 voltas dessas. O que vale é a imagem, não o código.

**Régua de qualidade:** igual ou melhor que o que já existe. Veja antes: `src/arte/forte.js` (inimigos), `src/arte/gigante.js` e `src/arte/dragao.js` (chefes), `src/arte/nagi.js` e `src/arte/setsu.js` (heróis).

**Regras de estilo**
- Luz do alto, à esquerda. Três ou quatro tons por material, manchas limpas, sem ruído nem pontilhado.
- Silhueta que se reconhece em tamanho real (1x), virada para a direita. Um traço marcante por personagem.
- O jogo empilha 300 inimigos: cada tipo tem uma cor dominante e uma forma próprias.
- **Proibido:** rosa (letras M, 4, 5, 6), que é só para perigo; e vermelho vivo (r, R, q), que é só do pano dos heróis. Lava é laranja e vinho, com as letras novas.
- O fundo é rocha escura arroxeada: nada pode sumir nele. Dê borda clara de luz a quem for escuro.
- Nada que lembre um personagem existente de anime ou jogo.

**Entrega:** o arquivo e a imagem prontos. Na resposta final, até 12 linhas: nome e tamanho de cada quadro, o ponto do pé (x, y) de cada figura e o que ficou fraco, sem enfeitar.
