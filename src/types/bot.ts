export type BotType =
  | 'clover'
  | 'flower'
  | 'star'
  | 'ghost'
  | 'mech'
  | 'circle'
  | 'hexagon'
  | 'square'
  | 'triangle'
  | 'blob'
  | 'drop'
  | 'droid'
  | 'alien'
  | 'cat'
  | 'cloud'
  | 'pill'
  | 'pebble'
  | 'puddle'
  | 'fox'
  | 'bear'
  | 'bunny'
  | 'octopus'
  | 'diamond'
  | 'heart'
  | 'owl'
  | 'frog'
  | 'penguin'
  | 'chick'
  | 'slime'
  | 'flame'
  | 'leaf'
  | 'moon'
  | 'acorn'
  | 'mushroom'
  | 'shield'
  | 'sparkle'
  | 'peeker';

export type BotState = 'default' | 'working' | 'sleeping' | 'happy' | 'static';
export type BotShading = 'fabric' | 'plastic' | 'clay' | 'crisp' | 'smooth' | 'flat';

export interface BotConfig {
  type: BotType;
  state: BotState;
  size: number;
  shading: BotShading;
  color: string;
  ink: string;
  furLength: number; // 0 - 150 (%)
  brightness: number; // 60 - 150 (%)
  saturation: number; // 0 - 200 (%)
  shadow: number; // 0 - 150 (%)
  backLight: number; // 0 - 150 (%)
  sheen: number; // 0 - 100 (%)
  depth: number; // 0 - 100 (%)
  edgeFuzz: number; // 0 - 150 (%)
  speed: number; // 0.25 - 2.5 (x)
}

export const DEFAULT_BOT_CONFIG: BotConfig = {
  type: 'clover',
  state: 'default',
  size: 144,
  shading: 'fabric',
  color: '#41c4ff',
  ink: '#1f1b2e',
  furLength: 100,
  brightness: 112,
  saturation: 110,
  shadow: 100,
  backLight: 65,
  sheen: 30,
  depth: 65,
  edgeFuzz: 90,
  speed: 1,
};

export const BOT_TYPES: { id: BotType; label: string }[] = [
  { id: 'clover', label: 'Clover' },
  { id: 'flower', label: 'Flower' },
  { id: 'star', label: 'Star' },
  { id: 'ghost', label: 'Ghost' },
  { id: 'mech', label: 'Mech' },
  { id: 'circle', label: 'Circle' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'blob', label: 'Blob' },
  { id: 'drop', label: 'Drop' },
  { id: 'droid', label: 'Droid' },
  { id: 'alien', label: 'Alien' },
  { id: 'cat', label: 'Cat' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'pill', label: 'Pill' },
  { id: 'pebble', label: 'Pebble' },
  { id: 'puddle', label: 'Puddle' },
  { id: 'fox', label: 'Fox' },
  { id: 'bear', label: 'Bear' },
  { id: 'bunny', label: 'Bunny' },
  { id: 'octopus', label: 'Octopus' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'heart', label: 'Heart' },
  { id: 'owl', label: 'Owl' },
  { id: 'frog', label: 'Frog' },
  { id: 'penguin', label: 'Penguin' },
  { id: 'chick', label: 'Chick' },
  { id: 'slime', label: 'Slime' },
  { id: 'flame', label: 'Flame' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'moon', label: 'Moon' },
  { id: 'acorn', label: 'Acorn' },
  { id: 'mushroom', label: 'Mushroom' },
  { id: 'shield', label: 'Shield' },
  { id: 'sparkle', label: 'Sparkle' },
  { id: 'peeker', label: 'Peeker' },
];

export const BOT_STATES: { id: BotState; label: string }[] = [
  { id: 'default', label: 'Idle' },
  { id: 'working', label: 'Working' },
  { id: 'sleeping', label: 'Sleeping' },
  { id: 'happy', label: 'Happy' },
  { id: 'static', label: 'Static' },
];

export const BOT_SHADINGS: { id: BotShading; label: string }[] = [
  { id: 'fabric', label: 'Fabric' },
  { id: 'plastic', label: 'Plastic' },
  { id: 'clay', label: 'Clay' },
  { id: 'crisp', label: 'Crisp' },
  { id: 'smooth', label: 'Smooth' },
  { id: 'flat', label: 'Flat' },
];

export const COLOR_SWATCHES = [
  { name: 'Sky Blue', hex: '#41c4ff' },
  { name: 'Mint Green', hex: '#34d399' },
  { name: 'Hot Pink', hex: '#f43f8e' },
  { name: 'Periwinkle', hex: '#8ba8ff' },
  { name: 'Sunburst', hex: '#fbbf24' },
  { name: 'Tangerine', hex: '#ff7a1a' },
  { name: 'Violet', hex: '#a78bfa' },
  { name: 'Coral', hex: '#fb7185' },
  { name: 'Cloud White', hex: '#e5e7eb' },
];

export const INK_SWATCHES = [
  { name: 'Deep Navy', hex: '#1f1b2e' },
  { name: 'Pure Black', hex: '#09090b' },
  { name: 'Cream White', hex: '#fefce8' },
  { name: 'Electric Cyan', hex: '#22d3ee' },
  { name: 'Magenta', hex: '#ec4899' },
];

export interface BotPreset {
  name: string;
  config: Partial<BotConfig>;
}

export const BOT_PRESETS: BotPreset[] = [
  {
    name: 'Clover Plush',
    config: {
      type: 'clover',
      state: 'default',
      shading: 'fabric',
      color: '#41c4ff',
      ink: '#1f1b2e',
      furLength: 100,
      edgeFuzz: 90,
      sheen: 25,
    },
  },
  {
    name: 'Plastic Mech',
    config: {
      type: 'mech',
      state: 'working',
      shading: 'plastic',
      color: '#8ba8ff',
      ink: '#1f1b2e',
      sheen: 75,
      depth: 80,
    },
  },
  {
    name: 'Night Ghost',
    config: {
      type: 'ghost',
      state: 'sleeping',
      shading: 'fabric',
      color: '#e5e7eb',
      ink: '#1f1b2e',
      furLength: 85,
      edgeFuzz: 80,
    },
  },
  {
    name: 'Royal Cat',
    config: {
      type: 'cat',
      state: 'happy',
      shading: 'smooth',
      color: '#fb7185',
      ink: '#1f1b2e',
      sheen: 45,
    },
  },
  {
    name: 'Cyber Droid',
    config: {
      type: 'droid',
      state: 'working',
      shading: 'crisp',
      color: '#34d399',
      ink: '#09090b',
      depth: 75,
    },
  },
  {
    name: 'Party Star',
    config: {
      type: 'star',
      state: 'happy',
      shading: 'fabric',
      color: '#fbbf24',
      ink: '#1f1b2e',
      furLength: 110,
      edgeFuzz: 100,
    },
  },
  {
    name: 'Clay Peeker',
    config: {
      type: 'peeker',
      state: 'default',
      shading: 'clay',
      color: '#ff7a1a',
      ink: '#18181b',
      brightness: 108,
      saturation: 112,
      shadow: 100,
      backLight: 70,
      sheen: 25,
      depth: 75,
    },
  },
];
