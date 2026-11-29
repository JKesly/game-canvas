const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const game = {
  state: 'LOADING', // LOADING | MENU | PLAYING | JUMPSCARE | GAMEOVER | WIN
  currentWallIndex: 1,
  previousWallIndex: 1,

  isTransitioning: false,
  transitionProgress: 0,
  transitionDirection: 0,

  mouseX: canvas.width / 2,
  mouseY: canvas.height / 2,

  lastTime: 0,
  elapsedTime: 0,
  gameHour: 0,

  flashlight: new FlashlightSystem(canvas.width, canvas.height),
  monster: new MonsterController()
};

// --- EVENTOS DE ENTRADA ---
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  game.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
  game.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
});

canvas.addEventListener('mousedown', () => {
  if (game.state === 'MENU' || game.state === 'GAMEOVER' || game.state === 'WIN') {
    startNewGame();
    return;
  }
  if (game.state !== 'PLAYING') return;

  if (game.mouseX < GAME_CONFIG.sideButtonWidth && game.currentWallIndex > 0) {
    turnCamera(-1);
  } else if (game.mouseX > canvas.width - GAME_CONFIG.sideButtonWidth && game.currentWallIndex < GAME_CONFIG.walls.length - 1) {
    turnCamera(1);
  } else {
    game.flashlight.toggle();
  }
});

window.addEventListener('keydown', (e) => {
  if (game.state === 'MENU' || game.state === 'GAMEOVER' || game.state === 'WIN') {
    if (e.code === 'Space' || e.code === 'Enter') startNewGame();
    return;
  }
  if (game.state !== 'PLAYING') return;

  if ((e.code === 'KeyA' || e.code === 'ArrowLeft') && game.currentWallIndex > 0) {
    turnCamera(-1);
  }
  if ((e.code === 'KeyD' || e.code === 'ArrowRight') && game.currentWallIndex < GAME_CONFIG.walls.length - 1) {
    turnCamera(1);
  }
  if (e.code === 'KeyF' || e.code === 'Space') {
    game.flashlight.toggle();
  }
});

// --- CONTROLE DE ESTADO E CÂMERA ---
function turnCamera(dir) {
  if (game.isTransitioning) return;
  game.previousWallIndex = game.currentWallIndex;
  game.currentWallIndex += dir;
  game.transitionDirection = dir;
  game.transitionProgress = 0;
  game.isTransitioning = true;
}

function startNewGame() {
  game.state = 'PLAYING';
  game.currentWallIndex = 1;
  game.elapsedTime = 0;
  game.gameHour = 0;

  game.monster.reset();
  game.flashlight.charge = 100;
  game.flashlight.isOn = false;
  game.flashlight.isOverheated = false;
  game.flashlight.cooldownTimer = 0;
}

function update(dt) {
  if (game.state === 'MENU') {
    game.elapsedTime += dt;
    return;
  }

  if (game.state === 'JUMPSCARE') {
    game.monster.jumpscareTimer -= dt;
    if (game.monster.jumpscareTimer <= 0) {
      game.state = 'GAMEOVER';
    }
    return;
  }

  if (game.state !== 'PLAYING') return;

  game.elapsedTime += dt;
  game.gameHour = Math.floor(game.elapsedTime / GAME_CONFIG.secondsPerHour);
  if (game.gameHour >= GAME_CONFIG.totalHoursToWin) {
    game.state = 'WIN';
    return;
  }

  if (game.isTransitioning) {
    game.transitionProgress += dt / GAME_CONFIG.cameraTurnDuration;
    if (game.transitionProgress >= 1) {
      game.transitionProgress = 1;
      game.isTransitioning = false;
    }
  }

  game.flashlight.update(dt);

  const nextState = game.monster.update(
    dt,
    game.currentWallIndex,
    game.isTransitioning,
    game.flashlight,
    game.mouseX,
    game.mouseY
  );
  if (nextState) {
    game.state = nextState;
  }
}

// --- RENDERIZAÇÃO DA CENA ---
function drawRoomLayerStack(wallIndex) {
  const config = GAME_CONFIG.walls[wallIndex];
  ctx.drawImage(AssetManager.images[config.bg], 0, 0, canvas.width, canvas.height);
  game.monster.drawPeek(ctx, wallIndex);
  ctx.drawImage(AssetManager.images[config.fg], 0, 0, canvas.width, canvas.height);
}

function drawCameraView() {
  if (!game.isTransitioning) {
    drawRoomLayerStack(game.currentWallIndex);
    return;
  }

  const t = game.transitionProgress;
  const dir = game.transitionDirection;
  const offset = (1 - t) * canvas.width * 0.45 * dir;

  ctx.save();
  const stretch = 1 + Math.sin(t * Math.PI) * 0.14;
  ctx.translate(canvas.width / 2 + offset, canvas.height / 2);
  ctx.scale(stretch, 1);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);
  drawRoomLayerStack(game.currentWallIndex);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.4;
  ctx.translate(-t * canvas.width * 0.5 * dir, 0);
  drawRoomLayerStack(game.previousWallIndex);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (game.state === 'LOADING') {
    UIRenderer.drawLoading(ctx, canvas.width, canvas.height);
    return;
  }

  if (game.state === 'MENU') {
    drawRoomLayerStack(1);
    game.flashlight.isOn = true;
    game.flashlight.render(ctx, game.mouseX, game.mouseY, game.elapsedTime);
    UIRenderer.drawMenu(ctx, canvas.width, canvas.height, game.elapsedTime);
    return;
  }

  if (game.state === 'JUMPSCARE') {
    game.monster.drawJumpscare(ctx, canvas.width, canvas.height);
    return;
  }

  drawCameraView();
  game.flashlight.render(ctx, game.mouseX, game.mouseY, game.elapsedTime);
  UIRenderer.drawHUD(
    ctx,
    canvas.width,
    canvas.height,
    game.gameHour,
    game.flashlight,
    game.currentWallIndex,
    game.monster.isActive
  );

  if (game.state === 'GAMEOVER') {
    UIRenderer.drawEndScreen(ctx, canvas.width, canvas.height, 'VOCÊ FOI PEGO', 'Clique ou pressione Espaço para tentar novamente', '#ff3b3b');
  } else if (game.state === 'WIN') {
    UIRenderer.drawEndScreen(ctx, canvas.width, canvas.height, '06:00 AM — SOBREVIVEU', 'Você passou a noite. Clique para jogar de novo', '#7dff9b');
  }
}

function gameLoop(timestamp) {
  if (!game.lastTime) game.lastTime = timestamp;
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

AssetManager.loadAll(() => {
  game.state = 'MENU';
  requestAnimationFrame(gameLoop);
});