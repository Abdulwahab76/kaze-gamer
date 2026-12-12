import type { StaticImageData } from 'next/image';

import heroMascotImg from '../src/assets/images/kaze_hero_mascot_1797078054323.jpg';
import clipApexImg from '../src/assets/images/clip_apex_clutch_1797078054334.jpg';
import clipValorantImg from '../src/assets/images/clip_valorant_ace_1797078055121.jpg';
import merchJerseyImg from '../src/assets/images/merch_pro_jersey_1797078055085.jpg';
import merchHoodieImg from '../src/assets/images/merch_heavy_hoodie_1797078056517.jpg';
import merchDeskmatImg from '../src/assets/images/merch_deskmat_xl_1797078055539.jpg';

export const HERO_MASCOT_IMAGE = heroMascotImg;

export type NavSectionId =
  | 'schedule'
  | 'clips'
  | 'results'
  | 'setup'
  | 'merch'
  | 'partners';

export const NAV_LINKS: Array<{ id: NavSectionId; label: string }> = [
  { id: 'schedule', label: 'Schedule' },
  { id: 'clips', label: 'Clips' },
  { id: 'results', label: 'Results' },
  { id: 'setup', label: 'Setup' },
  { id: 'merch', label: 'Merch' },
  { id: 'partners', label: 'Partners' },
];

export const HERO_STATS = [
  { label: 'Rank', value: 'Predator', accent: true },
  { label: 'EU Ladder', value: '#19', accent: false },
  { label: 'Win Streak', value: '11 Wins', accent: false },
];

export const TICKER_ITEMS = [
  '192K FOLLOWERS',
  'APEX PREDATOR #19 EU',
  '14 LAN PODIUMS',
  '2.14 RANKED K/D',
  '3,840 HOURS LIVE',
  '5 NIGHTS A WEEK',
];

export interface ScheduleDay {
  day: string;
  time: string;
  game: string;
  description: string;
  type: 'live' | 'rest';
  isLiveToday?: boolean;
}

export const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    day: 'MON',
    time: '19:00 – 23:00',
    game: 'Apex Legends',
    description: 'Solo Predator grind & movement drills',
    type: 'live',
  },
  {
    day: 'TUE',
    time: '20:00 – 00:00',
    game: 'Valorant',
    description: 'Radiant duo queue & VOD breakdown',
    type: 'live',
  },
  {
    day: 'WED',
    time: 'No stream',
    game: 'Rest',
    description: 'Off-air aim training & team review',
    type: 'rest',
  },
  {
    day: 'THU',
    time: '19:00 – 23:30',
    game: 'Apex Legends',
    description: 'Trio ranked & high-kill lobbies',
    type: 'live',
  },
  {
    day: 'FRI',
    time: '20:00 – 02:00',
    game: 'EU Scrims',
    description: 'Closed-door tournament practice',
    type: 'live',
    isLiveToday: true,
  },
  {
    day: 'SAT',
    time: '15:00 – 22:00',
    game: 'Marathon',
    description: 'Sub customs & 1v1 arena challenge',
    type: 'live',
  },
  {
    day: 'SUN',
    time: 'No stream',
    game: 'Rest',
    description: 'Clip editing & recovery',
    type: 'rest',
  },
];

export interface ClipItem {
  id: string;
  title: string;
  category: string;
  views: string;
  duration: string;
  image?: StaticImageData;
  alt: string;
  featured?: boolean;
  colSpanClass: string;
  compactPadding?: boolean;
  gameTitle: string;
  mapName: string;
  telemetry: {
    accuracy: string;
    damage: string;
    ttk: string;
    roundOrRing: string;
  };
  hudVariant?: 'scrim-push' | 'kraber-flick';
}

