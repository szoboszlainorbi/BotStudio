<div align="center">

<h1>
  <img src="https://raw.githubusercontent.com/szoboszlainorbi/BotStudio/main/assets/bot-icon.png" alt="BotStudio" width="76" align="absmiddle" />
  BotStudio
</h1>

**Animated 2D-canvas AI agent avatars for React — 37 shapes, 5 states, and 6 shading styles.**

Living, expressive avatars that track your cursor, hop while they work, celebrate on completion, and doze off between tasks. Pure HTML5 Canvas 2D — no WebGL, no Three.js, no heavy runtime.

[![React](https://img.shields.io/badge/React-%3E%3D18.0.0-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Canvas 2D](https://img.shields.io/badge/Renderer-Canvas%202D-ff7a1a)](#)
[![Version](https://img.shields.io/badge/version-1.3.1-8ba8ff)](#)

[Features](#-features) • [Quick Start](#-quick-start) • [API & Props](#-api--props) • [Shapes, States & Shading](#-shapes-states--shading) • [Interactive Studio](#-interactive-studio)

<br />

<img src="https://raw.githubusercontent.com/szoboszlainorbi/BotStudio/main/assets/showcase-overview.png" alt="BotStudio Showcase Overview" width="860" />

</div>

---

## ✨ Features

- **37 Procedural Shapes** — From organic plushies (`clover`, `blob`, `cloud`, `slime`) and critters (`cat`, `fox`, `bear`, `bunny`, `octopus`, `owl`, `frog`, `penguin`, `chick`) to bots & icons (`mech`, `droid`, `ghost`, `alien`, `peeker`, `sparkle`, `flame`, `shield`, and more).
- **5 Expressive States** — `default` (Idle), `working`, `sleeping`, `happy`, and `static` (zero animation or pointer-tracking overhead).
- **6 Shading Styles** — `fabric` (plush & furry edge fuzz), `plastic` (glossy highlights), `clay` (sculpted matte), `crisp`, `smooth`, and `flat`.
- **Interactive by Default** — Smooth viewport pointer eye-tracking and click-to-bounce physics, or disable with `interactive={false}` / `state="static"`.
- **High-DPI Canvas 2D Engine** — Crisp rendering up to 2x device pixel ratio with zero WebGL context limits.
- **PNG Export** — Capture any avatar frame as a PNG data URL via `ref.current.exportPng()`.
- **Full TypeScript Support** — Typed config, props, presets, swatches, and a standalone `renderBotFrame()` helper for custom canvas loops.

---

## 📸 Studio & Gallery

### Interactive Studio

Tweak every visual parameter in real time, preview across sizes (`32px`–`200px`) and backgrounds (`dark`, `light`, `checker`), export PNGs, and copy ready-to-use **React JSX**, **Config JSON**, or **AI Prompt** snippets.

<div align="center">
  <img src="https://raw.githubusercontent.com/szoboszlainorbi/BotStudio/main/assets/studio-preview.png" alt="BotStudio Interactive Studio" width="860" />
</div>

### 37 Shapes Gallery

<div align="center">
  <img src="https://raw.githubusercontent.com/szoboszlainorbi/BotStudio/main/assets/shapes-gallery.png" alt="BotStudio 37 Shapes Gallery" width="860" />
</div>

---

## 🚀 Quick Start

### Installation

Install from **GitHub Packages** (requires `.npmrc` configured for `@szoboszlainorbi:registry=https://npm.pkg.github.com`):

```bash
npm install @szoboszlainorbi/bot-studio
```

Or install directly from the GitHub repository without registry auth:

```bash
npm install github:szoboszlainorbi/BotStudio
```

> **Peer dependencies:** `react >= 18.0.0` and `react-dom >= 18.0.0`.

### Basic Usage

```tsx
import { BotAvatar } from '@szoboszlainorbi/bot-studio';

export function AgentBadge() {
  return (
    <BotAvatar
      type="clover"
      state="working"
      shading="fabric"
      color="#41c4ff"
      size={96}
    />
  );
}
```

### Using a Config Object & PNG Export

```tsx
import { useRef } from 'react';
import { BotAvatar, type BotAvatarHandle, type BotConfig } from '@szoboszlainorbi/bot-studio';

const MY_BOT: Partial<BotConfig> = {
  type: 'peeker',
  state: 'default',
  shading: 'clay',
  color: '#ff7a1a',
  ink: '#18181b',
  sheen: 25,
  depth: 75,
};

export function ExportableBot() {
  const avatarRef = useRef<BotAvatarHandle | null>(null);

  const handleDownload = () => {
    const dataUrl = avatarRef.current?.exportPng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = 'bot-avatar.png';
    link.href = dataUrl;
    link.click();
  };

  return (
    <div>
      <BotAvatar ref={avatarRef} config={MY_BOT} size={144} />
      <button onClick={handleDownload}>Export PNG</button>
    </div>
  );
}
```

---

## 🎨 Shapes, States & Shading

### 37 Shapes (`BotType`)

| Category | Shapes |
| :--- | :--- |
| **Bots & Characters** | `droid`, `mech`, `alien`, `ghost`, `peeker`, `slime` |
| **Animals** | `cat`, `fox`, `bear`, `bunny`, `octopus`, `owl`, `frog`, `penguin`, `chick` |
| **Nature & Elements** | `clover`, `flower`, `cloud`, `leaf`, `moon`, `acorn`, `mushroom`, `flame`, `drop`, `puddle`, `pebble` |
| **Geometric & Symbols** | `circle`, `square`, `triangle`, `hexagon`, `diamond`, `heart`, `star`, `sparkle`, `shield`, `pill`, `blob` |

### 5 States (`BotState`)

| State | Behavior |
| :--- | :--- |
| `default` | Gentle idle breathing, blinking, and cursor eye-tracking |
| `working` | Energetic hopping & active expression while tasks run |
| `sleeping` | Calm dozing animation with closed eyes |
| `happy` | Cheerful bounce and joyful expression |
| `static` | Single-frame render with zero animation loop or pointer listeners |

### 6 Shading Styles (`BotShading`)

- `fabric` — Soft plush look with customizable `furLength` and `edgeFuzz`
- `plastic` — Smooth glossy surface with crisp specular `sheen`
- `clay` — Sculpted matte finish with soft depth and rim lighting
- `crisp` — Clean, high-contrast cel-like edges
- `smooth` — Silky gradient shading
- `flat` — Minimalist 2D flat vector look

---

## 📖 API & Props

### `<BotAvatar />`

Accepts any `BotConfig` field directly as a prop, or via a `config` object (individual props override `config` fields).

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `config` | `Partial<BotConfig>` | `DEFAULT_BOT_CONFIG` | Base configuration object |
| `type` | `BotType` | `'clover'` | Avatar silhouette (37 options) |
| `state` | `BotState` | `'default'` | Animation state (`default`, `working`, `sleeping`, `happy`, `static`) |
| `shading` | `BotShading` | `'fabric'` | Material/shading style (`fabric`, `plastic`, `clay`, `crisp`, `smooth`, `flat`) |
| `size` | `number` | `144` | Canvas display size in pixels |
| `color` | `string` | `'#41c4ff'` | Primary body hex color |
| `ink` | `string` | `'#1f1b2e'` | Eye/detail ink hex color |
| `furLength` | `number` | `100` | Fur/plush length (`0` – `150`%) |
| `edgeFuzz` | `number` | `90` | Edge fuzziness (`0` – `150`%) |
| `brightness` | `number` | `112` | Color brightness (`60` – `150`%) |
| `saturation` | `number` | `110` | Color saturation (`0` – `200`%) |
| `shadow` | `number` | `100` | Ambient/drop shadow intensity (`0` – `150`%) |
| `backLight` | `number` | `65` | Rim/back-light intensity (`0` – `150`%) |
| `sheen` | `number` | `30` | Specular highlight (`0` – `100`%) |
| `depth` | `number` | `65` | 3D shading depth (`0` – `100`%) |
| `speed` | `number` | `1` | Animation speed multiplier (`0.25` – `2.5`x) |
| `paused` | `boolean` | `false` | Pause animation while keeping the current frame rendered |
| `interactive` | `boolean` | `true` | Enable cursor eye-tracking and click-to-bounce |
| `className` | `string` | `''` | Optional CSS class for the `<canvas>` element |
| `ariaLabel` | `string` | — | Accessible label for the `<canvas>` element |

### Other Exports

```ts
import {
  BotAvatar,
  renderBotFrame,
  DEFAULT_BOT_CONFIG,
  BOT_TYPES,
  BOT_STATES,
  BOT_SHADINGS,
  BOT_PRESETS,
  COLOR_SWATCHES,
  INK_SWATCHES,
} from '@szoboszlainorbi/bot-studio';
```

- `renderBotFrame(ctx, config, pixelSize, frameState)` — Low-level Canvas 2D draw function for non-React or custom rendering pipelines.
- `BOT_PRESETS` — 7 curated presets (`Clover Plush`, `Plastic Mech`, `Night Ghost`, `Royal Cat`, `Cyber Droid`, `Party Star`, `Clay Peeker`).

---

## 🛠️ Interactive Studio

To run the BotStudio playground locally:

```bash
git clone https://github.com/szoboszlainorbi/BotStudio.git
cd BotStudio
npm install
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build both the npm library (`dist-lib`) and web app (`dist`) |
| `npm run build:lib` | Build the `bot-studio` library bundle and `.d.ts` declarations |
| `npm run build:app` | Type-check and build the Studio web application |
| `npm run preview` | Preview the production Studio build locally |
