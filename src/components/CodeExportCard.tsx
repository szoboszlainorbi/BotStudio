import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import { DEFAULT_BOT_CONFIG, type BotConfig } from '../types/bot';

interface CodeExportCardProps {
  config: BotConfig;
  paused: boolean;
}

type ExportTab = 'react' | 'json' | 'prompt';

function buildJsxSnippet(config: BotConfig, paused: boolean): string {
  const props: string[] = [`type="${config.type}"`];
  if (config.state !== 'default') props.push(`state="${config.state}"`);
  if (config.size !== 96) props.push(`size={${config.size}}`);
  if (config.shading !== 'fabric') props.push(`shading="${config.shading}"`);
  if (config.color !== DEFAULT_BOT_CONFIG.color) props.push(`color="${config.color}"`);
  if (config.ink !== DEFAULT_BOT_CONFIG.ink) props.push(`ink="${config.ink}"`);
  if (config.speed !== 1) props.push(`speed={${config.speed}}`);
  if (paused) props.push('paused');

  const propsStr = props.join(' ');
  return `import { BotAvatar } from './components/BotAvatar';\n\n<BotAvatar ${propsStr} />`;
}

function buildPromptSnippet(config: BotConfig): string {
  return [
    `Render an animated BotAvatar in our React UI with this exact configuration:`,
    `- Shape: "${config.type}" | State: "${config.state}" | Shading: "${config.shading}"`,
    `- Size: ${config.size}px | Speed: ${config.speed}x`,
    `- Colors: body=${config.color}, ink=${config.ink}`,
    `- Lighting & Texture: furLength=${config.furLength}%, edgeFuzz=${config.edgeFuzz}%, brightness=${config.brightness}%, saturation=${config.saturation}%, shadow=${config.shadow}%, backLight=${config.backLight}%, sheen=${config.sheen}%, depth=${config.depth}%`,
  ].join('\n');
}

export function CodeExportCard({ config, paused }: CodeExportCardProps) {
  const [tab, setTab] = useState<ExportTab>('react');
  const [copied, setCopied] = useState(false);

  const output =
    tab === 'react'
      ? buildJsxSnippet(config, paused)
      : tab === 'json'
        ? JSON.stringify(config, null, 2)
        : buildPromptSnippet(config);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <section className="code-export-card" aria-label="Code and prompt export">
      <div className="code-export-header">
        <div className="export-tabs" role="tablist" aria-label="Export format">
          <button
            type="button"
            role="tab"
            id="tab-react"
            aria-selected={tab === 'react'}
            className={`export-tab ${tab === 'react' ? 'is-active' : ''}`}
            onClick={() => setTab('react')}
          >
            React JSX
          </button>
          <button
            type="button"
            role="tab"
            id="tab-json"
            aria-selected={tab === 'json'}
            className={`export-tab ${tab === 'json' ? 'is-active' : ''}`}
            onClick={() => setTab('json')}
          >
            Config JSON
          </button>
          <button
            type="button"
            role="tab"
            id="tab-prompt"
            aria-selected={tab === 'prompt'}
            className={`export-tab ${tab === 'prompt' ? 'is-active' : ''}`}
            onClick={() => setTab('prompt')}
          >
            <Sparkles size={13} aria-hidden="true" />
            AI Prompt
          </button>
        </div>

        <button
          type="button"
          className="copy-code-btn"
          onClick={handleCopy}
          aria-label="Copy snippet to clipboard"
        >
          {copied ? (
            <>
              <Check size={14} aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="code-export-body"
      >
        <pre className="code-pre">
          <code>{output}</code>
        </pre>
      </div>
    </section>
  );
}
