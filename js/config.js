const GAME_CONFIG = {
  // Tempo e duração da partida
  secondsPerHour: 12,          // 12s reais = 1h no jogo (72s para chegar às 06:00 AM)
  totalHoursToWin: 6,

  // Comportamento da câmera
  cameraTurnDuration: 0.16,    // Duração do giro rápido (motion blur) em segundos
  sideButtonWidth: 90,         // Largura da área clicável nas bordas laterais

  // Comportamento do monstro
  monsterAttackTime: 9.5,      // Segundos até o jumpscare se não for encontrado
  monsterExposureToFlee: 0.9,  // Segundos de luz direta para espantá-lo
  spawnCooldownMin: 2.5,
  spawnCooldownRange: 2.5,
  jumpscareDuration: 0.75,

  // Configuração das 3 paredes e pontos de espreita (x, y, escala, inclinação em radianos)
  walls: [
    {
      bg: 'left_bg',
      fg: 'left_fg',
      spots: [
        { x: 310, y: 240, scale: 0.72, angle: 0.26 },
        { x: 540, y: 340, scale: 0.62, angle: -0.22 },
        { x: 325, y: 390, scale: 0.85, angle: 0.15 }
      ]
    },
    {
      bg: 'center_bg',
      fg: 'center_fg',
      spots: [
        { x: 310, y: 260, scale: 0.68, angle: 0.24 },
        { x: 650, y: 270, scale: 0.68, angle: -0.24 },
        { x: 480, y: 410, scale: 0.80, angle: 0.05 }
      ]
    },
    {
      bg: 'right_bg',
      fg: 'right_fg',
      spots: [
        { x: 350, y: 250, scale: 0.75, angle: -0.25 },
        { x: 530, y: 290, scale: 0.70, angle: 0.22 },
        { x: 515, y: 415, scale: 0.88, angle: 0.12 }
      ]
    }
  ]
};