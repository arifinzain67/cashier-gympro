import { useEffect, useMemo, useState } from "react";
import { getAll, remove } from "../../services/transactionService";
import { Printer, Trash2, History, Users, Package, X, ArrowLeft } from "lucide-react";
import StrukPage from "./StrukPage";
import Tooltip from "../../components/Tooltip";
import { useNavigate, useLocation } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";
import LoadingOverlay from "../../components/LoadingOverlay";
import * as karyawanService from "../../services/karyawanService";

export default function RiwayatTransaksiPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [riwayat, setRiwayat] = useState([]);
  const [showStrukModal, setShowStrukModal] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isDeleting, setIsDeleting] = useState(false);
  const [filterKaryawanName, setFilterKaryawanName] = useState("");
  const [filterKaryawanId, setFilterKaryawanId] = useState(null);

  useEffect(() => {
    setRiwayat(getAll());
  }, []);

  // Baca filter dari location.state.filter.karyawanId dan tentukan nama karyawan (kasir) untuk penyaringan
  useEffect(() => {
    const id = location.state?.filter?.karyawanId;
    if (id) {
      const numId = parseInt(id);
      const kry = karyawanService.getById(numId);
      setFilterKaryawanId(Number.isNaN(numId) ? null : numId);
      setFilterKaryawanName(kry?.nama || "");
    } else {
      setFilterKaryawanId(null);
      setFilterKaryawanName("");
    }
  }, [location.state]);

  const layananList = useMemo(() => {
    const base = riwayat.filter((t) => t.type === "layanan");
    if (!filterKaryawanId && !filterKaryawanName) return base;
    return base.filter((t) => {
      const byId = filterKaryawanId != null && t.data?.kasirId != null && Number(t.data.kasirId) === Number(filterKaryawanId);
      const byName = !!filterKaryawanName && (t.data?.kasirName || "").toLowerCase() === filterKaryawanName.toLowerCase();
      return byId || (!filterKaryawanId && byName);
    });
  }, [riwayat, filterKaryawanId, filterKaryawanName]);
  const produkList = useMemo(() => {
    const base = riwayat.filter((t) => t.type === "produk");
    if (!filterKaryawanId && !filterKaryawanName) return base;
    return base.filter((t) => {
      const byId = filterKaryawanId != null && t.data?.kasirId != null && Number(t.data.kasirId) === Number(filterKaryawanId);
      const byName = !!filterKaryawanName && (t.data?.kasirName || "").toLowerCase() === filterKaryawanName.toLowerCase();
      return byId || (!filterKaryawanId && byName);
    });
  }, [riwayat, filterKaryawanId, filterKaryawanName]);

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleString("id-ID", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "-";
    }
  };

  const getNamaPelangganLayanan = (t) => {
    const d = t?.data;
    if (!d) return "-";
    if (d.jenisLayanan === "memberBaru") return d.formMemberBaru?.nama || "-";
    if (d.jenisLayanan === "memberLama") return d.selectedMember?.nama || "-";
    if (d.jenisLayanan === "tamu") return d.namaTamu || "Tamu";
    return "-";
  };

  const getNamaPelangganProduk = (t) => {
    const d = t?.data;
    if (!d) return "-";
    if (d.tipePelangganProduk === "member") return d.selectedMemberProduk?.nama || "-";
    return d.namaPelangganProduk || "Tamu";
  };

  const handleCetakStruk = () => {
    const onAfterPrint = () => {
      window.removeEventListener("afterprint", onAfterPrint);
    };
    window.addEventListener("afterprint", onAfterPrint, { once: true });
    window.print();
  };

  const openStruk = (t) => {
    setSelectedTransaction({ type: t.type, data: t.data });
    setShowStrukModal(true);
  };

  const handleHapus = (id) => {
    const target = riwayat.find((x) => x.id === id);
    if (!target) return;
    setDeleteTarget(target);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    setIsDeleting(true);
    if (deleteTarget) {
      remove(deleteTarget.id);
      setRiwayat((prev) => prev.filter((x) => x.id !== deleteTarget.id));
    }
    setShowDeleteModal(false);
    setDeleteTarget(null);
    setIsDeleting(false);
    // Notifikasi sukses konsisten
    setNotification({ show: true, type: 'success', message: 'Data riwayat transaksi berhasil dihapus' });
    setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0">
      {/* Loading Overlay */}
      <LoadingOverlay show={isDeleting} message="Menghapus transaksi..." />

      {/* Notifikasi (toast) */}
      <Toast
        show={notification.show}
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ show: false, type: '', message: '' })}
      />
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div className="flex items-center gap-3">
          <Tooltip text="Kembali">
            <button 
              onClick={() => {
                const isKasir = location.pathname.startsWith('/kasir');
                navigate(isKasir ? '/kasir/transaksi' : '/admin/transaksi');
              }}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Tooltip>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">Riwayat Transaksi</h2>
            <p className="text-sm text-gray-600">Riwayat transaksi layanan dan produk</p>
          </div>
        </div>
      </div>
      {(filterKaryawanId != null || filterKaryawanName) && (
        <div className="mb-4 flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 px-3 py-2 rounded">
          <span className="text-sm">Filter aktif: <span className="font-semibold">{filterKaryawanName || `ID ${filterKaryawanId}`}</span></span>
          <button
            onClick={() => navigate(location.pathname, { replace: true, state: {} })}
            className="text-xs px-2 py-1 bg-blue-100 hover:bg-blue-200 rounded"
            title="Hapus filter"
          >
            Hapus Filter
          </button>
        </div>
      )}

      {/* Tabel Layanan / Member */}
      <div className="bg-white rounded-lg shadow p-4 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Users size={18} />
          <h2 className="text-lg font-semibold">Riwayat Layanan/Member</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">No</th>
                <th className="p-2 border">Nama Pelanggan</th>
                <th className="p-2 border">Paket</th>
                <th className="p-2 border">Tipe Transaksi</th>
                <th className="p-2 border">Total Bayar</th>
                <th className="p-2 border">Metode Bayar</th>
                <th className="p-2 border">Tanggal Kasir</th>
                <th className="p-2 border">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {layananList.length === 0 ? (
                <tr>
                  <td className="p-3 text-center text-gray-500" colSpan={8}>Belum ada transaksi layanan</td>
                </tr>
              ) : (
                layananList.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="p-2 border text-center">{idx + 1}</td>
                    <td className="p-2 border">{getNamaPelangganLayanan(t)}</td>
                    <td className="p-2 border">{t.data?.selectedPaket?.nama || '-'}</td>
                    <td className="p-2 border">{t.data?.tipeTransaksi || '-'}</td>
                    <td className="p-2 border">Rp {t.data?.totalLayanan?.toLocaleString('id-ID')}</td>
                    <td className="p-2 border">{t.data?.metodeBayar}</td>
                    <td className="p-2 border">{formatDate(t.createdAt)}</td>
                    <td className="p-2 border">
                      <div className="flex gap-2">
                        <Tooltip text="Cetak Struk">
                        <button
                          onClick={() => openStruk(t)}
                          className="px-2 py-1 text-blue-600 rounded flex items-center gap-1 hover:bg-blue-200"
                          title="Cetak Struk"
                        >
                          <Printer size={16} />
                        </button>
                        </Tooltip>
                        <Tooltip text="Hapus Transaksi">
                        <button
                          onClick={() => handleHapus(t.id)}
                          className="px-2 py-1 text-red-600 rounded flex items-center gap-1 hover:bg-red-200"
                          title="Hapus Transaksi"
                        >
                          <Trash2 size={16} />
                        </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Produk */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex items-center gap-2 mb-4">
          <Package size={18} />
          <h2 className="text-lg font-semibold">Riwayat Penjualan Produk</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">No</th>
                <th className="p-2 border">Produk (Terjual)</th>
                <th className="p-2 border">Nama Pelanggan</th>
                <th className="p-2 border">Total Bayar</th>
                <th className="p-2 border">Metode Bayar</th>
                <th className="p-2 border">Tanggal</th>
                <th className="p-2 border">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {produkList.length === 0 ? (
                <tr>
                  <td className="p-3 text-center text-gray-500" colSpan={7}>Belum ada transaksi produk</td>
                </tr>
              ) : (
                produkList.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="p-2 border text-center">{idx + 1}</td>
                    <td className="p-2 border">
                      <div className="space-y-1">
                        {t.data?.keranjangProduk?.map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <span>{item.nama}</span>
                            <span className="text-sm text-gray-600">x {item.jumlah}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-2 border">{getNamaPelangganProduk(t)}</td>
                    <td className="p-2 border">Rp {t.data?.totalProduk?.toLocaleString('id-ID')}</td>
                    <td className="p-2 border">{t.data?.metodeBayar}</td>
                    <td className="p-2 border">{formatDate(t.createdAt)}</td>
                    <td className="p-2 border">
                      <div className="flex gap-2">
                        <Tooltip text="Cetak Struk">
                          <button
                            onClick={() => openStruk(t)}
                            className="px-2 py-1 text-blue-600 rounded flex items-center gap-1 hover:bg-blue-200"
                            title="Cetak Struk"
                          >
                            <Printer size={16} />
                          </button>
                        </Tooltip>
                        <Tooltip text="Hapus Transaksi">
                          <button
                            onClick={() => handleHapus(t.id)}
                            className="px-2 py-1 text-red-600 rounded flex items-center gap-1 hover:bg-red-200"
                            title="Hapus Transaksi"
                          >
                            <Trash2 size={16} />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Struk dari Riwayat */}
      {showStrukModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-end mb-2">
              <button
                onClick={() => setShowStrukModal(false)}
                className="px-2 py-1 text-gray-600 hover:text-gray-800 flex items-center gap-1"
              >
                <X size={14} /> Tutup
              </button>
            </div>
            <StrukPage
              transaction={selectedTransaction}
              onClose={() => setShowStrukModal(false)}
              onPrint={handleCetakStruk}
            />
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus (Reusable) */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Hapus Transaksi?"
        confirmText={isDeleting ? "Menghapus..." : "Hapus"}
        confirmButtonClass="bg-red-500 hover:bg-red-600"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        disabled={isDeleting}
      >
        <p className="text-sm text-gray-600 mb-2">Tindakan ini tidak dapat dibatalkan.</p>
        <div className="mt-1 bg-gray-50 p-3 rounded text-sm">
          <div className="flex justify-between"><span>Tipe</span><span className="font-medium capitalize">{deleteTarget?.type}</span></div>
          <div className="flex justify-between"><span>Pelanggan</span><span className="font-medium">{deleteTarget ? (deleteTarget.type === 'layanan' ? getNamaPelangganLayanan(deleteTarget) : getNamaPelangganProduk(deleteTarget)) : '-'}</span></div>
          <div className="flex justify-between"><span>Total</span><span className="font-medium">Rp {(
            deleteTarget?.type === 'layanan' ? deleteTarget?.data?.totalLayanan : deleteTarget?.data?.totalProduk
          )?.toLocaleString('id-ID')}</span></div>
          <div className="flex justify-between"><span>Tanggal</span><span className="font-medium">{formatDate(deleteTarget?.createdAt)}</span></div>
        </div>
      </ConfirmModal>
    </main>
  );
}
