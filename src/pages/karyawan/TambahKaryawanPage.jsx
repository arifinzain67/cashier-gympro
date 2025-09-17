import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Camera, Save, X } from "lucide-react";
import * as karyawanService from "../../services/karyawanService";
import * as activityService from "../../services/karyawanActivityService";

export default function TambahKaryawanPage() {
  const navigate = useNavigate();

  const today = new Date().toISOString().slice(0, 10);

  const generateKode = () => {
    // Generate sementara di UI agar user bisa melihat sebelum simpan
    const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    const d = new Date();
    const part = `${String(d.getFullYear()).slice(-2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    return `KR-${part}-${rand}`;
  };

  const [formData, setFormData] = useState({
    foto: "",
    kodeKaryawan: generateKode(),
    nama: "",
    jenisKelamin: "",
    tanggalLahir: "",
    alamat: "",
    telepon: "",
    email: "",
    jabatan: "",
    tanggalBergabung: today,
  });

  const [previewImage, setPreviewImage] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Set tanggal bergabung otomatis saat halaman dibuka
    setFormData((prev) => ({ ...prev, tanggalBergabung: today }));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'telepon') {
      setFormData((prev) => ({ ...prev, telepon: formatPhone(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const onlyDigits = (s) => (s || '').replace(/\D+/g, '');
  const formatPhone = (raw) => {
    const digits = onlyDigits(raw).slice(0, 14); // batas 14 angka
    // Format sederhana 4-4-4-...
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) parts.push(digits.slice(i, i + 4));
    return parts.filter(Boolean).join(' ');
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, foto: "Ukuran file maksimal 2MB" }));
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result);
      setFormData((prev) => ({ ...prev, foto: reader.result }));
      setErrors((prev) => ({ ...prev, foto: null }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errs = {};
    if (!formData.nama?.trim()) errs.nama = "Nama wajib diisi";
    if (!formData.jenisKelamin) errs.jenisKelamin = "Jenis kelamin wajib dipilih";
    if (!formData.jabatan?.trim()) errs.jabatan = "Jabatan wajib diisi";
    if (!formData.tanggalBergabung) errs.tanggalBergabung = "Tanggal bergabung wajib";
    // Validasi telepon
    const telDigits = onlyDigits(formData.telepon);
    if (telDigits && (!telDigits.startsWith('08') || telDigits.length < 10)) {
      errs.telepon = "No. telepon harus mulai 08 dan minimal 10 digit";
    }
    // Validasi email sederhana
    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = "Format email tidak valid";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSaving(true);
      const created = karyawanService.create({
        foto: formData.foto,
        kodeKaryawan: formData.kodeKaryawan,
        nama: formData.nama,
        jenisKelamin: formData.jenisKelamin,
        tanggalLahir: formData.tanggalLahir,
        alamat: formData.alamat,
        telepon: formData.telepon,
        email: formData.email,
        jabatan: formData.jabatan,
        tanggalBergabung: formData.tanggalBergabung,
      });
      // Log aktivitas
      activityService.log({ karyawanId: created.id, action: 'Tambah', description: `Tambah karyawan ${created.nama}` });
      // Navigasi dengan toast sukses
      navigate("/admin/karyawan", { state: { toast: { type: 'success', message: `Karyawan ${created.nama} berhasil ditambahkan` } } });
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => navigate("/admin/karyawan")}
            className="p-2 rounded-lg hover:bg-gray-200"
            title="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold font-epundaSlab">Tambah Karyawan</h2>
            <p className="text-gray-600">Lengkapi data karyawan baru</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Foto */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Foto Karyawan</label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={previewImage || formData.foto || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='100%' height='100%' fill='%23e5e7eb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%236b7280' font-size='12' font-family='Arial, Helvetica, sans-serif'>Foto</text></svg>"}
                    alt="Preview"
                    className="w-24 h-24 rounded-full border-2 border-gray-300 object-cover"
                  />
                  <label
                    htmlFor="foto"
                    className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-white" />
                    <input
                      id="foto"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
                <div className="text-sm text-gray-500">
                  <p>Upload foto karyawan (JPG/PNG, max 2MB)</p>
                  {errors.foto && <p className="text-red-600 text-xs mt-1">{errors.foto}</p>}
                </div>
              </div>
            </div>

            {/* Info dasar */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Kode Karyawan</label>
                <input
                  type="text"
                  name="kodeKaryawan"
                  value={formData.kodeKaryawan}
                  disabled
                  className="w-full px-3 py-2 border rounded-md bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.nama ? "border-red-500" : ""}`}
                  placeholder="Nama lengkap"
                />
                {errors.nama && <p className="text-red-600 text-xs mt-1">{errors.nama}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin <span className="text-red-500">*</span></label>
                <div className="flex gap-4">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="jenisKelamin"
                      value="Laki-laki"
                      checked={formData.jenisKelamin === "Laki-laki"}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2">Laki-laki</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="jenisKelamin"
                      value="Perempuan"
                      checked={formData.jenisKelamin === "Perempuan"}
                      onChange={handleInputChange}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2">Perempuan</span>
                  </label>
                </div>
                {errors.jenisKelamin && <p className="text-red-600 text-xs mt-1">{errors.jenisKelamin}</p>}
              </div>
            </div>

            {/* Kolom kiri bawah */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Lahir</label>
                <input
                  type="date"
                  name="tanggalLahir"
                  value={formData.tanggalLahir}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Alamat</label>
                <textarea
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">No Telepon</label>
                <input
                  type="tel"
                  name="telepon"
                  value={formData.telepon}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="08xxxxxxxxxx"
                />
                {errors.telepon && <p className="text-red-600 text-xs mt-1">{errors.telepon}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="email@contoh.com"
                />
                {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
              </div>
            </div>

            {/* Kolom kanan bawah */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jabatan <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="jabatan"
                  value={formData.jabatan}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.jabatan ? "border-red-500" : ""}`}
                  placeholder="Contoh: Kasir, Admin, Trainer"
                />
                {errors.jabatan && <p className="text-red-600 text-xs mt-1">{errors.jabatan}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tanggal Bergabung <span className="text-red-500">*</span></label>
                <input
                  type="date"
                  name="tanggalBergabung"
                  value={formData.tanggalBergabung}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.tanggalBergabung && <p className="text-red-600 text-xs mt-1">{errors.tanggalBergabung}</p>}
              </div>

              
            </div>
          </div>

          {/* Action */}
          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/karyawan")}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center"
            >
              <X className="w-4 h-4 mr-2" /> Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50"
              disabled={saving}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Simpan
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
