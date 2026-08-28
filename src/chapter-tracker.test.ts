import { describe, expect, it } from 'vitest';
import { ChapterTracker } from './chapter-tracker';

describe('ChapterTracker', () => {
  it('nie pomija pierwszej inicjalizacji rozdziału borealis', () => {
    const tracker = new ChapterTracker();

    expect(tracker.change('borealis')).toBe(true);
    expect(tracker.change('borealis')).toBe(false);
  });
});
