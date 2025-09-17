import { ensureSeed, writeList, nextNumericId } from './storage';

const KEY = 'shifts';

const SEED = [];

function seed() {
  return ensureSeed(KEY, SEED);
}

export function getAll() {
  return seed();
}

export function getById(id) {
  return seed().find(s => s.id === id) || null;
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  validateShiftPayload(data);
  const item = {
    id,
    namaShift: data.namaShift,
    startHHmm: data.startHHmm,
    endHHmm: data.endHHmm,
    overnight: !!data.overnight,
    graceLateMin: data.graceLateMin ?? 5,
    graceEarlyLeaveMin: data.graceEarlyLeaveMin ?? 5,
    minOvertimeMin: data.minOvertimeMin ?? 30,
    roundingInMin: data.roundingInMin ?? 0,
    roundingOutMin: data.roundingOutMin ?? 0,
    breaks: Array.isArray(data.breaks) ? data.breaks : [],
  };
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex(s => s.id === id);
  if (idx === -1) return null;
  const merged = { ...list[idx], ...patch };
  validateShiftPayload(merged);
  list[idx] = merged;
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = seed().filter(s => s.id !== id);
  writeList(KEY, list);
}

// Helpers
function isValidHHmm(v) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ""));
}

function toMinutes(v) {
  const [h, m] = String(v).split(":").map(n => parseInt(n, 10));
  return h * 60 + m;
}

function validateShiftPayload(p) {
  if (!p || !p.namaShift) throw new Error('Nama shift wajib diisi');
  if (!isValidHHmm(p.startHHmm) || !isValidHHmm(p.endHHmm)) throw new Error('Format jam harus HH:MM');
  const startM = toMinutes(p.startHHmm);
  const endM = toMinutes(p.endHHmm);
  const overnight = !!p.overnight;
  if (!overnight && !(endM > startM)) throw new Error('Untuk shift non-overnight, jam selesai harus lebih besar dari jam mulai');
  // breaks validation
  if (Array.isArray(p.breaks)) {
    for (const br of p.breaks) {
      if (!isValidHHmm(br.startHHmm) || !isValidHHmm(br.endHHmm)) throw new Error('Format jam istirahat harus HH:MM');
      // izinkan overnight break; tidak perlu validasi urutan ketat di sini
    }
  }
  // numeric fields
  ['graceLateMin','graceEarlyLeaveMin','minOvertimeMin','roundingInMin','roundingOutMin'].forEach(k => {
    if (p[k] != null && Number(p[k]) < 0) throw new Error(`${k} tidak boleh negatif`);
  });
}
