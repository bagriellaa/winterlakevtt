// constants.ts - Add these constants for immersive features

export const ATMOSPHERE_EFFECTS = {
  DAWN: {
    cssFilter: 'brightness(0.9) hue-rotate(-10deg)',
    ambientColor: '#ffb366',
    particleColor: '#ffccaa',
  },
  DAY: {
    cssFilter: 'brightness(1) hue-rotate(0deg)',
    ambientColor: '#ffffff',
    particleColor: '#ffff99',
  },
  DUSK: {
    cssFilter: 'brightness(0.85) hue-rotate(20deg)',
    ambientColor: '#ff9933',
    particleColor: '#ff6633',
  },
  NIGHT: {
    cssFilter: 'brightness(0.5) hue-rotate(180deg) saturate(0.8)',
    ambientColor: '#1a1a2e',
    particleColor: '#00ffff',
  },
} as const;

export const WEATHER_EFFECTS = {
  CLEAR: {
    particles: null,
    cssFilter: '',
    ambientSound: null,
  },
  RAIN: {
    particles: 'rain',
    cssFilter: 'brightness(0.8) saturate(1.1)',
    ambientSound: 'rain-loop',
  },
  SNOW: {
    particles: 'snow',
    cssFilter: 'brightness(0.7) saturate(0.7)',
    ambientSound: 'wind-loop',
  },
  FOG: {
    particles: 'fog',
    cssFilter: 'blur(2px) brightness(0.6)',
    ambientSound: 'eerie-ambience',
  },
  STORM: {
    particles: 'lightning',
    cssFilter: 'brightness(0.4) saturate(0.9)',
    ambientSound: 'storm-loop',
  },
} as const;

export const MINI_GAME_CATEGORIES = {
  PUZZLE: 'puzzle',
  GAME: 'game',
  INTERACTIVE: 'interactive',
  TOOL: 'tool',
} as const;

export const ASSET_TYPES = {
  MAP: 'map',
  IMAGE: 'image',
  MUSIC: 'music',
  SFX: 'sfx',
  DOCUMENT: 'document',
} as const;

export const BROWSER_SITES = [
  {
    id: 'cool-gamer',
    name: '🎮 CoolGamer.net',
    description: '✨ THE COOLEST GAMES ONLINE ✨',
    color: '#ff00ff',
    path: '/browser/cool-gamer',
  },
  {
    id: 'future-tech',
    name: '🚀 FUTURE TECH AI™',
    description: 'Chat with Our AI!!! TOTALLY REAL',
    color: '#00ffff',
    path: '/browser/future-tech',
  },
  {
    id: 'local-news',
    name: '📰 Local News',
    description: 'Latest News from Winterlake',
    color: '#ffff00',
    path: '/browser/local-news',
  },
  {
    id: 'arcade',
    name: '🎯 The Arcade',
    description: 'Play. Win. Repeat.',
    color: '#ff6600',
    path: '/browser/arcade',
  },
];
