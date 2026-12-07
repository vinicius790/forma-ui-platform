import { createId } from '../primitives/id';

export interface LampLightStop {
  id: string;
  label: string;
  lit: boolean;
  accentToken?: string;
}

export interface PullCordOptions {
  id?: string;
  stops?: readonly LampLightStop[];
  stopIndex?: number;
  defaultStopIndex?: number;
  pullThresholdPx?: number;
  maxStretchPx?: number;
  disabled?: boolean;
  onStopChange?: (stop: LampLightStop, index: number) => void;
  onPullProgress?: (pullPx: number, normalized: number) => void;
}

export const DEFAULT_LAMP_STOPS: readonly LampLightStop[] = Object.freeze([
  { id: 'off', label: 'Light off', lit: false, accentToken: 'none' },
  { id: 'warm-amber', label: 'Warm amber light', lit: true, accentToken: '#f59e0b' },
  { id: 'rose-coral', label: 'Rose coral light', lit: true, accentToken: '#f43f5e' },
]);

/**
 * Headless physical pull-cord switch and directional light state controller
 * (inspired by Lamp Login V5 — Lumen Studio).
 * Cycles through multi-stop illumination states via pointer drag-pull or keyboard activation.
 */
export class PullCordController {
  private options: PullCordOptions;
  private stopsList: readonly LampLightStop[];
  private internalIndex: number;
  private dragStartY: number | null = null;
  private currentPullPx = 0;
  readonly baseId: string;

  constructor(options: PullCordOptions = {}) {
    this.stopsList = options.stops && options.stops.length > 0 ? options.stops : DEFAULT_LAMP_STOPS;
    this.options = { pullThresholdPx: 28, maxStretchPx: 64, ...options };
    this.internalIndex = this.normalizeIndex(options.defaultStopIndex ?? 0);
    this.baseId = options.id ?? createId('forma-pull-cord');
  }

  private normalizeIndex(idx: number): number {
    const len = this.stopsList.length;
    return ((Math.trunc(idx) % len) + len) % len;
  }

  get stops(): readonly LampLightStop[] {
    return this.stopsList;
  }

  get stopIndex(): number {
    return this.normalizeIndex(this.options.stopIndex ?? this.internalIndex);
  }

  get currentStop(): LampLightStop {
    return this.stopsList[this.stopIndex] ?? this.stopsList[0]!;
  }

  get isLit(): boolean {
    return this.currentStop.lit;
  }

  get pullPx(): number {
    return this.currentPullPx;
  }

  get pullProgress(): number {
    const threshold = Math.max(8, this.options.pullThresholdPx ?? 28);
    return Math.min(1, Math.max(0, Math.round((this.currentPullPx / threshold) * 1000) / 1000));
  }

  pull(): LampLightStop {
    if (this.options.disabled) return this.currentStop;
    const nextIdx = this.normalizeIndex(this.stopIndex + 1);
    if (this.options.stopIndex === undefined) this.internalIndex = nextIdx;
    const nextStop = this.stopsList[nextIdx]!;
    this.options.onStopChange?.(nextStop, nextIdx);
    return nextStop;
  }

  setStopIndex(index: number): void {
    if (this.options.disabled) return;
    const nextIdx = this.normalizeIndex(index);
    if (nextIdx === this.stopIndex) return;
    if (this.options.stopIndex === undefined) this.internalIndex = nextIdx;
    this.options.onStopChange?.(this.stopsList[nextIdx]!, nextIdx);
  }

  beginDrag(clientY: number): void {
    if (this.options.disabled) return;
    this.dragStartY = clientY;
    this.currentPullPx = 0;
  }

  updateDrag(clientY: number): void {
    if (this.dragStartY === null || this.options.disabled) return;
    const maxStretch = Math.max(16, this.options.maxStretchPx ?? 64);
    const delta = Math.max(0, Math.min(maxStretch, clientY - this.dragStartY));
    this.currentPullPx = Math.round(delta * 100) / 100;
    this.options.onPullProgress?.(this.currentPullPx, this.pullProgress);
  }

  endDrag(): boolean {
    if (this.dragStartY === null) return false;
    const triggered = this.currentPullPx >= (this.options.pullThresholdPx ?? 28);
    this.dragStartY = null;
    this.currentPullPx = 0;
    this.options.onPullProgress?.(0, 0);
    if (triggered) this.pull();
    return triggered;
  }

  getCordHandleProps(label = 'Pull cord to dim') {
    const stop = this.currentStop;
    return {
      id: `${this.baseId}-handle`,
      type: 'button' as const,
      disabled: Boolean(this.options.disabled),
      'aria-label': `${label} (Current: ${stop.label})`,
      'aria-pressed': stop.lit,
      'data-illumination': stop.id,
      'data-lit': stop.lit ? 'true' : 'false',
      'data-pull-px': this.currentPullPx,
      onClick: () => {
        if (this.dragStartY === null) this.pull();
      },
      onKeyDown: (e: Pick<KeyboardEvent, 'key' | 'preventDefault'>) => {
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.pull();
        }
      },
    };
  }

  getIlluminatedSurfaceProps(lightSourceSide: 'left' | 'right' | 'top' = 'left') {
    const stop = this.currentStop;
    return {
      id: `${this.baseId}-surface`,
      'aria-hidden': !stop.lit,
      inert: !stop.lit ? true : undefined,
      'data-lit': stop.lit ? 'true' : 'false',
      'data-illumination': stop.id,
      'data-light-side': lightSourceSide,
    };
  }

  destroy(): void {
    this.dragStartY = null;
    this.currentPullPx = 0;
  }
}

export function createPullCordController(options: PullCordOptions = {}): PullCordController {
  return new PullCordController(options);
}
