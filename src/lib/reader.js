// A random id for this browser, so each reader counts once per article and claps once.
// It says nothing about who the reader is, and the server keeps only a hash of it.
const READER_KEY = 'site.reader';
let memoryId = null;

function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
}

export function readerId(storage = globalThis.localStorage) {
  try {
    let id = storage.getItem(READER_KEY);
    if (!id) {
      id = newId();
      storage.setItem(READER_KEY, id);
    }
    return id;
  } catch {
    // Storage can be blocked, as in some private windows. Then the id lasts for this visit only.
    memoryId ||= newId();
    return memoryId;
  }
}
