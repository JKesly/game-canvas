class MonsterController {
  constructor() {
    this.reset();
  }

  reset() {
    this.wallIndex = -1;
    this.activeSpot = null;
    this.exposure = 0;
    this.attackTimer = 0;
    this.spawnCooldown = GAME_CONFIG.spawnCooldownMin;
    this.jumpscareTimer = 0;
  }

  get isActive() {
    return this.wallIndex !== -1;
  }

  spawn() {
    this.wallIndex = Math.floor(Math.random() * GAME_CONFIG.walls.length);
    const spots = GAME_CONFIG.walls[this.wallIndex].spots;
    this.activeSpot = spots[Math.floor(Math.random() * spots.length)];
    this.exposure = 0;
    this.attackTimer = GAME_CONFIG.monsterAttackTime;

    SoundManager.play('noise');
  }

  // Retorna 'JUMPSCARE' se o tempo esgotar, ou null caso contrário
  update(dt, currentWallIndex, isCameraTurning, flashlight, mouseX, mouseY) {
    if (!this.isActive) {
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.spawn();
      }
      return null;
    }

    this.attackTimer -= dt;

    const isLookingAtWall = !isCameraTurning && currentWallIndex === this.wallIndex;
    const distToSpot = Math.hypot(mouseX - this.activeSpot.x, mouseY - this.activeSpot.y);

    if (isLookingAtWall && flashlight.isOn && distToSpot < flashlight.radius * 0.9) {
      this.exposure += dt;
      if (this.exposure >= GAME_CONFIG.monsterExposureToFlee) {
        this.wallIndex = -1;
        this.activeSpot = null;
        this.spawnCooldown = GAME_CONFIG.spawnCooldownMin + Math.random() * GAME_CONFIG.spawnCooldownRange;
        return null;
      }
    }

    if (this.attackTimer <= 0) {
      this.jumpscareTimer = GAME_CONFIG.jumpscareDuration;
      SoundManager.stop('noise');
      SoundManager.play('jumpscare');
      return 'JUMPSCARE';
    }

    return null;
  }

  drawPeek(ctx, wallIndex) {
    if (this.wallIndex !== wallIndex || !this.activeSpot) return;

    const monsterImg = AssetManager.images.monster_peek;
    const spot = this.activeSpot;
    const recoilX = this.exposure > 0 ? (Math.random() - 0.5) * 8 : 0;

    ctx.save();
    ctx.translate(spot.x + recoilX, spot.y);
    ctx.rotate(spot.angle);
    ctx.scale(spot.scale, spot.scale);
    ctx.drawImage(monsterImg, -monsterImg.width / 2, -monsterImg.height / 2);
    ctx.restore();
  }

  drawJumpscare(ctx, canvasWidth, canvasHeight) {
    const img = AssetManager.images.monster_jumpscare;
    const shakeX = (Math.random() - 0.5) * 45;
    const shakeY = (Math.random() - 0.5) * 45;

    ctx.fillStyle = Math.random() > 0.5 ? '#1a0000' : '#000000';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.save();
    ctx.translate(canvasWidth / 2 + shakeX, canvasHeight / 2 + shakeY);
    ctx.scale(1.35, 1.35);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }
}