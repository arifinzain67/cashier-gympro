import { useState, useRef, useEffect } from "react";
import { 
  Search, Edit, Trash2, Eye, Phone, ChevronLeft, ChevronRight, 
  ChevronsLeft, ChevronsRight, UsersRound, UserRoundCheck, 
  UserRoundX, Hourglass
} from "lucide-react";
import Tooltip from "../../components/Tooltip";
import { useNavigate } from "react-router-dom";
import * as memberService from "../../services/memberService";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";
import LoadingOverlay from "../../components/LoadingOverlay";

export default function MemberPage() {
  const navigate = useNavigate();
  const tableContainerRef = useRef(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  
  // State untuk pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // State untuk filter
  const [currentFilter, setCurrentFilter] = useState("Semua");

  // State untuk data member
  const [members, setMembers] = useState([]);
  useEffect(() => {
    setMembers(memberService.getAll());
  }, []);

  // State untuk modal dan notifikasi
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });

  // State pencarian
  const [searchTerm, setSearchTerm] = useState("");

  // Filter member sesuai pencarian dan filter status
  const filteredMembers = members.filter((m) => {
    const matchesSearch = 
      m.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.kodeMember.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.kontak.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.jenisKelamin.toLowerCase().includes(searchTerm.toLowerCase());
    
    let matchesFilter = true;
    if (currentFilter === "AKTIF") {
      matchesFilter = m.status.type === "AKTIF";
    } else if (currentFilter === "AKAN_BERAKHIR") {
      matchesFilter = m.status.type === "AKAN BERAKHIR";
    } else if (currentFilter === "TIDAK_AKTIF") {
      matchesFilter = m.status.type === "TIDAK AKTIF";
    }
    
    return matchesSearch && matchesFilter;
  });

  // Hitung total halaman
  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);

  // Dapatkan data untuk halaman saat ini
  const currentMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Fungsi untuk mengubah halaman
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Fungsi untuk mengubah filter
  const handleFilterChange = (filter) => {
    setCurrentFilter(filter);
    setCurrentPage(1); // Reset ke halaman 1 ketika filter berubah
  };

  // Fungsi untuk membuka modal konfirmasi hapus
  const openDeleteModal = (member) => {
    setMemberToDelete(member);
    setShowDeleteModal(true);
  };

  // Fungsi untuk menutup modal
  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setMemberToDelete(null);
  };

  // Fungsi untuk menghapus member
  const deleteMember = async () => {
    if (!memberToDelete) return;
    
    setIsDeleting(true);
    
    try {
      // Simulasi proses hapus (dalam aplikasi nyata, ini akan menjadi API call)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Hapus member via service dan refresh state
      memberService.remove(memberToDelete.id);
      setMembers(memberService.getAll());
      
      // Tampilkan notifikasi sukses
      setNotification({
        show: true,
        type: 'success',
        message: `Member ${memberToDelete.nama} berhasil dihapus`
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
        message: `Gagal menghapus member ${memberToDelete.nama}`
      });
      
      // Sembunyikan notifikasi setelah 3 detik
      setTimeout(() => {
        setNotification({ show: false, type: '', message: '' });
      }, 3000);
    } finally {
      setIsDeleting(false);
    }
  };

  // Fungsi untuk menentukan class badge status
  const getStatusBadgeClass = (statusType) => {
    switch (statusType) {
      case "AKTIF":
        return "bg-green-500 text-white font-medium border-green-200";
      case "AKAN BERAKHIR":
        return "bg-yellow-500 text-white font-medium border-yellow-200";
      case "TIDAK AKTIF":
        return "bg-red-500 text-white font-medium border-red-200";
      default:
        return "bg-gray-500 text-white font-medium border-gray-200";
    }
  };

  // Fungsi untuk menentukan class badge jenis kelamin
  const getGenderBadgeClass = (jenisKelamin) => {
    return jenisKelamin === "Laki-laki" 
      ? "bg-blue-400 text-white font-medium border-blue-200" 
      : "bg-pink-400 text-white font-medium border-pink-200";
  };

  // Fungsi untuk menentukan class button filter aktif
  const getFilterButtonClass = (filterName) => {
    const baseClass = "px-3 py-1.5 rounded text-sm font-medium transition flex items-center";
    
    if (currentFilter === filterName) {
      switch (filterName) {
        case "Semua":
          return `${baseClass} bg-blue-500 hover:bg-blue-600 text-white`;
        case "AKTIF":
          return `${baseClass} bg-green-500 hover:bg-green-600 text-white`;
        case "AKAN_BERAKHIR":
          return `${baseClass} bg-yellow-500 hover:bg-yellow-600 text-white`;
        case "TIDAK_AKTIF":
          return `${baseClass} bg-red-500 hover:bg-red-600 text-white`;
        default:
          return `${baseClass} bg-blue-500 hover:bg-blue-600 text-white`;
      }
    } else {
      switch (filterName) {
        case "Semua":
          return `${baseClass} bg-white text-blue-700 border border-blue-300 hover:bg-blue-100`;
        case "AKTIF":
          return `${baseClass} bg-white text-green-700 border border-green-300 hover:bg-green-100`;
        case "AKAN_BERAKHIR":
          return `${baseClass} bg-white text-yellow-700 border border-yellow-300 hover:bg-yellow-100`;
        case "TIDAK_AKTIF":
          return `${baseClass} bg-white text-red-700 border border-red-300 hover:bg-red-100`;
        default:
          return `${baseClass} bg-white text-blue-700 border border-blue-300 hover:bg-blue-100`;
      }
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
  }, [filteredMembers, currentPage]);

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
  }, [searchTerm, currentFilter]);

  // Dapatkan judul berdasarkan filter
  const getPageTitle = () => {
    switch (currentFilter) {
      case "Semua":
        return "Manajemen Member";
      case "AKTIF":
        return "Member Aktif";
      case "AKAN_BERAKHIR":
        return "Member Akan Berakhir";
      case "TIDAK_AKTIF":
        return "Member Tidak Aktif";
      default:
        return "Manajemen Member";
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0 relative">
      {/* Overlay Loading */}
      <LoadingOverlay show={isDeleting} message="Menghapus member..." />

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
        onConfirm={deleteMember}
        onCancel={closeDeleteModal}
        disabled={isDeleting}
      >
        <p className="text-gray-700">
          Apakah Anda yakin ingin menghapus member <span className="font-semibold">{memberToDelete?.nama}</span>?
        </p>
        <p className="text-sm text-gray-500 mt-2">Kode Member: {memberToDelete?.kodeMember}</p>
      </ConfirmModal>

      {/* Judul + Tombol Tambah */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">
          {getPageTitle()}
        </h2>
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => handleFilterChange("Semua")} 
          className={getFilterButtonClass("Semua")}
        >
          <UsersRound className="w-4 h-4 mr-2" />
          Semua Member
        </button>
        <button
          onClick={() => handleFilterChange("AKTIF")}
          className={getFilterButtonClass("AKTIF")}
        >
          <UserRoundCheck className="w-4 h-4 mr-2" />
          Member Aktif
        </button>
        <button
          onClick={() => handleFilterChange("AKAN_BERAKHIR")}
          className={getFilterButtonClass("AKAN_BERAKHIR")}
        >
          <Hourglass className="w-4 h-4 mr-2" />
          Akan Berakhir
        </button>
        <button
          onClick={() => handleFilterChange("TIDAK_AKTIF")}
          className={getFilterButtonClass("TIDAK_AKTIF")}
        >
          <UserRoundX className="w-4 h-4 mr-2" />
          Tidak Aktif
        </button>
      </div>

      {/* Search dan Items Per Page */}
      <div className="flex flex-col sm:flex-row justify-between mb-4 gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari. . ."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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

      {/* 📌 Tabel Member (Desktop & Tablet) */}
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
            style={{ minWidth: '900px' }}
          >
            <thead className="bg-gray-100 text-xs sm:text-sm">
              <tr>
                <th className="px-4 py-2 border text-center">No</th>
                <th className="px-4 py-2 border text-center">Foto Profil</th>
                <th className="px-4 py-2 border text-center">Kode Member</th>
                <th className="px-4 py-2 border text-center">Nama</th>
                <th className="px-4 py-2 border text-center">Kontak</th>
                <th className="px-4 py-2 border text-center">Jenis Kelamin</th>
                <th className="px-4 py-2 border text-center">Status</th>
                <th className="px-4 py-2 border text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentMembers.length > 0 ? (
                currentMembers.map((m, index) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border text-center">
                      {(currentPage - 1) * itemsPerPage + index + 1}
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <img
                        src={m.fotoProfil}
                        alt="Profile"
                        className="w-8 h-8 rounded-full mx-auto"
                      />
                    </td>
                    <td className="px-4 py-2 border text-center font-mono">{m.kodeMember}</td>
                    <td className="px-4 py-2 border text-center font-medium">{m.nama}</td>
                    <td className="px-4 py-2 border text-center">
                      <div className="flex items-center justify-center">
                        <Phone className="w-3 h-3 mr-1 text-gray-500" />
                        {m.kontak}
                      </div>
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <span className={`text-sm px-2 py-1 rounded-full border ${getGenderBadgeClass(m.jenisKelamin)}`}>
                        {m.jenisKelamin}
                      </span>
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <div className="flex flex-col items-center">
                        <span className={`text-xs px-2 py-1 rounded-full border mb-1 ${getStatusBadgeClass(m.status.type)}`}>
                          {m.status.type}
                        </span>
                        <span className="text-xs text-gray-500">
                          {m.status.text}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2 border text-center">
                      <div className="flex gap-2 justify-center">
                        <Tooltip text="Info Data Member">
                          <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/member/${m.id}`)}>
                            <Eye className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip text="Ubah Profil Member">
                          <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/member/${m.id}/edit`)}>
                            <Edit className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip text="Hapus Data Member">
                          <button 
                            className="p-1 text-red-600 hover:bg-red-200 rounded" 
                            onClick={() => openDeleteModal(m)}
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
                  <td colSpan="8" className="text-center py-4 text-gray-500">
                    Tidak ada member ditemukan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 📌 Card View (Mobile) */}
      <div className="sm:hidden space-y-4 mb-4">
        {currentMembers.length > 0 ? (
          currentMembers.map((m, index) => (
            <div
              key={m.id}
              className="bg-white p-4 rounded-lg shadow border hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center">
                  <img
                    src={m.fotoProfil}
                    alt="Profile"
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-800">{m.nama}</h3>
                    <p className="text-xs text-gray-500">{m.kodeMember}</p>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-500">
                  #{(currentPage - 1) * itemsPerPage + index + 1}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div>
                  <p className="text-xs text-gray-600">Kontak</p>
                  <div className="flex items-center">
                    <Phone className="w-3 h-3 mr-1 text-gray-500" />
                    <span className="text-sm font-medium">{m.kontak}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Jenis Kelamin</p>
                  <span className={`text-xs px-2 py-1 rounded-full border ${getGenderBadgeClass(m.jenisKelamin)}`}>
                    {m.jenisKelamin}
                  </span>
                </div>
              </div>
              
              <div className="mb-3">
                <p className="text-xs text-gray-600">Status</p>
                <div className="flex flex-col">
                  <span className={`text-xs px-2 py-1 rounded-full border text-center mb-1 ${getStatusBadgeClass(m.status.type)}`}>
                    {m.status.type}
                  </span>
                  <span className="text-xs text-gray-500 text-center">
                    {m.status.text}
                  </span>
                </div>
              </div>

              {/* Aksi */}
              <div className="flex gap-2 justify-center pt-2 border-t">
                <Tooltip text="Info Data Member">
                  <button className="p-1 text-blue-600 hover:bg-blue-200 rounded" onClick={() => navigate(`/admin/member/${m.id}`)}>
                    <Eye className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip text="Ubah Data Member">
                  <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/member/${m.id}/edit`)}>
                    <Edit className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip text="Hapus Data Member">
                  <button 
                    className="p-1 text-red-600 hover:bg-red-200 rounded" 
                    onClick={() => openDeleteModal(m)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">Tidak ada member ditemukan</p>
        )}
      </div>

      {/* Pagination Controls */}
      {filteredMembers.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
          <div className="text-sm text-gray-600">
            Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredMembers.length)} dari {filteredMembers.length} member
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