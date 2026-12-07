import { DestroyRef, inject, signal } from '@angular/core';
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
import { ownFormaController } from './index';

export function injectDock(options: DockOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  const activePaneId = signal(options.activePaneId ?? options.panes[0]?.id ?? null);
  const controller = ownFormaController(() => createDockController({ ...options, onChange: (p, a) => { activePaneId.set(a); options.onChange?.(p, a); } }), destroyRef);
  return { activePaneId: activePaneId.asReadonly(), controller };
}
export function injectTimeline(options: TimelineOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  const playhead = signal(options.playhead ?? options.minTime);
  const controller = ownFormaController(() => createTimelineController({ ...options, onPlayheadChange: (t) => { playhead.set(t); options.onPlayheadChange?.(t); } }), destroyRef);
  return { playhead: playhead.asReadonly(), controller };
}
export function injectDiffViewer(options: DiffViewerOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createDiffViewerController(options), destroyRef) };
}
export function injectMention(options: MentionOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createMentionController(options), destroyRef) };
}
export function injectSpatialCanvas(options: SpatialCanvasOptions = {}, destroyRef: DestroyRef = inject(DestroyRef)) {
  const transform = signal({ x: options.initial?.x ?? 0, y: options.initial?.y ?? 0, zoom: options.initial?.zoom ?? 1 });
  const controller = ownFormaController(() => createSpatialCanvasController({ ...options, onTransformChange: (tr) => { transform.set(tr); options.onTransformChange?.(tr); } }), destroyRef);
  return { transform: transform.asReadonly(), controller };
}
export function injectAudioPlayer(options: AudioPlayerOptions = {}, destroyRef: DestroyRef = inject(DestroyRef)) {
  const state = signal({ playing: false, muted: false, currentTime: 0, duration: options.duration ?? 0, volume: options.volume ?? 1, playbackRate: options.playbackRate ?? 1 });
  const controller = ownFormaController(() => createAudioPlayerController({ ...options, onStateChange: (s) => { state.set({ ...s }); options.onStateChange?.(s); } }), destroyRef);
  return { state: state.asReadonly(), controller };
}
export function injectCodeGutter(options: CodeGutterOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createCodeGutterController(options), destroyRef) };
}
export function injectWizardDialog(options: WizardDialogOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createWizardDialogController(options), destroyRef) };
}
export function injectRadialMenu(options: RadialMenuOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  const open = signal(options.open ?? options.defaultOpen ?? false);
  const controller = ownFormaController(() => createRadialMenuController({ ...options, onOpenChange: (o) => { open.set(o); options.onOpenChange?.(o); } }), destroyRef);
  return { open: open.asReadonly(), controller };
}
export function injectSidebarRail(options: SidebarRailOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  const expanded = signal(options.expanded ?? options.defaultExpanded ?? false);
  const controller = ownFormaController(() => createSidebarRailController({ ...options, onExpandedChange: (e) => { expanded.set(e); options.onExpandedChange?.(e); } }), destroyRef);
  return { expanded: expanded.asReadonly(), controller };
}
export function injectPullCord(options: PullCordOptions = {}, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createPullCordController(options), destroyRef) };
}
export function injectOtpVerificationFlow(options: OtpVerificationFlowOptions = {}, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createOtpVerificationFlowController(options), destroyRef) };
}
export function injectStatefulUpload<F extends FileLike = FileLike>(options: StatefulUploadOptions<F> = {}, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createStatefulUploadController<F>(options), destroyRef) };
}
export function injectSpatialShowroom(options: SpatialShowroomOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createSpatialShowroomController(options), destroyRef) };
}
export function injectSlidingNav(options: SlidingNavOptions, destroyRef: DestroyRef = inject(DestroyRef)) {
  return { controller: ownFormaController(() => createSlidingNavController(options), destroyRef) };
}
