const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configuração das 3 paredes e seus pontos específicos de espreita (x, y, escala, inclinação em radianos)
const WALL_CONFIGS = [
  {
    bg: 'left_bg',
    fg: 'left_fg',
    spots: [
      { x: 310, y: 240, scale: 0.72, angle: 0.26 },  // Espiando inclinado pela fresta superior da porta
      { x: 540, y: 340, scale: 0.62, angle: -0.22 }, // Agachado atrás da cômoda
      { x: 325, y: 390, scale: 0.85, angle: 0.15 }   // Mais próximo na base da porta
    ]
  },
  {
    bg: 'center_bg',
    fg: 'center_fg',
    spots: [
      { x: 310, y: 260, scale: 0.68, angle: 0.24 },  // Espiando atrás da cortina esquerda
      { x: 650, y: 270, scale: 0.68, angle: -0.24 }, // Espiando atrás da cortina direita
      { x: 480, y: 410, scale: 0.80, angle: 0.05 }   // Subindo atrás da peseira da cama
    ]
  },
  {
    bg: 'right_bg',
    fg: 'right_fg',
    spots: [
      { x: 350, y: 250, scale: 0.75, angle: -0.25 }, // Espiando pela borda esquerda do armário
      { x: 530, y: 290, scale: 0.70, angle: 0.22 },  // Espiando pela borda direita do armário
      { x: 515, y: 415, scale: 0.88, angle: 0.12 }   // Rastejando no canto inferior direito
    ]
  }
];

const MONSTER_ATTACK_TIME = 9.5; // Tempo maior para o jogador procurar nas 3 paredes
const JUMPSCARE_DURATION = 0.75; // Duração do susto brusco

const game = {
  state: 'LOADING', // LOADING | PLAYING | JUMPSCARE | GAMEOVER | WIN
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

  // Estado do monstro
  monsterWall: -1,
  activeSpot: null, // Guarda o { x, y, scale, angle } sorteado
  monsterExposure: 0,
  monsterAttackTimer: 0,
  spawnCooldown: 3.0,
  jumpscareTimer: 0,

  flashlight: new FlashlightSystem(canvas.width, canvas.height)
};

// --- CONTROLES ---
canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  game.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
  game.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
});

canvas.addEventListener('mousedown', () => {
  if (game.state === 'GAMEOVER' || game.state === 'WIN') {
    resetGame();
    return;
  }
  if (game.state !== 'PLAYING') return;

  if (game.mouseX < 90 && game.currentWallIndex > 0) {
    turnCamera(-1);
  } else if (game.mouseX > canvas.width - 90 && game.currentWallIndex < 2) {
    turnCamera(1);
  } else {
    game.flashlight.toggle();
  }
});

