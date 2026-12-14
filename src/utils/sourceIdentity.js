function createIdentifier() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getLocalSourceIdentifier(file, userId) {
  if (!file) throw new Error('Choose a file');
  const identity = `${file.name}:${file.size}:${file.lastModified}`;
  const storageKey = `digital_shadow_source:${userId}:${encodeURIComponent(identity)}`;
  let sourceIdentifier = localStorage.getItem(storageKey);
  if (!sourceIdentifier) {
    sourceIdentifier = createIdentifier();
    localStorage.setItem(storageKey, sourceIdentifier);
  }
  return sourceIdentifier;
}