export const CLIPS: ClipItem[] = [
  {
    id: 'apex-clutch',
    title: "1v3 Final Ring Clutch on World's Edge",
    category: 'Apex Legends · Featured',
    views: '284K views',
    duration: '0:42',
    image: clipApexImg,
    alt: '1v3 final ring clutch in Apex Legends',
    featured: true,
    colSpanClass: 'lg:col-span-7',
    gameTitle: 'Apex Legends',
    mapName: "World's Edge · Fragment East",
    telemetry: {
      accuracy: '68%',
      damage: '642 DMG',
      ttk: '9.4s',
      roundOrRing: 'Ring 6 Closing',
    },
  },
  {
    id: 'valorant-ace',
    title: '1v4 Sheriff Eco Ace on Ascent B-Site',
    category: 'Valorant',
    views: '312K views',
    duration: '0:37',
    image: clipValorantImg,
    alt: '1v4 eco ace in Valorant',
    colSpanClass: 'lg:col-span-5',
    gameTitle: 'Valorant',
    mapName: 'Ascent · B-Site Retake',
    telemetry: {
      accuracy: '80% HS',
      damage: '620 DMG',
      ttk: '6.8s',
      roundOrRing: 'Round 12 · Eco',
    },
  },
  {
    id: 'scrim-push',
    title: 'Match-Point Counter-Push From 11–12 Deficit',
    category: 'EU Scrims',
    views: '94K views',
    duration: '0:51',
    alt: 'Tournament stage counter-push tactical replay',
    colSpanClass: 'lg:col-span-6',
    compactPadding: true,
    gameTitle: 'Valorant · EU Scrims',
    mapName: 'Split · Mid Control Exec',
    telemetry: {
      accuracy: '74%',
      damage: '485 DMG',
      ttk: '11.2s',
      roundOrRing: 'OT Match Point',
    },
    hudVariant: 'scrim-push',
  },
  {
    id: 'flick-smoke',
    title: 'Blind Kraber Flick Through Thermal Smoke',
    category: 'Ranked',
    views: '148K views',
    duration: '0:29',
    alt: 'Sniper flick shot through smoke tactical telemetry',
    colSpanClass: 'lg:col-span-6',
    compactPadding: true,
    gameTitle: 'Apex Legends · Ranked',
    mapName: 'Storm Point · Checkpoint',
    telemetry: {
      accuracy: '100% HS',
      damage: '210 DMG',
      ttk: '0.18s',
      roundOrRing: 'Predator Lobby #19',
    },
    hudVariant: 'kraber-flick',
  },
];

export const ACHIEVEMENT_METRICS = [
  { value: '14', label: 'LAN Podiums', accent: true },
  { value: '2.14', label: 'Ranked K/D Ratio', accent: false },
  { value: '192K', label: 'Total Followers', accent: false },
  { value: '3,840', label: 'Hours Broadcasted', accent: false },
];

export interface TournamentResult {
  placement: string;
  event: string;
  highlight: string;
  prizeAndYear: string;
  isFirst?: boolean;
  isMuted?: boolean;
}

export const TOURNAMENT_RESULTS: TournamentResult[] = [
  {
    placement: '1ST',
    event: 'Berlin Apex Invitational',
    highlight: 'Final won 3–1 · MVP',
    prizeAndYear: '€12,000 · 2026',
    isFirst: true,
  },
  {
    placement: '2ND',
    event: 'EMEA Challenger Cup',
    highlight: 'Top fragger in playoffs',
    prizeAndYear: '€6,500 · 2026',
  },
  {
    placement: '1ST',
    event: 'Nordic Strike Open',
    highlight: 'Unbeaten group stage',
    prizeAndYear: '€4,000 · 2025',
    isFirst: true,
  },
  {
    placement: '3RD',
    event: 'Valorant Arena Series S3',
    highlight: 'Highest ACS in bracket',
    prizeAndYear: '€3,200 · 2025',
    isMuted: true,
  },
];

export const CORE_RIG_SPECS = [
  { label: 'Monitor', value: '24.5" OLED · 360Hz · 0.03ms', accent: true },
  { label: 'GPU / CPU', value: 'RTX 4090 · Ryzen 9 9950X', accent: false },
  { label: 'Memory', value: '64GB DDR5 · 6400MHz', accent: false },
];