window.addEventListener('keydown', (e) => {
  if (game.state === 'GAMEOVER' || game.state === 'WIN') {
    if (e.code === 'Space' || e.code === 'Enter') resetGame();
    return;
  }
  if (game.state !== 'PLAYING') return;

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
  game.activeSpot = null;
  game.monsterExposure = 0;
  game.monsterAttackTimer = 0;
  game.spawnCooldown = 2.5;

  game.flashlight.charge = 100;
  game.flashlight.isOn = false;
  game.flashlight.isOverheated = false;
  game.flashlight.cooldownTimer = 0;
}

function spawnMonster() {
  game.monsterWall = Math.floor(Math.random() * 3);
  const spots = WALL_CONFIGS[game.monsterWall].spots;
  game.activeSpot = spots[Math.floor(Math.random() * spots.length)];
  game.monsterExposure = 0;
  game.monsterAttackTimer = MONSTER_ATTACK_TIME;

  // AQUI VOCÊS DISPARAM O SOM DO BARULHO (ex: passos.play())
  // Sem panner estéreo, o jogador ouve o som e precisa procurar onde ele está!
}

// --- LÓGICA ---
function update(dt) {
  if (game.state === 'JUMPSCARE') {
    game.jumpscareTimer -= dt;
    if (game.jumpscareTimer <= 0) {
      game.state = 'GAMEOVER';
    }
    return;
  }

  if (game.state !== 'PLAYING') return;

  game.elapsedTime += dt;
  game.gameHour = Math.floor(game.elapsedTime / 12); // 72 segundos para sobreviver até 6 AM
  if (game.gameHour >= 6) {
    game.state = 'WIN';
    return;
  }

  if (game.isTransitioning) {
    game.transitionProgress += dt / 0.16;
    if (game.transitionProgress >= 1) {
      game.transitionProgress = 1;
      game.isTransitioning = false;
    }
  }

  game.flashlight.update(dt);

  if (game.monsterWall === -1) {
    game.spawnCooldown -= dt;
    if (game.spawnCooldown <= 0) {
      spawnMonster();
    }
  } else {
    game.monsterAttackTimer -= dt;

    // Verifica se o jogador está olhando para a parede certa e iluminando o ponto exato do monstro
    const isLookingAtMonster = !game.isTransitioning && game.currentWallIndex === game.monsterWall;
    const distToSpot = Math.hypot(game.mouseX - game.activeSpot.x, game.mouseY - game.activeSpot.y);

    if (isLookingAtMonster && game.flashlight.isOn && distToSpot < game.flashlight.radius * 0.9) {
      game.monsterExposure += dt;
      // Bastam 0.9s de luz direta para espantá-lo (já que o jogador teve que procurá-lo)
      if (game.monsterExposure >= 0.9) {
        game.monsterWall = -1;
        game.activeSpot = null;
        game.spawnCooldown = 2.5 + Math.random() * 2.5;
      }
    }

    if (game.monsterAttackTimer <= 0) {
      game.state = 'JUMPSCARE';
      game.jumpscareTimer = JUMPSCARE_DURATION;
      // AQUI VOCÊS DISPARAM O SOM ALTO DO JUMPSCARE (ex: grito.play())
    }
  }
}

// --- RENDERIZAÇÃO EM CAMADAS ---
function drawRoomAndMonster(wallIndex) {
  const config = WALL_CONFIGS[wallIndex];

  // CAMADA 1: Fundo da parede (porta/janela/armário aberto)
  ctx.drawImage(AssetManager.images[config.bg], 0, 0, canvas.width, canvas.height);

  // CAMADA 2: Monstro espiando (posicionado, escalonado e inclinado no spot sorteado)
  if (game.monsterWall === wallIndex && game.activeSpot) {
    const monsterImg = AssetManager.images.monster_peek;
    const spot = game.activeSpot;

    // Leve tremor quando a luz bate nele antes de fugir
    const recoilX = game.monsterExposure > 0 ? (Math.random() - 0.5) * 8 : 0;

    ctx.save();
    ctx.translate(spot.x + recoilX, spot.y);
    ctx.rotate(spot.angle);
    ctx.scale(spot.scale, spot.scale);
    ctx.drawImage(monsterImg, -monsterImg.width / 2, -monsterImg.height / 2);
    ctx.restore();
  }

  // CAMADA 3: Primeiro plano (móveis, cortinas, batentes na frente do monstro)
  ctx.drawImage(AssetManager.images[config.fg], 0, 0, canvas.width, canvas.height);
}

function drawCameraView() {
  if (!game.isTransitioning) {
    drawRoomAndMonster(game.currentWallIndex);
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
  drawRoomAndMonster(game.currentWallIndex);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = (1 - t) * 0.4;
  ctx.translate(-t * canvas.width * 0.5 * dir, 0);
  drawRoomAndMonster(game.previousWallIndex);
  ctx.restore();
}

function drawJumpscare() {
  const img = AssetManager.images.monster_jumpscare;
  const shakeX = (Math.random() - 0.5) * 45;
  const shakeY = (Math.random() - 0.5) * 45;

  // Fundo vermelho escuro piscante
  ctx.fillStyle = Math.random() > 0.5 ? '#1a0000' : '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2 + shakeX, canvas.height / 2 + shakeY);
  ctx.scale(1.35, 1.35);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
  ctx.restore();
}

function drawHUD() {
  ctx.save();

  // Relógio
  ctx.fillStyle = '#e0e0e0';
  ctx.font = 'bold 24px Courier New';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  const displayHour = game.gameHour === 0 ? '12:00 AM' : `0${game.gameHour}:00 AM`;
  ctx.fillText(displayHour, canvas.width - 24, 20);

  // Barra visual de energia/aquecimento da lanterna
  const barX = 24;
  const barY = canvas.height - 34;
  const barW = 180;
  const barH = 14;

  ctx.strokeStyle = '#666';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, barH);

  if (game.flashlight.isOverheated) {
    ctx.fillStyle = '#ff3b3b';
    const progress = 1 - game.flashlight.cooldownTimer / game.flashlight.cooldownDuration;
    ctx.fillRect(barX, barY, barW * progress, barH);

    ctx.font = 'bold 14px Courier New';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`SUPERAQUECIDA (${game.flashlight.cooldownTimer.toFixed(1)}s)`, barX, barY - 6);
  } else {
    ctx.fillStyle = game.flashlight.charge > 25 ? '#f2d16b' : '#ff6b3b';
    ctx.fillRect(barX, barY, barW * (game.flashlight.charge / 100), barH);

    ctx.fillStyle = '#ccc';
    ctx.font = 'bold 14px Courier New';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('LANTERNA [F ou Clique]', barX, barY - 6);
  }

  // Indicador provisório apenas de "SOM DETECTADO" (sem revelar o lado!)
  // Remova este bloco quando colocar os arquivos de áudio reais
  if (game.monsterWall !== -1) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
    ctx.font = 'italic 15px Courier New';
    ctx.fillText('* você ouve um barulho no quarto... *', canvas.width / 2, 22);
  }

  // Setas laterais
  if (game.currentWallIndex > 0) drawArrowButton(45, canvas.height / 2, Math.PI);
  if (game.currentWallIndex < 2) drawArrowButton(canvas.width - 45, canvas.height / 2, 0);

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
  ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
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
    ctx.fillText(`Carregando... (${AssetManager.loaded}/${AssetManager.total})`, canvas.width / 2, canvas.height / 2);
    return;
  }

  if (game.state === 'JUMPSCARE') {
    drawJumpscare();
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
  if (!game.lastTime) game.lastTime = timestamp;
  const dt = Math.min((timestamp - game.lastTime) / 1000, 0.1);
  game.lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

AssetManager.loadAll(() => {
  resetGame();
  requestAnimationFrame(gameLoop);
});