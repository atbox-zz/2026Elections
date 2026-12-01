import React, { useState, useEffect, useRef } from 'react';
import { Palette, Check, RotateCcw, Sun, Moon } from 'lucide-react';

export type BgThemeId =
  | 'midnight'
  | 'obsidian'
  | 'graphite'
  | 'indigo'
  | 'emerald'
  | 'crimson'
  | 'ivory'
  | 'iceblue'
  | 'mint'
  | 'lavender'
  | 'sakura'
  | 'sand'
  | 'custom';

export type BgTone = 'dark' | 'light';

interface BgThemePreset {
  id: Exclude<BgThemeId, 'custom'>;
  name: string;
  tone: BgTone;
  canvasHex: string;
  cardHex: string;
  borderHex: string;
}

const LIGHT_THEME_PRESETS: BgThemePreset[] = [
  {
    id: 'ivory',
    name: '晨光米白',
    tone: 'light',
    canvasHex: '#f6f3eb',
    cardHex: '#ffffff',
    borderHex: '#e5dfd1'
  },
  {
    id: 'iceblue',
    name: '晴空淡藍',
    tone: 'light',
    canvasHex: '#edf5fd',
    cardHex: '#ffffff',
    borderHex: '#cde0f5'
  },
  {
    id: 'mint',
    name: '薄荷淡綠',
    tone: 'light',
    canvasHex: '#ecf8f2',
    cardHex: '#ffffff',
    borderHex: '#cbe7d9'
  },
  {
    id: 'lavender',
    name: '霧紫淡彩',
    tone: 'light',
    canvasHex: '#f3f0fc',
    cardHex: '#ffffff',
    borderHex: '#dcd5f5'
  },
  {
    id: 'sakura',
    name: '柔粉杏暖',
    tone: 'light',
    canvasHex: '#fdf2f5',
    cardHex: '#ffffff',
    borderHex: '#f3d4dd'
  },
  {
    id: 'sand',
    name: '極簡淺灰',
    tone: 'light',
    canvasHex: '#f1f5f9',
    cardHex: '#ffffff',
    borderHex: '#cbd5e1'
  }
];

const DARK_THEME_PRESETS: BgThemePreset[] = [
  {
    id: 'midnight',
    name: '午夜深藍',
    tone: 'dark',
    canvasHex: '#020617',
    cardHex: '#0f172a',
    borderHex: '#1e293b'
  },
  {
    id: 'obsidian',
    name: '純黑曜石',
    tone: 'dark',
    canvasHex: '#050507',
    cardHex: '#111216',
    borderHex: '#22252d'
  },
  {
    id: 'graphite',
    name: '石墨灰銀',
    tone: 'dark',
    canvasHex: '#1b1f27',
    cardHex: '#262c36',
    borderHex: '#38404e'
  },
  {
    id: 'indigo',
    name: '深靛星夜',
    tone: 'dark',
    canvasHex: '#090822',
    cardHex: '#131238',
    borderHex: '#25235c'
  },
  {
    id: 'emerald',
    name: '墨綠戰情',
    tone: 'dark',
    canvasHex: '#031513',
    cardHex: '#092420',
    borderHex: '#143d37'
  },
  {
    id: 'crimson',
    name: '酒紅夜視',
    tone: 'dark',
    canvasHex: '#16070d',
    cardHex: '#240d17',
    borderHex: '#421a2b'
  }
];

const ALL_BG_PRESETS: BgThemePreset[] = [...LIGHT_THEME_PRESETS, ...DARK_THEME_PRESETS];

