import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, Eye, Calendar, TrendingUp, Box, Tag, DollarSign, Hash, Archive, CheckCircle, XCircle, Plus, Save, X, PackagePlus } from "lucide-react";
import Tooltip from "../../components/Tooltip";
import * as produkService from "../../services/produkService";

export default function ProdukInfoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produk, setProduk] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTambahStokModal, setShowTambahStokModal] = useState(false);
  const [formTambahStok, setFormTambahStok] = useState({
    jumlah: "",
    keterangan: ""
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const foundProduk = produkService.getById(parseInt(id));
    setProduk(foundProduk || null);
    setLoading(false);
  }, [id]);

  const handleTambahStok = () => {
    setShowTambahStokModal(true);
  };

  const handleCloseModal = () => {
    setShowTambahStokModal(false);
    setFormTambahStok({
      jumlah: "",
      keterangan: ""
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormTambahStok(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitTambahStok = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const jumlah = parseInt(formTambahStok.jumlah);
      if (!produk || Number.isNaN(jumlah) || jumlah <= 0) throw new Error('Jumlah tidak valid');
      const today = new Date().toISOString().slice(0, 10);
      const nextId = (produk.riwayatStok?.reduce((mx, r) => Math.max(mx, r.id || 0), 0) || 0) + 1;
      const riwayatBaru = [
        ...(produk.riwayatStok || []),
        { id: nextId, tanggal: today, tipe: 'Masuk', jumlah, keterangan: formTambahStok.keterangan }
      ];
      const stokBaru = (produk.stok || 0) + jumlah;
      produkService.update(produk.id, {
        stok: stokBaru,
        riwayatStok: riwayatBaru,
        status: stokBaru > 0 ? 'Aktif' : produk.status,
      });
      const refreshed = produkService.getById(produk.id);
      setProduk(refreshed);
      handleCloseModal();
    } catch (error) {
      console.error('Gagal menambah stok:', error);
    } finally {
      setSaving(false);
    }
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
      {/* Modal Tambah Stok */}
      {showTambahStokModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Tambah Stok Produk</h3>
                <button 
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                  disabled={saving}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleSubmitTambahStok}>
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Jumlah Stok
                    </label>
                    <input
                      type="number"
                      name="jumlah"
                      value={formTambahStok.jumlah}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                      min="1"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Keterangan
                    </label>
                    <textarea
                      name="keterangan"
                      value={formTambahStok.keterangan}
                      onChange={handleInputChange}
                      rows={3}
                      className="w-full px-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                      placeholder="Contoh: Restok dari supplier"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 border border-red-300 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center"
                    disabled={saving}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 flex items-center"
                    disabled={saving}
                  >
                    {saving ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {saving ? "Menyimpan..." : "Tambah Stok"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <div className="flex items-center gap-2">
          <Tooltip text="Kembali">
            <button 
              onClick={() => navigate('/admin/produk')}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </Tooltip>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">Informasi Produk</h2>
            <p className="text-sm text-gray-600">Detail informasi produk dan riwayat stok</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card Informasi Produk */}
        <div className="bg-white rounded-lg shadow p-6 relative">
          <div className="absolute top-4 right-4 flex gap-2">
            <Tooltip text="Tambah Stok">
              <button 
                onClick={handleTambahStok}
                className="p-1 text-green-600 hover:bg-green-200 rounded"
              >
                <PackagePlus className="w-6 h-6" />
              </button>
            </Tooltip>
            <Tooltip text="Ubah Data Produk">
              <button 
                onClick={() => navigate(`/admin/produk/${id}/edit`)}
                className="p-1 text-yellow-600 hover:bg-yellow-200 rounded"
              >
                <Edit className="w-6 h-6" />
              </button>
            </Tooltip>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Eye className="w-5 h-5 mr-2 text-blue-500" /> Informasi Produk
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 flex justify-center mb-4">
              <img 
                src={produk.foto} 
                alt={produk.nama} 
                className="w-48 h-48 object-cover rounded-lg border"
              />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center">
                <Hash className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Kode Produk</p>
                  <p className="font-medium">{produk.kode}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Tag className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Nama Produk</p>
                  <p className="font-medium">{produk.nama}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Archive className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Kategori</p>
                  <p className="font-medium">{produk.kategori}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center">
                <DollarSign className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Harga</p>
                  <p className="font-medium">Rp {produk.harga.toLocaleString("id-ID")}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <Box className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Stok</p>
                  <p className="font-medium">{produk.stok}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                <TrendingUp className="w-4 h-4 text-gray-500 mr-2" />
                <div>
                  <p className="text-sm text-gray-600">Total Terjual</p>
                  <p className="font-medium">{produk.totalTerjual}</p>
                </div>
              </div>
              
              <div className="flex items-center">
                {produk.status === "Aktif" ? (
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500 mr-2" />
                )}
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className={`font-medium ${produk.status === "Aktif" ? "text-green-600" : "text-red-600"}`}>
                    {produk.status}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="md:col-span-2 border-t pt-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Tanggal Dibuat</p>
                    <p className="font-medium">{produk.tanggalDibuat}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-500 mr-2" />
                  <div>
                    <p className="text-sm text-gray-600">Tanggal Diperbarui</p>
                    <p className="font-medium">{produk.tanggalDiperbarui}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card Riwayat Stok */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Box className="w-5 h-5 mr-2 text-blue-500" /> Riwayat Stok
          </h3>
          
          {produk.riwayatStok && produk.riwayatStok.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-xs">
                  <tr>
                    <th className="px-4 py-2">Tanggal</th>
                    <th className="px-4 py-2">Tipe</th>
                    <th className="px-4 py-2">Jumlah</th>
                    <th className="px-4 py-2">Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {produk.riwayatStok.map((riwayat) => (
                    <tr key={riwayat.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{riwayat.tanggal}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          riwayat.tipe === "Masuk" 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }`}>
                          {riwayat.tipe}
                        </span>
                      </td>
                      <td className="px-4 py-3">{riwayat.jumlah}</td>
                      <td className="px-4 py-3">{riwayat.keterangan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Box className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p>Tidak ada riwayat stok</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}