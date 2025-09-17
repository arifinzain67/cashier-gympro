import { Users, Package, ShoppingCart, FileText, UserCheck, Briefcase, ClipboardList, Crown, LayoutDashboard, Dumbbell, Clock, Calendar } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

const Sidebar = ({ role, isOpen, onClose }) => {
  const location = useLocation();

  const adminMenu = [
    { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/admin/dashboard" },
    { name: "Manajemen Member", icon: <Users size={18} />, path: "/admin/member" },
    { name: "Manajemen Paket", icon: <Crown size={18} />, path: "/admin/paket" },
    { name: "Produk", icon: <Package size={18} />, path: "/admin/produk" },
    { name: "Absensi Member", icon: <UserCheck size={18} />, path: "/admin/absensi-member" },
    { name: "Laporan Keuangan", icon: <FileText size={18} />, path: "/admin/laporan-keuangan" },
    { name: "Transaksi", icon: <ShoppingCart size={18} />, path: "/admin/transaksi" },
    { name: "Karyawan", icon: <Briefcase size={18} />, path: "/admin/karyawan" },
    { name: "Absensi Karyawan", icon: <ClipboardList size={18} />, path: "/admin/absensi-karyawan" },
    { name: "Manajemen Shift", icon: <Clock size={18} />, path: "/admin/shift" },
    { name: "Jadwal Shift", icon: <Calendar size={18} />, path: "/admin/jadwal-shift" },
  ];

  const kasirMenu = [
    { name: "Dashboard", icon: <LayoutDashboard size={18} />, path: "/kasir/dashboard" },
    { name: "Manajemen Member", icon: <Users size={18} />, path: "/kasir/member" },
    { name: "Absensi Member", icon: <UserCheck size={18} />, path: "/kasir/absensi-member" },
    { name: "Transaksi", icon: <ShoppingCart size={18} />, path: "/kasir/transaksi" },
  ];

  const menu = role === "admin" ? adminMenu : kasirMenu;

  return (
    <>
      {/* Overlay untuk mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-30 w-64 min-h-screen bg-white text-black p-4 transform transition-transform duration-300 border-r-2 border-gray-200
        ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 md:static`}
      >
        <h2 className="text-xl font-bold mb-6 flex items-center space-x-2">
            <Dumbbell size={50} strokeWidth={2.5} className="text-black rotate-45 mr-4" />
        <span className="text-2xl font-bold">
        <span className="text-blue-600 font-bungee">GYM</span>
        <span className="text-black font-bungee">PRO</span>
        </span>
        </h2>

        <ul className="space-y-1 font-epundaSlab">
          {menu.map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={index}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center justify-between p-2 rounded-md font-semibold transition ${
                    isActive
                      ? "bg-blue-200 text-blue-600 font-semibold"
                      : "hover:bg-blue-100"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    {item.name}
                  </span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
};

export default Sidebar;
