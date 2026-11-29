const UIRenderer = {
  drawLoading(ctx, width, height) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Courier New';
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
    ctx.font = 'bold 76px Courier New';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ff3b3b';
    ctx.strokeText('AL.MIMIR', width / 2, height * 0.34);

    ctx.fillStyle = '#f2f2f2';
    ctx.fillText('AL.MIMIR', width / 2, height * 0.34);

    // Subtítulo
    ctx.font = 'italic 18px Courier New';
    ctx.fillStyle = '#bbbbbb';
    ctx.fillText('tente sobreviver na cama até as 06:00 AM', width / 2, height * 0.46);

    // Botão pulsante
    const pulse = 0.65 + Math.sin(elapsedTime * 4) * 0.35;
    ctx.font = 'bold 22px Courier New';
    ctx.fillStyle = `rgba(242, 209, 107, ${pulse})`;
    ctx.fillText('[ CLIQUE OU PRESSIONE ESPAÇO PARA DORMIR ]', width / 2, height * 0.63);

    // Instruções na base
    ctx.font = '14px Courier New';
    ctx.fillStyle = '#888888';
    ctx.fillText('CONTROLES: [A / D] ou Setas: Olhar pros lados  |  [F / Clique]: Lanterna  |  [Mouse]: Mirar', width / 2, height * 0.86);

    ctx.restore();
  },

  drawHUD(ctx, width, height, gameHour, flashlight, currentWallIndex, isMonsterActive) {
    ctx.save();

    // Relógio
    ctx.fillStyle = '#e0e0e0';
    ctx.font = 'bold 24px Courier New';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    const displayHour = gameHour === 0 ? '12:00 AM' : `0${gameHour}:00 AM`;
    ctx.fillText(displayHour, width - 24, 20);

    // Barra de energia/aquecimento da lanterna
    const barX = 24;
    const barY = height - 34;
    const barW = 180;
    const barH = 14;

    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);

    if (flashlight.isOverheated) {
      ctx.fillStyle = '#ff3b3b';
      const progress = 1 - flashlight.cooldownTimer / flashlight.cooldownDuration;
      ctx.fillRect(barX, barY, barW * progress, barH);

      ctx.font = 'bold 14px Courier New';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`SUPERAQUECIDA (${flashlight.cooldownTimer.toFixed(1)}s)`, barX, barY - 6);
    } else {
      ctx.fillStyle = flashlight.charge > 25 ? '#f2d16b' : '#ff6b3b';
      ctx.fillRect(barX, barY, barW * (flashlight.charge / 100), barH);

      ctx.fillStyle = '#cccccc';
      ctx.font = 'bold 14px Courier New';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText('LANTERNA [F ou Clique]', barX, barY - 6);
    }

    // Aviso provisório de áudio (remover quando integrar os MP3s)
    if (isMonsterActive) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
      ctx.font = 'italic 15px Courier New';
      ctx.fillText('* você ouve um barulho no quarto... *', width / 2, 22);
    }

    // Setas de navegação
    if (currentWallIndex > 0) this._drawArrowButton(ctx, 45, height / 2, Math.PI);
    if (currentWallIndex < GAME_CONFIG.walls.length - 1) this._drawArrowButton(ctx, width - 45, height / 2, 0);

    ctx.restore();
  },

  _drawArrowButton(ctx, x, y, angle) {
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
  },

  drawEndScreen(ctx, width, height, title, subtitle, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = color;
    ctx.font = 'bold 48px Courier New';
    ctx.fillText(title, width / 2, height / 2 - 25);

    ctx.fillStyle = '#cccccc';
    ctx.font = '18px Courier New';
    ctx.fillText(subtitle, width / 2, height / 2 + 30);
    ctx.restore();
  }
};