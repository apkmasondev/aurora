import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VideoLifecycle } from './video-lifecycle';

interface FakeVideo {
  dataset: { video: string; src: string };
  src: string;
  paused: boolean;
  ended: boolean;
  pause: ReturnType<typeof vi.fn>;
  play: ReturnType<typeof vi.fn>;
  load: ReturnType<typeof vi.fn>;
  removeAttribute: ReturnType<typeof vi.fn>;
  getVideoPlaybackQuality: () => { droppedVideoFrames: number; totalVideoFrames: number };
}

const fakeVideo = (id: 'borealis' | 'australis'): FakeVideo => {
  const video = {
    dataset: { video: id, src: `/media/${id}.mp4` },
    src: '',
    paused: true,
    ended: false,
    pause: vi.fn(),
    play: vi.fn(),
    load: vi.fn(),
    removeAttribute: vi.fn(),
    getVideoPlaybackQuality: () => ({ droppedVideoFrames: 0, totalVideoFrames: 120 }),
  };
  video.pause.mockImplementation(() => { video.paused = true; });
  video.play.mockImplementation(async () => { video.paused = false; });
  video.removeAttribute.mockImplementation((name: string) => {
    if (name === 'src') video.src = '';
  });
  return video;
};

describe('VideoLifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('document', { hidden: false });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    vi.stubGlobal('window', globalThis);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('nigdy nie pozostawia dwóch aktywnie grających filmów', async () => {
    const north = fakeVideo('borealis');
    const south = fakeVideo('australis');
    const lifecycle = new VideoLifecycle([north, south] as unknown as HTMLVideoElement[]);

    lifecycle.setActive('borealis');
    await Promise.resolve();
    lifecycle.setActive('australis');
    await Promise.resolve();

    expect(north.paused).toBe(true);
    expect(south.paused).toBe(false);
    expect(lifecycle.diagnostics().filter((item) => item.playing)).toHaveLength(1);
  });

  it('odrzuca spóźnione play po szybkim przejściu do sekcji bez filmu', async () => {
    let releasePlay: (() => void) | undefined;
    const north = fakeVideo('borealis');
    north.play.mockImplementation(() => new Promise<void>((resolve) => {
      north.paused = false;
      releasePlay = resolve;
    }));
    const lifecycle = new VideoLifecycle([north] as unknown as HTMLVideoElement[]);

    lifecycle.setActive('borealis');
    lifecycle.setActive(null);
    releasePlay?.();
    await Promise.resolve();

    expect(north.paused).toBe(true);
    expect(lifecycle.diagnostics()[0]?.playing).toBe(false);
  });

  it('odłącza źródło i zwalnia bufor po okresie chłodzenia', async () => {
    const north = fakeVideo('borealis');
    const lifecycle = new VideoLifecycle([north] as unknown as HTMLVideoElement[]);

    lifecycle.warm('borealis');
    lifecycle.cool('borealis');
    await vi.advanceTimersByTimeAsync(1800);

    expect(north.removeAttribute).toHaveBeenCalledWith('src');
    expect(north.src).toBe('');
    expect(north.load).toHaveBeenCalledTimes(2);
    expect(lifecycle.diagnostics()[0]?.state).toBe('cold');
  });

  it('anuluje chłodzenie, gdy film ponownie staje się aktywny', async () => {
    const north = fakeVideo('borealis');
    const lifecycle = new VideoLifecycle([north] as unknown as HTMLVideoElement[]);

    lifecycle.warm('borealis');
    lifecycle.cool('borealis');
    lifecycle.setActive('borealis');
    await vi.advanceTimersByTimeAsync(1800);

    expect(north.removeAttribute).not.toHaveBeenCalled();
    expect(north.paused).toBe(false);
    expect(lifecycle.diagnostics()[0]?.state).toBe('active');
  });

  it('nie ładuje filmów i zwalnia istniejące źródła przy reduced motion', () => {
    const north = fakeVideo('borealis');
    const lifecycle = new VideoLifecycle([north] as unknown as HTMLVideoElement[]);

    lifecycle.warm('borealis');
    lifecycle.setReducedMotion(true);
    lifecycle.warm('borealis');

    expect(north.removeAttribute).toHaveBeenCalledWith('src');
    expect(north.src).toBe('');
    expect(lifecycle.diagnostics()[0]?.state).toBe('cold');
  });
});
