import { useState, useRef, useEffect } from "react";
import { 
  Plus, Search, Edit, Trash2, Eye, ChevronLeft, ChevronRight, 
  ChevronsLeft, ChevronsRight 
} from "lucide-react";
import Tooltip from "../../components/Tooltip";
import * as produkService from "../../services/produkService";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";
import LoadingOverlay from "../../components/LoadingOverlay";

export default function ProdukPage() {
  const navigate = useNavigate();
  const [produkList, setProdukList] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const tableContainerRef = useRef(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  
  useEffect(() => {
    setProdukList(produkService.getAll());
  }, []);
  
  // State untuk modal hapus
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [produkToDelete, setProdukToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  const filtered = produkList.filter((p) =>
    p.nama.toLowerCase().includes(search.toLowerCase()) ||
    p.harga.toString().includes(search) ||
    p.stok.toString().includes(search)
  );

  // Hitung total halaman
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  // Dapatkan data untuk halaman saat ini
  const currentProduk = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Fungsi untuk mengubah halaman
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Fungsi untuk membuka modal hapus
  const openDeleteModal = (produk) => {
    setProdukToDelete(produk);
    setShowDeleteModal(true);
  };

  // Fungsi untuk menutup modal
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setProdukToDelete(null);
  };

  // Fungsi untuk menghapus produk
  const deleteProduk = async () => {
    if (!produkToDelete) return;
    
    setIsDeleting(true);
    
    try {
      // Simulasi proses hapus (dalam aplikasi nyata, ini akan menjadi API call)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Hapus produk via service dan refresh state
      produkService.remove(produkToDelete.id);
      setProdukList(produkService.getAll());
      
      // Tampilkan notifikasi sukses
      setNotification({
        show: true,
        type: 'success',
        message: `Produk ${produkToDelete.nama} berhasil dihapus`
      });
      
      // Tutup modal
      closeDeleteModal();
      
      // Sembunyikan notifikasi setelah 3 detik
      setTimeout(() => {
        setNotification({ show: false, type: '', message: '' });
      }, 3000);
    } catch (error) {
      // Tampilkan notifikasi error
      setNotification({
        show: true,
        type: 'error',
        message: `Gagal menghapus produk ${produkToDelete.nama}`
      });
      
      // Sembunyikan notifikasi setelah 3 detik
      setTimeout(() => {
        setNotification({ show: false, type: '', message: '' });
      }, 3000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Periksa apakah scroll horizontal diperlukan
  useEffect(() => {
    const checkScroll = () => {
      if (tableContainerRef.current) {
        const { scrollWidth, clientWidth } = tableContainerRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
      }
    };

    checkScroll();
    window.addEventListener('resize', checkScroll);
    
    return () => {
      window.removeEventListener('resize', checkScroll);
    };
  }, [filtered, currentPage]);

  // Scroll ke kiri
  const scrollLeft = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  // Scroll ke kanan
  const scrollRight = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  // Reset ke halaman 1 ketika pencarian berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0 relative">
      {/* Overlay Loading */}
      <LoadingOverlay show={isDeleting} message="Menghapus produk..." />

      {/* Notifikasi */}
      <Toast
        show={notification.show}
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ show: false, type: '', message: '' })}
      />

      {/* Modal Konfirmasi Hapus */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Konfirmasi Hapus"
        confirmText={isDeleting ? "Menghapus..." : "Hapus"}
        confirmButtonClass="bg-red-500 hover:bg-red-600"
        onConfirm={deleteProduk}
        onCancel={closeDeleteModal}
        disabled={isDeleting}
      >
        <p className="text-gray-700">
          Apakah Anda yakin ingin menghapus produk <span className="font-semibold">{produkToDelete?.nama}</span>?
        </p>
        <p className="text-sm text-gray-500 mt-2">Harga: Rp {produkToDelete?.harga.toLocaleString("id-ID")}</p>
        <p className="text-sm text-gray-500">Stok: {produkToDelete?.stok}</p>
      </ConfirmModal>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">Manajemen Produk</h2>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={() => navigate('/admin/produk/tambah')}>
          <Plus className="w-4 h-4" /> Tambah Produk
        </button>
      </div>

      {/* Search dan Items Per Page */}
      <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari. . ."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200 text-sm sm:text-base"
          />
        </div>
        
        <div className="flex items-center gap-2">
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

      {/* Tabel (Desktop) */}
      <div className="hidden sm:block bg-white rounded-lg shadow relative mb-4">
        {/* Scroll buttons */}
        {showScrollButtons && (
          <>
            <button 
              onClick={scrollLeft}
              className="absolute left-2 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition opacity-80 hover:opacity-100"
              style={{ top: '50%' }}
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            <button 
              onClick={scrollRight}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 z-10 bg-white p-2 rounded-full shadow-md hover:bg-gray-100 transition opacity-80 hover:opacity-100"
              style={{ top: '50%' }}
            >
              <ChevronRight className="w-5 h-5 text-gray-700" />
            </button>
          </>
        )}

        <div 
          ref={tableContainerRef}
          className="overflow-x-auto w-full max-w-full"
        >
          <table 
            className="w-full text-sm text-left border border-collapse"
            style={{ minWidth: '600px' }}
          >
            <thead className="bg-gray-100 text-xs sm:text-sm">
              <tr>
                <th className="px-4 py-2 border text-center">No</th>
                <th className="px-4 py-2 border text-center">Nama Produk</th>
                <th className="px-4 py-2 border text-center">Harga</th>
                <th className="px-4 py-2 border text-center">Stok</th>
                <th className="px-4 py-2 border text-center">Status</th>
                <th className="px-4 py-2 border text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentProduk.length > 0 ? (
                currentProduk.map((p, index) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border text-center">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-4 py-2 border text-center font-medium">{p.nama}</td>
                    <td className="px-4 py-2 border text-center">Rp {p.harga.toLocaleString("id-ID")}</td>
                    <td className="px-4 py-2 border text-center">{p.stok}</td>
                    <td className="px-4 py-2 border text-center">
                      {p.status === "Aktif" ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-500 text-white">AKTIF</span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-500 text-white">TIDAK AKTIF</span>
                      )}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <div className="flex gap-2 justify-center">
                        <Tooltip text="Info Data Produk">
                          <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/produk/${p.id}`)}>
                            <Eye className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip text="Ubah Data Produk">
                          <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/produk/${p.id}/edit`)}>
                            <Edit className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip text="Hapus Data Produk">
                          <button 
                            className="p-1 text-red-600 hover:bg-red-200 rounded" 
                            onClick={() => openDeleteModal(p)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-gray-500">
                    Tidak ada produk ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Card (Mobile) */}
      <div className="sm:hidden space-y-4 mb-4">
        {currentProduk.length > 0 ? (
          currentProduk.map((p, index) => (
            <div key={p.id} className="bg-white p-4 rounded-lg shadow border hover:shadow-md transition">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-gray-800">{p.nama}</h3>
                  <p className="text-sm text-gray-500">#{p.id}</p>
                </div>
                <span className="text-sm font-medium text-gray-500">
                  #{(currentPage - 1) * itemsPerPage + index + 1}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-xs text-gray-600">Harga</p>
                  <p className="text-sm font-medium">Rp {p.harga.toLocaleString("id-ID")}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Stok</p>
                  <p className="text-sm font-medium">{p.stok}</p>
                </div>
              </div>

              <div className="flex gap-2 justify-center pt-2 border-t">
                <Tooltip text="Info Data Produk">
                  <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/produk/${p.id}`)}>
                    <Eye className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip text="Ubah Data Produk">
                  <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/produk/${p.id}/edit`)}>
                    <Edit className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip text="Hapus Data Produk">
                  <button 
                    className="p-1 text-red-600 hover:bg-red-200 rounded" 
                    onClick={() => openDeleteModal(p)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">Tidak ada produk ditemukan</p>
        )}
      </div>

      {/* Pagination Controls */}
      {filtered.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-sm text-gray-600">
            Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filtered.length)} dari {filtered.length} produk
          </div>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            {/* Page numbers */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`w-8 h-8 rounded border text-sm ${currentPage === page ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}`}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              className="p-2 rounded border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}