import { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginPage from "./pages/LoginPage";
import { getCurrentUser, isAuthenticated } from "./services/authService";

// Import Pages 
import DashboardPage from "./pages/DashboardPage";

// Import Member
import MemberPage from "./pages/member/MemberPage";
import MemberInfoPage from "./pages/member/MemberInfoPage";
import AbsensiMemberPage from "./pages/member/AbsensiMemberPage";
import EditMemberPage from "./pages/member/EditMemberPage";

// Import Paket
import PaketPage from "./pages/paket/PaketPage";
import EditPaketPage from "./pages/paket/EditPaketPage";
import TambahPaketPage from "./pages/paket/TambahPaketPage";

// Import Produk
import ProdukPage from "./pages/produk/ProdukPage";
import ProdukInfoPage from "./pages/produk/ProdukInfoPage";
import EditProdukPage from "./pages/produk/EditProdukPage";
import TambahProdukPage from "./pages/produk/TambahProdukPage";

// Import Laporan Keuangan
import LaporanKeuanganPage from "./pages/laporankeuangan/LaporanKeuanganPage";

// Import Transaksi
import TransaksiPage from "./pages/transaksi/TransaksiPage";
import StrukPage from "./pages/transaksi/StrukPage";
import RiwayatTransaksiPage from "./pages/transaksi/RiwayatTransaksiPage";

// Import Karyawan
import KaryawanPage from "./pages/karyawan/KaryawanPage";
import AbsensiKaryawanPage from "./pages/karyawan/AbsensiKaryawanPage";
import TambahKaryawanPage from "./pages/karyawan/TambahKaryawanPage";
import KaryawanInfoPage from "./pages/karyawan/KaryawanInfoPage";
import EditKaryawanPage from "./pages/karyawan/EditKaryawanPage";
import ShiftManagementPage from "./pages/karyawan/ShiftManagementPage";
import ShiftSchedulePage from "./pages/karyawan/ShiftSchedulePage";

// Import Profile
import ProfilePage from "./pages/profile/ProfilePage";

function App() {
  const location = useLocation();
  const auth = getCurrentUser();
  const role = auth.role || "kasir";
  const isAuth = isAuthenticated();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isLoginRoute = location.pathname === "/login";
  const mainClass = `flex-1 flex flex-col ${!isLoginRoute ? 'md:ml-64' : ''} min-w-0`;

  return (
    <div className="flex h-screen overflow-hidden">
    {/* Sidebar Desktop */}
    {!isLoginRoute && (
      <aside className="hidden md:block fixed top-0 left-0 h-screen w-64 z-30">
        <Sidebar
          role={role}
          isOpen={true}   // selalu terbuka di desktop
          onClose={() => setSidebarOpen(false)}
        />
      </aside>
    )}

    {/* Sidebar Mobile */}
    {!isLoginRoute && (
      <div className="md:hidden">
        <Sidebar
          role={role}
          isOpen={sidebarOpen}   // kontrol pakai state
          onClose={() => setSidebarOpen(false)}
        />
      </div>
    )}

    {/* Main Content */}
    <div className={mainClass}>
      {/* Navbar */}
      {!isLoginRoute && (
        <header className="fixed top-0 left-0 md:left-64 right-0 h-16 bg-black shadow z-10">
          <Navbar onMenuClick={() => setSidebarOpen(true)} />
        </header>
      )}

      {/* Isi Dashboard */}
        <Routes>
          {/* Redirect root ke login bila belum login, atau ke dashboard sesuai role */}
          <Route path="/" element={<Navigate to={isAuth ? (role === 'admin' ? '/admin/dashboard' : '/kasir/dashboard') : '/login'} replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/profile" element={isAuth ? <ProfilePage role={role} /> : <Navigate to="/login" replace />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={isAuth ? <DashboardPage /> : <Navigate to="/login" replace />} />

          {/* Member */}
          <Route path="/admin/member" element={isAuth ? <MemberPage /> : <Navigate to="/login" replace />} /> 
          <Route path="/admin/member/:id" element={isAuth ? <MemberInfoPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/member/:id/edit" element={isAuth ? <EditMemberPage /> : <Navigate to="/login" replace />} />

          {/* Paket */}
          <Route path="/admin/paket" element={isAuth ? <PaketPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/paket/:id/edit" element={isAuth ? <EditPaketPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/paket/tambah" element={isAuth ? <TambahPaketPage /> : <Navigate to="/login" replace />} />

          {/* Produk */}
          <Route path="/admin/produk" element={isAuth ? <ProdukPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/produk/:id" element={isAuth ? <ProdukInfoPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/produk/:id/edit" element={isAuth ? <EditProdukPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/produk/tambah" element={isAuth ? <TambahProdukPage /> : <Navigate to="/login" replace />} />
          

          {/* Absensi Member */}
          <Route path="/admin/absensi-member" element={isAuth ? <AbsensiMemberPage /> : <Navigate to="/login" replace />} />

          {/* Laporan Keuangan */}
          <Route path="/admin/laporan-keuangan" element={isAuth ? <LaporanKeuanganPage /> : <Navigate to="/login" replace />} />

          {/* Transaksi */}
          <Route path="/admin/transaksi" element={isAuth ? <TransaksiPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/struk" element={isAuth ? <StrukPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/riwayat-transaksi" element={isAuth ? <RiwayatTransaksiPage /> : <Navigate to="/login" replace />} />

          {/* Karyawan */}
          <Route path="/admin/karyawan" element={isAuth ? <KaryawanPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/karyawan/tambah" element={isAuth ? <TambahKaryawanPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/karyawan/:id" element={isAuth ? <KaryawanInfoPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/karyawan/:id/edit" element={isAuth ? <EditKaryawanPage /> : <Navigate to="/login" replace />} />

          {/* Absensi Karyawan */}
          <Route path="/admin/absensi-karyawan" element={isAuth ? <AbsensiKaryawanPage /> : <Navigate to="/login" replace />} />
          {/* Shift Management */}
          <Route path="/admin/shift" element={isAuth ? <ShiftManagementPage /> : <Navigate to="/login" replace />} />
          <Route path="/admin/jadwal-shift" element={isAuth ? <ShiftSchedulePage /> : <Navigate to="/login" replace />} />

          {/* Kasir Routes */}
          <Route path="/kasir/dashboard" element={isAuth ? <DashboardPage /> : <Navigate to="/login" replace />} />
          <Route path="/kasir/member" element={isAuth ? <MemberPage /> : <Navigate to="/login" replace />} />
          <Route path="/kasir/absensi-member" element={isAuth ? <AbsensiMemberPage /> : <Navigate to="/login" replace />} />
          <Route path="/kasir/transaksi" element={isAuth ? <TransaksiPage /> : <Navigate to="/login" replace />} />
          <Route path="/kasir/riwayat-transaksi" element={isAuth ? <RiwayatTransaksiPage /> : <Navigate to="/login" replace />} />
        </Routes>  

        {/* Footer */}
        <div className="g-white shadow h-12 flex items-center justify-center">
          <Footer />
        </div>
      </div>
    </div>
  );
}

export default App;
