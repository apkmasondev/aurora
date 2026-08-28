export type VideoState = 'cold' | 'warm' | 'active' | 'cooling' | 'suspended';
export type VideoId = 'borealis' | 'australis';

interface ManagedVideo {
  id: VideoId;
  element: HTMLVideoElement;
  state: VideoState;
  generation: number;
  coolingTimer?: number;
}

export interface VideoDiagnostics {
  id: VideoId;
  state: VideoState;
  playing: boolean;
  droppedFrames: number;
  totalFrames: number;
}

export class VideoLifecycle {
  readonly videos: Map<VideoId, ManagedVideo>;
  private desiredActive: VideoId | null = null;
  private hidden = document.hidden;
  private reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(elements: HTMLVideoElement[]) {
    this.videos = new Map(
      elements.map((element) => {
        const id = element.dataset.video as VideoId;
        return [id, { id, element, state: 'cold' as VideoState, generation: 0 }];
      }),
    );
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      for (const video of this.videos.values()) {
        this.cancelCooling(video);
        video.generation += 1;
        video.element.pause();
        this.detachSource(video);
        video.state = 'cold';
      }
      return;
    }
    void this.reconcile();
  }

  setVisibility(hidden: boolean): void {
    this.hidden = hidden;
    if (hidden) {
      for (const video of this.videos.values()) {
        video.generation += 1;
        video.element.pause();
        video.state = 'suspended';
      }
      return;
    }
    void this.reconcile();
  }

  setActive(id: VideoId | null): void {
    this.desiredActive = id;
    void this.reconcile();
  }

  warm(id: VideoId): void {
    const video = this.videos.get(id);
    if (!video || video.state === 'active' || this.hidden || this.reducedMotion) return;
    this.cancelCooling(video);
    this.attachSource(video);
    video.state = 'warm';
  }

  cool(id: VideoId): void {
    const video = this.videos.get(id);
    if (!video || video.state === 'cold') return;
    video.generation += 1;
    video.element.pause();
    video.state = 'cooling';
    this.cancelCooling(video);
    video.coolingTimer = window.setTimeout(() => {
      video.coolingTimer = undefined;
      if (this.desiredActive === id) return;
      this.detachSource(video);
      video.state = 'cold';
    }, 1800);
  }

  diagnostics(): VideoDiagnostics[] {
    return [...this.videos.values()].map(({ id, state, element }) => {
      const quality = element.getVideoPlaybackQuality?.();
      return {
        id,
        state,
        playing: !element.paused && !element.ended,
        droppedFrames: quality?.droppedVideoFrames ?? 0,
        totalFrames: quality?.totalVideoFrames ?? 0,
      };
    });
  }

  destroy(): void {
    for (const video of this.videos.values()) {
      this.cancelCooling(video);
      video.generation += 1;
      video.element.pause();
      this.detachSource(video);
      video.state = 'cold';
    }
  }

  private attachSource(video: ManagedVideo): void {
    if (video.element.src) return;
    const source = video.element.dataset.src;
    if (!source) return;
    video.element.src = source;
    video.element.load();
  }

  private detachSource(video: ManagedVideo): void {
    if (!video.element.src) return;
    video.element.removeAttribute('src');
    video.element.load();
  }

  private cancelCooling(video: ManagedVideo): void {
    if (!video.coolingTimer) return;
    window.clearTimeout(video.coolingTimer);
    video.coolingTimer = undefined;
  }

  private async reconcile(): Promise<void> {
    const target = this.hidden || this.reducedMotion ? null : this.desiredActive;
    const tasks: Promise<void>[] = [];

    for (const video of this.videos.values()) {
      if (video.id !== target) {
        video.generation += 1;
        video.element.pause();
        if (video.state !== 'suspended') video.state = video.element.src ? 'warm' : 'cold';
        continue;
      }

      this.cancelCooling(video);
      this.attachSource(video);
      const generation = ++video.generation;
      video.state = 'active';
      tasks.push(
        video.element.play().then(() => {
          if (generation !== video.generation || target !== this.desiredActive || this.hidden || this.reducedMotion) {
            video.element.pause();
            video.state = video.element.src ? 'warm' : 'cold';
          }
        }).catch(() => {
          if (generation === video.generation) video.state = 'warm';
        }),
      );
    }

    await Promise.all(tasks);
  }
}
