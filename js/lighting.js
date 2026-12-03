class FlashlightSystem {
  constructor(width, height) {
    this.darkCanvas = document.createElement('canvas');
    this.darkCanvas.width = width;
    this.darkCanvas.height = height;
    this.darkCtx = this.darkCanvas.getContext('2d');

    this.isOn = false;
    this.charge = 100;           // 0 a 100%
    this.drainRate = 16;         // Dura ~6.25 segundos seguidos ligada
    this.rechargeRate = 22;      // Recarrega quando desligada
    this.isOverheated = false;   // Trava de cooldown se zerar
    this.cooldownTimer = 0;
    this.cooldownDuration = 3.0; // Segundos bloqueada ao zerar
    this.radius = 300;
  }

  update(dt) {
    // Se entrou em sobrecarga (cooldown forçado), espera o tempo acabar
    if (this.isOverheated) {
      this.isOn = false;
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        this.isOverheated = false;
        this.charge = 35; // Volta com carga mínima pronta para uso
      }
      return;
    }

    if (this.isOn) {
      this.charge -= dt * this.drainRate;
      if (this.charge <= 0) {
        this.charge = 0;
        this.isOn = false;
        this.isOverheated = true;
        this.cooldownTimer = this.cooldownDuration;
      }
    } else {
      // Recarrega lentamente enquanto está desligada
      this.charge = Math.min(100, this.charge + dt * this.rechargeRate);
    }
  }

  toggle() {
    if (this.isOverheated) return; // Bloqueado durante o cooldown
    if (!this.isOn && this.charge < 10) return; // Exige pelo menos 10% para ligar
    this.isOn = !this.isOn;
    SoundManager.play('flashlight');
  }

  render(mainCtx, mouseX, mouseY, time) {
    const w = this.darkCanvas.width;
    const h = this.darkCanvas.height;
    const dCtx = this.darkCtx;

    dCtx.save();
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.fillStyle = 'rgba(3, 4, 8, 0.96)';
    dCtx.fillRect(0, 0, w, h);

    if (this.isOn) {
      const jitterX = Math.sin(time * 7) * 2.5;
      const jitterY = Math.cos(time * 5.5) * 2.5;
      const lx = mouseX + jitterX;
      const ly = mouseY + jitterY;

      // Pisca avisando que está prestes a entrar em cooldown (< 25%)
      const flicker = this.charge < 25 && Math.random() < 0.25 ? 0.65 : 1;
      const currentRadius = this.radius * flicker;

      dCtx.globalCompositeOperation = 'destination-out';
      const gradient = dCtx.createRadialGradient(lx, ly, currentRadius * 0.15, lx, ly, currentRadius);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
      gradient.addColorStop(0.65, 'rgba(0, 0, 0, 0.85)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      dCtx.fillStyle = gradient;
      dCtx.beginPath();
      dCtx.arc(lx, ly, currentRadius, 0, Math.PI * 2);
      dCtx.fill();
    }
    dCtx.restore();

    mainCtx.drawImage(this.darkCanvas, 0, 0);

    if (this.isOn) {
      mainCtx.save();
      mainCtx.globalCompositeOperation = 'lighter';
      const warmGlow = mainCtx.createRadialGradient(mouseX, mouseY, 10, mouseX, mouseY, this.radius * 0.8);
      warmGlow.addColorStop(0, 'rgba(255, 235, 180, 0.14)');
      warmGlow.addColorStop(1, 'rgba(255, 235, 180, 0)');
      mainCtx.fillStyle = warmGlow;
      mainCtx.beginPath();
      mainCtx.arc(mouseX, mouseY, this.radius * 0.8, 0, Math.PI * 2);
      mainCtx.fill();
      mainCtx.restore();
    }
  }
}