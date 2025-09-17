import { ensureSeed, readList, writeList, nextNumericId } from './storage';
import { getById as getShiftById } from './shiftService';

const KEY = 'absensi';

const SEED = [];

function seed() {
  const list = ensureSeed(KEY, SEED);
  // migrate legacy records to shift-aware structure
  let migrated = false;
  const newList = list.map((r) => {
    let rec = { ...r };
    if (!('tanggalShift' in rec)) {
      rec.tanggalShift = rec.tanggal;
      migrated = true;
    }
    if (!('jamMasuk' in rec)) {
      rec.jamMasuk = rec.jam || '';
      migrated = true;
    }
    if (!('jamKeluar' in rec)) {
      rec.jamKeluar = '';
      migrated = true;
    }
    if (!('checkInAt' in rec) || rec.checkInAt == null) {
      if (rec.status === 'Hadir' && rec.jamMasuk) {
        rec.checkInAt = toDateWithTime(rec.tanggalShift, rec.jamMasuk).toISOString();
        migrated = true;
      } else {
        rec.checkInAt = rec.checkInAt ?? null;
      }
    }
    if (!('checkOutAt' in rec)) {
      rec.checkOutAt = null;
      migrated = true;
    }
    // ensure metrics fields
    rec.lateMinutes = rec.lateMinutes ?? 0;
    rec.earlyLeaveMinutes = rec.earlyLeaveMinutes ?? 0;
    rec.overtimeMinutes = rec.overtimeMinutes ?? 0;
    rec.workMinutes = rec.workMinutes ?? 0;
    rec.statusHitung = rec.statusHitung ?? '';
    return rec;
  });
  if (migrated) {
    writeList(KEY, newList);
    return newList;
  }
  return list;
}

export function getAll() {
  return seed();
}

export function listByDateRange(startIso, endIso) {
  const list = seed();
  const start = startIso ? new Date(startIso) : null;
  const end = endIso ? new Date(endIso) : null;
  return list.filter((rec) => {
    const d = new Date(rec.tanggal);
    if (start && d < start) return false;
    if (end) {
      const endDay = new Date(end);
      endDay.setHours(23,59,59,999);
      if (d > endDay) return false;
    }
    return true;
  });
}

export function create(data) {
  const list = seed();
  const id = nextNumericId(list);
  let item = {
    id,
    karyawanId: data.karyawanId,
    nama: data.nama,
    jabatan: data.jabatan || '-',
    tanggal: data.tanggal, // ISO (legacy field)
    jam: data.jam ?? '', // legacy quick field
    status: data.status || 'Tidak Hadir',
    // shift-aware fields
    shiftId: data.shiftId ?? null,
    tanggalShift: data.tanggalShift || data.tanggal,
    checkInAt: data.checkInAt ?? null,
    checkOutAt: data.checkOutAt ?? null,
    jamMasuk: data.jamMasuk ?? (data.jam || ''),
    jamKeluar: data.jamKeluar ?? '',
    lateMinutes: data.lateMinutes ?? 0,
    earlyLeaveMinutes: data.earlyLeaveMinutes ?? 0,
    overtimeMinutes: data.overtimeMinutes ?? 0,
    workMinutes: data.workMinutes ?? 0,
    statusHitung: data.statusHitung ?? '',
  };
  // recalc if shiftId exists
  item = recalcMetrics(item);
  list.push(item);
  writeList(KEY, list);
  return item;
}

export function update(id, patch) {
  const list = seed();
  const idx = list.findIndex((x) => x.id === id);
  if (idx === -1) return null;
  const merged = { ...list[idx], ...patch };
  list[idx] = recalcMetrics(merged);
  writeList(KEY, list);
  return list[idx];
}

export function remove(id) {
  const list = seed().filter((x) => x.id !== id);
  writeList(KEY, list);
}

function findByKaryawanAndDate(karyawanId, tanggalIso) {
  return seed().find((x) => x.karyawanId === karyawanId && x.tanggal === tanggalIso) || null;
}

function findByKaryawanDateShift(karyawanId, tanggalIso, shiftId) {
  return seed().find((x) => x.karyawanId === karyawanId && x.tanggalShift === tanggalIso && (x.shiftId ?? null) === (shiftId ?? null)) || null;
}

export function getByKaryawanDateShift(karyawanId, tanggalIso, shiftId) {
  return findByKaryawanDateShift(karyawanId, tanggalIso, shiftId);
}

function toDateWithTime(isoDate, hhmm) {
  const [hh, mm] = (hhmm || '00:00').split(':').map(n => parseInt(n, 10));
  const d = new Date(isoDate + 'T00:00:00');
  d.setHours(hh, mm, 0, 0);
  return d;
}

function minutesDiff(a, b) {
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / 60000));
}

function ceilToMultiple(x, m) {
  if (!m) return x;
  return Math.ceil(x / m) * m;
}

