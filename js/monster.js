class MonsterController {
  constructor() {
    this.isActive = false;
    this.activeWall = 1;
    this.activeSpot = null;

    this.spawnCooldown = 3.5;
    this.attackTimer = 0;
    this.litTimer = 0;
    this.jumpscareTimer = 0;
  }

  reset() {
    this.isActive = false;
    this.activeSpot = null;
    this.spawnCooldown = 3.0;
    this.attackTimer = 0;
    this.litTimer = 0;
    this.jumpscareTimer = 0;
  }

  spawn() { //decide onde o monstro vai aparecer
    this.isActive = true;
    this.activeWall = Math.floor(Math.random() * GAME_CONFIG.walls.length);

    const spots = GAME_CONFIG.walls[this.activeWall].spots;
    this.activeSpot = spots[Math.floor(Math.random() * spots.length)];

    this.attackTimer = GAME_CONFIG.monsterAttackTime;
    this.litTimer = 0;

    SoundManager.play('noise');
  }

  retreat() {
    this.isActive = false;
    this.activeSpot = null;
    this.litTimer = 0;
    this.spawnCooldown = 3.5 + Math.random() * 4.5;
  }

  update(dt, currentWallIndex, isTransitioning, flashlight, mouseX, mouseY) {
    if (!this.isActive) {
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.spawn();
      }
      return null;
    }

    this.attackTimer -= dt;
    if (this.attackTimer <= 0) {
      this.jumpscareTimer = GAME_CONFIG.jumpscareDuration;
      SoundManager.stop('noise');
      SoundManager.play('jumpscare');
      return 'JUMPSCARE';
    }

    const monsterImg = AssetManager.images.monster_peek;
    const monsterHalfHeight = monsterImg.height * this.activeSpot.scale * 0.35;

    const targetX = this.activeSpot.x;
    const targetY = this.activeSpot.y - monsterHalfHeight * 0.4;

    const dist = Math.hypot(mouseX - targetX, mouseY - targetY);
    const effectiveRadius = flashlight.isLowBattery() ? flashlight.radius * 0.78 : flashlight.radius;
    const hitRadius = effectiveRadius * 0.8 + monsterHalfHeight;
    const lightPower = flashlight.getLightPower(); // 1.0 normal | 0.45 violeta fraca | 0 desligada

    if (
      lightPower > 0 &&
      !isTransitioning &&
      currentWallIndex === this.activeWall &&
      dist <= hitRadius
    ) {
      // Luz violeta fraca causa menos "dano" (monstro recua mais devagar)
      this.litTimer += dt * lightPower; // menos dano/repulsão quando a luz está fraca
      if (this.litTimer >= 0.7) {
        this.retreat();
      }
    } else {
      this.litTimer = Math.max(0, this.litTimer - dt * 1.5);
    }

    return null;
  }

  drawPeek(ctx, wallIndex) {
    if (!this.isActive || this.activeWall !== wallIndex || !this.activeSpot) return;

    const img = AssetManager.images.monster_peek;
    ctx.save();
    ctx.translate(this.activeSpot.x, this.activeSpot.y);
    ctx.rotate(this.activeSpot.angle);
    ctx.scale(this.activeSpot.scale, this.activeSpot.scale);

    // Recua suavemente conforme acumula luz
    const retreatOffsetY = (this.litTimer / 0.7) * 28;
    ctx.globalAlpha = 1 - (this.litTimer / 0.7) * 0.35;

    ctx.drawImage(img, -img.width / 2, -img.height / 2 + retreatOffsetY);
    ctx.restore();
  }

  drawJumpscare(ctx, width, height) {
    const img = AssetManager.images.monster_jumpscare;
    const shakeX = (Math.random() - 0.5) * 44;
    const shakeY = (Math.random() - 0.5) * 44;
    const zoom = 1.08 + Math.random() * 0.1;

    ctx.save();
    ctx.fillStyle = '#050000';
    ctx.fillRect(0, 0, width, height);

    ctx.translate(width / 2 + shakeX, height / 2 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, -width / 2, -height / 2, width, height);
    ctx.restore();
  }
}