class FlashlightSystem {
  constructor(width, height) {
    this.darkCanvas = document.createElement('canvas');
    this.darkCanvas.width = width;
    this.darkCanvas.height = height;
    this.darkCtx = this.darkCanvas.getContext('2d');

    this.isOn = false;
    this.charge = 100;               // 0 a 100%
    this.lowBatteryThreshold = 30;   // Abaixo de 30%, a luz enfraquece automaticamente e fica violeta
    this.drainRate = 16;             // Dura ~6.25 segundos seguidos ligada
    this.lowBatteryDrainRate = 11;   // Gasta um pouco menos quando já está fraca
    this.rechargeRate = 22;          // Recarrega quando desligada
    this.isOverheated = false;       // Trava de cooldown se zerar
    this.cooldownTimer = 0;
    this.cooldownDuration = 3.0;     // Segundos bloqueada ao zerar
    this.radius = 300;
  }

  // Verdadeiro quando a lanterna está ligada e a carga está abaixo do limiar
  isLowBattery() {
    return this.charge < this.lowBatteryThreshold;
  }

  // Poder/dano da luz no monstro: 1.0 normal | 0.45 fraca | 0 desligada
  getLightPower() {
    if (!this.isOn) return 0;
    return this.isLowBattery() ? 0.45 : 1.0;
  }

  // Raio efetivo considerando bateria fraca e pisca de alerta crítico (< 15%)
  getEffectiveRadius(time) {
    const isWeak = this.isLowBattery();
    const weakFactor = isWeak ? 0.78 : 1.0;
    const criticalFlicker = this.charge < 15 && Math.random() < 0.3 ? 0.65 : 1.0;
    const weakPulse = isWeak ? 0.95 + Math.sin(time * 14) * 0.05 : 1.0;
    return this.radius * weakFactor * criticalFlicker * weakPulse;
  }

  update(dt) {
    if (this.isOverheated) {
      this.isOn = false;
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        this.isOverheated = false;
        this.charge = 35;
      }
      return;
    }

    if (this.isOn) {
      const currentDrain = this.isLowBattery() ? this.lowBatteryDrainRate : this.drainRate;
      this.charge -= dt * currentDrain;

      if (this.charge <= 0) {
        this.charge = 0;
        this.isOn = false;
        this.isOverheated = true;
        this.cooldownTimer = this.cooldownDuration;
      }
    } else {
      this.charge = Math.min(100, this.charge + dt * this.rechargeRate);
    }
  }

  toggle() {
    if (this.isOverheated) return;
    if (!this.isOn && this.charge < 10) return;
    this.isOn = !this.isOn;
    SoundManager.play('flashlight');
  }

  render(mainCtx, mouseX, mouseY, time) {
    const w = this.darkCanvas.width;
    const h = this.darkCanvas.height;
    const dCtx = this.darkCtx;
    const isWeak = this.isLowBattery();

    dCtx.save();
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.fillStyle = 'rgba(3, 4, 8, 0.96)';
    dCtx.fillRect(0, 0, w, h);

    if (this.isOn) {
      const jitterX = Math.sin(time * 7) * (isWeak ? 4.5 : 2.5);
      const jitterY = Math.cos(time * 5.5) * (isWeak ? 4.5 : 2.5);
      const lx = mouseX + jitterX;
      const ly = mouseY + jitterY;

      const currentRadius = this.getEffectiveRadius(time);
      // Recorte mais fraco/difuso quando a bateria está baixa
      const centerAlpha = isWeak ? 0.52 : 1.0;
      const midAlpha = isWeak ? 0.25 : 0.85;

      dCtx.globalCompositeOperation = 'destination-out';
      const gradient = dCtx.createRadialGradient(lx, ly, currentRadius * 0.15, lx, ly, currentRadius);
      gradient.addColorStop(0, `rgba(0, 0, 0, ${centerAlpha})`);
      gradient.addColorStop(0.65, `rgba(0, 0, 0, ${midAlpha})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      dCtx.fillStyle = gradient;
      dCtx.beginPath();
      dCtx.arc(lx, ly, currentRadius, 0, Math.PI * 2);
      dCtx.fill();
    }
    dCtx.restore(); // restaura o estado do darkCtx antes de desenhar no mainCtx

    mainCtx.drawImage(this.darkCanvas, 0, 0);

    if (this.isOn) {
      const currentRadius = this.getEffectiveRadius(time);

      mainCtx.save();
      mainCtx.globalCompositeOperation = 'lighter';

      // Violeta fraco quando abaixo do limiar; tom quente normal acima
      const glowColor = isWeak ? '168, 85, 247' : '255, 235, 180';
      const glowAlpha = isWeak ? 0.16 : 0.14;

      const glow = mainCtx.createRadialGradient(mouseX, mouseY, 10, mouseX, mouseY, currentRadius * 0.85);
      glow.addColorStop(0, `rgba(${glowColor}, ${glowAlpha})`);
      glow.addColorStop(1, `rgba(${glowColor}, 0)`);

      mainCtx.fillStyle = glow;
      mainCtx.beginPath();
      mainCtx.arc(mouseX, mouseY, currentRadius * 0.85, 0, Math.PI * 2);
      mainCtx.fill();
      mainCtx.restore(); // garante que 'lighter' não afete HUD nem próximas frames
    }
  }
}