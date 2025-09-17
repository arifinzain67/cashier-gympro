import { ensureSeed, readList, writeList, nextNumericId } from './storage';

const KEY = 'members';

function seed() {
  return ensureSeed(KEY, []);
}

export function getAll() {
  return seed();
}

export function getById(id) {
  return seed().find(m => m.id === id) || null;
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  const item = {
    id,
    no: data.no || id,
    kodeMember: data.kodeMember || generateKodeMember(),
    nama: data.nama || '',
    email: data.email || '',
    kontak: data.telepon || data.kontak || '',
    jenisKelamin: data.jenisKelamin || '',
    paket: data.paket || '-',
    mulai: data.mulai || '-',
    habis: data.habis || '-',
    status: data.status || { type: 'TIDAK AKTIF', text: 'Belum berlangganan' },
    fotoProfil: data.fotoProfil || 'https://i.pravatar.cc/150?img=12',
    alamat: data.alamat || '',
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex(m => m.id === id);
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...patch };
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = seed().filter(m => m.id !== id);
  writeList(KEY, list);
}

export function extendMembership(memberId, paket) {
  if (!paket) return null;
  const list = seed();
  const idx = list.findIndex(m => m.id === memberId);
  if (idx === -1) return null;
  const days = parseDurasiToDays(paket.durasi);
  const today = startOfDay(new Date());
  const currentHabis = parseTanggal(list[idx].habis);
  const startBase = currentHabis && currentHabis >= today ? currentHabis : today;
  const mulaiBaru = formatTanggal(startBase);
  const habisBaru = formatTanggal(addDays(startBase, days));
  list[idx] = {
    ...list[idx],
    paket: paket.nama,
    mulai: mulaiBaru,
    habis: habisBaru,
    status: { type: 'AKTIF', text: `Hingga: ${habisBaru}` },
  };
  writeList(KEY, list);
  return list[idx];
}

export function appendRiwayat(memberId, entry) {
  const list = seed();
  const idx = list.findIndex(m => m.id === memberId);
  if (idx === -1) return null;
  const riwayat = Array.isArray(list[idx].riwayat) ? list[idx].riwayat : [];
  const nextId = riwayat.reduce((mx, r) => Math.max(mx, r.id || 0), 0) + 1;
  const withId = { id: nextId, createdAt: new Date().toISOString(), ...entry };
  list[idx].riwayat = [...riwayat, withId];
  writeList(KEY, list);
  return withId;
}

// Helpers
function generateKodeMember() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  const rnd = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `GP-${dd}${mm}${yy}-${rnd}`;
}

function parseDurasiToDays(str) {
  if (!str) return 0;
  const m = String(str).match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

const MONTHS = {
  Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, May: 4, Jun: 5, Jul: 6,
  Agu: 7, Aug: 7, Sep: 8, Okt: 9, Oct: 9, Nov: 10, Des: 11, Dec: 11,
};

function parseTanggal(s) {
  if (!s || typeof s !== 'string') return null;
  // Expecting format: "dd MMM yyyy" e.g., "01 Sep 2025" or "01 Okt 2025"
  const parts = s.trim().split(/\s+/);
  if (parts.length < 3) return null;
  const dd = parseInt(parts[0], 10);
  const monStr = parts[1];
  const yyyy = parseInt(parts[2], 10);
  const m = MONTHS[monStr];
  if (Number.isNaN(dd) || Number.isNaN(yyyy) || m == null) return null;
  const dt = new Date(Date.UTC(yyyy, m, dd));
  return startOfDay(dt);
}

function formatTanggal(dt) {
  const d = new Date(dt);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = d.getUTCMonth();
  const year = d.getUTCFullYear();
  const ID_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${day} ${ID_MONTHS[mon]} ${year}`;
}

function addDays(dt, days) {
  const d = new Date(dt);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

function startOfDay(dt) {
  const d = new Date(dt);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}