import { createId } from '../primitives/id';

export type SidebarGeometry = 'pill' | 'curved-concave' | 'dual-rail' | 'tactile';

export interface SidebarNavChild {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
}

export interface SidebarNavItem {
  id: string;
  label: string;
  badge?: string | number;
  disabled?: boolean;
  children?: readonly SidebarNavChild[];
}

export interface SidebarSpaceDot {
  id: string;
  label: string;
  colorToken: string;
  count?: number;
}

export interface SidebarUtilityAction {
  id: string;
  label: string;
  shortcut?: string;
}

export interface SidebarStorageQuota {
  usedGb: number;
  totalGb: number;
}

export interface SidebarRailOptions {
  id?: string;
  geometry?: SidebarGeometry;
  expanded?: boolean;
  defaultExpanded?: boolean;
  exclusiveGroups?: boolean;
  defaultOpenGroups?: readonly string[];
  activeItemId?: string;
  defaultActiveItemId?: string;
  items: readonly SidebarNavItem[];
  spaces?: readonly SidebarSpaceDot[];
  utilityRail?: readonly SidebarUtilityAction[];
  storage?: SidebarStorageQuota;
  collapsedWidthPx?: number;
  expandedWidthPx?: number;
  minExpandedWidthPx?: number;
  maxExpandedWidthPx?: number;
  toggleShortcutKey?: string;
  onExpandedChange?: (expanded: boolean) => void;
  onActiveItemChange?: (itemId: string) => void;
  onOpenGroupsChange?: (openGroupIds: string[]) => void;
  onWidthChange?: (widthPx: number) => void;
}

/**
 * Headless collapsible spatial sidebar controller covering Glassy Sidebar V10/V15
 * and Curved Concave Sidebar V1/V2: 1:1 collapsed rail tooltips, Mod+B shortcut,
 * drag-to-resize clamping, exclusive/multi nested accordions, dual-rail utilities,
 * and storage ring/bar quota normalization.
 */
export class SidebarRailController {
  private options: SidebarRailOptions;
  private internalExpanded: boolean;
  private internalActiveId: string;
  private openGroups: Set<string>;
  private currentExpandedWidth: number;
  private hoveredRailId: string | null = null;
  readonly baseId: string;

  constructor(options: SidebarRailOptions) {
    this.options = {
      geometry: 'pill',
      exclusiveGroups: true,
      collapsedWidthPx: 68,
      expandedWidthPx: 280,
      minExpandedWidthPx: 232,
      maxExpandedWidthPx: 360,
      toggleShortcutKey: 'b',
      ...options,
    };
    this.internalExpanded = options.defaultExpanded ?? false;
    this.internalActiveId = options.defaultActiveItemId ?? options.items[0]?.id ?? '';
    this.openGroups = new Set(options.defaultOpenGroups ?? []);
    this.currentExpandedWidth = this.clampExpandedWidth(this.options.expandedWidthPx ?? 280);
    this.baseId = options.id ?? createId('forma-sidebar-rail');
  }

  get geometry(): SidebarGeometry {
    return this.options.geometry ?? 'pill';
  }

  get expanded(): boolean {
    return this.options.expanded ?? this.internalExpanded;
  }

  get activeItemId(): string {
    return this.options.activeItemId ?? this.internalActiveId;
  }

  get openGroupIds(): string[] {
    return [...this.openGroups];
  }

  get widthPx(): number {
    return this.expanded ? this.currentExpandedWidth : (this.options.collapsedWidthPx ?? 68);
  }

  get hoveredTooltipId(): string | null {
    return !this.expanded ? this.hoveredRailId : null;
  }

  get storageSummary(): { usedGb: number; totalGb: number; percent: number } | null {
    const st = this.options.storage;
    if (!st || st.totalGb <= 0) return null;
    const ratio = Math.min(1, Math.max(0, st.usedGb / st.totalGb));
    return {
      usedGb: st.usedGb,
      totalGb: st.totalGb,
      percent: Math.round(ratio * 100),
    };
  }

  private clampExpandedWidth(raw: number): number {
    const min = this.options.minExpandedWidthPx ?? 232;
    const max = Math.max(min, this.options.maxExpandedWidthPx ?? 360);
    return Math.min(max, Math.max(min, Math.round(raw)));
  }

  setExpanded(next: boolean): void {
    if (next === this.expanded) return;
    if (this.options.expanded === undefined) this.internalExpanded = next;
    if (next) this.hoveredRailId = null;
    this.options.onExpandedChange?.(next);
  }

  toggle(): void {
    this.setExpanded(!this.expanded);
  }

  resizeTo(pointerWidthPx: number): void {
    const collapseThreshold = ((this.options.collapsedWidthPx ?? 68) + (this.options.minExpandedWidthPx ?? 232)) / 2;
    if (pointerWidthPx < collapseThreshold) {
      this.setExpanded(false);
      return;
    }
    this.setExpanded(true);
    const clamped = this.clampExpandedWidth(pointerWidthPx);
    if (clamped !== this.currentExpandedWidth) {
      this.currentExpandedWidth = clamped;
      this.options.onWidthChange?.(clamped);
    }
  }

