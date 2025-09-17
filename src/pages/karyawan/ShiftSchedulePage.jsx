import { useEffect, useMemo, useState } from "react";
import { Save, Trash2 } from "lucide-react";
import * as karyawanService from "../../services/karyawanService";
import * as shiftService from "../../services/shiftService";
import * as jadwalShiftService from "../../services/jadwalShiftService";

const DAYS = [
  { v: 0, label: "Minggu" },
  { v: 1, label: "Senin" },
  { v: 2, label: "Selasa" },
  { v: 3, label: "Rabu" },
  { v: 4, label: "Kamis" },
  { v: 5, label: "Jumat" },
  { v: 6, label: "Sabtu" },
];

export default function ShiftSchedulePage() {
  const [karyawans, setKaryawans] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [selectedKaryawanId, setSelectedKaryawanId] = useState("");
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [selectedDays, setSelectedDays] = useState([]); // number[]
  const [notif, setNotif] = useState(null);

  useEffect(() => {
    setKaryawans(karyawanService.getAll());
    setShifts(shiftService.getAll());
  }, []);

  const assignments = useMemo(() => {
    if (!selectedKaryawanId) return [];
    const list = jadwalShiftService.getAll().filter(a => String(a.karyawanId) === String(selectedKaryawanId));
    return list;
  }, [selectedKaryawanId]);

  const showNotif = (type, message) => {
    setNotif({ type, message });
    setTimeout(() => setNotif(null), 2200);
  };

  const handleToggleDay = (v) => {
    setSelectedDays(prev => prev.includes(v) ? prev.filter(d => d !== v) : [...prev, v]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const kid = parseInt(selectedKaryawanId);
    const sid = parseInt(selectedShiftId);
    if (!kid || !sid || selectedDays.length === 0) {
      showNotif('error', 'Pilih karyawan, shift, dan minimal satu hari.');
      return;
    }
    const added = jadwalShiftService.assignWeeklyAppend(kid, sid, selectedDays);
    showNotif('success', `Jadwal tersimpan. Ditambahkan ${added} entri baru.`);
  };

  const handleClear = () => {
    const kid = parseInt(selectedKaryawanId);
    if (!kid) return;
    jadwalShiftService.clearAssignmentsFor(kid);
    showNotif('info', 'Jadwal dihapus.');
  };

  const getShiftObj = (id) => shifts.find(s => s.id === id) || null;
  const getShiftName = (id) => getShiftObj(id)?.namaShift || '-';

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold font-epundaSlab">Penjadwalan Shift Karyawan</h2>
      </div>

      {notif && (
        <div className={`mb-3 px-3 py-2 rounded border ${notif.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : notif.type === 'error' ? 'bg-red-50 border-red-200 text-red-700' : 'bg-blue-50 border-blue-200 text-blue-700'}`}>
          <span className="text-sm">{notif.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-3">Atur Jadwal Mingguan</h3>
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Karyawan</label>
              <select value={selectedKaryawanId} onChange={(e)=>setSelectedKaryawanId(e.target.value)} className="w-full p-2 border rounded">
                <option value="">Pilih Karyawan</option>
                {karyawans.map(k => (
                  <option key={k.id} value={k.id}>{k.nama} - {k.jabatan}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Shift</label>
              <select value={selectedShiftId} onChange={(e)=>setSelectedShiftId(e.target.value)} className="w-full p-2 border rounded">
                <option value="">Pilih Shift</option>
                {shifts.map(s => (
                  <option key={s.id} value={s.id}>{s.namaShift} ({s.startHHmm}-{s.endHHmm})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Hari</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {DAYS.map(d => (
                  <label key={d.v} className="flex items-center gap-2 bg-gray-50 border rounded px-2 py-1">
                    <input type="checkbox" checked={selectedDays.includes(d.v)} onChange={()=>handleToggleDay(d.v)} />
                    <span className="text-sm">{d.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-2 bg-blue-600 text-white rounded flex items-center gap-2"><Save className="w-4 h-4"/> Simpan</button>
              <button type="button" onClick={handleClear} className="px-3 py-2 bg-red-100 text-red-700 rounded flex items-center gap-2"><Trash2 className="w-4 h-4"/> Hapus Jadwal</button>
            </div>
          </form>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-3">Jadwal Saat Ini</h3>
          {!selectedKaryawanId ? (
            <div className="text-sm text-gray-600">Pilih karyawan untuk melihat jadwal.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-3 py-2 border">Hari</th>
                    <th className="px-3 py-2 border">Shift</th>
                    <th className="px-3 py-2 border">Jam</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.length === 0 ? (
                    <tr><td colSpan="3" className="px-3 py-3 text-center text-gray-600">Belum ada jadwal</td></tr>
                  ) : assignments.map((a, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-3 py-2 border">{DAYS.find(d=>d.v===a.dayOfWeek)?.label || '-'}</td>
                      <td className="px-3 py-2 border">{getShiftName(a.shiftId)}</td>
                      <td className="px-3 py-2 border">{(() => { const s = getShiftObj(a.shiftId); return s ? `${s.startHHmm} - ${s.endHHmm}` : '-'; })()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
