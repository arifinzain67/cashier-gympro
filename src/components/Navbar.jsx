import { useState, useEffect, useRef } from "react";
import { User, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../services/authService";
import * as karyawanService from "../services/karyawanService";

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [profileTick, setProfileTick] = useState(0);
  const [avatar, setAvatar] = useState("");
  const user = getCurrentUser();

  // Tutup dropdown kalau klik di luar
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Listen for profile updates so avatar/name refreshes
  useEffect(() => {
    const onProfileUpdated = () => setProfileTick((t) => t + 1);
    window.addEventListener("profile-updated", onProfileUpdated);
    return () => window.removeEventListener("profile-updated", onProfileUpdated);
  }, []);

  // Load avatar from karyawan.foto (if any)
  useEffect(() => {
    try {
      const u = getCurrentUser();
      if (u?.karyawanId != null) {
        const kry = karyawanService.getById(u.karyawanId);
        setAvatar(kry?.foto || "");
      } else {
        setAvatar("");
      }
    } catch {
      setAvatar("");
    }
  }, [profileTick]);

  return (
    <nav className="bg-white shadow px-4 py-3 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center space-x-3">
        {/* Hamburger menu hanya tampil di mobile */}
        <button className="md:hidden text-gray-700" onClick={onMenuClick}>
          ☰
        </button>
      </div>

      {/* Profile dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center space-x-2 focus:outline-none"
        >
          <div className="flex flex-col items-end leading-tight">
            <span className="text-gray-700 font-epundaSlab">{user.name || 'Pengguna'}</span>
            <span className="text-[10px] text-gray-500 px-2 py-0.5 rounded-full border">{user.role || '-'}</span>
          </div>
          {avatar ? (
            <img src={avatar} alt="profile" className="w-8 h-8 rounded-full border object-cover" />
          ) : (
            <div className="w-8 h-8 rounded-full border bg-gray-100 flex items-center justify-center text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653ZM12 4.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Zm-7.14 13.05a8.251 8.251 0 0 0 14.28 0 7.455 7.455 0 0 0-14.28 0Z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </button>

        {dropdownOpen && (
          <div
            className={`absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg py-2 z-20 transition-all duration-200 ease-out ${
              dropdownOpen ? "opacity-100 scale-100" : "opacity-0 scale-95"
            }`}
          >
            <Link
              to="/profile"
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <User className="w-4 h-4 mr-2" />
              <span className="font-epundaSlab">My Profile</span>
</Link>

            <button
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => { logout(); setDropdownOpen(false); navigate('/login', { replace: true }); }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              <span className="font-epundaSlab">Logout</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
