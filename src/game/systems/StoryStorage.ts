import { SerializedStoryState, StoryState } from './StoryState';

const STORAGE_KEY = '7wege_story_state_v1';

/**
 * Persistiert den StoryState sicher im Browser-localStorage.
 * Fängt fehlenden Storage (Tests, privater Modus, Quota) lautlos ab.
 */
export class StoryStorage {
  private readonly key: string;

  constructor(key = STORAGE_KEY) {
    this.key = key;
  }

  public save(storyState: StoryState): boolean {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    try {
      const payload = JSON.stringify(storyState.toJSON());
      window.localStorage.setItem(this.key, payload);
      return true;
    } catch {
      return false;
    }
  }

  public load(): StoryState | null {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    try {
      const raw = window.localStorage.getItem(this.key);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as SerializedStoryState;
      if (!parsed || parsed.version !== 1) {
        return null;
      }
      return StoryState.fromJSON(parsed);
    } catch {
      return null;
    }
  }

  public clear(): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    try {
      window.localStorage.removeItem(this.key);
    } catch {
      // Ignorieren, falls Storage gesperrt ist
    }
  }
}
