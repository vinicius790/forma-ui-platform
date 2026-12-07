import type { ReactiveControllerHost } from 'lit';
import {
  createAudioPlayerController, createCodeGutterController, createDiffViewerController, createDockController,
  createMentionController, createOtpVerificationFlowController, createPullCordController, createRadialMenuController,
  createSidebarRailController, createSlidingNavController, createSpatialCanvasController, createSpatialShowroomController,
  createStatefulUploadController, createTimelineController, createWizardDialogController,
  type AudioPlayerOptions, type CodeGutterOptions, type DiffViewerOptions, type DockOptions,
  type FileLike, type MentionOptions, type OtpVerificationFlowOptions, type PullCordOptions,
  type RadialMenuOptions, type SidebarRailOptions, type SlidingNavOptions, type SpatialCanvasOptions,
  type SpatialShowroomOptions, type StatefulUploadOptions, type TimelineOptions, type WizardDialogOptions,
} from '@forma-ui/core';
import { FormaCallbackBridge } from './index';

export const createLitDock = (host: ReactiveControllerHost, options: DockOptions) =>
  new FormaCallbackBridge(host, (notify) => createDockController({ ...options, onChange: (p, a) => { notify(); options.onChange?.(p, a); } }));
export const createLitTimeline = (host: ReactiveControllerHost, options: TimelineOptions) =>
  new FormaCallbackBridge(host, (notify) => createTimelineController({ ...options, onPlayheadChange: (t) => { notify(); options.onPlayheadChange?.(t); } }));
export const createLitDiffViewer = (host: ReactiveControllerHost, options: DiffViewerOptions) =>
  new FormaCallbackBridge(host, () => createDiffViewerController(options));
export const createLitMention = (host: ReactiveControllerHost, options: MentionOptions) =>
  new FormaCallbackBridge(host, (notify) => createMentionController({ ...options, onSelect: (c, t, cur) => { notify(); options.onSelect?.(c, t, cur); } }));
export const createLitSpatialCanvas = (host: ReactiveControllerHost, options: SpatialCanvasOptions = {}) =>
  new FormaCallbackBridge(host, (notify) => createSpatialCanvasController({ ...options, onTransformChange: (tr) => { notify(); options.onTransformChange?.(tr); } }));
export const createLitAudioPlayer = (host: ReactiveControllerHost, options: AudioPlayerOptions = {}) =>
  new FormaCallbackBridge(host, (notify) => createAudioPlayerController({ ...options, onStateChange: (s) => { notify(); options.onStateChange?.(s); } }));
export const createLitCodeGutter = (host: ReactiveControllerHost, options: CodeGutterOptions) =>
  new FormaCallbackBridge(host, (notify) => createCodeGutterController({ ...options, onChange: () => { notify(); options.onChange?.(); } }));
export const createLitWizardDialog = (host: ReactiveControllerHost, options: WizardDialogOptions) =>
  new FormaCallbackBridge(host, (notify) => createWizardDialogController({ ...options, onClose: () => { notify(); options.onClose?.(); } }));
export const createLitRadialMenu = (host: ReactiveControllerHost, options: RadialMenuOptions) =>
  new FormaCallbackBridge(host, (notify) => createRadialMenuController({ ...options, onOpenChange: (o) => { notify(); options.onOpenChange?.(o); } }));
export const createLitSidebarRail = (host: ReactiveControllerHost, options: SidebarRailOptions) =>
  new FormaCallbackBridge(host, (notify) => createSidebarRailController({ ...options, onExpandedChange: (e) => { notify(); options.onExpandedChange?.(e); } }));
export const createLitPullCord = (host: ReactiveControllerHost, options: PullCordOptions = {}) =>
  new FormaCallbackBridge(host, (notify) => createPullCordController({ ...options, onStopChange: (s, i) => { notify(); options.onStopChange?.(s, i); } }));
export const createLitOtpVerificationFlow = (host: ReactiveControllerHost, options: OtpVerificationFlowOptions = {}) =>
  new FormaCallbackBridge(host, (notify) => createOtpVerificationFlowController({ ...options, onPhaseChange: (p) => { notify(); options.onPhaseChange?.(p); } }));
export const createLitStatefulUpload = <F extends FileLike = FileLike>(host: ReactiveControllerHost, options: StatefulUploadOptions<F> = {}) =>
  new FormaCallbackBridge(host, (notify) => createStatefulUploadController<F>({ ...options, onStageChange: (s) => { notify(); options.onStageChange?.(s); } }));
export const createLitSpatialShowroom = (host: ReactiveControllerHost, options: SpatialShowroomOptions) =>
  new FormaCallbackBridge(host, (notify) => createSpatialShowroomController({ ...options, onCategoryChange: (w) => { notify(); options.onCategoryChange?.(w); } }));
export const createLitSlidingNav = (host: ReactiveControllerHost, options: SlidingNavOptions) =>
  new FormaCallbackBridge(host, (notify) => createSlidingNavController({ ...options, onActiveChange: (item, idx) => { notify(); options.onActiveChange?.(item, idx); } }));
