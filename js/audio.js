const SoundManager = {
  sounds: {},
  isMuted: false,

  init() {
    const files = {
      ambient: { src: 'assets/audio/ambient.mp3', loop: true, volume: 0.25 },
      flashlight: { src: 'assets/audio/flashlight.wav', loop: false, volume: 0.6 },
      turn: { src: 'assets/audio/turn.mp3', loop: false, volume: 0.45 },
      // Número livre de áudios a adicionar na lista abaixo para variar os barulhos do monstro
      noise: {
        srcs: [
          'assets/audio/noise1.wav',
          'assets/audio/noise2.mp3',
          'assets/audio/noise3.mp3'
        ],
        loop: false,
        volume: 0.85
      },
      jumpscare: { src: 'assets/audio/jumpscare.wav', loop: false, volume: 1.0 }
    };

    Object.keys(files).forEach((key) => {
      const cfg = files[key];

      if (Array.isArray(cfg.srcs)) {
        this.sounds[key] = cfg.srcs.map((path) => this._createAudio(path, cfg.loop, cfg.volume));
      } else {
        this.sounds[key] = this._createAudio(cfg.src, cfg.loop, cfg.volume);
      }
    });
  },

  _createAudio(src, loop, volume) {
    const audio = new Audio(src);
    audio.loop = loop;
    audio.volume = volume;
    audio.preload = 'auto';
    return audio;
  },

  play(key) {
    if (this.isMuted) return;
    const entry = this.sounds[key];
    if (!entry) return;

    // Se for uma lista de sons, sorteia um aleatoriamente
    const sound = Array.isArray(entry)
      ? entry[Math.floor(Math.random() * entry.length)]
      : entry;

    if (!sound) return;

    if (!sound.loop) {
      sound.currentTime = 0;
    }

    sound.play().catch((err) => {
      console.warn(`Falha ao tocar "${key}" (${sound.src}):`, err.message);
    });
  },

  stop(key) {
    const entry = this.sounds[key];
    if (!entry) return;

    const list = Array.isArray(entry) ? entry : [entry];
    list.forEach((sound) => {
      sound.pause();
      sound.currentTime = 0;
    });
  },

  stopAll() {
    Object.keys(this.sounds).forEach((key) => this.stop(key));
  },

  pauseAll() {
    Object.keys(this.sounds).forEach((key) => {
      const entry = this.sounds[key];
      const list = Array.isArray(entry) ? entry : [entry];
      list.forEach((sound) => {
        if (!sound.paused) {
          sound.dataset.wasPlaying = 'true';
          sound.pause();
        }
      });
    });
  },

  resumeAll() {
    if (this.isMuted) return;
    Object.keys(this.sounds).forEach((key) => {
      const entry = this.sounds[key];
      const list = Array.isArray(entry) ? entry : [entry];
      list.forEach((sound) => {
        if (sound.dataset.wasPlaying === 'true') {
          delete sound.dataset.wasPlaying;
          sound.play().catch(() => {});
        }
      });
    });
  }
  
};