  selectItem(itemId: string): boolean {
    const topMatch = this.options.items.find((i) => i.id === itemId);
    if (topMatch?.disabled) return false;
    let found = Boolean(topMatch);
    for (const parent of this.options.items) {
      const child = parent.children?.find((c) => c.id === itemId);
      if (child) {
        if (child.disabled) return false;
        found = true;
        if (!this.openGroups.has(parent.id)) {
          if (this.options.exclusiveGroups ?? true) this.openGroups.clear();
          this.openGroups.add(parent.id);
          this.options.onOpenGroupsChange?.(this.openGroupIds);
        }
      }
    }
    if (!found && !this.options.spaces?.some((s) => s.id === itemId)) return false;
    if (this.options.activeItemId === undefined) this.internalActiveId = itemId;
    this.options.onActiveItemChange?.(itemId);
    return true;
  }

  toggleGroup(groupId: string): boolean {
    const group = this.options.items.find((i) => i.id === groupId && i.children && i.children.length > 0);
    if (!group || group.disabled) return false;
    if (this.openGroups.has(groupId)) {
      this.openGroups.delete(groupId);
    } else {
      if (this.options.exclusiveGroups ?? true) this.openGroups.clear();
      this.openGroups.add(groupId);
    }
    if (!this.expanded) this.setExpanded(true);
    this.options.onOpenGroupsChange?.(this.openGroupIds);
    return true;
  }

  isGroupOpen(groupId: string): boolean {
    return this.openGroups.has(groupId);
  }

  handleGlobalKeyDown(e: Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'preventDefault'>): boolean {
    const shortcut = (this.options.toggleShortcutKey ?? 'b').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === shortcut) {
      e.preventDefault();
      this.toggle();
      return true;
    }
    return false;
  }

  getCollapsedTooltipText(id: string): string | null {
    if (id === '__toggle__') return this.expanded ? 'Collapse (⌘B)' : 'Expand · Click, drag or ⌘B';
    const item = this.options.items.find((entry) => entry.id === id);
    if (!item) return null;
    return item.badge !== undefined ? `${item.label} · ${item.badge} new` : item.label;
  }

  getAsideProps(label = 'Workspace navigation') {
    return {
      id: this.baseId,
      role: 'navigation' as const,
      'aria-label': label,
      'data-state': this.expanded ? ('expanded' as const) : ('collapsed' as const),
      'data-geometry': this.geometry,
      'data-dual-rail': (this.options.utilityRail?.length ?? 0) > 0 ? 'true' : 'false',
      'data-width': this.widthPx,
    };
  }

  getToggleProps() {
    return {
      id: `${this.baseId}-toggle`,
      type: 'button' as const,
      'aria-expanded': this.expanded,
      'aria-controls': this.baseId,
      'aria-label': this.expanded ? 'Collapse sidebar' : 'Expand sidebar (Click, drag or Command+B)',
      'data-state': this.expanded ? ('expanded' as const) : ('collapsed' as const),
      onPointerEnter: () => {
        if (!this.expanded) this.hoveredRailId = '__toggle__';
      },
      onPointerLeave: () => {
        if (this.hoveredRailId === '__toggle__') this.hoveredRailId = null;
      },
      onClick: () => this.toggle(),
    };
  }

  getItemProps(itemId: string) {
    const item = this.options.items.find((entry) => entry.id === itemId);
    const hasChildren = Boolean(item?.children && item.children.length > 0);
    const isOpen = hasChildren && this.isGroupOpen(itemId);
    const isActive = this.activeItemId === itemId;
    return {
      id: `${this.baseId}-item-${itemId}`,
      type: 'button' as const,
      disabled: Boolean(item?.disabled),
      'aria-current': isActive ? ('page' as const) : undefined,
      'aria-expanded': hasChildren ? isOpen : undefined,
      'aria-controls': hasChildren ? `${this.baseId}-group-${itemId}` : undefined,
      'data-active': isActive ? 'true' : 'false',
      'data-state': hasChildren ? (isOpen ? 'open' : 'closed') : undefined,
      onPointerEnter: () => {
        if (!this.expanded) this.hoveredRailId = itemId;
      },
      onPointerLeave: () => {
        if (this.hoveredRailId === itemId) this.hoveredRailId = null;
      },
      onClick: () => {
        if (hasChildren) this.toggleGroup(itemId);
        else this.selectItem(itemId);
      },
    };
  }

  getSubgroupProps(groupId: string) {
    const open = this.expanded && this.isGroupOpen(groupId);
    return {
      id: `${this.baseId}-group-${groupId}`,
      role: 'group' as const,
      hidden: !open,
      'data-state': open ? ('open' as const) : ('closed' as const),
    };
  }

  getChildItemProps(childId: string) {
    const isActive = this.activeItemId === childId;
    return {
      id: `${this.baseId}-subitem-${childId}`,
      type: 'button' as const,
      'aria-current': isActive ? ('page' as const) : undefined,
      'data-active': isActive ? 'true' : 'false',
      onClick: () => this.selectItem(childId),
    };
  }

  destroy(): void {
    this.hoveredRailId = null;
  }
}

export function createSidebarRailController(options: SidebarRailOptions): SidebarRailController {
  return new SidebarRailController(options);
}
