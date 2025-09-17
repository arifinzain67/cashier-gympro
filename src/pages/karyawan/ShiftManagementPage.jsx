import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import * as shiftService from "../../services/shiftService";

export default function ShiftManagementPage() {
  const [shifts, setShifts] = useState([]);
  const [form, setForm] = useState({
    namaShift: "",
    startHHmm: "08:00",
    endHHmm: "16:00",
    overnight: false,
    graceLateMin: 5,
    graceEarlyLeaveMin: 5,
    minOvertimeMin: 30,
    roundingInMin: 5,
    roundingOutMin: 5,
    breakStart: "",
    breakEnd: "",
  });

  const refresh = () => setShifts(shiftService.getAll());

  useEffect(() => {
    refresh();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      namaShift: form.namaShift.trim(),
      startHHmm: form.startHHmm,
      endHHmm: form.endHHmm,
      overnight: !!form.overnight,
      graceLateMin: Number(form.graceLateMin) || 0,
      graceEarlyLeaveMin: Number(form.graceEarlyLeaveMin) || 0,
      minOvertimeMin: Number(form.minOvertimeMin) || 0,
      roundingInMin: Number(form.roundingInMin) || 0,
      roundingOutMin: Number(form.roundingOutMin) || 0,
      breaks: form.breakStart && form.breakEnd ? [{ startHHmm: form.breakStart, endHHmm: form.breakEnd }] : [],
    };
    if (!payload.namaShift) return;
    shiftService.create(payload);
    setForm({
      namaShift: "",
      startHHmm: "08:00",
      endHHmm: "16:00",
      overnight: false,
      graceLateMin: 5,
      graceEarlyLeaveMin: 5,
      minOvertimeMin: 30,
      roundingInMin: 5,
      roundingOutMin: 5,
      breakStart: "",
      breakEnd: "",
    });
    refresh();
  };

  const handleDelete = (id) => {
    shiftService.remove(id);
    refresh();
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold font-epundaSlab">Manajemen Shift</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-3">Tambah Shift</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm mb-1">Nama Shift</label>
              <input value={form.namaShift} onChange={e=>setForm({...form, namaShift:e.target.value})} className="w-full p-2 border rounded" placeholder="Contoh: Pagi" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm mb-1">Mulai</label>
                <input type="time" value={form.startHHmm} onChange={e=>setForm({...form, startHHmm:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm mb-1">Selesai</label>
                <input type="time" value={form.endHHmm} onChange={e=>setForm({...form, endHHmm:e.target.value})} className="w-full p-2 border rounded" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input id="overnight" type="checkbox" checked={form.overnight} onChange={e=>setForm({...form, overnight:e.target.checked})} />
              <label htmlFor="overnight" className="text-sm">Overnight (melewati tengah malam)</label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Grace Telat (m)</label>
                <input type="number" value={form.graceLateMin} onChange={e=>setForm({...form, graceLateMin:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Grace Pulang Cepat (m)</label>
                <input type="number" value={form.graceEarlyLeaveMin} onChange={e=>setForm({...form, graceEarlyLeaveMin:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Ambang Lembur (m)</label>
                <input type="number" value={form.minOvertimeMin} onChange={e=>setForm({...form, minOvertimeMin:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Pembulatan Masuk (m)</label>
                <input type="number" value={form.roundingInMin} onChange={e=>setForm({...form, roundingInMin:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Pembulatan Keluar (m)</label>
                <input type="number" value={form.roundingOutMin} onChange={e=>setForm({...form, roundingOutMin:e.target.value})} className="w-full p-2 border rounded" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">Istirahat Mulai (opsional)</label>
                <input type="time" value={form.breakStart} onChange={e=>setForm({...form, breakStart:e.target.value})} className="w-full p-2 border rounded" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Istirahat Selesai (opsional)</label>
                <input type="time" value={form.breakEnd} onChange={e=>setForm({...form, breakEnd:e.target.value})} className="w-full p-2 border rounded" />
              </div>
            </div>
            <button className="px-3 py-2 bg-blue-600 text-white rounded flex items-center gap-2"><Plus className="w-4 h-4"/> Tambah</button>
          </form>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border">
          <h3 className="font-semibold mb-3">Daftar Shift</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 border">Nama</th>
                  <th className="px-3 py-2 border">Jam</th>
                  <th className="px-3 py-2 border">Overnight</th>
                  <th className="px-3 py-2 border">Grace</th>
                  <th className="px-3 py-2 border">Pembulatan</th>
                  <th className="px-3 py-2 border">Istirahat</th>
                  <th className="px-3 py-2 border">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 border">{s.namaShift}</td>
                    <td className="px-3 py-2 border">{s.startHHmm} - {s.endHHmm}</td>
                    <td className="px-3 py-2 border">{s.overnight ? 'Ya' : 'Tidak'}</td>
                    <td className="px-3 py-2 border">Late {s.graceLateMin}m / Early {s.graceEarlyLeaveMin}m</td>
                    <td className="px-3 py-2 border">In {s.roundingInMin}m / Out {s.roundingOutMin}m</td>
                    <td className="px-3 py-2 border">{(s.breaks||[]).map((b,i)=>(<span key={i}>{b.startHHmm}-{b.endHHmm}{i<(s.breaks.length-1)?', ':''}</span>))}</td>
                    <td className="px-3 py-2 border">
                      <button onClick={()=>handleDelete(s.id)} className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 flex items-center gap-1"><Trash2 className="w-3 h-3"/> Hapus</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
