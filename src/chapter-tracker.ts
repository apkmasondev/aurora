export class ChapterTracker {
  private current: string | null = null;

  change(id: string): boolean {
    if (id === this.current) return false;
    this.current = id;
    return true;
  }
}
