// Generic localStorage helpers for list-based resources

export function readList(key) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function writeList(key, list) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(list));
}

export function ensureSeed(key, initialList) {
  const existing = readList(key);
  if (!existing || existing.length === 0) {
    writeList(key, initialList);
    return initialList;
  }
  return existing;
}

export function nextNumericId(list) {
  const maxId = list.reduce((mx, item) => (typeof item.id === 'number' && item.id > mx ? item.id : mx), 0);
  return maxId + 1;
}
