import { readList, writeList, nextNumericId } from './storage';

const KEY = 'user_accounts';

export function getAll() {
  return readList(KEY);
}

export function getById(id) {
  return readList(KEY).find(u => u.id === id) || null;
}

export function getByKaryawanId(karyawanId) {
  return readList(KEY).find(u => u.karyawanId === karyawanId) || null;
}

export function create({ karyawanId, username, password, role = 'kasir', active = true }) {
  const list = readList(KEY);
  const id = nextNumericId(list);
  const now = new Date().toISOString();
  const item = { id, karyawanId, username, password, role, active, createdAt: now, updatedAt: now };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = readList(KEY);
  const idx = list.findIndex(u => u.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch, updatedAt: new Date().toISOString() };
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = readList(KEY);
  const newList = list.filter(u => u.id !== id);
  writeList(KEY, newList);
}
