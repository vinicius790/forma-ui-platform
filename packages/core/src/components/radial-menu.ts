import { createId } from '../primitives/id';

export interface RadialMenuItem {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

export interface RadialOrbitPoint {
  id: string;
  index: number;
  angleDeg: number;
  x: number;
  y: number;
}

export interface RadialMenuOptions {
  id?: string;
  items: readonly RadialMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  radiusPx?: number;
  startAngleDeg?: number;
  sweepDeg?: number;
  closeOnSelect?: boolean;
  morphTriggerToSelection?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (item: RadialMenuItem) => void;
}

/**
 * Headless polar orbital action menu controller (inspired by visionOS Radial Action Menu V20).
 * Computes accessible polar coordinates, roving keyboard navigation, Escape dismissal,
 * and optional trigger icon/label morphing to the active selection.
 */
export class RadialMenuController {
  private options: RadialMenuOptions;
  private internalOpen: boolean;
  private internalSelectedId: string | null;
  private focusedIndex = 0;
  readonly baseId: string;

  constructor(options: RadialMenuOptions) {
    this.options = {
      radiusPx: 92,
      startAngleDeg: -90,
      sweepDeg: 360,
      closeOnSelect: true,
      morphTriggerToSelection: true,
      ...options,
    };
    this.internalOpen = options.defaultOpen ?? false;
    this.internalSelectedId = options.defaultSelectedId ?? null;
    this.baseId = options.id ?? createId('forma-radial-menu');
    this.focusedIndex = this.firstEnabledIndex();
  }

  get items(): readonly RadialMenuItem[] {
    return this.options.items;
  }

  get open(): boolean {
    return this.options.open ?? this.internalOpen;
  }

  get selectedId(): string | null {
    return this.options.selectedId !== undefined ? this.options.selectedId : this.internalSelectedId;
  }

  get selectedItem(): RadialMenuItem | null {
    const id = this.selectedId;
    return id ? (this.options.items.find((item) => item.id === id) ?? null) : null;
  }

  get activeIndex(): number {
    return this.focusedIndex;
  }

  private firstEnabledIndex(): number {
    const idx = this.options.items.findIndex((i) => !i.disabled);
    return idx >= 0 ? idx : 0;
  }

  private moveFocus(step: 1 | -1): void {
    const len = this.options.items.length;
    if (len === 0) return;
    let cursor = this.focusedIndex;
    for (let i = 0; i < len; i += 1) {
      cursor = ((cursor + step) % len + len) % len;
      if (!this.options.items[cursor]?.disabled) {
        this.focusedIndex = cursor;
        return;
      }
    }
  }

  setOpen(next: boolean): void {
    if (next === this.open) return;
    if (this.options.open === undefined) this.internalOpen = next;
    if (next) {
      const selIdx = this.options.items.findIndex((i) => i.id === this.selectedId && !i.disabled);
      this.focusedIndex = selIdx >= 0 ? selIdx : this.firstEnabledIndex();
    }
    this.options.onOpenChange?.(next);
  }

  toggle(): void {
    this.setOpen(!this.open);
  }

  select(id: string): boolean {
    const item = this.options.items.find((entry) => entry.id === id);
    if (!item || item.disabled) return false;
    if (this.options.selectedId === undefined) this.internalSelectedId = item.id;
    this.options.onSelect?.(item);
    if (this.options.closeOnSelect ?? true) this.setOpen(false);
    return true;
  }

  getOrbitLayout(): RadialOrbitPoint[] {
    const count = this.options.items.length;
    if (count === 0) return [];
    const radius = Math.max(16, this.options.radiusPx ?? 92);
    const start = this.options.startAngleDeg ?? -90;
    const sweep = this.options.sweepDeg ?? 360;
    const divisor = Math.abs(sweep) >= 360 ? count : Math.max(1, count - 1);

    return this.options.items.map((item, index) => {
      const angleDeg = start + (sweep / divisor) * index;
      const rad = (angleDeg * Math.PI) / 180;
      const x = this.open ? Math.round(Math.cos(rad) * radius * 100) / 100 : 0;
      const y = this.open ? Math.round(Math.sin(rad) * radius * 100) / 100 : 0;
      return { id: item.id, index, angleDeg: Math.round(angleDeg * 100) / 100, x, y };
    });
  }

  getTriggerProps(defaultLabel = 'Quick actions') {
    const morphed = (this.options.morphTriggerToSelection ?? true) ? this.selectedItem : null;
    return {
      id: `${this.baseId}-trigger`,
      type: 'button' as const,
      'aria-haspopup': 'menu' as const,
      'aria-expanded': this.open,
      'aria-controls': `${this.baseId}-menu`,
      'aria-label': this.open ? `Close ${defaultLabel}` : morphed ? `${defaultLabel}: ${morphed.label}` : defaultLabel,
      'data-state': this.open ? ('open' as const) : ('closed' as const),
      'data-selected-action': morphed?.id,
      onClick: () => this.toggle(),
      onKeyDown: (e: Pick<KeyboardEvent, 'key' | 'preventDefault'>) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.setOpen(true);
        } else if (e.key === 'Escape' && this.open) {
          e.preventDefault();
          this.setOpen(false);
        }
      },
    };
  }

  getMenuProps(label = 'Orbital actions') {
    return {
      id: `${this.baseId}-menu`,
      role: 'menu' as const,
      'aria-label': label,
      hidden: !this.open,
      'data-state': this.open ? ('open' as const) : ('closed' as const),
      onKeyDown: (e: Pick<KeyboardEvent, 'key' | 'preventDefault'>) => {
        if (!this.open) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          this.moveFocus(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          this.moveFocus(-1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          this.focusedIndex = this.firstEnabledIndex();
        } else if (e.key === 'End') {
          e.preventDefault();
          for (let i = this.options.items.length - 1; i >= 0; i -= 1) {
            if (!this.options.items[i]?.disabled) {
              this.focusedIndex = i;
              break;
            }
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          this.setOpen(false);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const current = this.options.items[this.focusedIndex];
          if (current) this.select(current.id);
        }
      },
    };
  }

  getItemProps(index: number) {
    const item = this.options.items[index];
    const orbit = this.getOrbitLayout()[index];
    const isFocused = this.open && this.focusedIndex === index;
    const isSelected = item !== undefined && item.id === this.selectedId;
    return {
      id: `${this.baseId}-item-${item?.id ?? index}`,
      role: 'menuitemradio' as const,
      type: 'button' as const,
      tabIndex: isFocused ? 0 : -1,
      disabled: Boolean(item?.disabled),
      'aria-checked': isSelected,
      'aria-disabled': item?.disabled ? ('true' as const) : undefined,
      'aria-label': item?.label ?? `Action ${index + 1}`,
      'data-active': isFocused ? 'true' : 'false',
      'data-selected': isSelected ? 'true' : 'false',
      'data-orbit-x': orbit?.x ?? 0,
      'data-orbit-y': orbit?.y ?? 0,
      'data-orbit-angle': orbit?.angleDeg ?? 0,
      onFocus: () => {
        this.focusedIndex = index;
      },
      onClick: () => {
        if (item) this.select(item.id);
      },
    };
  }

  destroy(): void {
    // Idempotent cleanup
  }
}

export function createRadialMenuController(options: RadialMenuOptions): RadialMenuController {
  return new RadialMenuController(options);
}
