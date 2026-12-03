# ALMIMIR

Jogo de terror 2D *point-and-click* desenvolvido em **HTML5 `<canvas>`** e **JavaScript puro (Vanilla JS)** como trabalho final da disciplina de **Computação Gráfica** (Prof. Almir — UESB).

> **Sobre o título:** *ALMIMIR* é um trocadilho entre o nome do professor da disciplina e a expressão *"a mimir"*, já que o objetivo do jogador é sobreviver na cama até as **06:00 AM** usando apenas uma lanterna para espantar uma criatura que espreita pelas sombras do quarto.

---

## Autores

* **Jemyma Matos** — *[Matrícula / GitHub]*
* **Victor Ramaciotte** — *[Matrícula / GitHub]*

---

## Capturas de Tela

### Tela Inicial (Menu)
![Tela Inicial - ALMIMIR](screenshots/menu.png)
*(Substitua pelo print da tela inicial com o título e o efeito de lanterna)*

### Gameplay — Explorando o Quarto e Espantando a Criatura
![Gameplay - Lanterna e Espreita](screenshots/gameplay.png)
*(Substitua pelo print do jogador iluminando um dos pontos de espreita do monstro)*

### Tela de Pause e Fim de Jogo
![Tela de Pause](screenshots/pause.png)
*(Substitua pelo print da interface de pause ou tela de vitória/jumpscare)*

---

## Como Executar o Projeto

O projeto não utiliza bibliotecas, *frameworks* ou empacotadores externos. Para executar:

1. Baixe ou clone este repositório.
2. Abra o arquivo **`index.html`** diretamente em qualquer navegador moderno (Google Chrome, Microsoft Edge, Firefox) com duplo-clique — ou utilize uma extensão como *Live Server*.

### Controles

| Ação | Teclado | Mouse |
| :--- | :--- | :--- |
| **Mirar a lanterna** | — | Mover o cursor (`mousemove`) |
| **Ligar / Desligar lanterna** | `F` ou `Espaço` | Clique esquerdo no centro da tela |
| **Olhar para a esquerda / direita** | `A` / `D` ou `Seta Esq.` / `Seta Dir.` | Clique nas setas laterais |
| **Pausar / Retomar** | `ESC` ou `P` | Clique em `[ESC / P] PAUSAR` no canto superior esquerdo |
| **Voltar ao Menu (quando pausado)** | `M` | — |

---

## Mecânicas Principais

* **Sobrevivência até 06:00 AM:** O relógio avança de `12:00 AM` até `06:00 AM`. Cada hora possui duração configurável em `js/config.js`.
* **Sistema de Lanterna e Superaquecimento:** A lanterna possui carga limitada. Se usada continuamente até zerar, ela entra em *cooldown* forçado (superaquecimento), deixando o jogador vulnerável no escuro por alguns segundos.
* **Áudio e Esconde-Esconde em Camadas:** A criatura surge em pontos específicos (*spots*) posicionados entre a camada de fundo (`bg`) e os móveis do primeiro plano (`fg`), emitindo sinais sonoros. O jogador deve ouvir o barulho, virar para a parede correspondente e apontar a lanterna diretamente para o monstro antes que o tempo de ataque acabe.

---

## Estrutura de Arquivos

```text
almimir/
├── index.html          # Estrutura da página e elemento <canvas> (1920x1080)
├── style.css           # Centralização e escala responsiva mantendo proporção 16:9
├── README.md           # Documentação do projeto
├── screenshots/        # Capturas de tela do jogo em execução
├── assets/             # Cenários em camadas (bg/fg), sprites do monstro e efeitos sonoros
│   └── audio/          # Áudios .mp3 e .wav
└── js/
    ├── config.js       # Parâmetros gerais, tempos e coordenadas (spots) das 3 paredes
    ├── assets.js       # Pré-carregamento assíncrono de imagens com onload
    ├── audio.js        # Gerenciador de efeitos sonoros, listas sorteadas e pause/resume
    ├── lighting.js     # Máscara de escuridão e feixe da lanterna (offscreen canvas)
    ├── monster.js      # Máquina de estados do monstro, colisão com luz e jumpscare
    ├── ui.js           # Renderização de textos, HUD, relógio, barra de energia e menus
    └── game.js         # Loop principal (requestAnimationFrame), câmera e interatividade
```

---

## Mapeamento dos Requisitos de Computação Gráfica

Abaixo está a localização exata de cada recurso exigido pela disciplina no código-fonte:

| Requisito Técnico | Arquivo | Linhas | Descrição da Implementação |
| :--- | :--- | :--- | :--- |
| **`<canvas>`, contexto 2D e sistema de coordenadas** | `index.html`<br>`js/game.js` | `L. 11`<br>`L. 1-2, 26-30, 56-62` | Canvas `1920x1080`, `getContext('2d')`, conversão proporcional de coordenadas do mouse (`getBoundingClientRect`) e áreas clicáveis. |
| **Textos (`fillText`, `strokeText`, `font`, `textAlign`, `textBaseline`)** | `js/ui.js` | `L. 12-45, 48-92, 114-148` | Título `ALMIMIR` com contorno (`strokeText`) e preenchimento (`fillText`), relógio, barra da lanterna e telas de estado. |
| **Isolamento de estado (`save` e `restore`)** | `js/lighting.js`<br>`js/monster.js`<br>`js/game.js`<br>`js/ui.js` | `L. 38-68`<br>`L. 52-76`<br>`L. 193-225`<br>`L. 95-112` | Preservação da matriz de transformação, estilos de fonte e modos de composição (`globalCompositeOperation` e `globalAlpha`). |
| **Transformações (`translate`, `scale`, `rotate`)** | `js/monster.js`<br>`js/game.js`<br>`js/ui.js` | `L. 54-56, 67-69`<br>`L. 210-212`<br>`L. 97-98` | Posicionamento, escala e inclinação do monstro nos *spots*; tremor e zoom no *jumpscare*; esticamento de câmera (*motion blur*) e rotação das setas. |
| **Carregamento assíncrono de imagens (`onload`)** | `js/assets.js` | `L. 24-42` | Instanciação de `new Image()` com contagem via callback `onload`, bloqueando o início do jogo até que `loaded === total`. |
| **Interatividade (Mouse e Teclado)** | `js/game.js` | `L. 26-109` | Eventos `mousemove`, `mousedown` e `keydown` para controle da lanterna, navegação entre paredes e menu de pause. |
| **Composição e Gradiente (Recurso Extra)** | `js/lighting.js` | `L. 42-62` | Uso de *offscreen canvas*, `createRadialGradient` e `globalCompositeOperation = 'destination-out'` para simular a lanterna na escuridão. |