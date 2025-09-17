import { useEffect, useState } from "react";
import { Edit, KeyRound, ArrowLeft } from "lucide-react";
import Tooltip from "../../components/Tooltip";
import ConfirmModal from "../../components/ConfirmModal";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, login as authLogin } from "../../services/authService";
import * as userAccountService from "../../services/userAccountService";
import * as karyawanService from "../../services/karyawanService";

export default function ProfilePage({ role }) {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [karyawan, setKaryawan] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [openEditProfile, setOpenEditProfile] = useState(false);
  const [openEditAccount, setOpenEditAccount] = useState(false);

  const user = getCurrentUser();
  const isAdmin = (user.role || role) === 'admin';

  useEffect(() => {
    try {
      if (user?.accountId != null) {
        setAccount(userAccountService.getById(user.accountId));
      }
      if (user?.karyawanId != null) {
        setKaryawan(karyawanService.getById(user.karyawanId));
      }
    } catch {}
  }, [user.accountId, user.karyawanId]);

  useEffect(() => {
    setDisplayName(karyawan?.nama || user.name || "-");
  }, [karyawan?.nama, user.name]);

  // Edit Profile form state (karyawan)
  const [pf, setPf] = useState({
    nama: "",
    email: "",
    telepon: "",
    jenisKelamin: "",
    alamat: "",
    tanggalLahir: "",
    foto: "",
  });
  const [pfErrors, setPfErrors] = useState({});

  useEffect(() => {
    if (karyawan) {
      setPf({
        nama: karyawan.nama || "",
        email: karyawan.email || "",
        telepon: karyawan.telepon || "",
        jenisKelamin: karyawan.jenisKelamin || "",
        alamat: karyawan.alamat || "",
        tanggalLahir: karyawan.tanggalLahir || "",
        foto: karyawan.foto || "",
      });
    } else {
      setPf({ nama: user.name || "", email: "", telepon: "", jenisKelamin: "", alamat: "", tanggalLahir: "", foto: "" });
    }
  }, [karyawan, user.name]);

  const validateProfile = () => {
    const e = {};
    if (!pf.nama?.trim()) e.nama = 'Nama wajib diisi';
    return e;
  };

  const onOpenEditProfile = () => setOpenEditProfile(true);
  const onOpenEditAccount = () => setOpenEditAccount(true);
  const onCloseModals = () => { setOpenEditProfile(false); setOpenEditAccount(false); };

  const handleSaveProfile = () => {
    const e = validateProfile();
    setPfErrors(e);
    if (Object.keys(e).length) return;
    // Create new karyawan if not exists, otherwise update
    if (!karyawan) {
      const created = karyawanService.create({
        nama: pf.nama.trim(),
        email: pf.email.trim() || undefined,
        telepon: pf.telepon.trim() || undefined,
        jenisKelamin: pf.jenisKelamin || undefined,
        alamat: pf.alamat || undefined,
        tanggalLahir: pf.tanggalLahir || undefined,
        status: 'Aktif',
        jabatan: isAdmin ? 'Admin' : 'Kasir',
        foto: pf.foto || '',
      });
      setKaryawan(created);
      // Link account to new karyawanId if account exists
      if (account) {
        userAccountService.update(account.id, { karyawanId: created.id });
        setAccount(userAccountService.getById(account.id));
      }
      // refresh session name and karyawanId
      authLogin({ name: created.nama, role: user.role, karyawanId: created.id, accountId: user.accountId });
    } else {
      const updated = karyawanService.update(karyawan.id, {
        nama: pf.nama.trim(),
        email: pf.email.trim() || undefined,
        telepon: pf.telepon.trim() || undefined,
        jenisKelamin: pf.jenisKelamin || undefined,
        alamat: pf.alamat || undefined,
        tanggalLahir: pf.tanggalLahir || undefined,
        foto: pf.foto || '',
      });
      setKaryawan(updated);
      // refresh session display name if using karyawan name
      authLogin({ name: updated.nama, role: user.role, karyawanId: user.karyawanId, accountId: user.accountId });
    }
    // notify others (Navbar) to refresh
    try { window.dispatchEvent(new Event('profile-updated')); } catch {}
    onCloseModals();
  };

  // Edit Account form state
  const [accf, setAccf] = useState({ username: "", password: "", confirm: "" });
  const [accErrors, setAccErrors] = useState({});
  useEffect(() => {
    if (account) setAccf({ username: account.username || "", password: "", confirm: "" });
  }, [account]);

  const validateAccount = () => {
    const e = {};
    if (!accf.username?.trim()) e.username = 'Username wajib diisi';
    if (accf.password && accf.password.length < 6) e.password = 'Password minimal 6 karakter';
    if (accf.password && accf.password !== accf.confirm) e.confirm = 'Konfirmasi password tidak cocok';
    return e;
  };

  const handleSaveAccount = () => {
    if (!account) return;
    const e = validateAccount();
    setAccErrors(e);
    if (Object.keys(e).length) return;
    const patch = { username: accf.username.trim() };
    if (accf.password) patch.password = accf.password;
    const updated = userAccountService.update(account.id, patch);
    setAccount(updated);
    // If user has no karyawan, display name is username -> refresh session name
    const newDisplay = karyawan?.nama || updated.username;
    authLogin({ name: newDisplay, role: user.role, karyawanId: user.karyawanId, accountId: account.id });
    try { window.dispatchEvent(new Event('profile-updated')); } catch {}
    onCloseModals();
  };

  const backTo = user.role === 'admin' ? '/admin/dashboard' : '/kasir/dashboard';

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <div className="flex items-center gap-2">
          <Tooltip text="Kembali">
            <button className="p-2 hover:bg-gray-200 rounded-lg" onClick={() => navigate(backTo)}>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Tooltip>
          <div>
            <h2 className="text-2xl font-bold font-epundaSlab">My Profile</h2>
            <p className="text-gray-600">Detail informasi lengkap My Profile</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informasi Profil */}
        <div className="bg-white rounded-lg shadow p-6 relative">
          <div className="absolute top-4 right-4">
            <Tooltip text="Edit Profil">
              <button
                onClick={onOpenEditProfile}
                className="p-1 hover:bg-yellow-200 text-yellow-600 rounded"
              >
                <Edit className="w-6 h-6" />
              </button>
            </Tooltip>
          </div>

          <h3 className="text-lg font-semibold mb-4 font-oswald">Informasi Profil</h3>
          <div className="flex items-center gap-4 mb-6">
            {karyawan?.foto ? (
              <img src={karyawan.foto} alt="Profile" className="w-20 h-20 rounded-full border object-cover" />
            ) : (
              <div className="w-20 h-20 rounded-full border bg-gray-100 flex items-center justify-center text-gray-400">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10">
                  <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653ZM12 4.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm-7.14 13.05a8.251 8.251 0 0 0 14.28 0 7.455 7.455 0 0 0-14.28 0Z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            <div>
              <h4 className="text-lg font-semibold">{displayName || '-'}</h4>
              <p className="text-sm text-gray-500">
                {(user.role === "admin") ? "Administrator" : "Kasir"}
              </p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-semibold">Role:</span> {user.role || '-'}
            </p>
            <p>
              <span className="font-semibold">Kode Karyawan:</span> {karyawan?.kodeKaryawan || '-'}
            </p>
            <p>
              <span className="font-semibold">Jenis Kelamin:</span> {karyawan?.jenisKelamin || '-'}
            </p>
            <p>
              <span className="font-semibold">Tanggal Lahir:</span> {karyawan?.tanggalLahir || '-'}
            </p>
            <p>
              <span className="font-semibold">Tanggal Bergabung:</span> {karyawan?.tanggalBergabung || '-'}
            </p>
            <p>
              <span className="font-semibold">Status:</span>{" "}
              <span className={`font-semibold ${karyawan?.status === 'Aktif' ? 'text-green-600' : 'text-red-600'}`}>{karyawan?.status || '-'}</span>
            </p>
          </div>
        </div>

        {/* Informasi Akun */}
        <div className="bg-white rounded-lg shadow p-6 relative">
          <div className="absolute top-4 right-4">
            <Tooltip text="Edit Akun">
              <button 
                className="p-1 hover:bg-yellow-200 text-yellow-600 rounded"
                onClick={onOpenEditAccount}
              >
                <KeyRound className="w-6 h-6" />
              </button>
            </Tooltip>
          </div>

          <h3 className="text-lg font-semibold mb-4 font-oswald">Informasi Akun</h3>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-semibold">Username:</span> {account?.username || '-'}
            </p>
            <p>
              <span className="font-semibold">Role:</span> {user.role === "admin" ? "Administrator" : "Kasir"}
            </p>
            <p>
              <span className="font-semibold">Terdaftar Pada:</span> {account?.createdAt ? new Date(account.createdAt).toLocaleString('id-ID') : '-'}
            </p>
            <p>
              <span className="font-semibold">Update Terakhir:</span> {account?.updatedAt ? new Date(account.updatedAt).toLocaleString('id-ID') : '-'}
            </p>
          </div>
        </div>

        {/* Informasi Kontak */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 font-oswald">Informasi Kontak</h3>
          <div className="space-y-2 text-sm">
            <p>
              <span className="font-semibold">Email:</span> {karyawan?.email || '-'}
            </p>
            <p>
              <span className="font-semibold">No Telepon:</span> {karyawan?.telepon || '-'}
            </p>
            <p>
              <span className="font-semibold">Alamat:</span> {karyawan?.alamat || '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={openEditProfile}
        title={karyawan ? "Edit Profil" : "Lengkapi Profil"}
        confirmText={karyawan ? "Simpan" : "Buat Profil"}
        confirmButtonClass="bg-blue-600 hover:bg-blue-700"
        onConfirm={handleSaveProfile}
        onCancel={onCloseModals}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
            <input value={pf.nama} onChange={(e)=>setPf({...pf, nama:e.target.value})} className="w-full border rounded px-3 py-2" />
            {pfErrors.nama && <p className="text-xs text-red-600 mt-1">{pfErrors.nama}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Foto Profil</label>
            <div className="flex items-center gap-3">
              {pf.foto ? (
                <img src={pf.foto} alt="Preview" className="w-12 h-12 rounded-full object-cover border" />
              ) : (
                <div className="w-12 h-12 rounded-full border bg-gray-100 flex items-center justify-center text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                    <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653ZM12 4.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm-7.14 13.05a8.251 8.251 0 0 0 14.28 0 7.455 7.455 0 0 0-14.28 0Z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
              <input type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setPf({ ...pf, foto: reader.result });
                  reader.readAsDataURL(file);
                }
              }} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={pf.email} onChange={(e)=>setPf({...pf, email:e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telepon</label>
            <input value={pf.telepon} onChange={(e)=>setPf({...pf, telepon:e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jenis Kelamin</label>
            <select value={pf.jenisKelamin} onChange={(e)=>setPf({...pf, jenisKelamin:e.target.value})} className="w-full border rounded px-3 py-2">
              <option value="">-</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Lahir</label>
            <input type="date" value={pf.tanggalLahir} onChange={(e)=>setPf({...pf, tanggalLahir:e.target.value})} className="w-full border rounded px-3 py-2" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Alamat</label>
            <textarea value={pf.alamat} onChange={(e)=>setPf({...pf, alamat:e.target.value})} className="w-full border rounded px-3 py-2" rows="3"></textarea>
          </div>
        </div>
      </ConfirmModal>

      <ConfirmModal
        isOpen={openEditAccount}
        title="Edit Akun"
        confirmText="Simpan"
        confirmButtonClass="bg-yellow-600 hover:bg-yellow-700"
        onConfirm={handleSaveAccount}
        onCancel={onCloseModals}
      >
        {account ? (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input value={accf.username} onChange={(e)=>setAccf({...accf, username:e.target.value})} className="w-full border rounded px-3 py-2" />
              {accErrors.username && <p className="text-xs text-red-600 mt-1">{accErrors.username}</p>}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password Baru (opsional)</label>
                <input type="password" value={accf.password} onChange={(e)=>setAccf({...accf, password:e.target.value})} className="w-full border rounded px-3 py-2" />
                {accErrors.password && <p className="text-xs text-red-600 mt-1">{accErrors.password}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password</label>
                <input type="password" value={accf.confirm} onChange={(e)=>setAccf({...accf, confirm:e.target.value})} className="w-full border rounded px-3 py-2" />
                {accErrors.confirm && <p className="text-xs text-red-600 mt-1">{accErrors.confirm}</p>}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-gray-600">Akun tidak ditemukan.</div>
        )}
      </ConfirmModal>
    </main>
  );
}