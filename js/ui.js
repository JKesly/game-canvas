const UIRenderer = {
  drawLoading(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '40px Courier New';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Carregando... (${AssetManager.loaded}/${AssetManager.total})`, width / 2, height / 2);
    ctx.restore();
  },

  drawMenu(ctx, width, height, elapsedTime) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Título principal usando strokeText + fillText
    ctx.font = 'bold 152px Courier New';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ff3b3b';
    ctx.strokeText('AL.MIMIR', width / 2, height * 0.34);

    ctx.fillStyle = '#f2f2f2';
    ctx.fillText('AL.MIMIR', width / 2, height * 0.34);

    // Subtítulo
    ctx.font = 'italic 36px Courier New';
    ctx.fillStyle = '#bbbbbb';
    ctx.fillText('tente sobreviver na cama até as 06:00 AM', width / 2, height * 0.46);

    // Botão pulsante
    const pulse = 0.65 + Math.sin(elapsedTime * 4) * 0.35;
    ctx.font = 'bold 44px Courier New';
    ctx.fillStyle = `rgba(242, 209, 107, ${pulse})`;
    ctx.fillText('[ CLIQUE OU PRESSIONE ESPAÇO PARA DORMIR ]', width / 2, height * 0.63);

    // Instruções na base
    ctx.font = '26px Courier New';
    ctx.fillStyle = '#888888';
    ctx.fillText('CONTROLES: [A / D] ou Setas: Olhar pros lados  |  [F / Clique]: Lanterna  |  [Mouse]: Mirar', width / 2, height * 0.86);

    ctx.restore();
  },

  drawHUD(ctx, width, height, gameHour, flashlight, currentWallIndex) {
    ctx.save();

    // Botão discreto de Pause (canto superior esquerdo)
    ctx.fillStyle = 'rgba(224, 224, 224, 0.65)';
    ctx.font = 'bold 28px Courier New';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('[ESC / P] PAUSAR', 48, 40);

    // Relógio (canto superior direito)
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 48px Courier New';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    const displayHour = gameHour === 0 ? '12:00 AM' : `0${gameHour}:00 AM`;
    ctx.fillText(displayHour, width - 48, 40);

    // Barra de energia/aquecimento da lanterna
    const barX = 48;
    const barY = height - 68;
    const barW = 360;
    const barH = 28;

    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 4;
    ctx.strokeRect(barX, barY, barW, barH);

    if (flashlight.isOverheated) {
      ctx.fillStyle = '#ff3b3b';
      const progress = 1 - flashlight.cooldownTimer / flashlight.cooldownDuration;
      ctx.fillRect(barX, barY, barW * progress, barH);

      ctx.font = 'bold 28px Courier New';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`SUPERAQUECIDA (${flashlight.cooldownTimer.toFixed(1)}s)`, barX, barY - 12);
    } else {
      const isWeak = flashlight.isLowBattery();
      const batteryColor = isWeak ? '#a855f7' : '#f2d16b';

      ctx.fillStyle = batteryColor;
      ctx.fillRect(barX, barY, barW * (flashlight.charge / 100), barH);

      ctx.fillStyle = isWeak ? '#c084fc' : '#cccccc';
      ctx.font = 'bold 28px Courier New';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        isWeak ? 'LUZ FRACA — DESLIGUE! [F ou Clique]' : 'LANTERNA [F ou Clique]',
        barX,
        barY - 12
      );
    }

    // Setas de navegação
    if (currentWallIndex > 0) this._drawArrowButton(ctx, 90, height / 2, Math.PI);
    if (currentWallIndex < GAME_CONFIG.walls.length - 1) this._drawArrowButton(ctx, width - 90, height / 2, 0);

    ctx.restore();
  },

  _drawArrowButton(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(-24, -40);
    ctx.lineTo(30, 0);
    ctx.lineTo(-24, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  },

  drawPause(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#f2d16b';
    ctx.font = 'bold 96px Courier New';
    ctx.fillText('JOGO PAUSADO', width / 2, height * 0.38);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px Courier New';
    ctx.fillText('[ESC / P / CLIQUE] Continuar', width / 2, height * 0.54);

    ctx.fillStyle = '#aaaaaa';
    ctx.font = '30px Courier New';
    ctx.fillText('[M] Voltar ao Menu Principal', width / 2, height * 0.63);

    ctx.restore();
  },

  drawEndScreen(ctx, width, height, title, subtitle, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = color;
    ctx.font = 'bold 96px Courier New';
    ctx.fillText(title, width / 2, height / 2 - 50);

    ctx.fillStyle = '#cccccc';
    ctx.font = '36px Courier New';
    ctx.fillText(subtitle, width / 2, height / 2 + 60);
    ctx.restore();
  }
};