function recalcMetrics(rec) {
  if (!rec.shiftId) return rec; // nothing to calc without shift
  const shift = getShiftById(rec.shiftId);
  if (!shift) return rec;
  const start = toDateWithTime(rec.tanggalShift, shift.startHHmm);
  let end = toDateWithTime(rec.tanggalShift, shift.endHHmm);
  if (shift.overnight && end <= start) {
    end.setDate(end.getDate() + 1);
  }
  const checkIn = rec.checkInAt ? new Date(rec.checkInAt) : null;
  const checkOut = rec.checkOutAt ? new Date(rec.checkOutAt) : null;

  let late = 0, early = 0, overtime = 0, work = 0;
  if (checkIn) {
    const lateRaw = Math.max(0, minutesDiff(start, checkIn) - (shift.graceLateMin || 0));
    late = ceilToMultiple(lateRaw, shift.roundingInMin || 0);
  }
  if (checkOut) {
    // Early leave = end - checkOut (positive means pulang lebih cepat)
    const earlyRaw = Math.max(0, minutesDiff(checkOut, end) - (shift.graceEarlyLeaveMin || 0));
    early = Math.max(0, ceilToMultiple(earlyRaw, shift.roundingOutMin || 0));
    const otRaw = Math.max(0, minutesDiff(end, checkOut) - (shift.minOvertimeMin || 0));
    overtime = ceilToMultiple(otRaw, shift.roundingOutMin || 0);
  }
  if (checkIn && checkOut) {
    work = minutesDiff(checkIn, checkOut);
    // subtract breaks
    if (Array.isArray(shift.breaks)) {
      shift.breaks.forEach(br => {
        let bStart = toDateWithTime(rec.tanggalShift, br.startHHmm);
        let bEnd = toDateWithTime(rec.tanggalShift, br.endHHmm);
        if (shift.overnight && bEnd <= bStart) {
          bEnd.setDate(bEnd.getDate() + 1);
        }
        const overlapStart = new Date(Math.max(checkIn.getTime(), bStart.getTime()));
        const overlapEnd = new Date(Math.min(checkOut.getTime(), bEnd.getTime()));
        if (overlapEnd > overlapStart) {
          work -= minutesDiff(overlapStart, overlapEnd);
        }
      });
    }
  }

  let statusHitung = '';
  const parts = [];
  if (!checkIn && !checkOut && rec.status === 'Tidak Hadir') {
    statusHitung = 'Absent';
  } else if (checkIn && !checkOut) {
    statusHitung = 'In Progress';
  } else if (checkIn && checkOut) {
    if (late === 0 && early === 0) {
      statusHitung = 'On Time';
    } else {
      if (late > 0) parts.push('Late');
      if (early > 0) parts.push('Early Leave');
      if (overtime > 0) parts.push('Overtime');
      statusHitung = parts.join(', ');
    }
  }

  return {
    ...rec,
    lateMinutes: late,
    earlyLeaveMinutes: early,
    overtimeMinutes: overtime,
    workMinutes: work,
    statusHitung,
  };
}

export function checkIn({ karyawanId, nama, jabatan, tanggalIso, jamHHmm, shiftId = null }) {
  // Prefer shift-aware lookup when shiftId provided
  const existingShift = shiftId ? findByKaryawanDateShift(karyawanId, tanggalIso, shiftId) : null;
  const existing = existingShift || findByKaryawanAndDate(karyawanId, tanggalIso);
  const checkInAt = toDateWithTime(tanggalIso, jamHHmm).toISOString();
  if (existing) {
    if (existing.checkInAt) return existing; // already checked in
    const patched = {
      status: 'Hadir',
      jam: jamHHmm,
      jamMasuk: jamHHmm,
      checkInAt,
      tanggalShift: tanggalIso,
      shiftId: existing.shiftId ?? shiftId ?? null,
    };
    const updated = update(existing.id, patched);
    return recalcMetrics(updated);
  }
  const created = create({
    karyawanId, nama, jabatan,
    tanggal: tanggalIso,
    tanggalShift: tanggalIso,
    jam: jamHHmm,
    jamMasuk: jamHHmm,
    status: 'Hadir',
    checkInAt,
    shiftId,
  });
  return recalcMetrics(created);
}

export function markAbsent({ karyawanId, nama, jabatan, tanggalIso, shiftId = null }) {
  const existing = shiftId ? findByKaryawanDateShift(karyawanId, tanggalIso, shiftId) : findByKaryawanAndDate(karyawanId, tanggalIso);
  if (existing) {
    const updated = update(existing.id, { status: 'Tidak Hadir', jam: '', jamMasuk: '', checkInAt: null, checkOutAt: null, jamKeluar: '', shiftId: existing.shiftId ?? shiftId ?? null });
    return recalcMetrics(updated);
  }
  const created = create({ karyawanId, nama, jabatan, tanggal: tanggalIso, tanggalShift: tanggalIso, jam: '', jamMasuk: '', status: 'Tidak Hadir', shiftId });
  return recalcMetrics(created);
}

export function checkOut({ id, karyawanId, tanggalIso, shiftId = null, jamHHmm }) {
  let rec = null;
  if (id) {
    rec = seed().find(r => r.id === id) || null;
  } else if (karyawanId && tanggalIso) {
    rec = shiftId ? findByKaryawanDateShift(karyawanId, tanggalIso, shiftId) : findByKaryawanAndDate(karyawanId, tanggalIso);
  }
  if (!rec) return null;
  if (!rec.checkInAt) return null; // cannot checkout before check-in
  const checkOutDate = toDateWithTime(rec.tanggalShift || tanggalIso, jamHHmm);
  const checkOutAt = checkOutDate.toISOString();
  const checkInDate = new Date(rec.checkInAt);
  if (checkOutDate.getTime() < checkInDate.getTime()) return null; // invalid
  const updated = update(rec.id, { jamKeluar: jamHHmm, checkOutAt });
  return recalcMetrics(updated);
}

export function findOpenAttendance(karyawanId) {
  return seed().find(r => r.karyawanId === karyawanId && r.status === 'Hadir' && !r.checkOutAt) || null;
}

export function listByDateRangeWithRecalc(startIso, endIso) {
  const list = listByDateRange(startIso, endIso).map(recalcMetrics);
  return list;
}
