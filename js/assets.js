const AssetManager = {
  images: {},
  total: 0,
  loaded: 0,

  // Placeholder de FUNDO (parede + vão da porta/janela)
  _createBgPlaceholder(width, height, bgColor, label) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');

    tCtx.fillStyle = bgColor;
    tCtx.fillRect(0, 0, width, height);

    // Vão escuro no fundo (onde o monstro pode aparecer)
    tCtx.fillStyle = '#09090d';
    tCtx.fillRect(width * 0.25, height * 0.15, width * 0.5, height * 0.75);

    tCtx.fillStyle = '#777';
    tCtx.font = 'bold 20px Courier New';
    tCtx.textAlign = 'center';
    tCtx.fillText(label, width / 2, height * 0.09);

    return temp.toDataURL();
  },

  // Placeholder de PRIMEIRO PLANO (móveis/molduras na frente do monstro)
  _createFgPlaceholder(width, height, propColor, side) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');

    tCtx.fillStyle = propColor;
    tCtx.strokeStyle = '#3a3a45';
    tCtx.lineWidth = 3;

    if (side === 'left') {
      // Batente da porta e cômoda na frente
      tCtx.fillRect(width * 0.22, height * 0.12, 55, height * 0.88);
      tCtx.fillRect(width * 0.52, height * 0.58, 220, height * 0.42);
      tCtx.strokeRect(width * 0.52, height * 0.58, 220, height * 0.42);
    } else if (side === 'center') {
      // Peseira da cama e cortinas laterais
      tCtx.fillRect(width * 0.22, height * 0.12, 70, height * 0.78);
      tCtx.fillRect(width * 0.71, height * 0.12, 70, height * 0.78);
      tCtx.fillRect(width * 0.18, height * 0.76, width * 0.64, height * 0.24);
    } else {
      // Porta semiaberta do guarda-roupa
      tCtx.fillRect(width * 0.35, height * 0.14, 160, height * 0.86);
      tCtx.strokeRect(width * 0.35, height * 0.14, 160, height * 0.86);
    }

    return temp.toDataURL();
  },

  _createMonsterPlaceholder(isJumpscare) {
    const w = isJumpscare ? 600 : 220;
    const h = isJumpscare ? 540 : 340;
    const temp = document.createElement('canvas');
    temp.width = w;
    temp.height = h;
    const tCtx = temp.getContext('2d');

    tCtx.fillStyle = '#0c0c10';
    tCtx.beginPath();
    tCtx.ellipse(w / 2, h * 0.35, w * 0.28, h * 0.24, 0, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.fillRect(w * 0.2, h * 0.5, w * 0.6, h * 0.5);

    // Olhos
    tCtx.fillStyle = isJumpscare ? '#ff0000' : '#ff3838';
    tCtx.beginPath();
    tCtx.arc(w * 0.41, h * 0.33, isJumpscare ? 24 : 8, 0, Math.PI * 2);
    tCtx.arc(w * 0.59, h * 0.33, isJumpscare ? 24 : 8, 0, Math.PI * 2);
    tCtx.fill();

    if (isJumpscare) {
      // Boca aberta no jumpscare
      tCtx.fillStyle = '#5a0000';
      tCtx.beginPath();
      tCtx.ellipse(w / 2, h * 0.48, w * 0.14, h * 0.11, 0, 0, Math.PI * 2);
      tCtx.fill();
    }

    return temp.toDataURL();
  },

  loadAll(onComplete) {
    // Quando tiverem os PNGs finais, basta trocar pelos caminhos em 'assets/...'
    const sources = {
      left_bg: this._createBgPlaceholder(960, 540, '#1c1926', 'ESQUERDA (PORTA)'),
      left_fg: this._createFgPlaceholder(960, 540, '#14111c', 'left'),

      center_bg: this._createBgPlaceholder(960, 540, '#182026', 'FRENTE (JANELA)'),
      center_fg: this._createFgPlaceholder(960, 540, '#10161b', 'center'),

      right_bg: this._createBgPlaceholder(960, 540, '#241c19', 'DIREITA (ARMÁRIO)'),
      right_fg: this._createFgPlaceholder(960, 540, '#191310', 'right'),

      monster_peek: this._createMonsterPlaceholder(false),
      monster_jumpscare: this._createMonsterPlaceholder(true)
    };

    const keys = Object.keys(sources);
    this.total = keys.length;

    keys.forEach((key) => {
      const img = new Image();
      img.onload = () => {
        this.loaded++;
        if (this.loaded === this.total) {
          onComplete();
        }
      };
      img.src = sources[key];
      this.images[key] = img;
    });
  }
};