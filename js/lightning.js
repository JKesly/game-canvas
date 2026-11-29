class FlashlightSystem {
  constructor(width, height) {
    // Canvas auxiliar em memória para compor a máscara de escuridão
    this.darkCanvas = document.createElement('canvas');
    this.darkCanvas.width = width;
    this.darkCanvas.height = height;
    this.darkCtx = this.darkCanvas.getContext('2d');

    this.isOn = true;
    this.battery = 100;
    this.radius = 165;
  }

  update(dt) {
    if (this.isOn && this.battery > 0) {
      this.battery = Math.max(0, this.battery - dt * 3.2); // Drena bateria aos poucos
      if (this.battery === 0) {
        this.isOn = false;
      }
    }
  }

  toggle() {
    if (this.battery > 0) {
      this.isOn = !this.isOn;
    }
  }

  render(mainCtx, mouseX, mouseY, time) {
    const w = this.darkCanvas.width;
    const h = this.darkCanvas.height;
    const dCtx = this.darkCtx;

    dCtx.save();
    // 1. Preenche todo o canvas auxiliar com escuridão quase total
    dCtx.globalCompositeOperation = 'source-over';
    dCtx.fillStyle = 'rgba(3, 4, 8, 0.96)';
    dCtx.fillRect(0, 0, w, h);

    if (this.isOn && this.battery > 0) {
      // Leve tremor orgânico da mão segurando a lanterna
      const jitterX = Math.sin(time * 7) * 2.5;
      const jitterY = Math.cos(time * 5.5) * 2.5;
      const lx = mouseX + jitterX;
      const ly = mouseY + jitterY;

      // Oscilação se a bateria estiver acabando (< 20%)
      const flicker = this.battery < 20 && Math.random() < 0.15 ? 0.5 : 1;
      const currentRadius = this.radius * flicker;

      // 2. Muda o modo de composição para "recortar" a escuridão suavemente
      dCtx.globalCompositeOperation = 'destination-out';

      const gradient = dCtx.createRadialGradient(lx, ly, currentRadius * 0.15, lx, ly, currentRadius);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');     // Centro: 100% transparente (revela o fundo)
      gradient.addColorStop(0.65, 'rgba(0, 0, 0, 0.85)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');     // Borda: mantém escuridão total

      dCtx.fillStyle = gradient;
      dCtx.beginPath();
      dCtx.arc(lx, ly, currentRadius, 0, Math.PI * 2);
      dCtx.fill();
    }
    dCtx.restore();

    // 3. Desenha a camada de escuridão recortada sobre a cena principal
    mainCtx.drawImage(this.darkCanvas, 0, 0);

    // 4. Adiciona um leve tom amarelado da lâmpada no centro do feixe
    if (this.isOn && this.battery > 0) {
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