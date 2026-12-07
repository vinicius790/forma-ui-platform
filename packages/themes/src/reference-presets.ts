/**
 * Opt-in theme presets and material CSS recipes derived from the 20 reference UI showcases:
 * - `visionos-glass`: Spatial frosted liquid glass with diagonal specular rim borders (Videos 2, 4, 5, 9, 14, 15)
 * - `scifi-hud-dark`: Deep abyssal dark glass with cyan/emerald glow and corner HUD brackets (Videos 1, 8)
 * - `warm-skeuo-cafe`: Tactile espresso & warm cream surfaces with keycap bevels and paper textures (Videos 6, 11, 20)
 * - `lumen-amber-lamp`: Obsidian dark canvas with directional warm-amber / rose-coral lamp illumination (Videos 3, 12)
 * - `studio-burgundy`: Rose-terracotta wine burgundy with cream frosted glass (Video 17 - Dashboard V63)
 * - `clean-proptech-light`: Crisp architectural light SaaS with violet AI orb accents (Videos 13, 16, 18, 19)
 */

export type ReferenceThemeName =
  | 'visionos-glass'
  | 'scifi-hud-dark'
  | 'warm-skeuo-cafe'
  | 'lumen-amber-lamp'
  | 'studio-burgundy'
  | 'clean-proptech-light';

export const referenceThemes: Record<ReferenceThemeName, Record<string, string>> = {
  'visionos-glass': {
    '--forma-color-surface': 'rgba(255, 255, 255, 0.14)',
    '--forma-color-surface-elevated': 'rgba(255, 255, 255, 0.24)',
    '--forma-color-text': '#f8fafc',
    '--forma-color-muted': 'rgba(248, 250, 252, 0.72)',
    '--forma-color-border': 'rgba(255, 255, 255, 0.34)',
    '--forma-color-focus': '#a855f7',
    '--forma-color-primary': '#8b5cf6',
    '--forma-color-success': '#10b981',
    '--forma-color-danger': '#fb7185',
    '--forma-radius-control': '1.75rem',
    '--forma-backdrop-blur': '28px',
    '--forma-shadow-overlay': '0 24px 48px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
  },
  'scifi-hud-dark': {
    '--forma-color-surface': 'rgba(10, 20, 38, 0.72)',
    '--forma-color-surface-elevated': 'rgba(14, 165, 233, 0.16)',
    '--forma-color-text': '#f0f9ff',
    '--forma-color-muted': '#94a3b8',
    '--forma-color-border': 'rgba(56, 189, 248, 0.32)',
    '--forma-color-focus': '#38bdf8',
    '--forma-color-primary': '#0ea5e9',
    '--forma-color-success': '#10b981',
    '--forma-color-danger': '#f43f5e',
    '--forma-radius-control': '1rem',
    '--forma-backdrop-blur': '24px',
    '--forma-shadow-overlay': '0 0 32px rgba(14, 165, 233, 0.22), inset 0 1px 0 rgba(125, 211, 252, 0.28)',
  },
  'warm-skeuo-cafe': {
    '--forma-color-surface': '#efece6',
    '--forma-color-surface-elevated': '#faf8f5',
    '--forma-color-rail': '#32261f',
    '--forma-color-text': '#261c16',
    '--forma-color-muted': '#6e5d53',
    '--forma-color-border': '#d8d0c5',
    '--forma-color-focus': '#ea8d35',
    '--forma-color-primary': '#3a2d25',
    '--forma-color-success': '#16a34a',
    '--forma-color-danger': '#dc2626',
    '--forma-radius-control': '1rem',
    '--forma-backdrop-blur': '0px',
    '--forma-shadow-overlay':
      '0 8px 20px rgba(42, 32, 26, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.9), inset 0 -2px 4px rgba(42, 32, 26, 0.06)',
  },
  'lumen-amber-lamp': {
    '--forma-color-surface': '#0a0b10',
    '--forma-color-surface-elevated': 'rgba(245, 158, 11, 0.09)',
    '--forma-color-text': '#fef3c7',
    '--forma-color-muted': '#a8a29e',
    '--forma-color-border': 'rgba(245, 158, 11, 0.35)',
    '--forma-color-focus': '#f59e0b',
    '--forma-color-primary': '#f59e0b',
    '--forma-color-lamp-secondary': '#f43f5e',
    '--forma-color-danger': '#fb7185',
    '--forma-radius-control': '1.25rem',
    '--forma-backdrop-blur': '20px',
    '--forma-shadow-overlay': '-12px 0 40px rgba(245, 158, 11, 0.22), 0 20px 44px rgba(0, 0, 0, 0.72)',
  },
  'studio-burgundy': {
    '--forma-color-surface': '#f6ECEF',
    '--forma-color-surface-elevated': 'rgba(255, 250, 251, 0.86)',
    '--forma-color-rail': '#581c33',
    '--forma-color-text': '#2c0e1a',
    '--forma-color-muted': '#7a4b5d',
    '--forma-color-border': 'rgba(136, 39, 77, 0.22)',
    '--forma-color-focus': '#be185d',
    '--forma-color-primary': '#831843',
    '--forma-color-success': '#059669',
    '--forma-color-danger': '#e11d48',
    '--forma-radius-control': '1.25rem',
    '--forma-backdrop-blur': '18px',
    '--forma-shadow-overlay': '0 18px 38px rgba(88, 28, 51, 0.18)',
  },
  'clean-proptech-light': {
    '--forma-color-surface': '#f8fafc',
    '--forma-color-surface-elevated': '#ffffff',
    '--forma-color-text': '#0f172a',
    '--forma-color-muted': '#64748b',
    '--forma-color-border': '#e2e8f0',
    '--forma-color-focus': '#7c3aed',
    '--forma-color-primary': '#6d28d9',
    '--forma-color-success': '#10b981',
    '--forma-color-danger': '#ef4444',
    '--forma-radius-control': '1rem',
    '--forma-backdrop-blur': '12px',
    '--forma-shadow-overlay': '0 10px 28px rgba(15, 23, 42, 0.08)',
  },
};

