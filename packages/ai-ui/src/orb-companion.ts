import { createId } from '@forma-ui/core';
import { StreamingMessageController } from './index';

export type AiOrbMode = 'center-loading' | 'docked-fab' | 'drawer-open';

export interface AiPromptSuggestion {
  id: string;
  title: string;
  prompt: string;
}

export interface AiOrbCompanionOptions {
  id?: string;
  assistantName?: string;
  greeting?: string;
  defaultMode?: AiOrbMode;
  suggestions?: readonly AiPromptSuggestion[];
  onModeChange?: (mode: AiOrbMode) => void;
  onPromptSelect?: (suggestion: AiPromptSuggestion) => void;
}

/**
 * Persistent shared-element AI mascot/orb controller (inspired by Ai Dashboard — "Dayo AI").
 * Unifies route-transition center pulsing loader (`center-loading`), bottom-right floating
 * action pill (`docked-fab`, e.g. "Ask Dayo"), and right-side conversational AI drawer (`drawer-open`).
 */
export class AiOrbCompanionController {
  readonly baseId: string;
  readonly stream: StreamingMessageController;
  readonly assistantName: string;
  readonly greeting: string;
  private options: AiOrbCompanionOptions;
  private currentMode: AiOrbMode;
  private activeRouteLabel = '';

  constructor(options: AiOrbCompanionOptions = {}) {
    this.options = options;
    this.baseId = options.id ?? createId('forma-ai-orb');
    this.assistantName = options.assistantName ?? 'Dayo';
    this.greeting = options.greeting ?? `Hi, I'm ${this.assistantName}`;
    this.currentMode = options.defaultMode ?? 'docked-fab';
    this.stream = new StreamingMessageController({ id: `${this.baseId}-stream` });
  }

  get mode(): AiOrbMode {
    return this.currentMode;
  }

  get suggestions(): readonly AiPromptSuggestion[] {
    return this.options.suggestions ?? [];
  }

  get routeContext(): string {
    return this.activeRouteLabel;
  }

  private setMode(next: AiOrbMode): void {
    if (this.currentMode === next) return;
    this.currentMode = next;
    this.options.onModeChange?.(next);
  }

  /** Moves the orb to the center of the viewport during page/module transitions. */
  beginRouteTransition(routeLabel = ''): void {
    this.activeRouteLabel = routeLabel;
    this.setMode('center-loading');
  }

  /** Docks the orb back into the corner FAB once page cards finish mounting. */
  finishRouteTransition(): void {
    if (this.currentMode === 'center-loading') {
      this.setMode('docked-fab');
    }
  }

  openDrawer(): void {
    this.setMode('drawer-open');
  }

  closeDrawer(): void {
    if (this.currentMode === 'drawer-open') {
      this.setMode('docked-fab');
    }
  }

  toggleDrawer(): void {
    if (this.currentMode === 'drawer-open') this.closeDrawer();
    else this.openDrawer();
  }

  triggerSuggestion(suggestionId: string): AiPromptSuggestion | null {
    const found = this.suggestions.find((s) => s.id === suggestionId) ?? null;
    if (!found) return null;
    this.openDrawer();
    this.options.onPromptSelect?.(found);
    return found;
  }

  getOrbProps() {
    return {
      id: `${this.baseId}-orb`,
      role: this.currentMode === 'center-loading' ? ('status' as const) : ('img' as const),
      'aria-busy': this.currentMode === 'center-loading',
      'aria-label':
        this.currentMode === 'center-loading'
          ? `${this.assistantName} is loading ${this.activeRouteLabel || 'view'}`
          : `${this.assistantName} AI companion`,
      'data-orb-mode': this.currentMode,
    };
  }

  getFabProps() {
    const open = this.currentMode === 'drawer-open';
    return {
      id: `${this.baseId}-fab`,
      type: 'button' as const,
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': open,
      'aria-controls': `${this.baseId}-drawer`,
      'aria-label': `Ask ${this.assistantName}`,
      hidden: this.currentMode === 'center-loading',
      'data-orb-mode': this.currentMode,
      onClick: () => this.toggleDrawer(),
    };
  }

  getDrawerProps() {
    const open = this.currentMode === 'drawer-open';
    return {
      id: `${this.baseId}-drawer`,
      role: 'dialog' as const,
      'aria-modal': false,
      'aria-label': `${this.assistantName} Assistant`,
      hidden: !open,
      'data-state': open ? ('open' as const) : ('closed' as const),
      onKeyDown: (e: Pick<KeyboardEvent, 'key' | 'preventDefault'>) => {
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          this.closeDrawer();
        }
      },
    };
  }

  destroy(): void {
    this.stream.destroy();
  }
}

export function createAiOrbCompanionController(options: AiOrbCompanionOptions = {}): AiOrbCompanionController {
  return new AiOrbCompanionController(options);
}
