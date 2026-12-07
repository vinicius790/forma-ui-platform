import { onBeforeUnmount, ref } from 'vue';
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

export function useDock(options: DockOptions) {
  const activePaneId = ref(options.activePaneId ?? options.panes[0]?.id ?? null);
  const controller = createDockController({ ...options, onChange: (p, a) => { activePaneId.value = a; options.onChange?.(p, a); } });
  onBeforeUnmount(() => controller.destroy());
  return { activePaneId, controller };
}
export function useTimeline(options: TimelineOptions) {
  const playhead = ref(options.playhead ?? options.minTime);
  const controller = createTimelineController({ ...options, onPlayheadChange: (t) => { playhead.value = t; options.onPlayheadChange?.(t); } });
  onBeforeUnmount(() => controller.destroy());
  return { playhead, controller };
}
export function useDiffViewer(options: DiffViewerOptions) {
  const controller = createDiffViewerController(options);
  onBeforeUnmount(() => controller.destroy());
  return { controller };
}
export function useMention(options: MentionOptions) {
  const controller = createMentionController(options);
  onBeforeUnmount(() => controller.destroy());
  return { controller };
}
export function useSpatialCanvas(options: SpatialCanvasOptions = {}) {
  const controller = createSpatialCanvasController(options);
  const transform = ref(controller.transform);
  onBeforeUnmount(() => controller.destroy());
  return { transform, controller };
}
export function useAudioPlayer(options: AudioPlayerOptions = {}) {
  const state = ref({ playing: false, muted: false, currentTime: 0, duration: options.duration ?? 0, volume: options.volume ?? 1, playbackRate: options.playbackRate ?? 1 });
  const controller = createAudioPlayerController({ ...options, onStateChange: (s) => { state.value = { ...s }; options.onStateChange?.(s); } });
  onBeforeUnmount(() => controller.destroy());
  return { state, controller };
}
export function useCodeGutter(options: CodeGutterOptions) {
  const controller = createCodeGutterController(options);
  onBeforeUnmount(() => controller.destroy());
  return { controller };
}
export function useWizardDialog(options: WizardDialogOptions) {
  const controller = createWizardDialogController(options);
  onBeforeUnmount(() => controller.destroy());
  return { controller };
}
export function useRadialMenu(options: RadialMenuOptions) {
  const open = ref(options.open ?? options.defaultOpen ?? false);
  const controller = createRadialMenuController({ ...options, onOpenChange: (o) => { open.value = o; options.onOpenChange?.(o); } });
  onBeforeUnmount(() => controller.destroy());
  return { open, controller };
}
export function useSidebarRail(options: SidebarRailOptions) {
  const expanded = ref(options.expanded ?? options.defaultExpanded ?? false);
  const controller = createSidebarRailController({ ...options, onExpandedChange: (e) => { expanded.value = e; options.onExpandedChange?.(e); } });
  onBeforeUnmount(() => controller.destroy());
  return { expanded, controller };
}
export function usePullCord(options: PullCordOptions = {}) {
  const controller = createPullCordController(options);
  const isLit = ref(controller.isLit);
  onBeforeUnmount(() => controller.destroy());
  return { isLit, controller };
}
export function useOtpVerificationFlow(options: OtpVerificationFlowOptions = {}) {
  const controller = createOtpVerificationFlowController(options);
  const phase = ref(controller.phase);
  onBeforeUnmount(() => controller.destroy());
  return { phase, controller };
}
export function useStatefulUpload<F extends FileLike = FileLike>(options: StatefulUploadOptions<F> = {}) {
  const controller = createStatefulUploadController<F>(options);
  const stage = ref(controller.stage);
  onBeforeUnmount(() => controller.destroy());
  return { stage, controller };
}
export function useSpatialShowroom(options: SpatialShowroomOptions) {
  const controller = createSpatialShowroomController(options);
  onBeforeUnmount(() => controller.destroy());
  return { controller };
}
export function useSlidingNav(options: SlidingNavOptions) {
  const controller = createSlidingNavController(options);
  const activeId = ref(controller.activeId);
  onBeforeUnmount(() => controller.destroy());
  return { activeId, controller };
}
