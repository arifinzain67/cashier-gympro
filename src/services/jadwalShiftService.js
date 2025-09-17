import { ensureSeed, writeList, nextNumericId } from './storage';

const KEY = 'jadwal_shift';

// Seed kosong: tidak ada jadwal awal
const SEED = [];

function seed() {
  return ensureSeed(KEY, SEED);
}

export function getAll() {
  return seed();
}

export function getAssignedShiftsForDate(karyawanId, tanggalIso) {
  const d = new Date(tanggalIso);
  const dow = d.getDay(); // 0..6
  return seed().filter((a) => a.karyawanId === karyawanId && a.type === 'weekly' && a.dayOfWeek === dow).map(a => ({ shiftId: a.shiftId }));
}

export function assignWeekly(karyawanId, shiftId, daysOfWeek) {
  const list = seed();
  const nextId = nextNumericId(list);
  daysOfWeek.forEach((dow, i) => {
    list.push({ id: nextId + i, karyawanId, shiftId, type: 'weekly', dayOfWeek: dow });
  });
  writeList(KEY, list);
}

export function clearAssignmentsFor(karyawanId) {
  const list = seed().filter(a => a.karyawanId !== karyawanId);
  writeList(KEY, list);
}

// New helpers
export function getByKaryawan(karyawanId) {
  return seed().filter(a => a.karyawanId === karyawanId);
}

export function assignWeeklyAppend(karyawanId, shiftId, daysOfWeek) {
  const list = seed();
  let nextId = nextNumericId(list);
  let added = 0;
  daysOfWeek.forEach((dow) => {
    const exists = list.some(a => a.karyawanId === karyawanId && a.type === 'weekly' && a.dayOfWeek === dow && a.shiftId === shiftId);
    if (!exists) {
      list.push({ id: nextId++, karyawanId, shiftId, type: 'weekly', dayOfWeek: dow });
      added++;
    }
  });
  writeList(KEY, list);
  return added;
}
