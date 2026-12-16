import { afterEach, describe, expect, it, vi } from 'vitest';
import { storage, STORAGE_KEYS as keys } from '../../lib/storage';
import { emptyProgress, markSection, toggleBookmark } from '../progress/model';
import { createProgressStore } from '../progress/store';

const legacy = JSON.stringify({ rag: { sections: ['analogy'] } });
const saved = () => JSON.parse(storage.get(keys.progress)!);
afterEach(() => { vi.restoreAllMocks(); });

describe('automatic progress recovery', () => {
  it('never writes for new learners, healthy v2 data or a normal legacy migration', () => {
    const write = vi.spyOn(storage, 'set');
    expect(createProgressStore(storage).recovery()).toBeNull();
    window.localStorage.setItem(keys.progressV1, legacy);
    const old = createProgressStore(storage);
    expect(old.recovery()).toBeNull();
    expect(old.get().lessons.rag?.sections).toEqual(['analogy']);
    const valid = { careerPath: 'devops', ...emptyProgress() };
    window.localStorage.setItem(keys.progress, JSON.stringify(valid, null, 2));
    const current = createProgressStore(storage);
    expect(current.get()).toEqual(valid);
    expect(current.recovery()).toBeNull();
    expect(write).not.toHaveBeenCalled();
  });

  it.each(['', '{broken', 'null', '[]', '42', '{"version":9}', '{"version":2,"lessons":false}'])(
    'resets %j once and saves the next bookmark normally', raw => {
      storage.set(keys.progress, raw);
      storage.set(keys.git, 'branch');
      storage.set(keys.terraform, 'plan');
      storage.set(keys.language, 'te');
      const write = vi.spyOn(storage, 'set');
      const store = createProgressStore(storage);
      const listener = vi.fn();
      store.subscribe(listener);
      const snapshot = store.get();
      for (let i = 0; i < 4; i++) {
        expect(store.get()).toBe(snapshot);
        expect(store.recovery()).toBe('reset');
      }
      expect(snapshot).toEqual(emptyProgress());
      expect(saved()).toEqual(snapshot);
      expect(write.mock.calls).toEqual([
        [keys.damagedProgress, raw],
        [keys.progress, JSON.stringify(snapshot)],
      ]);
      expect(store.rawBackup()).toBe(raw);
      expect(listener).not.toHaveBeenCalled();
      expect(storage.get(keys.terraform)).toBe('plan');
      expect(storage.get(keys.git)).toBe('branch');
      expect(storage.get(keys.language)).toBe('te');
      store.update(p => toggleBookmark(p, 'lesson:rag'));
      expect(listener).toHaveBeenCalledOnce();
      const reload = createProgressStore(storage);
      expect(reload.get().bookmarks).toEqual(['lesson:rag']);
      expect(reload.recovery()).toBeNull();
      expect(reload.rawBackup()).toBe(raw);
    },
  );

  it('preserves verified activity and salvages earlier sections for a damaged lesson', () => {
    storage.set(keys.progressV1, legacy);
    storage.set(keys.progress, JSON.stringify({
      ...emptyProgress(), careerPath: 'devops', bookmarks: ['lesson:rag', 'lesson:unknown'],
      quizzes: 'damaged', lessons: { rag: { sections: ['diagram', 'invalid'] } },
    }));
    const store = createProgressStore(storage);
    expect(store.recovery()).toBe('repaired');
    expect(saved()).toEqual({
      ...emptyProgress(), careerPath: 'devops', bookmarks: ['lesson:rag'],
      lessons: { rag: { sections: ['analogy', 'diagram'] } },
    });
    expect(storage.get(keys.progressV1)).toBe(legacy);
    expect(createProgressStore(storage).recovery()).toBeNull();
  });

  it('does not reinstate old lessons when only another field is damaged', () => {
    storage.set(keys.progressV1, legacy);
    storage.set(keys.progress, JSON.stringify({ ...emptyProgress(), careerPath: 'devops', quizzes: false }));
    const store = createProgressStore(storage);
    expect(store.get().lessons).toEqual({});
    expect(store.recovery()).toBe('repaired');
  });

  it('leaves both keys intact under quota failure and migrates only after a verified save', () => {
    storage.set(keys.progress, '{truncated');
    storage.set(keys.progressV1, legacy);
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    const store = createProgressStore(storage);
    expect(store.writable()).toBe(false);
    expect(store.rawBackup()).toBe('{truncated');
    expect(store.recovery()).toBe('repaired');
    expect(store.get().lessons.rag?.sections).toEqual(['analogy']);
    expect(storage.get(keys.progress)).toBe('{truncated');
    expect(storage.get(keys.progressV1)).toBe(legacy);
    write.mockRestore();
    store.update(p => markSection(p, 'rag', 'diagram', new Date()));
    expect(store.writable()).toBe(true);
    expect(saved().lessons.rag.sections).toEqual(['analogy', 'diagram']);
    expect(storage.get(keys.progressV1)).toBeNull();
    expect(storage.get(keys.damagedProgress)).toBe('{truncated');
  });

  it('never overwrites a damaged record when the raw backup silently fails', () => {
    storage.set(keys.progress, '{unfinished');
    const set = Storage.prototype.setItem;
    const blocked = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key !== keys.damagedProgress) set.call(this, key, value);
    });
    const store = createProgressStore(storage);
    store.update(p => toggleBookmark(p, 'lesson:rag'));
    expect(store.writable()).toBe(false);
    expect(store.rawBackup()).toBe('{unfinished');
    expect(store.replace(emptyProgress())).toBe('failed');
    expect(storage.get(keys.progress)).toBe('{unfinished');
    blocked.mockRestore();
    store.update(p => markSection(p, 'rag', 'diagram', new Date()));
    expect(store.writable()).toBe(true);
    expect(storage.get(keys.damagedProgress)).toBe('{unfinished');
    expect(saved().bookmarks).toEqual(['lesson:rag']);
  });

  it('does not replace a newer save made by another tab while the original is being copied', () => {
    storage.set(keys.progress, '{unfinished');
    const newer = JSON.stringify(toggleBookmark(emptyProgress(), 'lesson:rag'));
    const set = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      set.call(this, key, value);
      if (key === keys.damagedProgress) set.call(this, keys.progress, newer);
    });
    const store = createProgressStore(storage);
    expect(store.writable()).toBe(false);
    expect(storage.get(keys.progress)).toBe(newer);
    store.update(p => markSection(p, 'rag', 'diagram', new Date()));
    expect(storage.get(keys.progress)).toBe(newer);
  });

  it('repairs a corrupted change from another tab independently of React and respects deletion', () => {
    const tab = new EventTarget() as Window;
    const store = createProgressStore(storage, tab);
    const listener = vi.fn();
    store.subscribe(listener);
    storage.set(keys.progress, '{broken');
    tab.dispatchEvent(new StorageEvent('storage', { key: keys.progress }));
    expect(listener).toHaveBeenCalledOnce();
    expect(saved()).toEqual(emptyProgress());
    expect(store.recovery()).toBe('reset');
    expect(store.rawBackup()).toBe('{broken');
    expect(store.clearAll()).toBe(true);
    expect(storage.get(keys.progress)).toBeNull();
    expect(storage.get(keys.damagedProgress)).toBeNull();
    expect(store.rawBackup()).toBeNull();
    expect(store.recovery()).toBeNull();
  });
});