const STORAGE_THEME_KEY = 'election_bg_theme';
const STORAGE_CUSTOM_HEX_KEY = 'election_bg_custom_hex';

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(ch => ch + ch)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 2, g: 6, b: 23 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map(v => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixWithWhite(rgb: { r: number; g: number; b: number }, amount: number): string {
  return rgbToHex(
    rgb.r + (255 - rgb.r) * amount,
    rgb.g + (255 - rgb.g) * amount,
    rgb.b + (255 - rgb.b) * amount
  );
}

function mixWithBlack(rgb: { r: number; g: number; b: number }, amount: number): string {
  return rgbToHex(
    rgb.r * (1 - amount),
    rgb.g * (1 - amount),
    rgb.b * (1 - amount)
  );
}

/**
 * Derive an accessible surface ladder for either light/pastel or dark custom hex colors.
 */
function buildCustomSurfaceTokens(rawHex: string): {
  tone: BgTone;
  canvas: string;
  card: string;
  border: string;
  elevated: string;
} {
  const rgb = hexToRgb(rawHex);
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;

  if (luminance > 0.52) {
    // Light / pastel custom theme: keep crisp white cards above the tinted canvas
    const isNearWhite = luminance > 0.96;
    return {
      tone: 'light',
      canvas: isNearWhite ? mixWithBlack(rgb, 0.04) : rgbToHex(rgb.r, rgb.g, rgb.b),
      card: isNearWhite ? '#ffffff' : mixWithWhite(rgb, 0.78),
      border: mixWithBlack(rgb, 0.14),
      elevated: mixWithBlack(rgb, 0.22)
    };
  }

  // Dark custom theme: gently lift cards/borders above canvas
  return {
    tone: 'dark',
    canvas: rgbToHex(rgb.r, rgb.g, rgb.b),
    card: mixWithWhite(rgb, 0.06),
    border: mixWithWhite(rgb, 0.13),
    elevated: mixWithWhite(rgb, 0.21)
  };
}

export const BackgroundThemeSelector: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [themeId, setThemeId] = useState<BgThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY) as BgThemeId | null;
      if (saved && (saved === 'custom' || ALL_BG_PRESETS.some(p => p.id === saved))) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'midnight';
  });

  const [customHex, setCustomHex] = useState<string>(() => {
    try {
      const savedHex = localStorage.getItem(STORAGE_CUSTOM_HEX_KEY);
      if (savedHex && /^#[0-9a-fA-F]{6}$/.test(savedHex)) {
        return savedHex;
      }
    } catch {
      // Ignore storage access errors
    }
    return '#eef5fc';
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const customTokens = buildCustomSurfaceTokens(customHex);
  const activePreset = ALL_BG_PRESETS.find(p => p.id === themeId);
  const activeTone: BgTone = themeId === 'custom' ? customTokens.tone : activePreset?.tone || 'dark';

  // Sync theme & tone to document root & localStorage
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-bg-theme', themeId);
    root.setAttribute('data-bg-tone', activeTone);

    if (themeId === 'custom') {
      const tokens = buildCustomSurfaceTokens(customHex);
      root.style.setProperty('--color-slate-950', tokens.canvas);
      root.style.setProperty('--color-slate-900', tokens.card);
      root.style.setProperty('--color-slate-800', tokens.border);
      root.style.setProperty('--color-slate-700', tokens.elevated);
    } else {
      root.style.removeProperty('--color-slate-950');
      root.style.removeProperty('--color-slate-900');
      root.style.removeProperty('--color-slate-800');
      root.style.removeProperty('--color-slate-700');
    }

    try {
      localStorage.setItem(STORAGE_THEME_KEY, themeId);
      localStorage.setItem(STORAGE_CUSTOM_HEX_KEY, customHex);
    } catch {
      // Ignore storage write errors
    }
  }, [themeId, customHex, activeTone]);

  // Close popover on outside click or Escape key
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const currentSwatchHex =
    themeId === 'custom' ? customTokens.canvas : activePreset?.canvasHex || '#020617';
  const currentName = themeId === 'custom' ? '自訂底色' : activePreset?.name || '午夜深藍';

  const renderPresetGrid = (presets: BgThemePreset[]) => (
    <div className="grid grid-cols-2 gap-1.5">
      {presets.map(preset => {
        const isActive = themeId === preset.id;
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => setThemeId(preset.id)}
            className={`p-2 rounded-lg border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
              isActive
                ? 'bg-slate-800 border-sky-400 ring-1 ring-sky-400/40'
                : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-6 h-6 rounded-md border shrink-0 flex items-center justify-center"
                style={{
                  backgroundColor: preset.canvasHex,
                  borderColor: preset.borderHex
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm border border-black/10"
                  style={{ backgroundColor: preset.cardHex }}
                />
              </span>
              <span className="text-xs font-medium text-slate-100 truncate">
                {preset.name}
              </span>
            </div>
            {isActive && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={`底色選擇（目前：${currentName}）`}
        title={`底色選擇：${currentName}`}
        className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
          open
            ? 'bg-slate-800 border-sky-500 text-white'
            : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200 hover:text-white'
        }`}
      >
        <span
          className="w-3 h-3 rounded-full border border-slate-500/60 shrink-0"
          style={{ backgroundColor: currentSwatchHex }}
        />
        <Palette className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="hidden sm:inline">底色</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="選擇戰情室背景底色"
          className="absolute right-0 mt-2 w-76 sm:w-84 max-h-[82vh] overflow-y-auto rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-3.5 z-50 space-y-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-bold text-white">底色選擇</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                {activeTone === 'light' ? '淡色模式' : '深色模式'}
              </span>
            </div>
            {themeId !== 'midnight' && (
              <button
                type="button"
                onClick={() => setThemeId('midnight')}
                className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重設預設</span>
              </button>
            )}
          </div>

          {/* Light / Pastel Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-400">
              <Sun className="w-3.5 h-3.5" />
              <span>淡色清新底色</span>
            </div>
            {renderPresetGrid(LIGHT_THEME_PRESETS)}
          </div>

          {/* Dark Presets */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-400">
              <Moon className="w-3.5 h-3.5" />
              <span>深色戰情底色</span>
            </div>
            {renderPresetGrid(DARK_THEME_PRESETS)}
          </div>

          {/* Custom Color Picker */}
          <div className="pt-2.5 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="custom-bg-color-input"
                className="text-[11px] font-semibold text-slate-300 cursor-pointer"
              >
                自訂底色色盤（支援淡色／深色）
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 uppercase tabular-nums">
                  {customTokens.canvas}
                </span>
                <label
                  htmlFor="custom-bg-color-input"
                  className={`relative inline-flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                    themeId === 'custom'
                      ? 'bg-slate-800 border-sky-400 text-white'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <input
                    id="custom-bg-color-input"
                    type="color"
                    value={customHex}
                    onChange={e => {
                      setCustomHex(e.target.value);
                      setThemeId('custom');
                    }}
                    className="w-4 h-4 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <span>選色</span>
                </label>
              </div>
            </div>
            {themeId === 'custom' && (
              <p className="text-[10px] text-slate-400 leading-snug">
                已自動套用「{customTokens.tone === 'light' ? '淡色高對比' : '深色戰情'}」文字與卡片階層配色。
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
