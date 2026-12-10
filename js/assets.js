const AssetManager = {
  images: {},
  total: 0,
  loaded: 0,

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