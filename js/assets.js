const AssetManager = {
  images: {},
  total: 0,
  loaded: 0,

  _createBgPlaceholder(width, height, bgColor, label) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');

    tCtx.fillStyle = bgColor;
    tCtx.fillRect(0, 0, width, height);

    tCtx.fillStyle = '#09090d';
    tCtx.fillRect(width * 0.25, height * 0.15, width * 0.5, height * 0.75);

    tCtx.fillStyle = '#777';
    tCtx.font = 'bold 20px Courier New';
    tCtx.textAlign = 'center';
    tCtx.fillText(label, width / 2, height * 0.09);

    return temp.toDataURL();
  },

  _createFgPlaceholder(width, height, propColor, side) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');

    tCtx.fillStyle = propColor;
    tCtx.strokeStyle = '#3a3a45';
    tCtx.lineWidth = 3;

    if (side === 'left') {
      tCtx.fillRect(width * 0.22, height * 0.12, 55, height * 0.88);
      tCtx.fillRect(width * 0.52, height * 0.58, 220, height * 0.42);
      tCtx.strokeRect(width * 0.52, height * 0.58, 220, height * 0.42);
    } else if (side === 'center') {
      tCtx.fillRect(width * 0.22, height * 0.12, 70, height * 0.78);
      tCtx.fillRect(width * 0.71, height * 0.12, 70, height * 0.78);
      tCtx.fillRect(width * 0.18, height * 0.76, width * 0.64, height * 0.24);
    } else {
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

    tCtx.fillStyle = isJumpscare ? '#ff0000' : '#ff3838';
    tCtx.beginPath();
    tCtx.arc(w * 0.41, h * 0.33, isJumpscare ? 24 : 8, 0, Math.PI * 2);
    tCtx.arc(w * 0.59, h * 0.33, isJumpscare ? 24 : 8, 0, Math.PI * 2);
    tCtx.fill();

    if (isJumpscare) {
      tCtx.fillStyle = '#5a0000';
      tCtx.beginPath();
      tCtx.ellipse(w / 2, h * 0.48, w * 0.14, h * 0.11, 0, 0, Math.PI * 2);
      tCtx.fill();
    }

    return temp.toDataURL();
  },

  loadAll(onComplete) {
    // Troquem pelos caminhos reais em 'assets/...' quando finalizarem as artes
    const sources = {
      left_bg: 'assets/left_bg.png',
      left_fg: 'assets/left_fg.png',

      center_bg: 'assets/center_bg.png',
      center_fg: 'assets/center_fg.png',

      right_bg: 'assets/right_bg.png',
      right_fg: 'assets/right_fg.png',

      monster_peek: 'assets/monster_peek.png',
      monster_jumpscare: 'assets/monster_jumpscare.png'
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