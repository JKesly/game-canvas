const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const WALLS = ['wall_left', 'wall_center', 'wall_right'];

const game = {
  state: 'LOADING', // LOADING | PLAYING | GAMEOVER | WIN
  currentWallIndex: 1, // Começa olhando para frente (wall_center)
  previousWallIndex: 1,

  // Controle da animação rápida de giro de câmera (motion blur)
  isTransitioning: false,
  transitionProgress: 0,
  transitionDirection: 0, // -1 (esquerda) ou +1 (direita)

  // Posição do mouse
  mouseX: canvas.width / 2,
  mouseY: canvas.height / 2,

  // Tempo e ameaça (monstro)
  lastTime: 0,
  elapsedTime: 0,
  gameHour: 0, // 0h até 6h (60 segundos reais = 6 horas no jogo)
  monsterWall: -1, // -1 = escondido; 0, 1 ou 2 = parede onde está
  monsterExposure: 0, // Quanto tempo a lanterna ficou em cima dele
  monsterAttackTimer: 0,
  spawnCooldown: 4,

  flashlight: new FlashlightSystem(canvas.width, canvas.height)
};

// --- CONTROLES DE INTERATIVIDADE ---
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  game.mouseX = (e.clientX - rect.left) * scaleX;
  game.mouseY = (e.clientY - rect.top) * scaleY;
});

canvas.addEventListener('mousedown', (e) => {
  if (game.state !== 'PLAYING') {
    resetGame();
    return;
  }

  // Clique nas setas laterais da tela ou clique normal para alternar lanterna
  if (game.mouseX < 90 && game.currentWallIndex > 0) {
    turnCamera(-1);
  } else if (game.mouseX > canvas.width - 90 && game.currentWallIndex < 2) {
    turnCamera(1);
  } else {
    game.flashlight.toggle();
  }
});

window.addEventListener('keydown', (e) => {
  if (game.state !== 'PLAYING') {
    if (e.code === 'Space' || e.code === 'Enter') resetGame();
    return;
  }
  if ((e.code === 'KeyA' || e.code === 'ArrowLeft') && game.currentWallIndex > 0) {
    turnCamera(-1);
  }
  if ((e.code === 'KeyD' || e.code === 'ArrowRight') && game.currentWallIndex < 2) {
    turnCamera(1);
  }
  if (e.code === 'KeyF' || e.code === 'Space') {
    game.flashlight.toggle();
  }
});

function turnCamera(dir) {
  if (game.isTransitioning) return;
  game.previousWallIndex = game.currentWallIndex;
  game.currentWallIndex += dir;
  game.transitionDirection = dir;
  game.transitionProgress = 0;
  game.isTransitioning = true;
}

function resetGame() {
  game.state = 'PLAYING';
  game.currentWallIndex = 1;
  game.elapsedTime = 0;
  game.gameHour = 0;
  game.monsterWall = -1;
  game.monsterExposure = 0;
  game.monsterAttackTimer = 0;
  game.spawnCooldown = 3.5;
  game.flashlight.battery = 100;
  game.flashlight.isOn = true;
}

// --- ATUALIZAÇÃO DA LÓGICA ---
function update(dt) {
  if (game.state !== 'PLAYING') return;

  game.elapsedTime += dt;
  game.gameHour = Math.floor(game.elapsedTime / 10); // Cada 10s = 1 hora (sobreviver 60s)
  if (game.gameHour >= 6) {
    game.state = 'WIN';
    return;
  }

  // Atualiza transição rápida da câmera
  if (game.isTransitioning) {
    game.transitionProgress += dt / 0.16; // Duração de 160ms
    if (game.transitionProgress >= 1) {
      game.transitionProgress = 1;
      game.isTransitioning = false;
    }
  }

  game.flashlight.update(dt);

  // Lógica de surgimento e avanço do monstro
  if (game.monsterWall === -1) {
    game.spawnCooldown -= dt;
    if (game.spawnCooldown <= 0) {
      // Escolhe aleatoriamente uma parede (0 = esq, 1 = frente, 2 = dir)
      game.monsterWall = Math.floor(Math.random() * 3);
      game.monsterExposure = 0;
      game.monsterAttackTimer = 6.5; // Segundos até atacar se não for espantado
      // DICA: Aqui vocês vão disparar o som direcional (ex: passos na esquerda/centro/direita)
    }
  } else {
    game.monsterAttackTimer -= dt;

    // Verifica se o jogador está olhando para a parede do monstro com a lanterna apontada nele
    const isLookingAtMonster = !game.isTransitioning && game.currentWallIndex === game.monsterWall;
    const distToMonster = Math.hypot(game.mouseX - canvas.width / 2, game.mouseY - canvas.height * 0.52);

    if (isLookingAtMonster && game.flashlight.isOn && distToMonster < game.flashlight.radius) {
      game.monsterExposure += dt;
      // Se iluminar o monstro por 1.2 segundos, ele foge
      if (game.monsterExposure >= 1.2) {
        game.monsterWall = -1;
        game.spawnCooldown = 3 + Math.random() * 3;
      }
    }

    if (game.monsterAttackTimer <= 0) {
      game.state = 'GAMEOVER';
    }
  }
}

