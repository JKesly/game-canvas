const GAME_CONFIG = {
  // Tempo e duração da partida
  secondsPerHour: 12,          // 12s reais = 1h no jogo (72s para chegar às 06:00 AM)
  totalHoursToWin: 6,

  // Comportamento da câmera
  cameraTurnDuration: 0.16,    // Duração do giro rápido (motion blur) em segundos
  sideButtonWidth: 180,         // Largura da área clicável nas bordas laterais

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
        { x: 673, y: 363, scale: 0.35, angle: 0 },
        { x: 722, y: 417, scale: 0.55, angle: -0.55 },
        { x: 391, y: 456, scale: 0.6, angle: 0.05 },
        { x: 450, y: 677, scale: 0.65, angle: 0.5 },
        { x: 1040, y: 660, scale: 0.65, angle: 0.05 },
        { x: 1253, y: 421, scale: 0.65, angle: 0.45 },
        { x: 1621, y: 553, scale: 0.75, angle: 0 },
        { x: 103, y: 1031, scale: 1.25, angle: 0 },
        { x: 582, y: 1110, scale: 1.35, angle: 0 },
        { x: 1257, y: 750, scale: 0.75, angle: 0.55 },
        { x: 1408, y: 729, scale: 0.75, angle: -0.6 },
        { x: 1506, y: 577, scale: 0.75, angle: -0.1 },
        { x: 722, y: 614, scale: 0.55, angle: -0.45 },
        { x: 775, y: 241, scale: 0.55, angle: -0.45 }
      ]
    },
    {
      bg: 'center_bg',
      fg: 'center_fg',
      spots: [
        { x: 1475, y: 614, scale: 0.75, angle: -0.7 },
        { x: 306, y: 538, scale: 0.75, angle: 0 },
        { x: 682, y: 727, scale: 0.75, angle: 0.55 },
        { x: 938, y: 438, scale: 0.55, angle: 0 },
        { x: 938, y: 438, scale: 0.25, angle: 0 },
        { x: 1334, y: 706, scale: 0.75, angle: 0.5 },
        { x: 1334, y: 173, scale: 0.75, angle: 0.6 },
        { x: 1177, y: 151, scale: 0.75, angle: -0.3 },
        { x: 1556, y: 374, scale: 0.75, angle: 0 },
        { x: 1623, y: 525, scale: 0.75, angle: 0 },
        { x: 957, y: 911, scale: 1.2, angle: 0 },
        { x: 1613, y: 1130, scale: 1.45, angle: 0.25 }
      ]
    },
    {
      bg: 'right_bg',
      fg: 'right_fg',
      spots: [
        { x: 404, y: 195, scale: 0.75, angle: 0 },
        { x: 370, y: 450, scale: 0.75, angle: -0.2 },
        { x: 287, y: 855, scale: 0.75, angle: 0.5 },
        { x: 291, y: 224, scale: 0.85, angle: 0.5 },
        { x: 73, y: 89, scale: 0.85, angle: -0.2 },
        { x: 920, y: 500, scale: 0.55, angle: 0 },
        { x: 1001, y: 501, scale: 0.55, angle: 0 },
        { x: 1040, y: 472, scale: 0.35, angle: -0.5 },
        { x: 1266, y: 700, scale: 0.75, angle: 0.45 },
        { x: 1268, y: 220, scale: 0.75, angle: 0.45 },
        { x: 799, y: 258, scale: 0.75, angle: 0.45 },
        { x: 589, y: 601, scale: 0.75, angle: -0.7 },
        { x: 726, y: 58, scale: 0.75, angle: 0 },
        { x: 1111, y: 55, scale: 0.75, angle: 0 },
        { x: 1370, y: 657, scale: 0.75, angle: -0.45 },
        { x: 1383, y: 193, scale: 0.75, angle: -0.45 },
        { x: 1731, y: 412, scale: 0.75, angle: -0.55 },
        { x: 1731, y: 846, scale: 0.85, angle: -0.55 },
        { x: 1647, y: 799, scale: 0.85, angle: 0.85 },
        { x: 1664, y: 98, scale: 0.85, angle: 0.85 },
        { x: 1455, y: 1098, scale: 1.3, angle: -0.15 },
        { x: 1084, y: 1103, scale: 1.4, angle: -0.15 },
        { x: 621, y: 1266, scale: 1.4, angle: -0.65 }
      ]
    }
  ]
};