import { useEffect, useState } from 'react';
import { BotAvatar } from './BotAvatar';
import {
  BOT_SHADINGS,
  BOT_TYPES,
  COLOR_SWATCHES,
  DEFAULT_BOT_CONFIG,
  type BotConfig,
  type BotShading,
} from '../types/bot';

interface ShowcaseSectionProps {
  onLoadInStudio: (config: Partial<BotConfig>) => void;
}

const HERO_BOTS: Array<{ label: string; config: Partial<BotConfig> }> = [
  {
    label: 'Clover',
    config: { type: 'clover', color: '#41c4ff', shading: 'fabric', state: 'default' },
  },
  {
    label: 'Flower',
    config: { type: 'flower', color: '#34d399', shading: 'fabric', state: 'default' },
  },
  {
    label: 'Ghost',
    config: { type: 'ghost', color: '#e5e7eb', shading: 'fabric', state: 'default' },
  },
  {
    label: 'Square',
    config: { type: 'square', color: '#f43f8e', shading: 'fabric', state: 'default' },
  },
];

const STREAM_TEXT =
  'They only sign annual, Dana approves, and pricing is the same thread as last quarter. I answered without waiting on you.';

export function ShowcaseSection({ onLoadInStudio }: ShowcaseSectionProps) {
  const [thinking, setThinking] = useState(true);
  const [charCount, setCharCount] = useState(0);
  const [galleryShading, setGalleryShading] = useState<BotShading>('fabric');

  useEffect(() => {
    let timer: number;
    if (thinking) {
      timer = window.setTimeout(() => {
        setThinking(false);
        setCharCount(0);
      }, 2400);
    } else if (charCount < STREAM_TEXT.length) {
      timer = window.setTimeout(() => {
        setCharCount((c) => c + 3);
      }, 28);
    } else {
      timer = window.setTimeout(() => {
        setThinking(true);
      }, 3600);
    }
    return () => clearTimeout(timer);
  }, [thinking, charCount]);

  return (
    <div className="showcase-stack">
      {/* Hero 4-Avatar Grid Card */}
      <section className="showcase-card hero-grid-card" aria-label="Featured bot avatars">
        <div className="hero-grid">
          {HERO_BOTS.map((item) => {
            const cfg = { ...DEFAULT_BOT_CONFIG, ...item.config };
            return (
              <button
                key={item.label}
                type="button"
                className="hero-bot-tile"
                onClick={() => onLoadInStudio(item.config)}
                title={`Open ${item.label} in Studio`}
              >
                <BotAvatar config={cfg} size={136} interactive={false} />
                <span className="hero-bot-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two Side-by-Side Example Cards */}
      <div className="showcase-split">
        {/* Agent Roster Card */}
        <section className="showcase-card roster-card" aria-label="Agents roster demo">
          <h3 className="showcase-card-title">Bots</h3>
          <div className="roster-list">
            <button
              type="button"
              className="roster-row"
              onClick={() =>
                onLoadInStudio({ type: 'star', color: '#fbbf24', state: 'default' })
              }
            >
              <BotAvatar
                config={{ ...DEFAULT_BOT_CONFIG, type: 'star', color: '#fbbf24' }}
                size={54}
                interactive={false}
              />
              <div className="roster-meta">
                <span className="roster-name">Inbox manager</span>
                <span className="roster-status">Inbox at zero, 5 drafts parked</span>
              </div>
            </button>

            <button
              type="button"
              className="roster-row"
              onClick={() =>
                onLoadInStudio({ type: 'flower', color: '#34d399', state: 'working' })
              }
            >
              <BotAvatar
                config={{
                  ...DEFAULT_BOT_CONFIG,
                  type: 'flower',
                  color: '#34d399',
                  state: 'working',
                }}
                size={54}
                interactive={false}
              />
              <div className="roster-meta">
                <span className="roster-name">Talent scout</span>
                <span className="roster-status">3 intros drafted in your voice</span>
              </div>
            </button>

            <button
              type="button"
              className="roster-row"
              onClick={() =>
                onLoadInStudio({ type: 'ghost', color: '#e5e7eb', state: 'sleeping' })
              }
            >
              <BotAvatar
                config={{
                  ...DEFAULT_BOT_CONFIG,
                  type: 'ghost',
                  color: '#e5e7eb',
                  state: 'sleeping',
                }}
                size={54}
                interactive={false}
              />
              <div className="roster-meta">
                <span className="roster-name">Night shift</span>
                <span className="roster-status">Back at 9:00</span>
              </div>
            </button>
          </div>
        </section>

        {/* Chat UI Card */}
        <section className="showcase-card chat-card" aria-label="Chat UI demo">
          <div className="chat-user-bubble">
            Can you summarise the thread with Acme?
          </div>

          <div className="chat-assistant-row">
            <BotAvatar
              config={{
                ...DEFAULT_BOT_CONFIG,
                type: 'flower',
                color: '#34d399',
                state: thinking ? 'working' : 'default',
              }}
              size={48}
              interactive={false}
            />
            <div className="chat-reply">
              {thinking ? (
                <span className="chat-thinking">Thinking…</span>
              ) : (
                <p className="chat-stream">{STREAM_TEXT.slice(0, charCount)}</p>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* All Shapes Gallery Card */}
      <section className="showcase-card" aria-label="All bot shapes">
        <div className="all-shapes-header">
          <div className="all-shapes-title-group">
            <h3 className="showcase-card-title" style={{ margin: 0 }}>
              All Shapes
            </h3>
            <span className="control-badge">{BOT_TYPES.length} shapes</span>
          </div>

          <div className="pill-grid" role="radiogroup" aria-label="Gallery shading">
            {BOT_SHADINGS.map((item) => {
              const active = galleryShading === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`pg-pill ${active ? 'is-active' : ''}`}
                  onClick={() => setGalleryShading(item.id)}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="all-shapes-grid">
          {BOT_TYPES.map((item, idx) => {
            const color = COLOR_SWATCHES[idx % COLOR_SWATCHES.length].hex;
            const cfg: BotConfig = {
              ...DEFAULT_BOT_CONFIG,
              type: item.id,
              color,
              shading: galleryShading,
              state: 'static',
            };
            return (
              <button
                key={item.id}
                type="button"
                className="hero-bot-tile"
                onClick={() => onLoadInStudio({ type: item.id, color, shading: galleryShading })}
                title={`Open ${item.label} in Studio`}
              >
                <BotAvatar config={cfg} size={96} interactive={false} />
                <span className="hero-bot-label">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
