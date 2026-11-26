import type { CSSProperties } from 'react';
import {
  BOT_PRESETS,
  BOT_SHADINGS,
  BOT_STATES,
  BOT_TYPES,
  COLOR_SWATCHES,
  DEFAULT_BOT_CONFIG,
  INK_SWATCHES,
  type BotConfig,
} from '../types/bot';

interface ControlsPanelProps {
  config: BotConfig;
  onChange: (patch: Partial<BotConfig>) => void;
  onApplyPreset: (presetConfig: Partial<BotConfig>) => void;
}

interface SliderRowProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  disabled?: boolean;
  onChange: (val: number) => void;
}

function SliderRow({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  unit = '%',
  disabled = false,
  onChange,
}: SliderRowProps) {
  const sliderStyle = {
    '--attr-min': min,
    '--attr-max': max,
    '--control-value': value,
  } as CSSProperties;

  return (
    <div className={`slider-row ${disabled ? 'is-disabled' : ''}`}>
      <div className="slider-header">
        <label htmlFor={id} className="slider-label">
          {label}
        </label>
        <span className="slider-value">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={`${value}${unit}`}
        style={sliderStyle}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function ControlsPanel({
  config,
  onChange,
  onApplyPreset,
}: ControlsPanelProps) {
  const isFabric = config.shading === 'fabric';

  return (
    <aside className="controls-panel" aria-label="Bot customization controls">
      {/* Presets */}
      <section className="control-group">
        <h3 className="control-title">Presets</h3>
        <div className="pill-grid">
          {BOT_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              className="pg-pill pg-pill-preset"
              onClick={() => onApplyPreset({ ...DEFAULT_BOT_CONFIG, ...preset.config })}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </section>

      {/* Type (18 Shapes) */}
      <section className="control-group">
        <div className="control-header-row">
          <h3 className="control-title">Type</h3>
          <span className="control-badge">{BOT_TYPES.length} shapes</span>
        </div>
        <div className="pill-grid" role="radiogroup" aria-label="Bot shape">
          {BOT_TYPES.map((item) => {
            const active = config.type === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`pg-pill ${active ? 'is-active' : ''}`}
                onClick={() => onChange({ type: item.id })}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* State */}
      <section className="control-group">
        <h3 className="control-title">State</h3>
        <div className="pill-grid" role="radiogroup" aria-label="Bot state">
          {BOT_STATES.map((item) => {
            const active = config.state === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`pg-pill ${active ? 'is-active' : ''}`}
                onClick={() => onChange({ state: item.id })}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Shading */}
      <section className="control-group">
        <h3 className="control-title">Shading</h3>
        <div className="pill-grid" role="radiogroup" aria-label="Shading material">
          {BOT_SHADINGS.map((item) => {
            const active = config.shading === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`pg-pill ${active ? 'is-active' : ''}`}
                onClick={() => onChange({ shading: item.id })}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Colors */}
      <section className="control-group">
        <h3 className="control-title">Color</h3>
        <div className="swatch-row">
          {COLOR_SWATCHES.map((swatch) => {
            const active = config.color.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                title={swatch.name}
                aria-pressed={active}
                className={`color-swatch ${active ? 'is-active' : ''}`}
                style={{ backgroundColor: swatch.hex }}
                onClick={() => onChange({ color: swatch.hex })}
              />
            );
          })}
          <label className="color-picker-btn" title="Custom body color">
            <input
              type="color"
              aria-label="Custom body color"
              value={config.color}
              onChange={(e) => onChange({ color: e.target.value })}
            />
            <span className="color-picker-ring" />
          </label>
        </div>
      </section>

      <section className="control-group">
        <h3 className="control-title">Ink</h3>
        <div className="swatch-row">
          {INK_SWATCHES.map((swatch) => {
            const active = config.ink.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.hex}
                type="button"
                aria-label={swatch.name}
                title={swatch.name}
                aria-pressed={active}
                className={`color-swatch ${active ? 'is-active' : ''}`}
                style={{ backgroundColor: swatch.hex }}
                onClick={() => onChange({ ink: swatch.hex })}
              />
            );
          })}
          <label className="color-picker-btn" title="Custom ink color">
            <input
              type="color"
              aria-label="Custom ink color"
              value={config.ink}
              onChange={(e) => onChange({ ink: e.target.value })}
            />
            <span className="color-picker-ring" />
          </label>
        </div>
      </section>

      {/* Fine-Tuning Sliders */}
      <section className="control-group">
        <h3 className="control-title">Fine-tune</h3>
        <div className="sliders-stack">
          <SliderRow
            id="sl-fur"
            label="Fur length"
            value={config.furLength}
            min={0}
            max={150}
            disabled={!isFabric}
            onChange={(furLength) => onChange({ furLength })}
          />
          <SliderRow
            id="sl-fuzz"
            label="Edge fuzz"
            value={config.edgeFuzz}
            min={0}
            max={150}
            disabled={!isFabric}
            onChange={(edgeFuzz) => onChange({ edgeFuzz })}
          />
          <SliderRow
            id="sl-brightness"
            label="Brightness"
            value={config.brightness}
            min={60}
            max={150}
            onChange={(brightness) => onChange({ brightness })}
          />
          <SliderRow
            id="sl-saturation"
            label="Saturation"
            value={config.saturation}
            min={0}
            max={200}
            onChange={(saturation) => onChange({ saturation })}
          />
          <SliderRow
            id="sl-shadow"
            label="Shadow"
            value={config.shadow}
            min={0}
            max={150}
            onChange={(shadow) => onChange({ shadow })}
          />
          <SliderRow
            id="sl-backlight"
            label="Back light"
            value={config.backLight}
            min={0}
            max={150}
            onChange={(backLight) => onChange({ backLight })}
          />
          <SliderRow
            id="sl-sheen"
            label="Sheen"
            value={config.sheen}
            min={0}
            max={100}
            onChange={(sheen) => onChange({ sheen })}
          />
          <SliderRow
            id="sl-depth"
            label="Depth"
            value={config.depth}
            min={0}
            max={100}
            onChange={(depth) => onChange({ depth })}
          />
          <SliderRow
            id="sl-speed"
            label="Speed"
            value={config.speed}
            min={0.25}
            max={2.5}
            step={0.05}
            unit="×"
            onChange={(speed) => onChange({ speed })}
          />
        </div>
      </section>
    </aside>
  );
}
