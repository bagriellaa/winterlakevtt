export interface LocationAsset {
  image: string;
  audio: string;
  audioTitle: string;
}

export const LOCATION_ASSETS: Record<string, LocationAsset> = {
  'Polar Treats': {
    image: '/assets/locations/polar-treats.png',
    audio: 'https://www.youtube.com/watch?v=R0qtfndcvn0',
    audioTitle: 'Ice Cream Parlor Ambience – Jazz & Bossa Nova + Ocean Waves',
  },
  'Fuinha Lanches': {
    image: '/assets/locations/fuinha-lanches.png',
    audio: 'https://www.youtube.com/watch?v=W1NTrsWsfkI',
    audioTitle: 'Retro Diner Ambience – 1 Hour Background Diner, Restaurant, Café Sounds',
  },
  'Frost Gas & Service': {
    image: '/assets/locations/frost-gas-service.png',
    audio: 'https://www.youtube.com/watch?v=bzhbhIrqpso',
    audioTitle: 'Gas Station Ambience at Night – 1 Hour ASMR White Noise',
  },
  'CineLoop Video Rental': {
    image: '/assets/locations/cineloop-video-rental.png',
    audio: 'https://www.youtube.com/watch?v=msTNZ8zc2LQ',
    audioTitle: 'Video Rental Store Ambience – Mind‑Soothing 80s/90s Video Rental (10 h)',
  },
  'North Lights Café': {
    image: '/assets/locations/north-lights-caf.png',
    audio: 'https://www.youtube.com/watch?v=VMAPTo7RVCo',
    audioTitle: 'Cozy Coffee Shop Ambience – 1 Hour Relaxing Café Sounds',
  },
  'Winterlake Pharmacy & General Store': {
    image: '/assets/locations/winterlake-pharmacy-general-store.png',
    audio: 'https://www.youtube.com/watch?v=eA2xT56BRQo',
    audioTitle: 'Old Pharmacy Ambience – Relaxing Drugstore Sounds',
  },
  'Echo Records': {
    image: '/assets/locations/echo-records.png',
    audio: 'https://www.youtube.com/watch?v=qgOfvczzSfQ',
    audioTitle: 'Vinyl Shop + Smooth Jazz – 1 Hour Record Store Ambience',
  },
  'Pixel Cave Arcade': {
    image: '/assets/locations/pixel-cave-arcade.png',
    audio: 'https://www.youtube.com/watch?v=aTfDtUFiquY',
    audioTitle: 'Arcade Ambience – Retro Video Games & Busy Arcade Sounds',
  },
  'North Mill Storage Co.': {
    image: '/assets/locations/north-mill-storage-co.png',
    audio: 'https://www.youtube.com/watch?v=JeUcfscxg_4',
    audioTitle: 'Warehouse Ambience with Forklifts & Trucks (Industrial Sounds)',
  },
  'St. Bartholomew’s Church': {
    image: '/assets/locations/st-bartholomews-church.png',
    audio: 'https://www.youtube.com/watch?v=bD4L0j5SrFM',
    audioTitle: 'Holy Temple – Sacred Ambience (1 Hour)',
  },
  'Winterlake Post': {
    image: '/assets/locations/winterlake-post.png',
    audio: 'https://www.youtube.com/watch?v=nWif6UiVLks',
    audioTitle: 'Post Office Ambience – 1 Hour Background Sounds',
  },
  'Winterlake Pawn & Loans': {
    image: '/assets/locations/winterlake-pawn-loans.png',
    audio: 'https://www.youtube.com/watch?v=ckS_ETVPLnA',
    audioTitle: 'Roy’s Pawn Shop Music – Disco Elysium / Bioshock Inspired (1 Hour)',
  },
  'Snow & Trail Supply': {
    image: '/assets/locations/snow-trail-supply.png',
    audio: 'https://www.youtube.com/watch?v=W-23ZX_9tkY',
    audioTitle: 'Cozy Cabin Ambience with Fireplace & Snow (Mountain Cabin Sounds)',
  },
  'Winterlake Antiques': {
    image: '/assets/locations/winterlake-antiques.png',
    audio: 'https://www.youtube.com/watch?v=ZNMevSxydwk',
    audioTitle: 'Rainy Little Antique Shop Ambience – 2 Hours',
  },
  'Jack’s Groceries': {
    image: '/assets/locations/jacks-groceries.png',
    audio: 'https://www.youtube.com/watch?v=zmYvkkTa0no',
    audioTitle: 'Grocery Store Ambience – Supermarket Background Sounds (1 Hour)',
  },
  'Welcome to Winterlake': {
    image: '/assets/locations/welcome-to-winterlake.png',
    audio: 'https://www.youtube.com/watch?v=pbNwQhKT3HY',
    audioTitle: 'Snowy City – D&D/TTRPG Music (1 Hour loop)',
  },
  'Vista Panorâmica da Cidade': {
    image: '/assets/locations/vista-panor-mica-da-cidade.png',
    audio: 'https://www.youtube.com/watch?v=2DWZzcxZpKM',
    audioTitle: 'Soft City Traffic Night Ambience – 1 Hour Scenic Video',
  },
  'Rustyard (Ferro-Velho)': {
    image: '/assets/locations/rustyard-ferro-velho.png',
    audio: 'None',
    audioTitle: '',
  },
  'Winterlake Drive-In Theater': {
    image: '/assets/locations/winterlake-drive-in-theater.png',
    audio: 'None',
    audioTitle: '',
  },
  'Black Frost MC': {
    image: '/assets/locations/black-frost-mc.png',
    audio: 'https://www.youtube.com/watch?v=MzvuvAj8eFA',
    audioTitle: 'Motorcycle Ride Sound of Harley Davidson – 1 Hour',
  },
  'Winterlake High School': {
    image: '/assets/locations/winterlake-high-school.png',
    audio: 'https://www.youtube.com/watch?v=nGZDzTT-nlA',
    audioTitle: 'Crowded Highschool Hallway Ambience – 1 Hour',
  },
  'Hensley Clinical': {
    image: '/assets/locations/hensley-clinical.png',
    audio: 'https://www.youtube.com/watch?v=5DiZDSyOH4I',
    audioTitle: 'Hospital Ambience – Background Noise (1 Hour)',
  },
  'Rusty’s Repairs': {
    image: '/assets/locations/rustys-repairs.png',
    audio: 'https://www.youtube.com/watch?v=eNrIr6PcFtM',
    audioTitle: 'Mechanic Shop Ambience – Auto Repair Sounds (1 Hour)',
  },
  'Winter Manor (Família Winterlake)': {
    image: '/assets/locations/winter-manor-fam-lia-winterlake.png',
    audio: 'https://www.youtube.com/watch?v=UveXSC35HPM',
    audioTitle: 'Wyvernshade Manor – Gothic Ambience (1 Hour)',
  },
  'Langdon Manor': {
    image: '/assets/locations/langdon-manor.png',
    audio: 'https://www.youtube.com/watch?v=oef3XIRUeII',
    audioTitle: 'Haunted Mansion – Creepy Ambience (1 Hour)',
  },
  'Winterlake Hall': {
    image: '/assets/locations/winterlake-hall.png',
    audio: 'https://www.youtube.com/watch?v=dqeW1xvJo7s',
    audioTitle: 'Medieval Guild Hall Ambience – Fire & Clock (1 Hour)',
  },
  'Winterlake Cemetery': {
    image: '/assets/locations/winterlake-cemetery.png',
    audio: 'https://www.youtube.com/watch?v=9DMvOFglC9A',
    audioTitle: 'Graveyard – Haunted Ambience (1 Hour)',
  },
  'Winterlake Substation': {
    image: '/assets/locations/winterlake-substation.png',
    audio: 'https://www.youtube.com/watch?v=z_12jzNgDOM',
    audioTitle: 'Substation – Dark Ambient Cyberpunk Music (1 Hour)',
  },
  'Winterlake Mall': {
    image: '/assets/locations/winterlake-mall.png',
    audio: 'https://www.youtube.com/watch?v=TrR1kPExp1Q',
    audioTitle: 'Shopping Mall Background Noise – 1 Hour',
  },
  'Winterlake Fire Department': {
    image: '/assets/locations/winterlake-fire-department.png',
    audio: 'https://www.youtube.com/watch?v=am12YxnRML0',
    audioTitle: 'Firehouse Ambience – Realistic Scene (1 Hour)',
  },
  'Winterlake Lumber Co.': {
    image: '/assets/locations/winterlake-lumber-co.png',
    audio: 'https://www.youtube.com/watch?v=otwS_kjkmx0',
    audioTitle: 'Timber Yard – Ambient Sound & Visuals (1 Hour)',
  },
  'Winterlake Public Library': {
    image: '/assets/locations/winterlake-public-library.png',
    audio: 'https://www.youtube.com/watch?v=VvC12NAf-Cw',
    audioTitle: 'Library – Relaxing Ambience (1 Hour)',
  },
  'Winterlake Souvenir Shop': {
    image: '/assets/locations/winterlake-souvenir-shop.png',
    audio: 'https://www.youtube.com/watch?v=EznebuJqwXc',
    audioTitle: 'National Park Gift Shop Ambience – Sounds of People',
  },
  'Winterlake Police Department / Sheriff’s Office': {
    image: '/assets/locations/winterlake-police-department-sheriffs-office.png',
    audio: 'https://www.youtube.com/watch?v=BHNjWu-TTnw',
    audioTitle: 'Police Station Ambience (Quiet) – 1 Hour',
  },
  'Winterlake Motel / Pousada': {
    image: '/assets/locations/winterlake-motel-pousada.png',
    audio: 'https://www.youtube.com/watch?v=D6Sd5FAgyMo',
    audioTitle: 'Motel Room Ambience – Rain, Thunder, TV Static & Clock (1 Hour)',
  },
  'Winterlake Saloon': {
    image: '/assets/locations/winterlake-saloon.png',
    audio: 'https://www.youtube.com/watch?v=wxgk8sX_jOM',
    audioTitle: 'Old West Saloon Sounds – 1 Hour',
  },
  'Winterlake Radio Station “WINK”': {
    image: '/assets/locations/winterlake-radio-station-wink.png',
    audio: 'https://www.youtube.com/watch?v=nR-Zen2s2Qw',
    audioTitle: 'Radio Station Ambience – ASMR Studio Sounds (1 Hour)',
  },
  'Winterlake Tourist Attraction': {
    image: '/assets/locations/winterlake-tourist-attraction.png',
    audio: 'https://www.youtube.com/watch?v=cH-OKXk9Gyo',
    audioTitle: 'Living with the Land Ambience – Theme‑park Ride (1 Hour)',
  },
  'Winterlake Train Station': {
    image: '/assets/locations/winterlake-train-station.png',
    audio: 'https://www.youtube.com/watch?v=0Nry67vaus0',
    audioTitle: 'London Train Station Ambience – Crowd, Announcer & Trains (1 Hour)',
  },
  'Winterlake Park Watch Post': {
    image: '/assets/locations/winterlake-park-watch-post.png',
    audio: 'https://www.youtube.com/watch?v=B8jBaTKZyUw',
    audioTitle: 'Ranger Station in the Forest Ambience – Rain Sounds (1 Hour)',
  },
  'Winterlake Gymnasium': {
    image: '/assets/locations/winterlake-gymnasium.png',
    audio: 'https://www.youtube.com/watch?v=4zeN_lhNQcU',
    audioTitle: 'Busy Gym Ambience – Workout Sounds (1 Hour)',
  },
};
