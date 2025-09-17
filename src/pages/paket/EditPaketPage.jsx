import { useState } from "react";
import { Save, X, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import Tooltip from "../../components/Tooltip";
import * as paketService from "../../services/paketService";

export default function EditPaketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const paket = paketService.getById(parseInt(id));

  const [formData, setFormData] = useState({
    nama: paket?.nama || "",
    harga: paket?.harga || 0,
    durasi: paket?.durasi || "",
    deskripsi: paket?.deskripsi || ""
  });

  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState("");

  if (!paket) {
    return (
      <div className="flex items-center justify-center h-64">
        <p>Paket tidak ditemukan</p>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'harga' ? parseInt(value) || 0 : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Tampilkan modal konfirmasi
    setShowConfirmationModal(true);
  };

  const handleConfirmSave = () => {
    // Tutup modal dan mulai proses penyimpanan
    setShowConfirmationModal(false);
    setSaveStatus('loading');
    try {
      paketService.update(parseInt(id), {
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
      setErrorMessage("Gagal menyimpan data. Silakan coba lagi.");
    }
  };

  const handleCancelSave = () => {
    // Tutup modal tanpa menyimpan
    setShowConfirmationModal(false);
  };

  const handleCloseError = () => {
    // Tutup overlay error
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
            <h2 className="text-2xl font-bold font-epundaSlab">Edit Paket</h2>
            <p className="text-gray-600">Ubah informasi data paket keanggotaan</p>
            </div>
        </div>

        {/* Form Edit */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kolom Kiri */}
            <div className="space-y-4">
              <div>
                <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Paket
                </label>
                <input
                  type="text"
                  id="nama"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="harga" className="block text-sm font-medium text-gray-700 mb-2">
                  Harga
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">Rp</span>
                  <input
                    type="number"
                    id="harga"
                    name="harga"
                    value={formData.harga}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    min="0"
                    required
                  />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {formatRupiah(formData.harga)}
                </p>
              </div>
            </div>

            {/* Kolom Kanan */}
            <div className="space-y-4">
              <div>
                <label htmlFor="durasi" className="block text-sm font-medium text-gray-700 mb-2">
                  Durasi (Hari)
                </label>
                <input
                  type="number"
                  id="durasi"
                  name="durasi"
                  value={formData.durasi}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Contoh: 30 Hari"
                  required
                />
              </div>

              <div>
                <label htmlFor="deskripsi" className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi
                </label>
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  value={formData.deskripsi}
                  onChange={handleInputChange}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Preview Harga */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-medium text-blue-800 mb-2">Preview Harga:</h3>
            <p className="text-2xl font-bold text-blue-800">
              {formatRupiah(formData.harga)}
            </p>
            <p className="text-sm text-blue-600 mt-1">
              Untuk {formData.durasi} Hari
            </p>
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
                  Simpan Perubahan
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
                  <h3 className="text-lg font-semibold text-gray-800">Konfirmasi Perubahan</h3>
                  <p className="text-gray-600">Apakah Anda yakin ingin menyimpan perubahan data paket?</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h4 className="font-medium text-gray-700 mb-2">Detail Perubahan:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Nama: {formData.nama}</li>
                  <li>• Harga: {formatRupiah(formData.harga)}</li>
                  <li>• Durasi: {formData.durasi} Hari</li>
                  <li>• Deskripsi: {formData.deskripsi.substring(0, 100)}</li>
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
                  Ya, Simpan Perubahan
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
              <p className="text-gray-700">Menyimpan perubahan...</p>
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
              <p className="text-gray-600">Data paket berhasil disimpan.</p>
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
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Gagal Menyimpan</h3>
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