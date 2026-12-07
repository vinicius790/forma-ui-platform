import {
  createAudioPlayerController, createDiffViewerController, createDockController,
  createOtpVerificationFlowController, createPullCordController, createRadialMenuController,
  createSidebarRailController, createSlidingNavController, createSpatialCanvasController,
  createSpatialShowroomController, createStatefulUploadController, createTimelineController, createWizardDialogController,
  type AudioPlayerOptions, type DiffViewerOptions, type DockOptions, type FileLike,
  type OtpVerificationFlowOptions, type PullCordOptions, type RadialMenuOptions,
  type SidebarRailOptions, type SlidingNavOptions, type SpatialCanvasOptions,
  type SpatialShowroomOptions, type StatefulUploadOptions, type TimelineOptions, type WizardDialogOptions,
} from '@forma-ui/core';
import { createResumableBinding } from './index';

export function createQwikDock(options: DockOptions) {
  return createResumableBinding({ activePaneId: options.activePaneId ?? options.panes[0]?.id ?? null }, (s) =>
    createDockController({ ...options, activePaneId: s.activePaneId, onChange: (p, a) => { s.activePaneId = a; options.onChange?.(p, a); } }),
  );
}
export function createQwikTimeline(options: TimelineOptions) {
  return createResumableBinding({ playhead: options.playhead ?? options.minTime }, (s) =>
    createTimelineController({ ...options, playhead: s.playhead, onPlayheadChange: (t) => { s.playhead = t; options.onPlayheadChange?.(t); } }),
  );
}
export function createQwikDiffViewer(options: DiffViewerOptions) {
  return createResumableBinding({ viewMode: options.viewMode ?? 'unified' }, () => createDiffViewerController(options));
}
export function createQwikSpatialCanvas(options: SpatialCanvasOptions = {}) {
  return createResumableBinding({ x: options.initial?.x ?? 0, y: options.initial?.y ?? 0, zoom: options.initial?.zoom ?? 1 }, (s) =>
    createSpatialCanvasController({ ...options, initial: s, onTransformChange: (tr) => { s.x = tr.x; s.y = tr.y; s.zoom = tr.zoom; options.onTransformChange?.(tr); } }),
  );
}
export function createQwikAudioPlayer(options: AudioPlayerOptions = {}) {
  return createResumableBinding({ playing: false, currentTime: 0 }, (s) =>
    createAudioPlayerController({ ...options, onStateChange: (st) => { s.playing = st.playing; s.currentTime = st.currentTime; options.onStateChange?.(st); } }),
  );
}
export function createQwikWizardDialog(options: WizardDialogOptions) {
  return createResumableBinding({ open: false }, () => createWizardDialogController(options));
}
export function createQwikRadialMenu(options: RadialMenuOptions) {
  return createResumableBinding({ open: options.open ?? options.defaultOpen ?? false }, (s) =>
    createRadialMenuController({ ...options, defaultOpen: s.open, onOpenChange: (o) => { s.open = o; options.onOpenChange?.(o); } }),
  );
}
export function createQwikSidebarRail(options: SidebarRailOptions) {
  return createResumableBinding({ expanded: options.expanded ?? options.defaultExpanded ?? false }, (s) =>
    createSidebarRailController({ ...options, defaultExpanded: s.expanded, onExpandedChange: (e) => { s.expanded = e; options.onExpandedChange?.(e); } }),
  );
}
export function createQwikPullCord(options: PullCordOptions = {}) {
  return createResumableBinding({ stopIndex: options.stopIndex ?? options.defaultStopIndex ?? 0 }, (s) =>
    createPullCordController({ ...options, defaultStopIndex: s.stopIndex, onStopChange: (st, idx) => { s.stopIndex = idx; options.onStopChange?.(st, idx); } }),
  );
}
export function createQwikOtpVerificationFlow(options: OtpVerificationFlowOptions = {}) {
  return createResumableBinding({ phase: options.startCollapsed ? 'collapsed' : 'input' }, (s) =>
    createOtpVerificationFlowController({ ...options, onPhaseChange: (p) => { s.phase = p; options.onPhaseChange?.(p); } }),
  );
}
export function createQwikStatefulUpload<F extends FileLike = FileLike>(options: StatefulUploadOptions<F> = {}) {
  return createResumableBinding({ stage: 'idle', progress: 0 }, (s) =>
    createStatefulUploadController<F>({ ...options, onStageChange: (st) => { s.stage = st; options.onStageChange?.(st); }, onProgressChange: (p) => { s.progress = p; options.onProgressChange?.(p); } }),
  );
}
export function createQwikSpatialShowroom(options: SpatialShowroomOptions) {
  return createResumableBinding({ categoryId: options.defaultCategoryId ?? options.waypoints[0]?.id ?? 'all' }, (s) =>
    createSpatialShowroomController({ ...options, defaultCategoryId: s.categoryId, onCategoryChange: (wp) => { s.categoryId = wp.id; options.onCategoryChange?.(wp); } }),
  );
}
export function createQwikSlidingNav(options: SlidingNavOptions) {
  return createResumableBinding({ activeId: options.defaultActiveId ?? options.items[0]?.id ?? '' }, (s) =>
    createSlidingNavController({ ...options, defaultActiveId: s.activeId, onActiveChange: (item, idx) => { s.activeId = item.id; options.onActiveChange?.(item, idx); } }),
  );
}
