import { readList, writeList, nextNumericId } from './storage';

const KEY = 'karyawan_activities';

export function getByKaryawanId(karyawanId) {
  const list = readList(KEY);
  return list.filter(a => a.karyawanId === karyawanId).sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export function log({ karyawanId, action, description = '', by = 'Admin', timestamp }) {
  const list = readList(KEY);
  const id = nextNumericId(list);
  const item = {
    id,
    karyawanId,
    action, // e.g., 'Tambah', 'Ubah', 'Hapus', 'Status'
    description,
    by,
    timestamp: timestamp || new Date().toISOString(),
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}
