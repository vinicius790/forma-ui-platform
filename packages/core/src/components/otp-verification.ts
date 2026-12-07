import { createId } from '../primitives/id';
import { OtpInputController, type OtpMode } from './otp-input';

export type OtpFlowPhase = 'collapsed' | 'input' | 'merging' | 'verifying' | 'verified' | 'error';

export type OtpVisualVariant = 'hud-v20' | 'visionos-merge-v15' | 'dot-matrix-v11';

/**
 * Pure 5x7 LED dot-matrix bitmap glyphs (1 = lit LED, 0 = dim LED)
 * matching OTP Animation V11 (digits 0-9, baseline cursor '_', and emerald checkmark '✓').
 */
export const DOT_MATRIX_5X7: Readonly<Record<string, readonly (readonly (0 | 1)[])[]>> = Object.freeze({
  '': [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ],
  _: [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ],
  '0': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 1, 1],
    [1, 0, 1, 0, 1],
    [1, 1, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '1': [
    [0, 0, 1, 0, 0],
    [0, 1, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 1, 1, 0],
  ],
  '2': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1],
  ],
  '3': [
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0],
  ],
  '4': [
    [0, 0, 0, 1, 0],
    [0, 0, 1, 1, 0],
    [0, 1, 0, 1, 0],
    [1, 0, 0, 1, 0],
    [1, 1, 1, 1, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 0, 1, 0],
  ],
  '5': [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '6': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 0],
    [1, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '7': [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 1, 0, 0, 0],
  ],
  '8': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '9': [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 1],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  '✓': [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 1],
    [1, 0, 1, 1, 0],
    [1, 1, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ],
});

export function getDotMatrixGlyph(char: string, isFocusedCursor = false): readonly (readonly (0 | 1)[])[] {
  if (char && DOT_MATRIX_5X7[char]) return DOT_MATRIX_5X7[char]!;
  return isFocusedCursor ? DOT_MATRIX_5X7['_']! : DOT_MATRIX_5X7['']!;
}

export interface OtpVerificationFlowOptions {
  id?: string;
  length?: number;
  mode?: OtpMode;
  variant?: OtpVisualVariant;
  startCollapsed?: boolean;
  autoVerify?: boolean;
  demoCode?: string;
  wrongDemoCode?: string;
  resendCooldownSec?: number;
  mergeStageMs?: number;
  verifyCode?: (code: string) => boolean | Promise<boolean>;
  onPhaseChange?: (phase: OtpFlowPhase) => void;
  onVerified?: (code: string) => void;
}

/**
 * Multi-stage headless OTP choreography controller unifying:
 * - Glassy OTP V20 (collapsed icon morph -> auto-verify -> HUD cyan-to-emerald confirmation)
 * - Glassy OTP V15 (Demo toolbar `Autofill` / `Try wrong` / `Replay demo` + 2x2 X-beam merge stage)
 * - OTP Animation V11 (5x7 LED Dot-Matrix slots + emerald LED checkmark settlement)
 */
export class OtpVerificationFlowController {
  readonly input: OtpInputController;
  readonly baseId: string;
  private options: OtpVerificationFlowOptions;
  private currentPhase: OtpFlowPhase;
  private remainingResendSec: number;
  private mergeTimer: ReturnType<typeof setTimeout> | null = null;
  private resendTimer: ReturnType<typeof setInterval> | null = null;
  private verificationSeq = 0;
  private destroyed = false;

  constructor(options: OtpVerificationFlowOptions = {}) {
    this.options = {
      length: 4,
      variant: 'hud-v20',
      startCollapsed: false,
      autoVerify: true,
      demoCode: (options.length ?? 4) === 6 ? '343434' : '2468',
      wrongDemoCode: (options.length ?? 4) === 6 ? '000000' : '9999',
      resendCooldownSec: 30,
      mergeStageMs: 0,
      ...options,
    };
    this.baseId = options.id ?? createId('forma-otp-flow');
    this.currentPhase = options.startCollapsed ? 'collapsed' : 'input';
    this.remainingResendSec = Math.max(0, this.options.resendCooldownSec ?? 30);
    this.input = new OtpInputController({
      id: `${this.baseId}-otp`,
      length: this.options.length ?? 4,
      mode: this.options.mode ?? 'numeric',
      onComplete: (code) => {
        if (this.options.autoVerify ?? true) void this.submit(code);
      },
    });
  }

  get phase(): OtpFlowPhase {
    return this.currentPhase;
  }

  get variant(): OtpVisualVariant {
    return this.options.variant ?? 'hud-v20';
  }

  get resendSeconds(): number {
    return this.remainingResendSec;
  }

  get canResend(): boolean {
    return this.remainingResendSec === 0 && (this.currentPhase === 'input' || this.currentPhase === 'error');
  }

