import { useRef, useState } from 'react';
import {
  Download,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { BotAvatar, type BotAvatarHandle } from './components/BotAvatar';
import { CodeExportCard } from './components/CodeExportCard';
import { ControlsPanel } from './components/ControlsPanel';
import { ShowcaseSection } from './components/ShowcaseSection';
import {
  BOT_SHADINGS,
  BOT_STATES,
  BOT_TYPES,
  COLOR_SWATCHES,
  DEFAULT_BOT_CONFIG,
  INK_SWATCHES,
  type BotConfig,
} from './types/bot';

type ViewMode = 'studio' | 'showcase';
type StageBg = 'dark' | 'light' | 'checker';

const PREVIEW_SIZES = [32, 64, 96, 144, 200];

function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function App() {
  const [view, setView] = useState<ViewMode>('studio');
  const [config, setConfig] = useState<BotConfig>(DEFAULT_BOT_CONFIG);
  const [paused, setPaused] = useState(false);
  const [stageBg, setStageBg] = useState<StageBg>('dark');
  const avatarRef = useRef<BotAvatarHandle | null>(null);

  const updateConfig = (patch: Partial<BotConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const handleRandomize = () => {
    setConfig((prev) => ({
      ...prev,
      type: pickRandom(BOT_TYPES).id,
      state: pickRandom(BOT_STATES).id,
      shading: pickRandom(BOT_SHADINGS).id,
      color: pickRandom(COLOR_SWATCHES).hex,
      ink: pickRandom(INK_SWATCHES).hex,
    }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_BOT_CONFIG);
    setPaused(false);
  };

  const handleDownloadPng = () => {
    const dataUrl = avatarRef.current?.exportPng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `bot-${config.type}-${config.state}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleLoadFromShowcase = (patch: Partial<BotConfig>) => {
    setConfig({ ...DEFAULT_BOT_CONFIG, ...patch });
    setView('studio');
  };

  return (
    <div className="app-shell">
      {/* Sticky Top Bar */}
      <header className="top-header">
        <div className="header-inner">
          <div className="brand-group">
            <div className="brand-logo" aria-hidden="true">
              <BotAvatar
                config={{
                  ...DEFAULT_BOT_CONFIG,
                  type: config.type,
                  color: config.color,
                  shading: 'flat',
                }}
                size={28}
                interactive={false}
              />
            </div>
            <span className="brand-name">BotStudio</span>
            <span className="brand-tag">{BOT_TYPES.length} shapes · Canvas 2D</span>
          </div>

          <nav className="header-tabs" role="tablist" aria-label="Workspace view">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'studio'}
              className={`header-tab ${view === 'studio' ? 'is-active' : ''}`}
              onClick={() => setView('studio')}
            >
              <Sparkles size={14} aria-hidden="true" />
              Studio
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'showcase'}
              className={`header-tab ${view === 'showcase' ? 'is-active' : ''}`}
              onClick={() => setView('showcase')}
            >
              Showcase
            </button>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="action-btn"
              onClick={handleRandomize}
              title="Randomize bot style"
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Randomize</span>
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={handleReset}
              title="Reset to default"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* Hero Intro */}
        <section className="hero-intro">
          <h1 className="hero-title">Bot avatars</h1>
          <p className="hero-subtitle">
            Animated avatars for your AI agents: eighteen plush, furry &amp; sculpted
            2D-canvas shapes with living faces that track your cursor, hop while they
            work, and doze off between tasks. Zero WebGL, zero dependencies.
          </p>
        </section>

        {view === 'showcase' ? (
          <ShowcaseSection onLoadInStudio={handleLoadFromShowcase} />
        ) : (
          <div className="studio-workspace">
            <div className="studio-grid">
              {/* Left: Live Stage */}
              <div className="stage-column">
                <section
                  className={`stage-card bg-${stageBg}`}
                  aria-label="Live bot avatar stage"
                >
                  {/* Top Stage Bar */}
                  <div className="stage-top-bar">
                    <div className="stage-sizes" role="group" aria-label="Preview size">
                      {PREVIEW_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          className={`size-chip ${config.size === sz ? 'is-active' : ''}`}
                          onClick={() => updateConfig({ size: sz })}
                        >
                          {sz}px
                        </button>
                      ))}
                    </div>

                    <div className="stage-bg-switcher" role="group" aria-label="Stage background">
                      {(['dark', 'light', 'checker'] as StageBg[]).map((bg) => (
                        <button
                          key={bg}
                          type="button"
                          className={`bg-chip ${stageBg === bg ? 'is-active' : ''}`}
                          onClick={() => setStageBg(bg)}
                          title={`${bg} background`}
                        >
                          {bg}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Center Interactive Avatar */}
                  <div className="stage-canvas-wrap">
                    <div
                      className="stage-ambient-glow"
                      style={{ backgroundColor: config.color }}
                      aria-hidden="true"
                    />
                    <BotAvatar
                      ref={avatarRef}
                      config={config}
                      size={config.size}
                      paused={paused}
                      interactive
                    />
                    <p className="stage-hint">
                      {config.state === 'static'
                        ? 'Static mode · No animation or cursor tracking'
                        : 'Move cursor to look · Click to bounce'}
                    </p>
                  </div>

                  {/* Bottom Stage Bar */}
                  <div className="stage-bottom-bar">
                    <button
                      type="button"
                      className="stage-play-btn"
                      aria-pressed={paused}
                      onClick={() => setPaused((p) => !p)}
                    >
                      {paused ? (
                        <>
                          <Play size={14} aria-hidden="true" />
                          <span>Play</span>
                        </>
                      ) : (
                        <>
                          <Pause size={14} aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="stage-export-btn"
                      onClick={handleDownloadPng}
                      title="Download current frame as PNG"
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>Export PNG</span>
                    </button>
                  </div>
                </section>

                <CodeExportCard config={config} paused={paused} />
              </div>

              {/* Right: Unlocked Controls */}
              <ControlsPanel
                config={config}
                onChange={updateConfig}
                onApplyPreset={(presetCfg) => setConfig({ ...DEFAULT_BOT_CONFIG, ...presetCfg })}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
export default App;
