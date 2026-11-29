const AssetManager = {
  images: {},
  total: 0,
  loaded: 0,

  // Gera uma imagem placeholder via DataURL para o código rodar antes dos PNGs finais
  _createPlaceholderDataURL(width, height, bgColor, label, accentColor) {
    const temp = document.createElement('canvas');
    temp.width = width;
    temp.height = height;
    const tCtx = temp.getContext('2d');

    // Fundo da parede
    tCtx.fillStyle = bgColor;
    tCtx.fillRect(0, 0, width, height);

    // Moldura arquitetônica simples (porta/janela/armário)
    tCtx.fillStyle = accentColor;
    tCtx.fillRect(width * 0.35, height * 0.18, width * 0.3, height * 0.68);
    tCtx.strokeStyle = '#555';
    tCtx.lineWidth = 4;
    tCtx.strokeRect(width * 0.35, height * 0.18, width * 0.3, height * 0.68);

    // Texto identificador
    tCtx.fillStyle = '#aaa';
    tCtx.font = 'bold 22px Courier New';
    tCtx.textAlign = 'center';
    tCtx.fillText(label, width / 2, height * 0.12);

    return temp.toDataURL();
  },

  _createMonsterDataURL() {
    const temp = document.createElement('canvas');
    temp.width = 220;
    temp.height = 340;
    const tCtx = temp.getContext('2d');

    // Silhueta sombria
    tCtx.fillStyle = '#0d0d12';
    tCtx.beginPath();
    tCtx.ellipse(110, 95, 55, 65, 0, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.fillRect(45, 145, 130, 195);

    // Olhos brilhantes
    tCtx.fillStyle = '#ff2a2a';
    tCtx.beginPath();
    tCtx.arc(88, 90, 8, 0, Math.PI * 2);
    tCtx.arc(132, 90, 8, 0, Math.PI * 2);
    tCtx.fill();

    return temp.toDataURL();
  },

  loadAll(onComplete) {
    // Quando tiverem os PNGs prontos, basta trocar os valores abaixo por 'assets/parede_frente.png', etc.
    const sources = {
      wall_left: this._createPlaceholderDataURL(960, 540, '#1c1926', 'PAREDE ESQUERDA (PORTA)', '#110e18'),
      wall_center: this._createPlaceholderDataURL(960, 540, '#182026', 'PAREDE FRENTE (JANELA)', '#0e151a'),
      wall_right: this._createPlaceholderDataURL(960, 540, '#241c19', 'PAREDE DIREITA (ARMÁRIO)', '#17110e'),
      monster: this._createMonsterDataURL()
    };

    const keys = Object.keys(sources);
    this.total = keys.length;

    keys.forEach((key) => {
      const img = new Image();
      // Uso explícito de onload respeitando a assincronicidade exigida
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