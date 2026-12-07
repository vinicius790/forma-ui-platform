import { createId } from '../primitives/id';
import { FileUploadController, type FileLike, type FileUploadOptions } from './file-upload';

export type UploadMorphStage = 'idle' | 'drag-over' | 'dropped' | 'uploading' | 'ready' | 'uploaded' | 'error';

export interface StatefulUploadOptions<F extends FileLike = FileLike> extends FileUploadOptions<F> {
  onStageChange?: (stage: UploadMorphStage) => void;
  onProgressChange?: (percent: number) => void;
}

/**
 * 6-stage single-surface morphing file upload state machine (inspired by Upload Animation V2):
 * `idle` ("Drop file to upload") -> `drag-over` (green dashed target) -> `dropped` ("Q3-report.pdf")
 * -> `uploading` (sliding document thumb + floating `70%` tracker) -> `ready` (full green pill)
 * -> `uploaded` (compact `[✓ Uploaded]` pill + celebratory particle flag).
 */
export class StatefulUploadController<F extends FileLike = FileLike> {
  readonly uploader: FileUploadController<F>;
  readonly baseId: string;
  private options: StatefulUploadOptions<F>;
  private currentStage: UploadMorphStage = 'idle';
  private progressValue = 0;
  private activeFileValue: F | null = null;

  constructor(options: StatefulUploadOptions<F> = {}) {
    this.options = options;
    this.baseId = options.id ?? createId('forma-upload-morph');
    this.uploader = new FileUploadController<F>({
      ...options,
      id: this.baseId,
      maxFiles: options.maxFiles ?? 1,
      onFilesChange: (accepted, rejected) => {
        options.onFilesChange?.(accepted, rejected);
        if (rejected.length > 0 && accepted.length === 0) {
          this.activeFileValue = null;
          this.progressValue = 0;
          this.setStage('error');
        } else if (accepted[0]) {
          this.activeFileValue = accepted[0];
          this.progressValue = 0;
          this.setStage('dropped');
        }
      },
    });
  }

  get stage(): UploadMorphStage {
    return this.currentStage;
  }

  get progress(): number {
    return this.progressValue;
  }

  /** Normalized `0..1` horizontal offset for sliding the file icon & floating `%` badge along the pill track. */
  get thumbOffset(): number {
    return Math.round((this.progressValue / 100) * 1000) / 1000;
  }

  get activeFile(): F | null {
    return this.activeFileValue;
  }

  get celebrating(): boolean {
    return this.currentStage === 'uploaded';
  }

  get liveAnnouncement(): string {
    const name = this.activeFileValue?.name ?? 'File';
    switch (this.currentStage) {
      case 'idle':
        return 'Drop file to upload.';
      case 'drag-over':
        return 'Release to drop file.';
      case 'dropped':
        return `${name} selected. Starting upload.`;
      case 'uploading':
        return `Uploading ${name}: ${this.progressValue}%.`;
      case 'ready':
        return `${name} upload complete. Finalizing.`;
      case 'uploaded':
        return `${name} uploaded successfully.`;
      case 'error':
        return 'File rejected. Check format or size.';
    }
  }

  private setStage(next: UploadMorphStage): void {
    if (this.currentStage === next) return;
    this.currentStage = next;
    this.options.onStageChange?.(next);
  }

  setDragOver(over: boolean): void {
    if (this.options.disabled) return;
    if (over && (this.currentStage === 'idle' || this.currentStage === 'error')) {
      this.setStage('drag-over');
    } else if (!over && this.currentStage === 'drag-over') {
      this.setStage('idle');
    }
  }

  dropFile(file: F): void {
    this.uploader.clear();
    this.uploader.addFiles([file]);
  }

  setProgress(percent: number): void {
    if (this.options.disabled || !this.activeFileValue) return;
    const clamped = Math.min(100, Math.max(0, Math.round(percent)));
    this.progressValue = clamped;
    this.options.onProgressChange?.(clamped);
    if (clamped >= 100) {
      this.setStage('ready');
    } else {
      this.setStage('uploading');
    }
  }

  completeUpload(): void {
    if (!this.activeFileValue) return;
    this.progressValue = 100;
    this.setStage('uploaded');
  }

  reset(): void {
    this.activeFileValue = null;
    this.progressValue = 0;
    this.uploader.clear();
    this.setStage('idle');
  }

  getPillProps() {
    const isUploading = this.currentStage === 'uploading' || this.currentStage === 'dropped';
    return {
      id: this.baseId,
      role: isUploading ? ('progressbar' as const) : ('region' as const),
      'aria-valuemin': isUploading ? 0 : undefined,
      'aria-valuemax': isUploading ? 100 : undefined,
      'aria-valuenow': isUploading ? this.progressValue : undefined,
      'aria-label': this.liveAnnouncement,
      'data-upload-stage': this.currentStage,
      'data-celebrating': this.celebrating ? 'true' : 'false',
      onDragOver: (e: Pick<Event, 'preventDefault'>) => {
        e.preventDefault();
        this.setDragOver(true);
      },
      onDragLeave: () => {
        this.setDragOver(false);
      },
      onDrop: (e: Pick<Event, 'preventDefault'> & { dataTransfer?: { files?: ArrayLike<F> } | null }) => {
        e.preventDefault();
        this.setDragOver(false);
        const first = e.dataTransfer?.files?.[0];
        if (first) this.dropFile(first);
      },
    };
  }

  destroy(): void {
    this.uploader.destroy();
  }
}

export function createStatefulUploadController<F extends FileLike = FileLike>(
  options: StatefulUploadOptions<F> = {},
): StatefulUploadController<F> {
  return new StatefulUploadController(options);
}
