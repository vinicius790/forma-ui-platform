import { useEffect, useRef, useState } from 'react';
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

function useLazyV100<C extends { destroy(): void }>(factory: () => C): C {
  const ref = useRef<C | null>(null);
  if (!ref.current) ref.current = factory();
  useEffect(() => { const c = ref.current; return () => { c?.destroy(); ref.current = null; }; }, []);
  return ref.current;
}

export function useDock(options: DockOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createDockController({ ...options, onChange: (p, a) => { bump((n) => n + 1); options.onChange?.(p, a); } }));
  return { panes: controller.panes, activePaneId: controller.activePaneId, maximizedPane: controller.maximizedPane, controller };
}
export function useTimeline(options: TimelineOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createTimelineController({ ...options, onPlayheadChange: (t) => { bump((n) => n + 1); options.onPlayheadChange?.(t); }, onSelectChange: (id) => { bump((n) => n + 1); options.onSelectChange?.(id); } }));
  return { playhead: controller.playhead, zoom: controller.zoom, selectedItemId: controller.selectedItemId, controller };
}
export function useDiffViewer(options: DiffViewerOptions) {
  const controller = useLazyV100(() => createDiffViewerController(options));
  return { lines: controller.lines, stats: controller.stats, viewMode: controller.viewMode, controller };
}
export function useMention(options: MentionOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createMentionController({ ...options, onSelect: (c, t, cur) => { bump((n) => n + 1); options.onSelect?.(c, t, cur); } }));
  return { open: controller.open, candidates: controller.filteredCandidates, controller };
}
export function useSpatialCanvas(options: SpatialCanvasOptions = {}) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createSpatialCanvasController({ ...options, onTransformChange: (tr) => { bump((n) => n + 1); options.onTransformChange?.(tr); } }));
  return { transform: controller.transform, canvasProps: controller.getCanvasProps(), controller };
}
export function useAudioPlayer(options: AudioPlayerOptions = {}) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createAudioPlayerController({ ...options, onStateChange: (s) => { bump((n) => n + 1); options.onStateChange?.(s); } }));
  return { state: controller.state, scrubberProps: controller.getScrubberProps(), controller };
}
export function useCodeGutter(options: CodeGutterOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createCodeGutterController({ ...options, onChange: () => { bump((n) => n + 1); options.onChange?.(); } }));
  return { breakpoints: controller.breakpoints, visibleLines: controller.getVisibleLines(), controller };
}
export function useWizardDialog(options: WizardDialogOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createWizardDialogController({ ...options, onClose: () => { bump((n) => n + 1); options.onClose?.(); } }));
  return { open: controller.open, phase: controller.phase, dialogProps: controller.getDialogProps(), controller };
}
export function useRadialMenu(options: RadialMenuOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createRadialMenuController({ ...options, onOpenChange: (o) => { bump((n) => n + 1); options.onOpenChange?.(o); }, onSelect: (i) => { bump((n) => n + 1); options.onSelect?.(i); } }));
  return { open: controller.open, selectedItem: controller.selectedItem, orbit: controller.getOrbitLayout(), controller };
}
export function useSidebarRail(options: SidebarRailOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createSidebarRailController({ ...options, onExpandedChange: (e) => { bump((n) => n + 1); options.onExpandedChange?.(e); }, onActiveItemChange: (id) => { bump((n) => n + 1); options.onActiveItemChange?.(id); }, onOpenGroupsChange: (g) => { bump((n) => n + 1); options.onOpenGroupsChange?.(g); } }));
  return { expanded: controller.expanded, activeItemId: controller.activeItemId, widthPx: controller.widthPx, controller };
}
export function usePullCord(options: PullCordOptions = {}) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createPullCordController({ ...options, onStopChange: (s, idx) => { bump((n) => n + 1); options.onStopChange?.(s, idx); } }));
  return { stop: controller.currentStop, isLit: controller.isLit, handleProps: controller.getCordHandleProps(), controller };
}
export function useOtpVerificationFlow(options: OtpVerificationFlowOptions = {}) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createOtpVerificationFlowController({ ...options, onPhaseChange: (p) => { bump((n) => n + 1); options.onPhaseChange?.(p); } }));
  return { phase: controller.phase, filledCount: controller.filledCount, controller };
}
export function useStatefulUpload<F extends FileLike = FileLike>(options: StatefulUploadOptions<F> = {}) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createStatefulUploadController<F>({ ...options, onStageChange: (s) => { bump((n) => n + 1); options.onStageChange?.(s); }, onProgressChange: (p) => { bump((n) => n + 1); options.onProgressChange?.(p); } }));
  return { stage: controller.stage, progress: controller.progress, pillProps: controller.getPillProps(), controller };
}
export function useSpatialShowroom(options: SpatialShowroomOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createSpatialShowroomController({ ...options, onCategoryChange: (w) => { bump((n) => n + 1); options.onCategoryChange?.(w); }, onProductSelect: (p) => { bump((n) => n + 1); options.onProductSelect?.(p); }, onCarouselModeChange: (m) => { bump((n) => n + 1); options.onCarouselModeChange?.(m); } }));
  return { activeCategoryId: controller.activeCategoryId, selectedProduct: controller.selectedProduct, carouselMode: controller.carouselMode, controller };
}
export function useSlidingNav(options: SlidingNavOptions) {
  const [, bump] = useState(0);
  const controller = useLazyV100(() => createSlidingNavController({ ...options, onActiveChange: (item, idx) => { bump((n) => n + 1); options.onActiveChange?.(item, idx); } }));
  return { activeId: controller.activeId, editorialContext: controller.editorialContext, controller };
}
