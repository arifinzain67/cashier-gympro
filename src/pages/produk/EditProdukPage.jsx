import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Upload, X, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import Tooltip from "../../components/Tooltip";
import * as produkService from "../../services/produkService";

export default function EditProdukPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produk, setProduk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState("");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [formData, setFormData] = useState({
    kode: "",
    nama: "",
    kategori: "",
    harga: 0,
    stok: 0,
    status: "Aktif",
    foto: "",
    tanggalDibuat: "",
    tanggalDiperbarui: ""
  });

  useEffect(() => {
    const foundProduk = produkService.getById(parseInt(id));
    if (foundProduk) {
      setProduk(foundProduk);
      setFormData({
        kode: foundProduk.kode,
        nama: foundProduk.nama,
        kategori: foundProduk.kategori,
        harga: foundProduk.harga,
        stok: foundProduk.stok,
        status: foundProduk.status,
        foto: foundProduk.foto,
        tanggalDibuat: foundProduk.tanggalDibuat,
        tanggalDiperbarui: new Date().toISOString().split('T')[0]
      });
    }
    setLoading(false);
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'harga' || name === 'stok' ? parseInt(value) || 0 : value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData(prev => ({
          ...prev,
          foto: event.target.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({
      ...prev,
      foto: "https://via.placeholder.com/300x300?text=Produk+Image"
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
      produkService.update(parseInt(id), {
        kode: formData.kode,
        nama: formData.nama,
        kategori: formData.kategori,
        harga: formData.harga,
        stok: formData.stok,
        status: formData.status,
        foto: formData.foto,
      });
      setSaveStatus('success');
      setTimeout(() => {
        navigate("/admin/produk");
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

  if (loading) {
    return (
      <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0 relative">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </main>
    );
  }

  if (!produk) {
    return (
      <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0 relative">
        <div className="flex flex-col items-center justify-center h-64">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">Produk tidak ditemukan</h2>
          <button 
            onClick={() => navigate('/admin/produk')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Kembali ke Daftar Produk
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50 min-w-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div className="flex items-center gap-3">
          <Tooltip text="Kembali">
            <button 
              onClick={() => navigate('/admin/produk')}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Tooltip>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">Edit Produk</h2>
            <p className="text-sm text-gray-600">Perbarui informasi produk</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Kolom Kiri - Foto Produk */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Foto Produk</h3>
            
            <div className="flex flex-col items-center">
              <div className="relative mb-4">
                <img 
                  src={formData.foto} 
                  alt={formData.nama} 
                  className="w-48 h-48 object-cover rounded-lg border"
                />
                {formData.foto && formData.foto !== "https://via.placeholder.com/300x300?text=Produk+Image" && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full -mt-2 -mr-2"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <label className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer">
                <Upload className="w-4 h-4" />
                Unggah Foto
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </label>
              <p className="text-xs text-gray-500 mt-2">Format: JPG, PNG. Maksimal 2MB</p>
            </div>
          </div>

          {/* Kolom Kanan - Form Informasi Produk */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Informasi Produk</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kode Produk</label>
                <input
                  type="text"
                  name="kode"
                  value={formData.kode}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Produk</label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori</label>
                <select
                  name="kategori"
                  value={formData.kategori}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                  required
                >
                  <option value="">Pilih Kategori</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Makanan">Makanan</option>
                  <option value="Pakaian">Pakaian</option>
                  <option value="Aksesoris">Aksesoris</option>
                  <option value="Perlengkapan">Perlengkapan</option>
                </select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga (Rp)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">Rp</span>
                    <input
                      type="number"
                      name="harga"
                      value={formData.harga}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                      required
                    />
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatRupiah(formData.harga)}
                  </p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stok</label>
                  <input
                    type="number"
                    name="stok"
                    value={formData.stok}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="status"
                      value="Aktif"
                      checked={formData.status === "Aktif"}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-1" /> Aktif
                    </span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="status"
                      value="Tidak Aktif"
                      checked={formData.status === "Tidak Aktif"}
                      onChange={handleInputChange}
                      className="mr-2"
                    />
                    <span className="flex items-center">
                      <XCircle className="w-4 h-4 text-red-500 mr-1" /> Tidak Aktif
                    </span>
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Produk {formData.status === "Aktif" ? "akan" : "tidak akan"} muncul di katalog dan dapat dibeli oleh pelanggan
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Dibuat</label>
                  <input
                    type="text"
                    value={formData.tanggalDibuat}
                    className="w-full px-3 py-2 border rounded bg-gray-100"
                    disabled
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Diperbarui</label>
                  <input
                    type="text"
                    value={formData.tanggalDiperbarui}
                    className="w-full px-3 py-2 border rounded bg-gray-100"
                    disabled
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Harga */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-800 mb-2">Preview Harga:</h3>
          <p className="text-2xl font-bold text-blue-800">
            {formatRupiah(formData.harga)}
          </p>
        </div>

        {/* Tombol Submit */}
        <div className="mt-8 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate("/admin/produk")}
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
                <p className="text-gray-600">Apakah Anda yakin ingin menyimpan perubahan data produk?</p>
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <h4 className="font-medium text-gray-700 mb-2">Detail Perubahan:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Kode: {formData.kode}</li>
                <li>• Nama: {formData.nama}</li>
                <li>• Kategori: {formData.kategori}</li>
                <li>• Harga: {formatRupiah(formData.harga)}</li>
                <li>• Stok: {formData.stok}</li>
                <li>• Status: {formData.status}</li>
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
            <p className="text-gray-600">Data produk berhasil disimpan.</p>
            <p className="text-gray-500 text-sm mt-2">Mengalihkan ke halaman produk...</p>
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
    </main>
  );
}