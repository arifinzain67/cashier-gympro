// Sumber data user/kasir yang sedang login
// Simpan sederhana di localStorage: userName, userRole

const NAME_KEY = 'userName';
const ROLE_KEY = 'userRole';
const KARYAWAN_ID_KEY = 'userKaryawanId';
const ACCOUNT_ID_KEY = 'userAccountId';

export function getCurrentUser() {
  if (typeof window === 'undefined') return { name: '', role: '', karyawanId: null, accountId: null };
  const name = localStorage.getItem(NAME_KEY) || '';
  const role = localStorage.getItem(ROLE_KEY) || '';
  const kidRaw = localStorage.getItem(KARYAWAN_ID_KEY);
  const aidRaw = localStorage.getItem(ACCOUNT_ID_KEY);
  const karyawanId = kidRaw != null ? (isNaN(parseInt(kidRaw)) ? null : parseInt(kidRaw)) : null;
  const accountId = aidRaw != null ? (isNaN(parseInt(aidRaw)) ? null : parseInt(aidRaw)) : null;
  return { name, role, karyawanId, accountId };
}

export function isAuthenticated() {
  if (typeof window === 'undefined') return false;
  const role = localStorage.getItem(ROLE_KEY);
  return Boolean(role); // role cukup untuk menandakan sesi aktif
}

export function login({ name, role, karyawanId = null, accountId = null }) {
  if (typeof window === 'undefined') return;
  const r = role === 'admin' ? 'admin' : 'kasir';
  localStorage.setItem(NAME_KEY, name || '');
  localStorage.setItem(ROLE_KEY, r);
  if (karyawanId != null) localStorage.setItem(KARYAWAN_ID_KEY, String(karyawanId));
  if (accountId != null) localStorage.setItem(ACCOUNT_ID_KEY, String(accountId));
}

export function logout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(NAME_KEY);
  localStorage.removeItem(ROLE_KEY);
  localStorage.removeItem(KARYAWAN_ID_KEY);
  localStorage.removeItem(ACCOUNT_ID_KEY);
}
