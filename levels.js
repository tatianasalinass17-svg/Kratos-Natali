// Level Definitions for Furia del Olimpo (3 Levels + Bosses)
const LEVELS = [
  {
    id: 1,
    name: 'NIVEL 1: LAS RUINAS',
    theme: 'ruins',
    width: 3400,
    groundY: 460,
    bgTop: '#2b1726',
    bgBottom: '#6e3226',
    platformColor: '#5d534a',
    platformTop: '#8d7b68',
    spawnX: 90,
    spawnY: 400,
    bossTriggerX: 2580,
    bossType: 'hydra',
    bossName: 'HIDRA DE TRES CABEZAS',
    platforms: [
      { x: 0, y: 460, w: 3400, h: 90 },
      { x: 320, y: 360, w: 170, h: 20 },
      { x: 560, y: 280, w: 160, h: 20 },
      { x: 820, y: 350, w: 180, h: 20 },
      { x: 1080, y: 260, w: 170, h: 20 }, // Cuchilla del Destino chest platform
      { x: 1380, y: 360, w: 200, h: 20 },
      { x: 1720, y: 330, w: 180, h: 20 },
      { x: 2060, y: 360, w: 170, h: 20 },
      { x: 2740, y: 350, w: 150, h: 20 }  // Boss arena platform
    ],
    traps: [],
    chests: [
      { x: 640, y: 280, type: 'orbs', amount: 30 },
      { x: 1165, y: 260, type: 'destiny', amount: 25 }, // Cuchilla del Destino!
      { x: 1810, y: 330, type: 'orbs', amount: 35 }
    ],
    altars: [
      { x: 1520, y: 460 }
    ],
    enemies: [
      { type: 'skeleton', x: 460, y: 420 },
      { type: 'skeleton', x: 680, y: 420 },
      { type: 'harpy', x: 760, y: 230 },
      { type: 'skeleton', x: 960, y: 420 },
      { type: 'harpy', x: 1180, y: 180 },
      { type: 'skeleton', x: 1320, y: 420 },
      { type: 'skeleton', x: 1680, y: 420 },
      { type: 'harpy', x: 1850, y: 220 },
      { type: 'skeleton', x: 2040, y: 420 },
      { type: 'skeleton', x: 2240, y: 420 },
      { type: 'harpy', x: 2350, y: 240 }
    ]
  },
  {
    id: 2,
    name: 'NIVEL 2: EL INFRAMUNDO',
    theme: 'underworld',
    width: 3600,
    groundY: 460,
    bgTop: '#110714',
    bgBottom: '#3c0d18',
    platformColor: '#2a1f2d',
    platformTop: '#5e3545',
    spawnX: 90,
    spawnY: 400,
    bossTriggerX: 2740,
    bossType: 'medusa',
    bossName: 'MEDUSA, REINA GORGONA',
    platforms: [
      { x: 0, y: 460, w: 3600, h: 90 },
      { x: 280, y: 365, w: 160, h: 20 },
      { x: 520, y: 285, w: 160, h: 20 },
      { x: 800, y: 360, w: 190, h: 20 },
      { x: 1120, y: 290, w: 170, h: 20 },
      { x: 1450, y: 360, w: 200, h: 20 },
      { x: 1790, y: 280, w: 160, h: 20 },
      { x: 2120, y: 360, w: 190, h: 20 },
      { x: 2900, y: 350, w: 150, h: 20 }
    ],
    traps: [
      { x: 420, y: 446, w: 90, h: 14, kind: 'spikes' },
      { x: 960, y: 446, w: 100, h: 14, kind: 'spikes' },
      { x: 1660, y: 446, w: 110, h: 14, kind: 'spikes' },
      { x: 2280, y: 446, w: 100, h: 14, kind: 'spikes' }
    ],
    chests: [
      { x: 600, y: 285, type: 'orbs', amount: 40 },
      { x: 1205, y: 290, type: 'destiny', amount: 30 }, // Fallback if missed in lvl 1
      { x: 1870, y: 280, type: 'orbs', amount: 45 }
    ],
    altars: [
      { x: 1550, y: 460 }
    ],
    enemies: [
      { type: 'guardian', x: 520, y: 420 },
      { type: 'skeleton', x: 740, y: 420 },
      { type: 'harpy', x: 880, y: 230 },
      { type: 'guardian', x: 1180, y: 420 },
      { type: 'guardian', x: 1420, y: 420 },
      { type: 'harpy', x: 1750, y: 200 },
      { type: 'guardian', x: 1980, y: 420 },
      { type: 'skeleton', x: 2180, y: 420 },
      { type: 'guardian', x: 2480, y: 420 },
      { type: 'harpy', x: 2560, y: 220 }
    ]
  },
  {
    id: 3,
    name: 'NIVEL 3: MONTE OLIMPO',
    theme: 'olympus',
    width: 3800,
    groundY: 460,
    bgTop: '#16284c',
    bgBottom: '#4e6f9c',
    platformColor: '#b0bec5',
    platformTop: '#ffd54f',
    spawnX: 90,
    spawnY: 400,
    bossTriggerX: 2880,
    bossType: 'olympus_guard',
    bossName: 'CAMPEÓN DEL OLIMPO',
    throneX: 3560,
    throneY: 460,
    platforms: [
      { x: 0, y: 460, w: 3800, h: 90 },
      { x: 300, y: 360, w: 180, h: 20 },
      { x: 580, y: 280, w: 170, h: 20 },
      { x: 880, y: 360, w: 180, h: 20 },
      { x: 1200, y: 280, w: 180, h: 20 },
      { x: 1520, y: 350, w: 190, h: 20 },
      { x: 1860, y: 270, w: 180, h: 20 },
      { x: 2220, y: 350, w: 200, h: 20 },
      { x: 3060, y: 345, w: 160, h: 20 }
    ],
    traps: [
      { x: 640, y: 446, w: 100, h: 14, kind: 'spikes' },
      { x: 1320, y: 446, w: 100, h: 14, kind: 'spikes' },
      { x: 2060, y: 446, w: 110, h: 14, kind: 'spikes' }
    ],
    chests: [
      { x: 660, y: 280, type: 'orbs', amount: 50 },
      { x: 1950, y: 270, type: 'orbs', amount: 60 }
    ],
    altars: [
      { x: 1615, y: 460 }
    ],
    enemies: [
      { type: 'elite', x: 480, y: 420 },
      { type: 'guardian', x: 780, y: 420 },
      { type: 'harpy', x: 920, y: 220 },
      { type: 'elite', x: 1140, y: 420 },
      { type: 'elite', x: 1460, y: 420 },
      { type: 'harpy', x: 1780, y: 200 },
      { type: 'guardian', x: 1980, y: 420 },
      { type: 'elite', x: 2260, y: 420 },
      { type: 'elite', x: 2500, y: 420 },
      { type: 'harpy', x: 2640, y: 210 }
    ]
  }
];
