import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, User, Lock } from "lucide-react";
import * as authService from "../services/authService";
import * as userAccountService from "../services/userAccountService";
import * as karyawanService from "../services/karyawanService";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isFirstSetup, setIsFirstSetup] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // State untuk wizard Admin Pertama
  const [firstUsername, setFirstUsername] = useState("");
  const [firstPassword, setFirstPassword] = useState("");
  const [firstPassword2, setFirstPassword2] = useState("");
  const [firstError, setFirstError] = useState("");
  const [firstLoading, setFirstLoading] = useState(false);

  useEffect(() => {
    try {
      setIsFirstSetup(userAccountService.getAll().length === 0);
    } catch {
      setIsFirstSetup(false);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi");
      return;
    }
    try {
      setLoading(true);
      // Cari akun berdasarkan username
      const account = userAccountService.getAll().find(a => (a.username || "").toLowerCase() === username.trim().toLowerCase());
      if (!account) {
        setError("Username atau password salah");
        return;
      }
      if ((account.password || "") !== password) {
        setError("Username atau password salah");
        return;
      }
      if (account.active === false) {
        setError("Akun ini dinonaktifkan. Hubungi admin.");
        return;
      }
      const role = account.role === 'admin' ? 'admin' : 'kasir';
      const karyawanId = account.karyawanId ?? null;
      const karyawan = karyawanId ? karyawanService.getById(karyawanId) : null;
      const displayName = karyawan?.nama || account.username;
      authService.login({ name: displayName, role, karyawanId, accountId: account.id });
      navigate(role === "admin" ? "/admin/dashboard" : "/kasir/dashboard", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFirstAdmin = async (e) => {
    e.preventDefault();
    setFirstError("");
    const u = firstUsername.trim();
    if (!u || !firstPassword || !firstPassword2) {
      setFirstError("Semua field wajib diisi");
      return;
    }
    if (firstPassword.length < 6) {
      setFirstError("Password minimal 6 karakter");
      return;
    }
    if (firstPassword !== firstPassword2) {
      setFirstError("Konfirmasi password tidak cocok");
      return;
    }
    try {
      setFirstLoading(true);
      const created = userAccountService.create({ karyawanId: null, username: u, password: firstPassword, role: 'admin', active: true });
      authService.login({ name: created.username, role: 'admin', karyawanId: null, accountId: created.id });
      navigate('/admin/dashboard', { replace: true });
    } finally {
      setFirstLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        {isFirstSetup ? (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-green-100 text-green-600">
                <LogIn className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold">Buat Admin Pertama</h1>
            </div>
            <p className="text-sm text-gray-600 mb-4">Tidak ada akun yang ditemukan. Silakan buat akun admin untuk memulai.</p>
            <form onSubmit={handleCreateFirstAdmin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username Admin</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={firstUsername}
                    onChange={(e) => setFirstUsername(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-green-200"
                    placeholder="Masukkan username admin"
                    autoFocus
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={firstPassword}
                    onChange={(e) => setFirstPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-green-200"
                    placeholder="Minimal 6 karakter"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={firstPassword2}
                    onChange={(e) => setFirstPassword2(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-green-200"
                    placeholder="Ulangi password"
                  />
                </div>
              </div>
              {firstError && <p className="text-sm text-red-600">{firstError}</p>}
              <button
                type="submit"
                disabled={firstLoading}
                className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" /> {firstLoading ? "Menyimpan..." : "Buat Admin dan Masuk"}
              </button>
            </form>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <LogIn className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold">Masuk ke Sistem</h1>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                    placeholder="Masukkan username"
                    autoFocus
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                    placeholder="Masukkan password"
                  />
                </div>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4" /> {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
