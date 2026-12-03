const GAME_CONFIG = {
  // Tempo e duração da partida
  secondsPerHour: 20,          // 20s reais = 1h no jogo (120s para chegar às 06:00 AM)
  totalHoursToWin: 6,

  // Comportamento da câmera
  cameraTurnDuration: 0.16,    // Duração do giro rápido (motion blur) em segundos
  sideButtonWidth: 180,         // Largura da área clicável nas bordas laterais

  // Comportamento do monstro
  monsterAttackTime: 12,      // Segundos até o jumpscare se não for encontrado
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
        {"x":1519,"y":581,"scale":0.55,"angle":0},
        {"x":1609,"y":599,"scale":0.65,"angle":0},
        {"x":1494,"y":427,"scale":0.75,"angle":0},
        {"x":1242,"y":501,"scale":0.65,"angle":0.3},
        {"x":1191,"y":592,"scale":0.65,"angle":0.8},
        {"x":412,"y":467,"scale":0.65,"angle":0},
        {"x":405,"y":602,"scale":0.65,"angle":0.4},
        {"x":655,"y":440,"scale":0.65,"angle":0},
        {"x":674,"y":436,"scale":0.45,"angle":0},
        {"x":732,"y":434,"scale":0.45,"angle":-0.2},
        {"x":783,"y":299,"scale":0.45,"angle":-0.2},
        {"x":678,"y":405,"scale":0.45,"angle":0.05},
        {"x":659,"y":399,"scale":0.25,"angle":0.05},
        {"x":670,"y":367,"scale":0.35,"angle":0.05},
        {"x":721,"y":365,"scale":0.35,"angle":0.05},
        {"x":685,"y":1073,"scale":1.3,"angle":0.05},
        {"x":1321,"y":1035,"scale":1.4,"angle":0.05}
      ]
    },
    {
      bg: 'center_bg',
      fg: 'center_fg',
      spots: [
        {"x":939,"y":438,"scale":0.75,"angle":0},
        {"x":939,"y":438,"scale":0.4,"angle":0},
        {"x":930,"y":447,"scale":0.25,"angle":0},
        {"x":1276,"y":497,"scale":0.7,"angle":0.4},
        {"x":1172,"y":299,"scale":0.7,"angle":-0.1},
        {"x":1571,"y":463,"scale":0.7,"angle":-0.05},
        {"x":1694,"y":498,"scale":0.7,"angle":0},
        {"x":318,"y":661,"scale":0.7,"angle":0},
        {"x":268,"y":476,"scale":0.7,"angle":0},
        {"x":930,"y":1050,"scale":1.3,"angle":0}
      ]
    },
    {
      bg: 'right_bg',
      fg: 'right_fg',
      spots: [
        {"x":984,"y":377,"scale":0.3,"angle":0},
        {"x":977,"y":404,"scale":0.3,"angle":0},
        {"x":1050,"y":423,"scale":0.45,"angle":-0.3},
        {"x":1091,"y":418,"scale":0.75,"angle":-0.3},
        {"x":467,"y":427,"scale":0.8,"angle":-0.05},
        {"x":435,"y":311,"scale":0.8,"angle":-0.05},
        {"x":52,"y":255,"scale":0.8,"angle":-0.05},
        {"x":170,"y":250,"scale":0.8,"angle":-0.05},
        {"x":237,"y":315,"scale":0.8,"angle":0.35},
        {"x":113,"y":838,"scale":0.8,"angle":1.05},
        {"x":574,"y":411,"scale":0.8,"angle":0.05},
        {"x":1249,"y":392,"scale":0.8,"angle":0.05},
        {"x":1360,"y":386,"scale":0.8,"angle":0.05},
        {"x":1697,"y":398,"scale":0.8,"angle":0.05},
        {"x":1673,"y":627,"scale":0.65,"angle":0.15},
        {"x":1297,"y":1065,"scale":1.15,"angle":0.15}
      ]
    }
  ]
};