// --- RENDERIZAÇÃO ---
function drawRoomAndMonster(wallIndex) {
  const wallImg = AssetManager.images[WALLS[wallIndex]];
  ctx.drawImage(wallImg, 0, 0, canvas.width, canvas.height);

  // Se o monstro estiver nesta parede, desenha-o escalonado conforme a proximidade do ataque
  if (game.monsterWall === wallIndex) {
    const monsterImg = AssetManager.images.monster;
    const urgency = 1 - game.monsterAttackTimer / 6.5; // 0 (longe) -> 1 (perto)
    const scaleFactor = 0.85 + urgency * 0.55;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.55);
    ctx.scale(scaleFactor, scaleFactor);
    ctx.drawImage(monsterImg, -monsterImg.width / 2, -monsterImg.height / 2);
    ctx.restore();
  }
}

function drawCameraView() {
  if (!game.isTransitioning) {
    drawRoomAndMonster(game.currentWallIndex);
    return;
  }

  // Simulação de Motion Blur na virada rápida usando translate, scale e globalAlpha
  const t = game.transitionProgress;
  const dir = game.transitionDirection;
  const offset = (1 - t) * canvas.width * 0.45 * dir;

  ctx.save();
  // Estica levemente no eixo X no meio do giro para simular desfoque de velocidade
  const stretch = 1 + Math.sin(t * Math.PI) * 0.14;
  ctx.translate(canvas.width / 2 + offset, canvas.height / 2);
  ctx.scale(stretch, 1);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);
  drawRoomAndMonster(game.currentWallIndex);
  ctx.restore();

  // Rastro fantasma da parede anterior (ghosting blur)
  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.4;
  ctx.translate(-t * canvas.width * 0.5 * dir, 0);
  drawRoomAndMonster(game.previousWallIndex);
  ctx.restore();
}

function drawHUD() {
  ctx.save();

  // Relógio (canto superior direito)
  ctx.fillStyle = '#e0e0e0';
  ctx.font = 'bold 24px Courier New';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  const displayHour = game.gameHour === 0 ? '12:00 AM' : `0${game.gameHour}:00 AM`;
  ctx.fillText(displayHour, canvas.width - 24, 20);

  // Barra e texto de bateria (canto inferior esquerdo)
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.font = 'bold 16px Courier New';
  ctx.fillStyle = game.flashlight.battery > 25 ? '#b8f28b' : '#ff4d4d';
  ctx.fillText(`BATERIA: ${Math.ceil(game.flashlight.battery)}% [F ou Clique]`, 24, canvas.height - 20);

  // Alerta visual provisório de áudio (substituir/complementar com Web Audio depois)
  if (game.monsterWall !== -1) {
    const sideNames = ['ESQUERDA', 'FRENTE', 'DIREITA'];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255, 90, 90, 0.75)';
    ctx.font = 'italic 15px Courier New';
    ctx.fillText(`* barulho vindo da ${sideNames[game.monsterWall]} *`, canvas.width / 2, 22);
  }

  // Setas laterais de navegação (com rotação para reutilizar o mesmo desenho)
  if (game.currentWallIndex > 0) drawArrowButton(45, canvas.height / 2, Math.PI); // Aponta esquerda
  if (game.currentWallIndex < 2) drawArrowButton(canvas.width - 45, canvas.height / 2, 0); // Aponta direita

  ctx.restore();
}

function drawArrowButton(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.lineTo(15, 0);
  ctx.lineTo(-12, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawEndScreen(title, subtitle, color) {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = color;
  ctx.font = 'bold 48px Courier New';
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 25);

  ctx.fillStyle = '#cccccc';
  ctx.font = '18px Courier New';
  ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 30);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (game.state === 'LOADING') {
    ctx.fillStyle = '#fff';
    ctx.font = '20px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(`Carregando texturas... (${AssetManager.loaded}/${AssetManager.total})`, canvas.width / 2, canvas.height / 2);
    return;
  }

  drawCameraView();
  game.flashlight.render(ctx, game.mouseX, game.mouseY, game.elapsedTime);
  drawHUD();

  if (game.state === 'GAMEOVER') {
    drawEndScreen('VOCÊ FOI PEGO', 'Clique ou pressione Espaço para tentar novamente', '#ff3b3b');
  } else if (game.state === 'WIN') {
    drawEndScreen('06:00 AM — SOBREVIVEU', 'Você passou a noite. Clique para jogar de novo', '#7dff9b');
  }
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

// Inicia carregamento assíncrono antes de liberar o jogo
AssetManager.loadAll(() => {
  resetGame();
  requestAnimationFrame(gameLoop);
});