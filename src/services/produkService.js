import { readList, writeList, ensureSeed, nextNumericId } from './storage';

const KEY = 'produk';

function seed() {
  return ensureSeed(KEY, []);
}

export function getAll() {
  return seed();
}

export function getActive() {
  return seed().filter(p => p.status === 'Aktif');
}

export function getById(id) {
  return seed().find(p => p.id === id) || null;
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  const now = new Date().toISOString().slice(0, 10);
  const item = {
    id,
    kode: data.kode || `PRD-${String(id).padStart(3, '0')}`,
    nama: data.nama,
    kategori: data.kategori || '-',
    harga: Number(data.harga || 0),
    stok: Number(data.stok || 0),
    totalTerjual: Number(data.totalTerjual || 0),
    status: data.status || 'Aktif',
    foto: data.foto || '',
    tanggalDibuat: now,
    tanggalDiperbarui: now,
    riwayatStok: data.riwayatStok || [],
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return null;
  const now = new Date().toISOString().slice(0, 10);
  list[idx] = { ...list[idx], ...patch, tanggalDiperbarui: now };
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = seed().filter(p => p.id !== id);
  writeList(KEY, list);
}

export function reduceStock(cartItems) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) return;
  const list = seed();
  const today = new Date().toISOString().slice(0, 10);
  cartItems.forEach((item, i) => {
    const idx = list.findIndex(p => p.id === item.id);
    if (idx === -1) return;
    const qty = Math.max(0, Math.min(Number(item.jumlah || 0), Number(list[idx].stok || 0)));
    if (qty <= 0) return;
    list[idx].stok = Number(list[idx].stok || 0) - qty;
    list[idx].totalTerjual = Number(list[idx].totalTerjual || 0) + qty;
    const nextId = (list[idx].riwayatStok?.reduce((mx, r) => Math.max(mx, r.id || 0), 0) || 0) + 1;
    list[idx].riwayatStok = [
      ...(list[idx].riwayatStok || []),
      { id: nextId, tanggal: today, tipe: 'Keluar', jumlah: qty, keterangan: 'Penjualan' }
    ];
    if (Number(list[idx].stok) === 0) {
      list[idx].status = 'Tidak Aktif';
    }
    list[idx].tanggalDiperbarui = today;
  });
  writeList(KEY, list);
}
