import { ensureSeed, readList, writeList, nextNumericId } from './storage';

const KEY = 'karyawan';

const SEED = [];

function seed() {
  return ensureSeed(KEY, SEED);
}

export function getAll() {
  return seed();
}

export function getById(id) {
  return seed().find(k => k.id === id) || null;
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  const item = {
    id,
    // Required/basic
    nama: data.nama,
    jabatan: data.jabatan || '-',
    status: data.status || 'Tidak Aktif',
    // Identity & contact
    kodeKaryawan: data.kodeKaryawan || `KR-${id.toString().padStart(4,'0')}`,
    email: data.email || '',
    telepon: data.telepon || '',
    alamat: data.alamat || '',
    jenisKelamin: data.jenisKelamin || '',
    tanggalLahir: data.tanggalLahir || '',
    // Employment
    tanggalBergabung: data.tanggalBergabung || new Date().toISOString().slice(0,10),
    // Media
    foto: data.foto || '',
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex(k => k.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = seed().filter(k => k.id !== id);
  writeList(KEY, list);
}
