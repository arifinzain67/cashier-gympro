import { Search, CheckCircle, XCircle, Download, Printer, ChevronLeft, ChevronRight, Plus, LogIn, LogOut } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import * as karyawanService from "../../services/karyawanService";
import * as absensiService from "../../services/absensiService";
import * as shiftService from "../../services/shiftService";
import * as jadwalShiftService from "../../services/jadwalShiftService";

export default function AbsensiKaryawanPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [filterKaryawanName, setFilterKaryawanName] = useState("");
  // State data & UI
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(todayIso);
  const [endDate, setEndDate] = useState(todayIso);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [notif, setNotif] = useState(null); // {type: 'success'|'error'|'info', message}
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [shifts, setShifts] = useState([]);
  const [selectedShiftFilter, setSelectedShiftFilter] = useState(""); // shiftId string or ""
  const [statusFilter, setStatusFilter] = useState(""); // '', 'On Time', 'Late', 'Early Leave', 'Overtime', 'Absent', 'Complete'
  const [isAddingEntries, setIsAddingEntries] = useState(false);
  const [shiftModal, setShiftModal] = useState({ open: false, rec: null, options: [] });

  useEffect(() => {
    const id = location.state?.filter?.karyawanId;
    if (id) {
      const kry = karyawanService.getById(parseInt(id));
      setFilterKaryawanName(kry?.nama || "");
    } else {
      setFilterKaryawanName("");
    }
  }, [location.state]);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchText.trim()), 300);
    return () => clearTimeout(t);
  }, [searchText]);

  // Load shifts once
  useEffect(() => {
    setShifts(shiftService.getAll());
  }, []);

  // Load persisted filters
  useEffect(() => {
    try {
      const raw = localStorage.getItem('absensi.filters');
      if (raw) {
        const f = JSON.parse(raw);
        if (f.startDate) setStartDate(f.startDate);
        if (f.endDate) setEndDate(f.endDate);
        if (typeof f.pageSize === 'number') setPageSize(f.pageSize);
        if (typeof f.selectedShiftFilter === 'string') setSelectedShiftFilter(f.selectedShiftFilter);
        if (typeof f.statusFilter === 'string') setStatusFilter(f.statusFilter);
      }
    } catch {}
  }, []);

  // Load records on date range change
  useEffect(() => {
    setLoading(true);
    setError("");
    try {
      const list = absensiService.listByDateRangeWithRecalc(startDate, endDate);
      setRecords(list);
    } catch (e) {
      setError("Gagal memuat data absensi.");
    } finally {
      setLoading(false);
      setPage(1);
    }
  }, [startDate, endDate]);

  // Persist filters
  useEffect(() => {
    const payload = { startDate, endDate, pageSize, selectedShiftFilter, statusFilter };
    try { localStorage.setItem('absensi.filters', JSON.stringify(payload)); } catch {}
  }, [startDate, endDate, pageSize, selectedShiftFilter, statusFilter]);

  // Helpers
  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };
  const nowHHmm = () => {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  };
  const showNotif = (type, message) => {
    setNotif({ type, message });
    setTimeout(() => setNotif(null), 2500);
  };

  const shiftNameMap = useMemo(() => {
    const map = new Map();
    (shifts || []).forEach(s => map.set(s.id, s.namaShift));
    return map;
  }, [shifts]);
  const getShiftName = (id) => shiftNameMap.get(id) || '-';
  const chooseShiftIdFor = (rec) => {
    if (rec.shiftId) return rec.shiftId;
    const assigns = jadwalShiftService.getAssignedShiftsForDate(rec.karyawanId, rec.tanggalShift || startDate);
    if (!assigns || assigns.length === 0) return null;
    if (assigns.length > 1) return 'MULTI';
    return assigns[0].shiftId;
  };

  const statusBadge = (txt) => {
    const t = String(txt || '').toLowerCase();
    let cls = 'bg-gray-100 text-gray-700';
    if (t === 'on time') cls = 'bg-green-100 text-green-700';
    else if (t.includes('late')) cls = 'bg-yellow-100 text-yellow-700';
    else if (t.includes('early')) cls = 'bg-orange-100 text-orange-700';
    else if (t.includes('overtime')) cls = 'bg-purple-100 text-purple-700';
    else if (t === 'in progress') cls = 'bg-blue-100 text-blue-700';
    else if (t === 'absent') cls = 'bg-red-100 text-red-700';
    return <span className={`px-2 py-0.5 rounded text-xs font-semibold ${cls}`}>{txt || '-'}</span>;
  };

  // Filtering
  const filtered = useMemo(() => {
    let list = records;
    // Filter by karyawan name from navigation state if exists (exact match)
    if (filterKaryawanName) {
      list = list.filter((x) => x.nama?.toLowerCase() === filterKaryawanName.toLowerCase());
    }
    // Filter by selected shift
    if (selectedShiftFilter) {
      const sid = parseInt(selectedShiftFilter);
      list = list.filter((x) => (x.shiftId ?? null) === sid);
    }
    // Filter by status hitung
    if (statusFilter) {
      const q = statusFilter.toLowerCase();
      list = list.filter((x) => String(x.statusHitung || '').toLowerCase().includes(q));
    }
    // Search across fields
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter((x) =>
        String(x.nama || "").toLowerCase().includes(q) ||
        String(x.jabatan || "").toLowerCase().includes(q) ||
        String(x.status || "").toLowerCase().includes(q) ||
        String(x.tanggal || "").toLowerCase().includes(q) ||
        String(getShiftName(x.shiftId)).toLowerCase().includes(q) ||
        String(x.statusHitung || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [records, filterKaryawanName, debouncedSearch, selectedShiftFilter, statusFilter]);

  // Pagination
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageSafe = Math.min(Math.max(1, page), totalPages);
  const paginated = useMemo(() => {
    const start = (pageSafe - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, pageSafe, pageSize]);

  // Actions
  const handleCheckIn = (rec) => {
    try {
      const open = absensiService.findOpenAttendance(rec.karyawanId);
      if (open && open.id !== rec.id) {
        showNotif('error', 'Masih ada absensi yang "In Progress". Selesaikan check-out terlebih dahulu.');
        return;
      }
      const sid = chooseShiftIdFor(rec);
      if (sid === 'MULTI') {
        const assigns = jadwalShiftService.getAssignedShiftsForDate(rec.karyawanId, rec.tanggalShift || startDate);
        setShiftModal({ open: true, rec, options: assigns.map(a => a.shiftId) });
        return;
      }
      const updated = absensiService.checkIn({
        karyawanId: rec.karyawanId,
        nama: rec.nama,
        jabatan: rec.jabatan,
        tanggalIso: rec.tanggalShift || rec.tanggal || startDate,
        jamHHmm: nowHHmm(),
        shiftId: sid,
      });
      setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showNotif("success", `Absen masuk: ${rec.nama}`);
    } catch {
      showNotif("error", "Gagal melakukan absen masuk");
    }
  };
  const handleMarkAbsent = (rec) => {
    try {
      const updated = absensiService.markAbsent({
        karyawanId: rec.karyawanId,
        nama: rec.nama,
        jabatan: rec.jabatan,
        tanggalIso: rec.tanggalShift || rec.tanggal || startDate,
        shiftId: rec.shiftId ?? null,
      });
      setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      showNotif("info", `Ditandai tidak hadir: ${rec.nama}`);
    } catch {
      showNotif("error", "Gagal menandai tidak hadir");
    }
  };

  const handleCheckOut = (rec) => {
    try {
      const updated = absensiService.checkOut({
        id: rec.id,
        karyawanId: rec.karyawanId,
        tanggalIso: rec.tanggalShift || rec.tanggal || startDate,
        shiftId: rec.shiftId ?? null,
        jamHHmm: nowHHmm(),
      });
      if (updated) {
        setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        showNotif("success", `Check-out: ${rec.nama}`);
      } else {
        showNotif("error", "Gagal check-out");
      }
    } catch {
      showNotif("error", "Gagal check-out");
    }
  };

  // Add default entries per-shift (Tidak Hadir) for selected date for all scheduled karyawan
  const handleAddEntriesForDate = () => {
    try {
      if (!window.confirm('Tambah entri default (Tidak Hadir) untuk semua karyawan pada tanggal ini (berdasarkan jadwal)?')) return;
      setIsAddingEntries(true);
      const targetDate = startDate;
      const existing = absensiService.listByDateRangeWithRecalc(targetDate, targetDate);
      const existingKey = new Set(existing.map((r) => `${r.karyawanId}-${r.shiftId ?? 'null'}`));
      const allKaryawan = karyawanService.getAll();
      let added = 0;
      allKaryawan.forEach((k) => {
        const assigns = jadwalShiftService.getAssignedShiftsForDate(k.id, targetDate);
        if (!assigns || assigns.length === 0) {
          // fallback: tanpa shift
          const key = `${k.id}-null`;
          if (!existingKey.has(key)) {
            absensiService.markAbsent({ karyawanId: k.id, nama: k.nama, jabatan: k.jabatan, tanggalIso: targetDate, shiftId: null });
            added++;
          }
        } else {
          assigns.forEach(a => {
            const key = `${k.id}-${a.shiftId}`;
            if (!existingKey.has(key)) {
              absensiService.markAbsent({ karyawanId: k.id, nama: k.nama, jabatan: k.jabatan, tanggalIso: targetDate, shiftId: a.shiftId });
              added++;
            }
          });
        }
      });
      const refreshed = absensiService.listByDateRangeWithRecalc(startDate, endDate);
      setRecords(refreshed);
      if (added > 0) {
        showNotif("success", `Berhasil menambahkan ${added} entri pada ${formatDate(targetDate)}.`);
      } else {
        showNotif("info", `Semua karyawan sudah memiliki entri pada ${formatDate(targetDate)}.`);
      }
    } catch {
      showNotif("error", "Gagal menambahkan entri.");
    } finally {
      setIsAddingEntries(false);
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    const cols = ["Nama", "Jabatan", "Tanggal", "Shift", "Jam Masuk", "Jam Keluar", "Status", "Telat(m)", "Lembur(m)", "Durasi(m)", "Status Hitung"];
    const lines = [cols.join(",")].concat(
      filtered.map((r) => [r.nama, r.jabatan, (r.tanggalShift || r.tanggal), getShiftName(r.shiftId), (r.jamMasuk || r.jam || ''), (r.jamKeluar || ''), r.status, (r.lateMinutes || 0), (r.overtimeMinutes || 0), (r.workMinutes || 0), (r.statusHitung || '-')]
        .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","))
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `absensi_${startDate}_to_${endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Print
  const handlePrint = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    const rows = filtered
      .map(
        (r) => `<tr>
          <td style="border:1px solid #ccc;padding:6px;">${r.nama}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.jabatan}</td>
          <td style="border:1px solid #ccc;padding:6px;">${formatDate(r.tanggalShift || r.tanggal)}</td>
          <td style="border:1px solid #ccc;padding:6px;">${getShiftName(r.shiftId)}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.jamMasuk || r.jam || '-'}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.jamKeluar || '-'}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.status}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.lateMinutes || 0}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.overtimeMinutes || 0}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.workMinutes || 0}</td>
          <td style="border:1px solid #ccc;padding:6px;">${r.statusHitung || '-'}</td>
        </tr>`
      )
      .join("");
    w.document.write(`<!DOCTYPE html><html><head><title>Absensi</title></head><body><h3>Absensi Karyawan</h3><p>Periode: ${formatDate(startDate)} - ${formatDate(endDate)}</p><table style="border-collapse:collapse;width:100%;"><thead><tr><th style="border:1px solid #ccc;padding:6px;text-align:left;">Nama</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Jabatan</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Tanggal</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Shift</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Jam Masuk</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Jam Keluar</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Status</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Telat(m)</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Lembur(m)</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Durasi(m)</th><th style="border:1px solid #ccc;padding:6px;text-align:left;">Status Hitung</th></tr></thead><tbody>${rows}</tbody></table><script>window.onload=()=>{window.print();};</script></body></html>`);
    w.document.close();
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      {/* Judul */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
        <h2 className="text-2xl font-bold font-epundaSlab">Absensi Karyawan</h2>
        <div className="flex gap-2">
          <button onClick={handleAddEntriesForDate} disabled={isAddingEntries} className={`px-3 py-2 bg-white border rounded flex items-center gap-2 ${isAddingEntries ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50'}`} title="Tambah entri default (Tidak Hadir) untuk tanggal ini bagi karyawan yang belum memiliki entri">
            <Plus className="w-4 h-4" /> {isAddingEntries ? 'Memproses...' : 'Tambah Entri Tanggal Ini'}
          </button>
          <button onClick={handleExportCsv} className="px-3 py-2 bg-white border rounded hover:bg-gray-50 flex items-center gap-2" title="Export CSV">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={handlePrint} className="px-3 py-2 bg-white border rounded hover:bg-gray-50 flex items-center gap-2" title="Cetak">
            <Printer className="w-4 h-4" /> Cetak
          </button>
        </div>
      </div>

      {filterKaryawanName && (
        <div className="mb-4 flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 px-3 py-2 rounded">
          <span className="text-sm">Filter aktif: <span className="font-semibold">{filterKaryawanName}</span></span>
          <button
            onClick={() => navigate(location.pathname, { replace: true, state: {} })}
            className="text-xs px-2 py-1 bg-blue-100 hover:bg-blue-200 rounded"
            title="Hapus filter"
          >
            Hapus Filter
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-3 mb-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama/jabatan/status/tanggal..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Mulai</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Sampai</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full p-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Shift</label>
          <select className="w-full p-2 border rounded" value={selectedShiftFilter} onChange={(e) => { setSelectedShiftFilter(e.target.value); setPage(1); }}>
            <option value="">Semua Shift</option>
            {shifts.map(s => <option key={s.id} value={s.id}>{s.namaShift}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600 mb-1">Status Hitung</label>
          <select className="w-full p-2 border rounded" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
            <option value="">Semua</option>
            {['On Time','Late','Early Leave','Overtime','Absent','Complete'].map(st => <option key={st} value={st}>{st}</option>)}
          </select>
        </div>
      </div>

      {notif && (
        <div className={`mb-3 px-3 py-2 rounded border ${notif.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : notif.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
          <span className="text-sm">{notif.message}</span>
        </div>
      )}

      {loading && <div className="mb-4 text-sm text-gray-600">Memuat data...</div>}
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

      {/* Tabel (Desktop) */}
      <div className="hidden md:block overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full text-sm text-left border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Nama</th>
              <th className="px-4 py-2 border">Jabatan</th>
              <th className="px-4 py-2 border">Tanggal</th>
              <th className="px-4 py-2 border">Shift</th>
              <th className="px-4 py-2 border">Jam Masuk</th>
              <th className="px-4 py-2 border">Jam Keluar</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Telat</th>
              <th className="px-4 py-2 border">Lembur</th>
              <th className="px-4 py-2 border">Durasi</th>
              <th className="px-4 py-2 border">Status Hitung</th>
              <th className="px-4 py-2 border">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((kry) => (
              <tr key={kry.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border">{kry.nama}</td>
                <td className="px-4 py-2 border">{kry.jabatan}</td>
                <td className="px-4 py-2 border">{formatDate(kry.tanggalShift || kry.tanggal)}</td>
                <td className="px-4 py-2 border">{getShiftName(kry.shiftId)}</td>
                <td className="px-4 py-2 border">{kry.jamMasuk || kry.jam || '-'}</td>
                <td className="px-4 py-2 border">{kry.jamKeluar || '-'}</td>
                <td className="px-4 py-2 border">
                  {kry.status === "Hadir" ? (
                    <span className="flex items-center gap-1 text-green-600 font-semibold">
                      <CheckCircle className="w-4 h-4" /> Hadir
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-600 font-semibold">
                      <XCircle className="w-4 h-4" /> Tidak Hadir
                    </span>
                  )}
                </td>
                <td className="px-4 py-2 border">{kry.lateMinutes || 0} m</td>
                <td className="px-4 py-2 border">{kry.overtimeMinutes || 0} m</td>
                <td className="px-4 py-2 border">{kry.workMinutes || 0} m</td>
                <td className="px-4 py-2 border">{statusBadge(kry.statusHitung)}</td>
                <td className="px-4 py-2 border">
                  <div className="flex gap-2">
                    {!kry.checkInAt && (
                      <button onClick={() => handleCheckIn(kry)} className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 flex items-center gap-1"><LogIn className="w-3 h-3"/> Check-in</button>
                    )}
                    {kry.checkInAt && !kry.checkOutAt && (
                      <button onClick={() => handleCheckOut(kry)} className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center gap-1"><LogOut className="w-3 h-3"/> Check-out</button>
                    )}
                    {kry.status === 'Hadir' && kry.checkOutAt && (
                      <button onClick={() => handleMarkAbsent(kry)} className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200">Tandai Tidak Hadir</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Card (Mobile) */}
      <div className="md:hidden space-y-4">
        {paginated.map((kry) => (
          <div
            key={kry.id}
            className="bg-white p-4 rounded-lg shadow border hover:shadow-md transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-gray-800">{kry.nama}</h3>
              <span
                className={`text-sm font-semibold ${
                  kry.status === "Hadir" ? "text-green-600" : "text-red-600"
                }`}
              >
                {kry.status}
              </span>
            </div>
            <p className="text-sm text-gray-600">Jabatan: {kry.jabatan}</p>
            <p className="text-sm text-gray-600">Tanggal: {formatDate(kry.tanggalShift || kry.tanggal)}</p>
            <p className="text-sm text-gray-600">Shift: {getShiftName(kry.shiftId)}</p>
            <p className="text-sm text-gray-600">Jam Masuk: {kry.jamMasuk || kry.jam || '-'}</p>
            <p className="text-sm text-gray-600">Jam Keluar: {kry.jamKeluar || '-'}</p>
            <p className="text-sm text-gray-600">Telat: {kry.lateMinutes || 0} m, Lembur: {kry.overtimeMinutes || 0} m</p>
            <p className="text-sm text-gray-600">Durasi: {kry.workMinutes || 0} m</p>
            <div className="text-sm">{statusBadge(kry.statusHitung)}</div>
            <div className="mt-3 flex gap-2">
              {!kry.checkInAt && (
                <button onClick={() => handleCheckIn(kry)} className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 flex items-center gap-1"><LogIn className="w-3 h-3"/> Check-in</button>
              )}
              {kry.checkInAt && !kry.checkOutAt && (
                <button onClick={() => handleCheckOut(kry)} className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center gap-1"><LogOut className="w-3 h-3"/> Check-out</button>
              )}
              {kry.status === 'Hadir' && kry.checkOutAt && (
                <button onClick={() => handleMarkAbsent(kry)} className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200">Tidak Hadir</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="text-sm text-gray-600">Menampilkan {(total === 0 ? 0 : (pageSafe - 1) * pageSize + 1)} - {Math.min(pageSafe * pageSize, total)} dari {total} data</div>
        <div className="flex items-center gap-2">
          <select value={pageSize} onChange={(e) => { setPageSize(parseInt(e.target.value)); setPage(1); }} className="p-1 border rounded text-sm">
            {[10,20,50].map(n => <option key={n} value={n}>{n}/hal</option>)}
          </select>
          <button disabled={pageSafe <= 1} onClick={() => setPage(pageSafe - 1)} className={`p-2 border rounded ${pageSafe <= 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`} title="Sebelumnya">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm">Hal {pageSafe} / {totalPages}</span>
          <button disabled={pageSafe >= totalPages} onClick={() => setPage(pageSafe + 1)} className={`p-2 border rounded ${pageSafe >= totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`} title="Berikutnya">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      {/* Shift selection modal */}
      {shiftModal.open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShiftModal({ open: false, rec: null, options: [] })} />
          <div className="relative z-50 bg-white rounded-lg shadow-lg border w-[90%] max-w-md p-4">
            <h3 className="font-semibold mb-2">Pilih Shift</h3>
            <p className="text-sm text-gray-600 mb-3">Karyawan memiliki lebih dari satu shift pada tanggal ini. Silakan pilih salah satu untuk Check-in.</p>
            <div className="space-y-2 mb-3">
              {shiftModal.options.map((sid) => (
                <button key={sid} onClick={() => {
                  try {
                    const rec = shiftModal.rec;
                    const updated = absensiService.checkIn({
                      karyawanId: rec.karyawanId,
                      nama: rec.nama,
                      jabatan: rec.jabatan,
                      tanggalIso: rec.tanggalShift || rec.tanggal || startDate,
                      jamHHmm: nowHHmm(),
                      shiftId: sid,
                    });
                    setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
                    showNotif('success', `Absen masuk: ${rec.nama} (${getShiftName(sid)})`);
                    setShiftModal({ open: false, rec: null, options: [] });
                  } catch {
                    showNotif('error', 'Gagal melakukan absen masuk');
                  }
                }} className="w-full px-3 py-2 border rounded hover:bg-gray-50 text-left">
                  {getShiftName(sid)}
                </button>
              ))}
            </div>
            <div className="text-right">
              <button onClick={() => setShiftModal({ open: false, rec: null, options: [] })} className="px-3 py-1 border rounded hover:bg-gray-50">Batal</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
