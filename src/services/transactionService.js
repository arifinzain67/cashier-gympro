const KEY = 'riwayatTransaksi';

function readAll() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeAll(list) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function getAll() {
  const list = readAll();
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getById(id) {
  return readAll().find(t => t.id === id) || null;
}

export function saveTransaction(tx) {
  const list = readAll();
  const withMeta = {
    id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    ...tx,
  };
  list.push(withMeta);
  writeAll(list);
  return withMeta;
}

export function remove(id) {
  const list = readAll();
  const next = list.filter(t => t.id !== id);
  writeAll(next);
}
