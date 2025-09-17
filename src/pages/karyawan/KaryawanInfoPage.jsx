import { useEffect, useState } from "react";
import { ArrowLeft, Edit, Mail, Phone, IdCard, Calendar, MapPin, UserCircle2, BadgeCheck, Clock } from "lucide-react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import * as karyawanService from "../../services/karyawanService";
import * as activityService from "../../services/karyawanActivityService";
import * as userAccountService from "../../services/userAccountService";
import Tooltip from "../../components/Tooltip";
import ConfirmModal from "../../components/ConfirmModal";

export default function KaryawanInfoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const kry = karyawanService.getById(parseInt(id));
  const [activities, setActivities] = useState([]);
  const [account, setAccount] = useState(null);

  // Modal states for account ops
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [accForm, setAccForm] = useState({ username: "", password: "", role: "kasir", active: true });
  const [accErrors, setAccErrors] = useState({});

  useEffect(() => {
    if (kry?.id) {
      setActivities(activityService.getByKaryawanId(kry.id));
      setAccount(userAccountService.getByKaryawanId(kry.id));
    }
  }, [kry?.id]);

  // Auto open Create Account modal when navigated from list with intent
  useEffect(() => {
    const wantOpen = location.state?.openCreateAccount;
    if (wantOpen && kry?.id) {
      const acc = userAccountService.getByKaryawanId(kry.id);
      if (!acc) {
        setShowCreateModal(true);
      }
      // clear state to avoid reopening on refresh/back
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, kry?.id]);

  const openCreateAccount = () => {
    setAccForm({ username: (kry?.email || '').split('@')[0] || '', password: '', role: 'kasir', active: true });
    setAccErrors({});
    setShowCreateModal(true);
  };
  const openEditAccount = () => {
    if (!account) return;
    setAccForm({ username: account.username || '', password: '', role: account.role || 'kasir', active: !!account.active });
    setAccErrors({});
    setShowEditModal(true);
  };
  const openDeleteAccount = () => setShowDeleteModal(true);
  const closeAllModals = () => { setShowCreateModal(false); setShowEditModal(false); setShowDeleteModal(false); };

  const validateAcc = (isCreate) => {
    const errs = {};
    if (!accForm.username?.trim()) errs.username = 'Username wajib diisi';
    if (isCreate && (!accForm.password || accForm.password.length < 6)) errs.password = 'Password minimal 6 karakter';
    return errs;
  };

  const handleAccChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAccForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleCreateAccount = () => {
    const errs = validateAcc(true);
    setAccErrors(errs);
    if (Object.keys(errs).length) return;
    const created = userAccountService.create({
      karyawanId: kry.id,
      username: accForm.username.trim(),
      password: accForm.password,
      role: accForm.role,
      active: accForm.active,
    });
    setAccount(created);
    activityService.log({ karyawanId: kry.id, action: 'Akun', description: `Buat akun user (${created.username})` });
    // Sinkron status karyawan -> Aktif saat akun dibuat
    try { karyawanService.update(kry.id, { status: 'Aktif' }); } catch {}
    closeAllModals();
  };

  const handleEditAccount = () => {
    if (!account) return;
    const errs = validateAcc(false);
    setAccErrors(errs);
    if (Object.keys(errs).length) return;
    const patch = {
      username: accForm.username.trim(),
      role: accForm.role,
      active: accForm.active,
    };
    if (accForm.password) patch.password = accForm.password; // opsional
    const updated = userAccountService.update(account.id, patch);
    setAccount(updated);
    activityService.log({ karyawanId: kry.id, action: 'Akun', description: `Edit akun user (${updated.username})` });
    // Sinkron status karyawan dengan active flag
    try { karyawanService.update(kry.id, { status: updated.active ? 'Aktif' : 'Tidak Aktif' }); } catch {}
    closeAllModals();
  };

  const handleDeleteAccount = () => {
    if (!account) return;
    userAccountService.remove(account.id);
    activityService.log({ karyawanId: kry.id, action: 'Akun', description: `Hapus akun user (${account.username})` });
    setAccount(null);
    setShowDeleteModal(false);
    // Sinkron status karyawan -> Tidak Aktif saat akun dihapus
    try { karyawanService.update(kry.id, { status: 'Tidak Aktif' }); } catch {}
  };

  if (!kry) {
    return (
      <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h2 className="text-xl font-bold text-red-600">Karyawan tidak ditemukan</h2>
          <button
            onClick={() => navigate('/admin/karyawan')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => navigate('/admin/karyawan')}
            className="p-2 rounded-lg hover:bg-gray-200"
            title="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold font-epundaSlab">Info Karyawan</h2>
            <p className="text-gray-600">Detail data karyawan</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 relative">
          <div className="absolute top-4 right-4">
            <Tooltip text="Ubah Data Karyawan">
              <button
                onClick={() => navigate(`/admin/karyawan/${kry.id}/edit`)}
                className="p-1 text-yellow-600 hover:bg-yellow-200 rounded flex items-center gap-2"
              >
                <Edit className="w-6 h-6" />
              </button>
            </Tooltip>
          </div>
          <div className="flex flex-col sm:flex-row gap-6">
            
            <div className="flex flex-col items-center">
            
          
              <img
                src={kry.foto || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><rect width='100%' height='100%' fill='%23e5e7eb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-size='14' font-family='Arial, Helvetica, sans-serif'>Foto</text></svg>"}
                alt="Foto Karyawan"
                className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
              />
              <span className={`mt-3 text-xs font-semibold px-3 py-1 rounded-full ${kry.status === 'Aktif' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {kry.status}
              </span>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-gray-500 text-xs">Kode Karyawan</div>
                <div className="font-semibold flex items-center gap-2"><IdCard className="w-4 h-4" /> {kry.kodeKaryawan || '-'}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Nama</div>
                <div className="font-semibold flex items-center gap-2"><UserCircle2 className="w-4 h-4" /> {kry.nama}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Jabatan</div>
                <div className="font-semibold flex items-center gap-2"><BadgeCheck className="w-4 h-4" /> {kry.jabatan}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Email</div>
                <div className="font-semibold break-all flex items-center gap-2"><Mail className="w-4 h-4" /> {kry.email || '-'}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Telepon</div>
                <div className="font-semibold flex items-center gap-2"><Phone className="w-4 h-4" /> {kry.telepon || '-'}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Jenis Kelamin</div>
                <div className="font-semibold">{kry.jenisKelamin || '-'}</div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Tanggal Lahir</div>
                <div className="font-semibold flex items-center gap-2"><Calendar className="w-4 h-4" /> {kry.tanggalLahir || '-'}</div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-gray-500 text-xs">Alamat</div>
                <div className="font-semibold flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5" /> <span>{kry.alamat || '-'}</span></div>
              </div>
              <div>
                <div className="text-gray-500 text-xs">Tanggal Bergabung</div>
                <div className="font-semibold flex items-center gap-2"><Calendar className="w-4 h-4" /> {kry.tanggalBergabung || '-'}</div>
              </div>
            </div>
          </div>

          {/* Card Aksi */}
          <div className="mt-6">
            <h3 className="font-semibold text-lg mb-3">Aksi</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/admin/absensi-karyawan', { state: { filter: { karyawanId: kry.id } } })}
                className="p-4 border rounded-lg hover:bg-gray-50 text-left"
              >
                <div className="font-semibold">Rekap Absensi</div>
                <div className="text-sm text-gray-600">Lihat rekap absensi karyawan ini</div>
              </button>
              <button
                onClick={() => navigate('/admin/riwayat-transaksi', { state: { filter: { karyawanId: kry.id } } })}
                className="p-4 border rounded-lg hover:bg-gray-50 text-left"
              >
                <div className="font-semibold">Rekap Transaksi</div>
                <div className="text-sm text-gray-600">Lihat transaksi yang dicatat karyawan ini</div>
              </button>
              {!account ? (
                <button onClick={openCreateAccount} className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                  <div className="font-semibold">Buat Akun User</div>
                  <div className="text-sm text-gray-600">Buat kredensial login untuk karyawan</div>
                </button>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  <button onClick={openEditAccount} className="p-4 border rounded-lg hover:bg-gray-50 text-left">
                    <div className="font-semibold">Edit Akun User</div>
                    <div className="text-sm text-gray-600">Ubah username, password, role, atau status</div>
                  </button>
                  <button onClick={openDeleteAccount} className="p-4 border rounded-lg hover:bg-red-50 text-left border-red-300">
                    <div className="font-semibold text-red-700">Hapus Akun User</div>
                    <div className="text-sm text-red-600">Nonaktifkan akses dengan menghapus akun</div>
                  </button>
                </div>
              )}
            </div>
            {account && (
              <p className="text-xs text-gray-500 mt-2">Akun saat ini: <span className="font-medium">{account.username}</span> ({account.active ? 'Aktif' : 'Nonaktif'})</p>
            )}
          </div>

          {/* Riwayat Aktivitas */}
          <div className="mt-6">
            <h3 className="font-semibold text-lg mb-2 flex items-center gap-2"><Clock className="w-4 h-4"/> Riwayat Aktivitas</h3>
            {activities.length === 0 ? (
              <p className="text-sm text-gray-500">Belum ada aktivitas.</p>
            ) : (
              <div className="border rounded divide-y max-h-64 overflow-y-auto">
                {activities.map(act => (
                  <div key={act.id} className="p-3 text-sm flex items-start gap-3">
                    <div className="text-gray-500 min-w-[120px]">{new Date(act.timestamp).toLocaleString('id-ID')}</div>
                    <div className="flex-1">
                      <div className="font-medium">{act.action}</div>
                      {act.description && <div className="text-gray-700">{act.description}</div>}
                      <div className="text-xs text-gray-500">Oleh: {act.by || 'System'}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={showCreateModal}
        title="Buat Akun User"
        confirmText="Buat Akun"
        confirmButtonClass="bg-blue-600 hover:bg-blue-700"
        onConfirm={handleCreateAccount}
        onCancel={closeAllModals}
      >
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input name="username" value={accForm.username} onChange={handleAccChange} className="w-full border rounded px-3 py-2" />
            {accErrors.username && <p className="text-red-600 text-xs mt-1">{accErrors.username}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input type="password" name="password" value={accForm.password} onChange={handleAccChange} className="w-full border rounded px-3 py-2" />
            {accErrors.password && <p className="text-red-600 text-xs mt-1">{accErrors.password}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select name="role" value={accForm.role} onChange={handleAccChange} className="w-full border rounded px-3 py-2">
                <option value="kasir">Kasir</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <label className="flex items-center gap-2 mt-6">
              <input type="checkbox" name="active" checked={accForm.active} onChange={handleAccChange} />
              <span className="text-sm">Aktif</span>
            </label>
          </div>
        </div>
      </ConfirmModal>

      <ConfirmModal
        isOpen={showEditModal}
        title="Edit Akun User"
        confirmText="Simpan"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
        onConfirm={handleEditAccount}
        onCancel={closeAllModals}
      >
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input name="username" value={accForm.username} onChange={handleAccChange} className="w-full border rounded px-3 py-2" />
            {accErrors.username && <p className="text-red-600 text-xs mt-1">{accErrors.username}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password (opsional)</label>
            <input type="password" name="password" value={accForm.password} onChange={handleAccChange} className="w-full border rounded px-3 py-2" placeholder="Kosongkan jika tidak diubah" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <select name="role" value={accForm.role} onChange={handleAccChange} className="w-full border rounded px-3 py-2">
                <option value="karyawan">Karyawan</option>
                <option value="kasir">Kasir</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <label className="flex items-center gap-2 mt-6">
              <input type="checkbox" name="active" checked={accForm.active} onChange={handleAccChange} />
              <span className="text-sm">Aktif</span>
            </label>
          </div>
        </div>
      </ConfirmModal>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Hapus Akun User"
        confirmText="Hapus"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
        onConfirm={handleDeleteAccount}
        onCancel={() => setShowDeleteModal(false)}
      >
        Apakah Anda yakin ingin menghapus akun user untuk karyawan <span className="font-semibold">{kry.nama}</span>?
        Tindakan ini akan menonaktifkan akses login akun tersebut.
      </ConfirmModal>
    </main>
  );
}

{/* Modals: Create/Edit/Delete Account */}
