export { BotAvatar } from './components/BotAvatar';
export type { BotAvatarProps, BotAvatarHandle } from './components/BotAvatar';

export { renderBotFrame } from './engine/botRenderer';
export type { RenderFrameState } from './engine/botRenderer';

export {
  DEFAULT_BOT_CONFIG,
  BOT_TYPES,
  BOT_STATES,
  BOT_SHADINGS,
  BOT_PRESETS,
  COLOR_SWATCHES,
  INK_SWATCHES,
} from './types/bot';
export type {
  BotConfig,
  BotType,
  BotState,
  BotShading,
  BotPreset,
} from './types/bot';
