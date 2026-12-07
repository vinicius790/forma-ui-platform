import { createId } from '../primitives/id';

export type NavIndicatorVariant =
  | 'sliding-pill'
  | 'expanding-active-label'
  | 'floating-notch-dock'
  | 'editorial-numbered-menu';

export interface SlidingNavItem {
  id: string;
  label: string;
  tagline?: string;
  badge?: number | string;
  disabled?: boolean;
}

export interface SlidingNavOptions {
  id?: string;
  variant?: NavIndicatorVariant;
  items: readonly SlidingNavItem[];
  activeId?: string;
  defaultActiveId?: string;
  dir?: 'ltr' | 'rtl';
  satelliteBadgeCount?: number;
  onActiveChange?: (item: SlidingNavItem, index: number) => void;
}

/**
 * Headless navigation indicator & editorial menu controller unifying:
 * - Navigation Tabs V10/V20 (`sliding-pill`, `expanding-active-label` with satellite cart badge,
 *   and `floating-notch-dock` elevated active orb)
 * - Glassy Menu Navigation (`editorial-numbered-menu` with `- Home •` active markers,
 *   formatted `01 / 04` counter, contextual route tagline `"Where everything starts."`,
 *   and kinetic rolling-label state for the `Close` trigger).
 */
export class SlidingNavController {
  private options: SlidingNavOptions;
  private internalActiveId: string;
  private hoveredId: string | null = null;
  private closeRolling = false;
  readonly baseId: string;

  constructor(options: SlidingNavOptions) {
    this.options = { variant: 'sliding-pill', dir: 'ltr', ...options };
    const firstEnabled = options.items.find((i) => !i.disabled)?.id ?? options.items[0]?.id ?? '';
    this.internalActiveId = options.defaultActiveId ?? firstEnabled;
    this.baseId = options.id ?? createId('forma-sliding-nav');
  }

  get variant(): NavIndicatorVariant {
    return this.options.variant ?? 'sliding-pill';
  }

  get items(): readonly SlidingNavItem[] {
    return this.options.items;
  }

  get activeId(): string {
    return this.options.activeId ?? this.internalActiveId;
  }

  get activeIndex(): number {
    const idx = this.options.items.findIndex((i) => i.id === this.activeId);
    return idx >= 0 ? idx : 0;
  }

  get activeItem(): SlidingNavItem | null {
    return this.options.items[this.activeIndex] ?? null;
  }

  /** Focused/hovered editorial route (defaults to active item) for `01 / 04 Where everything starts.` footer. */
  get editorialContext(): { counter: string; tagline: string; item: SlidingNavItem | null } {
    const targetId = this.hoveredId ?? this.activeId;
    const idx = Math.max(0, this.options.items.findIndex((i) => i.id === targetId));
    const item = this.options.items[idx] ?? null;
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      counter: `${pad(idx + 1)} / ${pad(this.options.items.length)}`,
      tagline: item?.tagline ?? '',
      item,
    };
  }

  get isCloseButtonRolling(): boolean {
    return this.closeRolling;
  }

  select(id: string): boolean {
    const idx = this.options.items.findIndex((i) => i.id === id);
    const item = this.options.items[idx];
    if (!item || item.disabled) return false;
    if (this.options.activeId === undefined) this.internalActiveId = item.id;
    this.options.onActiveChange?.(item, idx);
    return true;
  }

  private move(delta: 1 | -1): void {
    const len = this.options.items.length;
    if (len === 0) return;
    let cursor = this.activeIndex;
    for (let i = 0; i < len; i += 1) {
      cursor = ((cursor + delta) % len + len) % len;
      const candidate = this.options.items[cursor];
      if (candidate && !candidate.disabled) {
        this.select(candidate.id);
        return;
      }
    }
  }

  getNavProps(label = 'Primary navigation') {
    const rtl = (this.options.dir ?? 'ltr') === 'rtl';
    return {
      id: this.baseId,
      role: 'tablist' as const,
      'aria-label': label,
      'data-nav-variant': this.variant,
      'data-active-index': this.activeIndex,
      onKeyDown: (e: Pick<KeyboardEvent, 'key' | 'preventDefault'>) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.move(rtl ? -1 : 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.move(rtl ? 1 : -1);
        } else if (e.key === 'ArrowDown' && this.variant === 'editorial-numbered-menu') {
          e.preventDefault();
          this.move(1);
        } else if (e.key === 'ArrowUp' && this.variant === 'editorial-numbered-menu') {
          e.preventDefault();
          this.move(-1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          const first = this.options.items.find((i) => !i.disabled);
          if (first) this.select(first.id);
        } else if (e.key === 'End') {
          e.preventDefault();
          for (let i = this.options.items.length - 1; i >= 0; i -= 1) {
            if (!this.options.items[i]?.disabled) {
              this.select(this.options.items[i]!.id);
              break;
            }
          }
        }
      },
    };
  }

  getItemProps(id: string) {
    const item = this.options.items.find((entry) => entry.id === id);
    const active = this.activeId === id;
    const hovered = this.hoveredId === id;
    const showLabel = this.variant !== 'expanding-active-label' || active;
    return {
      id: `${this.baseId}-tab-${id}`,
      role: 'tab' as const,
      type: 'button' as const,
      tabIndex: active ? 0 : -1,
      disabled: Boolean(item?.disabled),
      'aria-selected': active,
      'aria-label': item?.label ?? id,
      'data-active': active ? 'true' : 'false',
      'data-hovered': hovered ? 'true' : 'false',
      'data-label-expanded': showLabel ? 'true' : 'false',
      'data-notch-elevated': this.variant === 'floating-notch-dock' && active ? 'true' : 'false',
      onPointerEnter: () => {
        this.hoveredId = id;
      },
      onPointerLeave: () => {
        if (this.hoveredId === id) this.hoveredId = null;
      },
      onClick: () => this.select(id),
    };
  }

  getKineticCloseProps(onClose?: () => void) {
    return {
      id: `${this.baseId}-close`,
      type: 'button' as const,
      'aria-label': 'Close navigation menu',
      'data-rolling': this.closeRolling ? 'true' : 'false',
      onPointerEnter: () => {
        this.closeRolling = true;
      },
      onPointerLeave: () => {
        this.closeRolling = false;
      },
      onClick: () => onClose?.(),
    };
  }

  destroy(): void {
    this.hoveredId = null;
    this.closeRolling = false;
  }
}

export function createSlidingNavController(options: SlidingNavOptions): SlidingNavController {
  return new SlidingNavController(options);
}
