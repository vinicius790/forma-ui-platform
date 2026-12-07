/**
 * Platform-neutral material, spatial glass, tactile bevel, LED dot-matrix,
 * and directional illumination tokens derived from the 20 reference showcases.
 */
export const materialTokens = Object.freeze({
  glass: Object.freeze({
    blurSpatial: '28px',
    blurHud: '24px',
    blurSubtle: '16px',
    saturationSpatial: '150%',
    specularRimLight: 'rgba(255, 255, 255, 0.38)',
    specularRimDark: 'rgba(125, 211, 252, 0.28)',
  }),
  tactile: Object.freeze({
    keycapHighlight: 'inset 0 1px 1px rgba(255, 255, 255, 0.92)',
    recessedTrackShadow: 'inset 0 2px 6px rgba(42, 32, 26, 0.12)',
    stickyNoteCurlShadow: '0 8px 18px rgba(42, 32, 26, 0.14)',
    linedPaperPitchPx: 28,
  }),
  ledMatrix: Object.freeze({
    columns: 5,
    rows: 7,
    dotSizePx: 4,
    dotGapPx: 3,
    activeGlow: '0 0 8px currentColor',
  }),
  lampIllumination: Object.freeze({
    off: 'transparent',
    warmAmber: '#f59e0b',
    roseCoral: '#f43f5e',
    coneSpreadDeg: 68,
  }),
});
