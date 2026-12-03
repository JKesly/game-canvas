const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const game = {
  state: 'LOADING', // LOADING | MENU | PLAYING | PAUSED | JUMPSCARE | GAMEOVER | WIN

  debugSpotMode: false, // Mude para true apenas se precisar recalibrar pontos do monstro
  debugScale: 0.75,
  debugAngle: 0,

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
  if (game.state === 'PAUSED') {
    togglePause();
    return;
  }

  if (game.state === 'MENU' || game.state === 'GAMEOVER' || game.state === 'WIN') {
    startNewGame();
    return;
  }

  if (game.state !== 'PLAYING') return;

  if (game.debugSpotMode) {
    const spotObj = {
      x: Math.round(game.mouseX),
      y: Math.round(game.mouseY),
      scale: game.debugScale,
      angle: game.debugAngle
    };
    const saved = JSON.parse(localStorage.getItem('almimir_spots') || '[[],[],[]]');
    saved[game.currentWallIndex].push(spotObj);
    localStorage.setItem('almimir_spots', JSON.stringify(saved));
    console.log(`Parede ${game.currentWallIndex} ->`, JSON.stringify(spotObj));
    return;
  }

  // Clique na área superior esquerda pausa o jogo
  if (game.mouseX < 360 && game.mouseY < 100) {
    togglePause();
    return;
  }

  if (game.mouseX < GAME_CONFIG.sideButtonWidth && game.currentWallIndex > 0) {
    turnCamera(-1);
  } else if (game.mouseX > canvas.width - GAME_CONFIG.sideButtonWidth && game.currentWallIndex < GAME_CONFIG.walls.length - 1) {
    turnCamera(1);
  } else {
    game.flashlight.toggle();
  }
});

window.addEventListener('keydown', (e) => {
  // Tecla P ou Esc alterna o pause durante a partida
  if ((e.code === 'Escape' || e.code === 'KeyP') && (game.state === 'PLAYING' || game.state === 'PAUSED')) {
    togglePause();
    return;
  }

  // Estando pausado, M volta para a tela inicial
  if (game.state === 'PAUSED') {
    if (e.code === 'KeyM') {
      SoundManager.stopAll();
      game.state = 'MENU';
    }
    return;
  }

  if (game.state === 'MENU' || game.state === 'GAMEOVER' || game.state === 'WIN') {
    if (e.code === 'Space' || e.code === 'Enter') startNewGame();
    return;
  }

  if (game.state !== 'PLAYING') return;

  if (game.debugSpotMode) {
    if (e.code === 'ArrowUp') game.debugScale = +(game.debugScale + 0.05).toFixed(2);
    if (e.code === 'ArrowDown') game.debugScale = Math.max(0.1, +(game.debugScale - 0.05).toFixed(2));
    if (e.code === 'KeyQ') game.debugAngle = +(game.debugAngle - 0.05).toFixed(2);
    if (e.code === 'KeyE') game.debugAngle = +(game.debugAngle + 0.05).toFixed(2);
  }

  if ((e.code === 'KeyA' || e.code === 'ArrowLeft') && game.currentWallIndex > 0) {
    turnCamera(-1);
  }
  if ((e.code === 'KeyD' || e.code === 'ArrowRight') && game.currentWallIndex < GAME_CONFIG.walls.length - 1) {
    turnCamera(1);
  }
  if (!game.debugSpotMode && (e.code === 'KeyF' || e.code === 'Space')) {
    game.flashlight.toggle();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state === 'PLAYING') {
    togglePause();
  }
});

// --- CONTROLE DE ESTADO E CÂMERA ---
function togglePause() {
  if (game.state === 'PLAYING') {
    game.state = 'PAUSED';
    SoundManager.pauseAll();
  } else if (game.state === 'PAUSED') {
    game.state = 'PLAYING';
    SoundManager.resumeAll();
  }
}

function turnCamera(dir) {
  if (game.isTransitioning) return;
  game.previousWallIndex = game.currentWallIndex;
  game.currentWallIndex += dir;
  game.transitionDirection = dir;
  game.transitionProgress = 0;
  game.isTransitioning = true;
  SoundManager.play('turn');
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

  SoundManager.stopAll();
  SoundManager.play('ambient');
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

  if (game.isTransitioning) {
    game.transitionProgress += dt / GAME_CONFIG.cameraTurnDuration;
    if (game.transitionProgress >= 1) {
      game.transitionProgress = 1;
      game.isTransitioning = false;
    }
  }

  if (game.debugSpotMode) return;

  game.elapsedTime += dt;
  game.gameHour = Math.floor(game.elapsedTime / GAME_CONFIG.secondsPerHour);
  if (game.gameHour >= GAME_CONFIG.totalHoursToWin) {
    SoundManager.stop('ambient');
    game.state = 'WIN';
    return;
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

  if (game.debugSpotMode) {
    const monsterImg = AssetManager.images.monster_peek;
    ctx.save();
    ctx.translate(game.mouseX, game.mouseY);
    ctx.rotate(game.debugAngle);
    ctx.scale(game.debugScale, game.debugScale);
    ctx.drawImage(monsterImg, -monsterImg.width / 2, -monsterImg.height / 2);
    ctx.restore();
  } else {
    game.monster.drawPeek(ctx, wallIndex);
  }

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

function drawDebugOverlay() {
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(28, 28, 1040, 140);

  ctx.fillStyle = '#00ff88';
  ctx.font = 'bold 26px Courier New';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `MODO CALIBRAÇÃO | X: ${Math.round(game.mouseX)} | Y: ${Math.round(game.mouseY)} | Scale: ${game.debugScale} | Angle: ${game.debugAngle}`,
    48,
    48
  );
  ctx.fillStyle = '#dddddd';
  ctx.font = '24px Courier New';
  ctx.fillText(
    '[A/D] Parede | [Cima/Baixo] Tamanho | [Q/E] Inclinar | [Clique] Salvar Spot',
    48,
    98
  );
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

  if (game.debugSpotMode) {
    drawDebugOverlay();
    return;
  }

  game.flashlight.render(ctx, game.mouseX, game.mouseY, game.elapsedTime);
  UIRenderer.drawHUD(
    ctx,
    canvas.width,
    canvas.height,
    game.gameHour,
    game.flashlight,
    game.currentWallIndex
  );

  if (game.state === 'PAUSED') {
    UIRenderer.drawPause(ctx, canvas.width, canvas.height);
  } else if (game.state === 'GAMEOVER') {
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

SoundManager.init();
AssetManager.loadAll(() => {
  game.state = 'MENU';
  requestAnimationFrame(gameLoop);
});