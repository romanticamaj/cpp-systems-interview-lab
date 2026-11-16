/* Original tutorial code; MIT license. */
(function (root) {
  'use strict';
  function createProgress(storage, validIds) {
    const valid = new Set(validIds);
    let done = new Set();
    let writable = Boolean(storage);
    try {
      const stored = JSON.parse(storage.getItem('cpp-systems-lab-progress-v1') || '[]');
      if (Array.isArray(stored)) done = new Set(stored.filter(id => valid.has(id)));
    } catch (_) { writable = false; }
    return {
      completed: () => [...done],
      has: id => done.has(id),
      available: () => writable,
      set(id, value) {
        if (!valid.has(id)) return;
        if (value) done.add(id); else done.delete(id);
        try { storage.setItem('cpp-systems-lab-progress-v1', JSON.stringify([...done])); writable = true; }
        catch (_) { writable = false; }
      }
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { createProgress };
  else root.LabState = { createProgress };
})(typeof window !== 'undefined' ? window : globalThis);
