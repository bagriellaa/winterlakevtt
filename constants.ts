
import { type GameState } from './types';
import { LOCATION_ASSETS } from './data/locationAssets';

interface LocationSeed {
  name: string;
  rumors?: string[];
  actions?: string[];
}

const LOCATION_SEEDS: LocationSeed[] = [
  { name: 'Polar Treats', actions: ['Pedir um milkshake', 'Conversar com os funcionários', 'Vasculhar pistas nas mesas'] },
  { name: 'Fuinha Lanches' },
  { name: 'Frost Gas & Service' },
  { name: 'CineLoop Video Rental' },
  { name: 'North Lights Café' },
  { name: 'Winterlake Pharmacy & General Store' },
  { name: 'Echo Records' },
  { name: 'Pixel Cave Arcade' },
  { name: 'North Mill Storage Co.' },
  { name: 'St. Bartholomew’s Church' },
  { name: 'Winterlake Post' },
  { name: 'Winterlake Pawn & Loans' },
  { name: 'Snow & Trail Supply' },
  { name: 'Winterlake Antiques' },
  { name: 'Jack’s Groceries' },
  { name: 'Welcome to Winterlake' },
  { name: 'Vista Panorâmica da Cidade' },
  { name: 'Rustyard (Ferro-Velho)' },
  { name: 'Winterlake Drive-In Theater' },
  { name: 'Black Frost MC' },
  { name: 'Winterlake High School' },
  { name: 'Hensley Clinical' },
  { name: 'Rusty’s Repairs' },
  { name: 'Winter Manor (Família Winterlake)' },
  { name: 'Langdon Manor' },
  { name: 'Winterlake Hall' },
  { name: 'Winterlake Cemetery' },
  { name: 'Winterlake Substation' },
  { name: 'Winterlake Mall' },
  { name: 'Winterlake Fire Department' },
  { name: 'Winterlake Lumber Co.' },
  { name: 'Winterlake Public Library' },
  { name: 'Winterlake Souvenir Shop' },
  { name: 'Winterlake Police Department / Sheriff’s Office' },
  { name: 'Winterlake Motel / Pousada' },
  { name: 'Winterlake Saloon' },
  { name: 'Winterlake Radio Station “WINK”' },
  { name: 'Winterlake Tourist Attraction' },
  { name: 'Winterlake Train Station' },
  { name: 'Winterlake Park Watch Post' },
  { name: 'Winterlake Gymnasium' },
];

type LocationData = {
  name: string;
  image: string;
  audio: string;
  audioTitle?: string;
  rumors: string[];
  actions: string[];
};

export const LOCATIONS_LIST: LocationData[] = LOCATION_SEEDS.map((seed) => {
  const assets = LOCATION_ASSETS[seed.name];
  return {
    name: seed.name,
    image: assets?.image ?? '',
    audio: assets?.audio ?? '',
    audioTitle: assets?.audioTitle ?? '',
    rumors: seed.rumors ?? [],
    actions: seed.actions ?? [],
  };
});

export const INITIAL_GAME_STATE: GameState = {
  players: [],
  locations: LOCATIONS_LIST.map((loc, index) => ({ 
    id: `loc-${index}`,
    name: loc.name,
    imageDay: loc.image,
    imageNight: '',
    audio: loc.audio,
    audioTitle: loc.audioTitle,
    rumors: loc.rumors ?? [],
    actions: loc.actions ?? [],
    isLocked: false,
    hackingEnabled: false,
  })),
  world: {
    time: '13:00:00',
    day: 3,
    weather: 'Snowing Lightly',
    mainMapUrl: '/assets/world/winterlake-map.png',
    isTimeFlowing: false,
  },
  displayAsset: null,
  activePlayerId: null,
  chatMessages: [],
  openWindows: ['player-hud', 'actions-panel', 'chat-window'],
  minimizedWindows: [],
};
