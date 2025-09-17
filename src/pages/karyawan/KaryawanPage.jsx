import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CheckCircle, Ban } from "lucide-react";
import Tooltip from "../../components/Tooltip";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";
import LoadingOverlay from "../../components/LoadingOverlay";
import * as karyawanService from "../../services/karyawanService";
import * as activityService from "../../services/karyawanActivityService";
import * as userAccountService from "../../services/userAccountService";

export default function KaryawanPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // State list, search, modal hapus, loading, notifikasi
  const [karyawanList, setKaryawanList] = useState([]);
  const [search, setSearch] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [karyawanToDelete, setKaryawanToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: "", message: "" });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const tableContainerRef = useRef(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);

  useEffect(() => {
    // Sinkronkan status karyawan dengan status akun (jika ada)
    const list = karyawanService.getAll();
    let changed = false;
    list.forEach(k => {
      const acc = userAccountService.getByKaryawanId(k.id);
      const desired = acc ? (acc.active ? 'Aktif' : 'Tidak Aktif') : k.status;
      if (desired && desired !== k.status) {
        karyawanService.update(k.id, { status: desired });
        changed = true;
      }
    });
    setKaryawanList(karyawanService.getAll());
  }, []);

  // Tampilkan toast dari navigate state (misal setelah tambah/edit)
  useEffect(() => {
    const toast = location.state?.toast;
    if (toast?.message) {
      setNotification({ show: true, type: toast.type || 'success', message: toast.message });
      setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
      // bersihkan state agar tidak muncul lagi saat back/refresh
      setKaryawanList(karyawanService.getAll());
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state]);

  const filtered = karyawanList.filter((k) => {
    const s = search.toLowerCase();
    return (
      k.nama.toLowerCase().includes(s) ||
      (k.kodeKaryawan || '').toLowerCase().includes(s) ||
      k.email.toLowerCase().includes(s) ||
      k.jabatan.toLowerCase().includes(s) ||
      k.telepon.toLowerCase().includes(s) ||
      k.status.toLowerCase().includes(s)
    );
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const currentKaryawan = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    const checkScroll = () => {
      if (tableContainerRef.current) {
        const { scrollWidth, clientWidth } = tableContainerRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
      }
    };
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const scrollLeft = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  const openDeleteModal = (kry) => {
    setKaryawanToDelete(kry);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setKaryawanToDelete(null);
  };

  const deleteKaryawan = async () => {
    if (!karyawanToDelete) return;
    setIsDeleting(true);
    try {
      // Simulasi proses hapus (ganti dengan API call bila tersedia)
      await new Promise((resolve) => setTimeout(resolve, 1500));
      karyawanService.remove(karyawanToDelete.id);
      // Log aktivitas hapus
      activityService.log({ karyawanId: karyawanToDelete.id, action: 'Hapus', description: `Hapus karyawan ${karyawanToDelete.nama}` });
      setKaryawanList(karyawanService.getAll());

      // Notifikasi sukses
      setNotification({ show: true, type: "success", message: `Karyawan ${karyawanToDelete.nama} berhasil dihapus` });
      closeDeleteModal();
      setTimeout(() => setNotification({ show: false, type: "", message: "" }), 3000);
    } catch (e) {
      // Notifikasi error
      setNotification({ show: true, type: "error", message: `Gagal menghapus karyawan ${karyawanToDelete.nama}` });
      setTimeout(() => setNotification({ show: false, type: "", message: "" }), 3000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle status aktif/nonaktif karyawan dan sinkronkan dengan akun user (jika ada)
  const toggleActive = (kry, active) => {
    const acc = userAccountService.getByKaryawanId(kry.id);
    if (acc) {
      userAccountService.update(acc.id, { active });
    }
    karyawanService.update(kry.id, { status: active ? 'Aktif' : 'Tidak Aktif' });
    activityService.log({ karyawanId: kry.id, action: 'Status', description: `${active ? 'Aktifkan' : 'Nonaktifkan'} karyawan ${kry.nama}` });
    setKaryawanList(karyawanService.getAll());
    setNotification({ show: true, type: 'success', message: `Karyawan ${kry.nama} ${active ? 'diaktifkan' : 'dinonaktifkan'}` });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 relative">
      {/* Overlay Loading */}
      <LoadingOverlay show={isDeleting} message="Menghapus karyawan..." />

      {/* Notifikasi */}
      <Toast
        show={notification.show}
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ show: false, type: "", message: "" })}
      />

      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Konfirmasi Hapus"
        confirmText={isDeleting ? "Menghapus..." : "Hapus"}
        confirmButtonClass="bg-red-500 hover:bg-red-600"
        onConfirm={deleteKaryawan}
        onCancel={closeDeleteModal}
        disabled={isDeleting}
      >
        <p>
          Apakah Anda yakin ingin menghapus karyawan <span className="font-semibold">{karyawanToDelete?.nama}</span>?
        </p>
        <p className="text-sm text-gray-500 mt-2">Email: {karyawanToDelete?.email}</p>
        <p className="text-sm text-gray-500">Jabatan: {karyawanToDelete?.jabatan}</p>
      </ConfirmModal>
      {/* Judul + Tombol Tambah */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold font-epundaSlab">Manajemen Karyawan</h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700" onClick={() => navigate('/admin/karyawan/tambah')}>
          <Plus className="w-4 h-4" /> Tambah Karyawan
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari karyawan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
        />
      </div>

      {/* Tabel (Desktop) */}
      <div className="hidden md:block bg-white rounded-lg shadow relative mb-4">
        {showScrollButtons && (
          <>
            <button 
              onClick={scrollLeft}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition opacity-80 hover:opacity-100"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button 
              onClick={scrollRight}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition opacity-80 hover:opacity-100"
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </>
        )}
        <div 
          ref={tableContainerRef}
          className="overflow-x-auto w-full max-w-full"
        >
        <table className="w-full text-sm text-left border" style={{ minWidth: '800px' }}>
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">Nama</th>
              <th className="px-4 py-2 border">Kode</th>
              <th className="px-4 py-2 border">Jabatan</th>
              <th className="px-4 py-2 border">Email</th>
              <th className="px-4 py-2 border">Telepon</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {currentKaryawan.length > 0 ? currentKaryawan.map((kry) => (
              <tr key={kry.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 border">{kry.nama}</td>
                <td className="px-4 py-2 border">{kry.kodeKaryawan || '-'}</td>
                <td className="px-4 py-2 border">{kry.jabatan}</td>
                <td className="px-4 py-2 border">{kry.email}</td>
                <td className="px-4 py-2 border">{kry.telepon}</td>
                <td
                  className={`px-4 py-2 border font-semibold ${
                    kry.status === "Aktif" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {kry.status}
                </td>
                <td className="px-4 py-2 border flex gap-2">
                  <Tooltip text="Info Karyawan">
                  <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}`)}>
                    <Eye className="w-4 h-4" />
                  </button>
                  </Tooltip>
                  <Tooltip text="Ubah Karyawan">
                  <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}/edit`)}>
                    <Edit className="w-4 h-4" />
                  </button>
                  </Tooltip>
                  {userAccountService.getByKaryawanId(kry.id) ? (
                    kry.status === 'Aktif' ? (
                      <Tooltip text="Nonaktifkan">
                        <button className="p-1 text-red-600 hover:bg-red-200 rounded" onClick={() => toggleActive(kry, false)}>
                          <Ban className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    ) : (
                      <Tooltip text="Aktifkan">
                        <button className="p-1 text-green-600 hover:bg-green-200 rounded" onClick={() => toggleActive(kry, true)}>
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      </Tooltip>
                    )
                  ) : (
                    <Tooltip text="Buat Akun User">
                      <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}`, { state: { openCreateAccount: true } })}>
                        <Plus className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  )}
                  <Tooltip text="Hapus Karyawan">
                  <button className="p-1 text-red-600 hover:bg-red-200 rounded" onClick={() => openDeleteModal(kry)}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                  </Tooltip>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="7" className="text-center py-4 text-gray-500">Tidak ada karyawan ditemukan</td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Card (Mobile) */}
      <div className="md:hidden space-y-4">
        {currentKaryawan.length > 0 ? currentKaryawan.map((kry) => (
          <div
            key={kry.id}
            className="bg-white p-4 rounded-lg shadow border hover:shadow-md transition"
          >
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-gray-800">{kry.nama}</h3>
              <span
                className={`text-sm font-semibold ${
                  kry.status === "Aktif" ? "text-green-600" : "text-red-600"
                }`}
              >
                {kry.status}
              </span>
            </div>
            <p className="text-sm text-gray-600">Jabatan: {kry.jabatan}</p>
            <p className="text-sm text-gray-600">Email: {kry.email}</p>
            <p className="text-sm text-gray-600">Telepon: {kry.telepon}</p>
            <div className="mt-2 flex gap-2">
              <Tooltip text="Info Karyawan">
              <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}`)}>
                <Eye className="w-4 h-4" />
              </button>
              </Tooltip>
              <Tooltip text="Ubah Karyawan">
              <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}/edit`)}>
                <Edit className="w-4 h-4" />
              </button>
              </Tooltip>
              {userAccountService.getByKaryawanId(kry.id) ? (
                kry.status === 'Aktif' ? (
                  <Tooltip text="Nonaktifkan">
                    <button className="p-1 text-red-600 hover:bg-red-200 rounded" onClick={() => toggleActive(kry, false)}>
                      <Ban className="w-4 h-4" />
                    </button>
                  </Tooltip>
                ) : (
                  <Tooltip text="Aktifkan">
                    <button className="p-1 text-green-600 hover:bg-green-200 rounded" onClick={() => toggleActive(kry, true)}>
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  </Tooltip>
                )
              ) : (
                <Tooltip text="Buat Akun User">
                  <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/karyawan/${kry.id}`, { state: { openCreateAccount: true } })}>
                    <Plus className="w-4 h-4" />
                  </button>
                </Tooltip>
              )}
              <Tooltip text="Hapus Karyawan">
              <button className="p-1 text-red-600 hover:bg-red-200 rounded" onClick={() => openDeleteModal(kry)}>
                <Trash2 className="w-4 h-4" />
              </button>
              </Tooltip>
            </div>
          </div>
        )) : (
          <p className="text-center text-gray-500">Tidak ada karyawan ditemukan</p>
        )}
      </div>

      {/* Pagination Controls */}
      {filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-sm text-gray-600">
            Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filtered.length)} dari {filtered.length} karyawan
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100">
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100">
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button key={page} onClick={() => setCurrentPage(page)} className={`w-8 h-8 rounded border text-sm ${currentPage === page ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}`}>
                {page}
              </button>
            ))}
            <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100">
              <ChevronRight className="w-4 h-4" />
            </button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100">
              <ChevronsRight className="w-4 h-4" />
            </button>
            <div className="ml-3 flex items-center gap-2">
              <label className="text-sm text-gray-600">Items per page:</label>
              <select 
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border rounded px-2 py-1 text-sm"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
