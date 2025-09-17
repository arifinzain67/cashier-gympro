import { useState, useEffect } from "react";
import { Save, X, Upload, Camera, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import Tooltip from "../../components/Tooltip";
import * as memberService from "../../services/memberService";

export default function EditMemberPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    kontak: "",
    jenisKelamin: "Laki-laki",
    alamat: "",
    fotoProfil: ""
  });

  const [previewImage, setPreviewImage] = useState("");
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const member = memberService.getById(parseInt(id));
    if (member) {
      setFormData({
        nama: member.nama,
        email: member.email,
        kontak: member.kontak,
        jenisKelamin: member.jenisKelamin,
        alamat: member.alamat,
        fotoProfil: member.fotoProfil
      });
      setPreviewImage(member.fotoProfil);
    }
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi ukuran file (maks 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setSaveStatus('error');
        setErrorMessage("Ukuran file terlalu besar. Maksimal 2MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
        setFormData(prev => ({
          ...prev,
          fotoProfil: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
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
      memberService.update(parseInt(id), {
        nama: formData.nama,
        email: formData.email,
        kontak: formData.kontak,
        jenisKelamin: formData.jenisKelamin,
        alamat: formData.alamat,
        fotoProfil: formData.fotoProfil,
      });
      setSaveStatus('success');
      setTimeout(() => {
        navigate(`/admin/member/${id}`);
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

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
          <Tooltip text="Kembali">
          <button 
              onClick={() => navigate("/admin/member")}
              className="p-2 rounded-lg hover:bg-gray-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            </Tooltip>
            <div>
              <h2 className="text-2xl font-bold font-epundaSlab">Edit Member</h2>
              <p className="text-gray-600">Ubah informasi data anggota gym</p>
            </div>
          </div>
        </div>

        {/* Form Edit */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Kolom Kiri - Foto Profil */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto Profil
                </label>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-24 h-24 rounded-full border-2 border-gray-300 object-cover"
                    />
                    <label
                      htmlFor="fotoProfil"
                      className="absolute bottom-0 right-0 bg-blue-600 rounded-full p-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-white" />
                      <input
                        id="fotoProfil"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">
                      Upload foto profil member
                    </p>
                    <p className="text-xs text-gray-400">
                      Format: JPG, PNG. Maks: 2MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Kanan - Form Data */}
            <div className="space-y-4">
              <div>
                <label htmlFor="nama" className="block text-sm font-medium text-gray-700 mb-2">
                  Nama Lengkap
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
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="kontak" className="block text-sm font-medium text-gray-700 mb-2">
                  No Telepon
                </label>
                <input
                  type="tel"
                  id="kontak"
                  name="kontak"
                  value={formData.kontak}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Jenis Kelamin
                </label>
                <div className="flex space-x-4">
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
              </div>

              <div>
                <label htmlFor="alamat" className="block text-sm font-medium text-gray-700 mb-2">
                  Alamat
                </label>
                <textarea
                  id="alamat"
                  name="alamat"
                  value={formData.alamat}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          {/* Tombol Submit */}
          <div className="mt-8 flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate(`/admin/member/${id}`)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center"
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
                  <p className="text-gray-600">Apakah Anda yakin ingin menyimpan perubahan data member?</p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <h4 className="font-medium text-gray-700 mb-2">Detail Perubahan:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Nama: {formData.nama}</li>
                  <li>• Email: {formData.email}</li>
                  <li>• Telepon: {formData.kontak}</li>
                  <li>• Jenis Kelamin: {formData.jenisKelamin}</li>
                </ul>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleCancelSave}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center"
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
              <p className="text-gray-600">Data member berhasil disimpan.</p>
              <p className="text-gray-500 text-sm mt-2">Mengalihkan ke halaman detail...</p>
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