export const PERIPHERALS = [
  {
    name: '54G Wireless Mouse',
    category: 'Mouse',
    description: '30,000 DPI optical sensor, 8KHz wireless polling, symmetrical shell.',
  },
  {
    name: '60% Hall-Effect',
    category: 'Keyboard',
    description: 'Magnetic rapid-trigger switches, 0.1mm actuation point, aluminum case.',
  },
  {
    name: 'Open-Back Studio',
    category: 'Headset',
    description: 'Wide directional soundstage tuned to isolate footsteps and audio cues.',
  },
  {
    name: 'XL Control Pad',
    category: 'Mousepad',
    description: '900 × 400mm balanced weave, low-profile stitched edge, Poron base.',
  },
];

export interface MerchItem {
  id: string;
  tag: string;
  name: string;
  description: string;
  price: string;
  sizingLabel: string;
  sizes: string[];
  image: StaticImageData;
  alt: string;
  details: string[];
}

export const MERCH_ITEMS: MerchItem[] = [
  {
    id: 'pro-match-jersey',
    tag: 'Drop 04 · Apparel',
    name: 'KAZE Pro Match Jersey',
    description:
      '190 GSM breathable micro-mesh with reflective acid-lime shoulder stripes.',
    price: '€55',
    sizingLabel: 'S / M / L / XL',
    sizes: ['S', 'M', 'L', 'XL'],
    image: merchJerseyImg,
    alt: 'KAZE Pro Match Jersey',
    details: [
      '190 GSM athletic micro-mesh weave',
      'Reflective #C4FF00 shoulder piping',
      'Relaxed competition cut · Berlin studio tag',
    ],
  },
  {
    id: 'tactical-hoodie',
    tag: 'Drop 04 · Outerwear',
    name: 'Tactical 420G Hoodie',
    description:
      'Boxy heavyweight French terry with high-density neon sleeve embroidery.',
    price: '€75',
    sizingLabel: 'S / M / L / XL',
    sizes: ['S', 'M', 'L', 'XL'],
    image: merchHoodieImg,
    alt: 'KAZE Heavyweight Tactical Hoodie',
    details: [
      '420 GSM 100% combed cotton French terry',
      'Double-lined structured hood, no drawcord bulk',
      'High-density acid-lime sleeve typography',
    ],
  },
  {
    id: 'signal-deskmat',
    tag: 'Drop 04 · Accessory',
    name: 'Signal XL Deskmat',
    description:
      '900 × 400mm topographic vector print, low-friction stitched perimeter.',
    price: '€32',
    sizingLabel: '900 × 400 MM',
    sizes: ['900 × 400 MM'],
    image: merchDeskmatImg,
    alt: 'KAZE Signal XL Deskmat',
    details: [
      '4mm high-density Poron-grade rebound base',
      'Sub-surface stitched edge below pad plane',
      'Humidity-resistant balanced control glide',
    ],
  },
];

export const AUDIENCE_METRICS = [
  { value: '192K', label: 'Followers', accent: false },
  { value: '2.4M', label: 'Monthly Views', accent: true },
  { value: '84%', label: 'Aged 18–34', accent: false },
  { value: '68%', label: 'EU Audience', accent: false },
];

export const PARTNERSHIP_FORMATS = [
  {
    title: 'Live Integration',
    description: 'On-stream hardware placement, live shoutout, and pinned chat command.',
  },
  {
    title: 'Dedicated Reel',
    description: '60-second scripted product showcase across YouTube Shorts & TikTok.',
  },
  {
    title: 'Tournament Overlay',
    description: 'Co-branded HUD frame during official EU Challenger & LAN broadcasts.',
  },
  {
    title: 'Season Ambassador',
    description: '90-day exclusive partnership with custom creator code and event appearances.',
  },
];