  get filledCount(): number {
    return this.input.values.filter((v) => v.length === 1).length;
  }

  get liveAnnouncement(): string {
    switch (this.currentPhase) {
      case 'collapsed':
        return 'Verification prompt collapsed.';
      case 'input':
        return `Enter ${this.input.length}-digit verification code.`;
      case 'merging':
      case 'verifying':
        return 'Verifying code...';
      case 'verified':
        return 'Verified successfully.';
      case 'error':
        return 'Invalid verification code. Please try again.';
    }
  }

  private setPhase(next: OtpFlowPhase): void {
    if (this.destroyed || this.currentPhase === next) return;
    this.currentPhase = next;
    this.options.onPhaseChange?.(next);
  }

  expand(): void {
    if (this.currentPhase === 'collapsed') this.setPhase('input');
  }

  startResendCountdown(): void {
    this.stopResendCountdown();
    this.remainingResendSec = Math.max(0, this.options.resendCooldownSec ?? 30);
    if (this.remainingResendSec === 0) return;
    this.resendTimer = setInterval(() => {
      if (this.remainingResendSec > 0) this.remainingResendSec -= 1;
      else this.stopResendCountdown();
    }, 1000);
  }

  stopResendCountdown(): void {
    if (this.resendTimer !== null) {
      clearInterval(this.resendTimer);
      this.resendTimer = null;
    }
  }

  resend(): boolean {
    if (!this.canResend) return false;
    this.replay();
    this.startResendCountdown();
    return true;
  }

  async submit(explicitCode?: string): Promise<boolean> {
    if (this.destroyed) return false;
    const code = explicitCode ?? this.input.value;
    if (code.length < this.input.length) return false;

    const seq = ++this.verificationSeq;
    const mergeMs = this.options.mergeStageMs ?? 0;

    if (mergeMs > 0 && this.variant === 'visionos-merge-v15') {
      this.setPhase('merging');
      await new Promise<void>((resolve) => {
        this.mergeTimer = setTimeout(resolve, mergeMs);
      });
      if (this.destroyed || seq !== this.verificationSeq) return false;
    }

    this.setPhase('verifying');
    const validator = this.options.verifyCode ?? ((candidate: string) => candidate !== this.options.wrongDemoCode);
    const ok = await validator(code);
    if (this.destroyed || seq !== this.verificationSeq) return false;

    if (ok) {
      this.setPhase('verified');
      this.options.onVerified?.(code);
      return true;
    }
    this.setPhase('error');
    return false;
  }

  autofillDemo(): void {
    if (this.currentPhase === 'collapsed') this.expand();
    else if (this.currentPhase !== 'input') this.setPhase('input');
    this.input.clear();
    this.input.paste(this.options.demoCode ?? '2468', 0);
  }

  tryWrongDemo(): void {
    if (this.currentPhase === 'collapsed') this.expand();
    else if (this.currentPhase !== 'input') this.setPhase('input');
    this.input.clear();
    this.input.paste(this.options.wrongDemoCode ?? '9999', 0);
  }

  replay(): void {
    this.verificationSeq += 1;
    if (this.mergeTimer !== null) {
      clearTimeout(this.mergeTimer);
      this.mergeTimer = null;
    }
    this.input.clear();
    this.setPhase(this.options.startCollapsed ? 'collapsed' : 'input');
  }

  getSlotDotMatrix(index: number): readonly (readonly (0 | 1)[])[] {
    if (this.currentPhase === 'verified') return DOT_MATRIX_5X7['✓']!;
    const char = this.input.values[index] ?? '';
    const showCursor = this.currentPhase === 'input' && char === '' && this.input.focusedIndex === index;
    return getDotMatrixGlyph(char, showCursor);
  }

  getContainerProps() {
    return {
      id: this.baseId,
      role: 'region' as const,
      'aria-busy': this.currentPhase === 'merging' || this.currentPhase === 'verifying',
      'data-phase': this.currentPhase,
      'data-variant': this.variant,
      'data-filled': `${this.filledCount}/${this.input.length}`,
    };
  }

  getLiveRegionProps() {
    return {
      id: `${this.baseId}-status`,
      role: 'status' as const,
      'aria-live': 'polite' as const,
      'aria-atomic': 'true' as const,
    };
  }

  destroy(): void {
    this.destroyed = true;
    this.verificationSeq += 1;
    if (this.mergeTimer !== null) {
      clearTimeout(this.mergeTimer);
      this.mergeTimer = null;
    }
    this.stopResendCountdown();
    this.input.destroy();
  }
}

export function createOtpVerificationFlowController(
  options: OtpVerificationFlowOptions = {},
): OtpVerificationFlowController {
  return new OtpVerificationFlowController(options);
}
