import { ensureSeed, writeList, nextNumericId } from './storage';

const KEY = 'paket';

function seed() {
  return ensureSeed(KEY, []);
}

export function getAll() {
  // Normalisasi durasi menjadi number (seed awal berupa string seperti "30 Hari")
  return seed().map(p => {
    const raw = p.durasi;
    const num = Number.isFinite(raw) ? raw : parseInt(String(raw).match(/(\d+)/)?.[1] || '0', 10);
    return { ...p, durasi: num };
  });
}

export function getById(id) {
  const p = seed().find(p => p.id === id) || null;
  if (!p) return null;
  const raw = p.durasi;
  const num = Number.isFinite(raw) ? raw : parseInt(String(raw).match(/(\d+)/)?.[1] || '0', 10);
  return { ...p, durasi: num };
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  const item = {
    id,
    nama: data.nama,
    harga: Number(data.harga || 0),
    durasi: Number(data.durasi || 0),
    deskripsi: data.deskripsi || '',
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const next = seed().filter(p => p.id !== id);
  writeList(KEY, next);
}
