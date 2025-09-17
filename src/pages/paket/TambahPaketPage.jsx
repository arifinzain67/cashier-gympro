import { useState } from "react";
import { Save, X, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Tooltip from "../../components/Tooltip";
import * as paketService from "../../services/paketService";

export default function TambahPaketPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nama: "",
    harga: 0,
    durasi: "",
    deskripsi: ""
  });

  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [formErrors, setFormErrors] = useState({});

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'harga' ? parseInt(value) || 0 : value
    }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.nama.trim()) {
      errors.nama = "Nama paket harus diisi";
    }
    
    if (formData.harga <= 0) {
      errors.harga = "Harga harus lebih dari 0";
    }
    
    if (!formData.durasi.trim()) {
      errors.durasi = "Durasi harus diisi";
    }
    
    if (!formData.deskripsi.trim()) {
      errors.deskripsi = "Deskripsi harus diisi";
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setShowConfirmationModal(true);
    }
  };

  const handleConfirmSave = () => {
    setShowConfirmationModal(false);
    setSaveStatus('loading');
    try {
      paketService.create({
        nama: formData.nama,
        harga: formData.harga,
        durasi: formData.durasi,
        deskripsi: formData.deskripsi,
      });
      setSaveStatus('success');
      setTimeout(() => {
        navigate("/admin/paket");
      }, 1200);
    } catch (e) {
      setSaveStatus('error');
      setErrorMessage("Gagal menambah paket. Silakan coba lagi.");
    }
  };

  const handleCancelSave = () => {
    setShowConfirmationModal(false);
  };

  const handleCloseError = () => {
    setSaveStatus(null);
    setErrorMessage("");
  };

  const formatRupiah = (angka) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(angka);
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Tooltip text="Kembali">
            <button 
              onClick={() => navigate("/admin/paket")}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft className="w-5 h-5 " />
            </button>
          </Tooltip>
          <div>
            <h2 className="text-2xl font-bold font-epundaSlab">Tambah Paket Baru</h2>
            <p className="text-gray-600">Tambahkan paket keanggotaan baru ke sistem</p>
          </div>
        </div>

        {/* Form Tambah */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kolom Kiri */}
            <div className="space-y-4">
              <div>
                <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Paket *
                </label>
                <input
                  type="text"
                  id="nama"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.nama ? "border-red-500" : ""
                  }`}
                  placeholder="Contoh: Paket Bulanan"
                />
                {formErrors.nama && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.nama}</p>
                )}
              </div>

              <div>
                <label htmlFor="harga" className="block text-sm font-medium text-gray-700 mb-2">
                  Harga *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">Rp</span>
                  <input
                    type="number"
                    id="harga"
                    name="harga"
                    value={formData.harga}
                    onChange={handleInputChange}
                    className={`w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.harga ? "border-red-500" : ""
                    }`}
                    min="0"
                    placeholder="0"
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {formatRupiah(formData.harga)}
                </p>
                {formErrors.harga && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.harga}</p>
                )}
              </div>
            </div>

            {/* Kolom Kanan */}
            <div className="space-y-4">
              <div>
                <label htmlFor="durasi" className="block text-sm font-medium text-gray-700 mb-2">
                  Durasi (Hari) *
                </label>
                <input
                  type="number"
                  id="durasi"
                  name="durasi"
                  value={formData.durasi}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.durasi ? "border-red-500" : ""
                  }`}
                  placeholder="Contoh: 30 Hari"
                />
                {formErrors.durasi && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.durasi}</p>
                )}
              </div>

              <div>
                <label htmlFor="deskripsi" className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi *
                </label>
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  value={formData.deskripsi}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.deskripsi ? "border-red-500" : ""
                  }`}
                  placeholder="Deskripsi lengkap tentang paket ini..."
                />
                {formErrors.deskripsi && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.deskripsi}</p>
                )}
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-800 mb-2">Preview Paket:</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-blue-600">Nama Paket</p>
                <p className="font-semibold text-blue-800">
                  {formData.nama || <span className="text-gray-400">Belum diisi</span>}
                </p>
              </div>
              <div>
                <p className="text-sm text-blue-600">Harga</p>
                <p className="font-semibold text-blue-800">
                  {formData.harga > 0 ? formatRupiah(formData.harga) : <span className="text-gray-400">Belum diisi</span>}
                </p>
              </div>
              <div>
                <p className="text-sm text-blue-600">Durasi</p>
                <p className="font-semibold text-blue-800">
                  {formData.durasi + " Hari" || <span className="text-gray-400">Belum diisi</span>}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <p className="text-sm text-blue-600">Deskripsi</p>
              <p className="text-blue-800">
                {formData.deskripsi || <span className="text-gray-400">Belum diisi</span>}
              </p>
            </div>
          </div>

          {/* Tombol Submit */}
          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate("/admin/paket")}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center"
            >
              <X className="w-4 h-4 mr-2" />
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
              disabled={saveStatus === 'loading'}
            >
              {saveStatus === 'loading' ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Tambah Paket
                </>
              )}
            </button>
          </div>
        </form>

        {/* Modal Konfirmasi */}
        {showConfirmationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex items-center mb-4">
                <div className="bg-blue-100 p-3 rounded-full mr-4">
                  <AlertCircle className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Konfirmasi Tambah Paket</h3>
                  <p className="text-gray-600">Apakah Anda yakin ingin menambahkan paket baru?</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h4 className="font-medium text-gray-700 mb-2">Detail Paket:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Nama: {formData.nama}</li>
                  <li>• Harga: {formatRupiah(formData.harga)}</li>
                  <li>• Durasi: {formData.durasi} Hari</li>
                  <li>• Deskripsi: {formData.deskripsi.substring(0, 50)}</li>
                </ul>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleCancelSave}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 flex items-center"
                >
                  <X className="w-4 h-4 mr-2" />
                  Batal
                </button>
                <button
                  onClick={handleConfirmSave}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Ya, Tambah Paket
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Overlay Loading */}
        {saveStatus === 'loading' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-700">Menambahkan paket...</p>
            </div>
          </div>
        )}

        {/* Overlay Berhasil */}
        {saveStatus === 'success' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 flex flex-col items-center">
              <div className="bg-green-100 p-3 rounded-full mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Berhasil!</h3>
              <p className="text-gray-600">Paket berhasil ditambahkan.</p>
              <p className="text-gray-500 text-sm mt-2">Mengalihkan ke halaman paket...</p>
            </div>
          </div>
        )}

        {/* Overlay Gagal */}
        {saveStatus === 'error' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 flex flex-col items-center max-w-md w-full mx-4">
              <div className="bg-red-100 p-3 rounded-full mb-4">
                <AlertCircle className="w-12 h-12 text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Gagal Menambah Paket</h3>
              <p className="text-gray-600 text-center mb-4">{errorMessage}</p>
              <button
                onClick={handleCloseError}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}