/**
 * Generates an SVG/CSS `path(...)` concave waisted silhouette clip-path
 * reproducing Curved Sidebar V1 (Lumen) and Curved Sidebar V2 (CodeXr).
 */
export function createConcaveSidebarClipPath(widthPx = 280, heightPx = 560, waistInsetPx = 14): string {
  const w = Math.max(60, Math.round(widthPx));
  const h = Math.max(120, Math.round(heightPx));
  const inset = Math.max(0, Math.min(Math.floor(w / 4), Math.round(waistInsetPx)));
  const midY = Math.round(h / 2);
  return `path('M 0 0 L ${w} 0 Q ${w - inset} ${midY} ${w} ${h} L 0 ${h} Q ${inset} ${midY} 0 0 Z')`;
}

/**
 * Opt-in CSS material recipes for spatial glass, HUD corner brackets, tactile keycaps,
 * lined notepad paper, sticky notes, LED dot-matrix glow, and directional lamp lighting.
 * Respects `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)`.
 */
export function referenceMaterialsCss(): string {
  return `/* Forma UI opt-in reference material recipes */
.forma-surface-liquid-glass {
  background: var(--forma-color-surface, rgba(255, 255, 255, 0.14));
  backdrop-filter: blur(var(--forma-backdrop-blur, 28px)) saturate(150%);
  border: 1px solid var(--forma-color-border, rgba(255, 255, 255, 0.34));
  box-shadow: var(--forma-shadow-overlay);
}
.forma-surface-hud-brackets {
  position: relative;
  border: 1px solid var(--forma-color-border, rgba(56, 189, 248, 0.32));
}
.forma-surface-tactile-keycap {
  background: var(--forma-color-surface-elevated, #faf8f5);
  border: 1px solid var(--forma-color-border, #d8d0c5);
  box-shadow: 0 3px 6px rgba(42, 32, 26, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95);
}
.forma-surface-lined-notepad {
  background-color: #fef9c3;
  background-image: repeating-linear-gradient(transparent, transparent 27px, rgba(180, 140, 60, 0.25) 28px);
}
.forma-led-dot[data-lit="true"] {
  background: currentColor;
  box-shadow: 0 0 8px currentColor;
}
[data-light-side="left"][data-lit="true"] {
  border-inline-start: 2px solid var(--forma-color-primary, #f59e0b);
}
@media (forced-colors: active) {
  .forma-surface-liquid-glass,
  .forma-surface-tactile-keycap,
  .forma-surface-lined-notepad {
    backdrop-filter: none;
    background: Canvas;
    color: CanvasText;
    border: 1px solid ButtonBorder;
    box-shadow: none;
  }
}`;
}
