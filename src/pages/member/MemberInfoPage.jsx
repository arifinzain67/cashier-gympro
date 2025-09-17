import { Printer, Calendar, Clock, Mail, Phone, MapPin, User, BanknoteArrowUp, ArrowLeft, Edit } from "lucide-react";
import { riwayatTransaksi as allTransactions, riwayatCheckIn as allCheckIns } from "../../data/membersData";
import { useParams, useNavigate } from "react-router-dom";
import Tooltip from "../../components/Tooltip";
import * as memberService from "../../services/memberService";

export default function MemberInfoPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const member = memberService.getById(parseInt(id));

  // Gunakan nama yang berbeda untuk variabel lokal
  const filteredTransactions = allTransactions.filter(t => t.memberId === parseInt(id));
  const filteredCheckIns = allCheckIns.filter(c => c.memberId === parseInt(id));

  if (!member) {
    return (
      <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <h2 className="text-xl font-bold text-red-600">Data Member Tidak Ditemukan</h2>
          <p className="text-gray-600 mt-2">Silakan kembali ke halaman member dan pilih member yang valid.</p>
          <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center" onClick={() => navigate('/admin/member')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </button>
        </div>
      </main>
    );
  }

  // Fungsi untuk menentukan warna card status
  const getStatusCardClass = () => {
    switch (member.status.type) {
      case "AKTIF":
        return "bg-green-200 border-green-500";
      case "AKAN BERAKHIR":
        return "bg-yellow-200 border-yellow-500";
      case "TIDAK AKTIF":
        return "bg-red-200 border-red-500";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  // Fungsi untuk menentukan warna teks status
  const getStatusTextClass = () => {
    switch (member.status.type) {
      case "AKTIF":
        return "text-green-700";
      case "AKAN BERAKHIR":
        return "text-yellow-700";
      case "TIDAK AKTIF":
        return "text-red-700";
      default:
        return "text-gray-700";
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
        <div className="flex items-center gap-2">
          <Tooltip text="Kembali">
          <button className="p-2 rounded-lg hover:bg-gray-200" onClick={() => navigate('/admin/member')}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          </Tooltip>
          <div>
            <h2 className="text-2xl font-bold font-epundaSlab">Informasi Member</h2>
            <p className="text-gray-600">Detail informasi lengkap anggota gym</p>
          </div>
        </div>
      </div>

      {/* Grid 5 Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri */}
        <div className="space-y-6">
          {/* Card 1: Profil Member */}
          <div className="bg-white rounded-lg shadow p-6 relative">
            <div className="absolute top-4 right-4">
              <Tooltip text="Ubah Data Member">
                <button className="p-1 text-yellow-600 hover:bg-yellow-200 rounded" onClick={() => navigate(`/admin/member/${member.id}/edit`)}>
                  <Edit className="w-6 h-6" />
                </button>
              </Tooltip>
            </div>
            <h3 className="text-lg font-semibold mb-4 font-oswald flex items-center">
              <User className="w-5 h-5 mr-2" />
              Profil Member
            </h3>
            <div className="flex flex-col items-center mb-4">
              <img
                src={member.fotoProfil}
                alt="Profile"
                className="w-24 h-24 rounded-full border-4 border-gray-200 mb-3"
              />
              <h4 className="text-xl font-bold">{member.nama}</h4>
              <p className="text-sm text-gray-500 font-mono">{member.kodeMember}</p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center">
                <Mail className="w-4 h-4 mr-2 text-gray-500" />
                <span className="text-sm">{member.email}</span>
              </div>
              <div className="flex items-center">
                <Phone className="w-4 h-4 mr-2 text-gray-500" />
                <span className="text-sm">{member.kontak}</span>
              </div>
              <div className="flex items-center">
                <span className={`text-sm font-medium px-2 py-1 rounded-full mr-2 ${
                  member.jenisKelamin === "Laki-laki" 
                    ? "bg-blue-400 text-white" 
                    : "bg-pink-400 text-white"
                }`}>
                  {member.jenisKelamin}
                </span>
              </div>
              <div className="flex items-start">
                <MapPin className="w-4 h-4 mr-2 text-gray-500 mt-0.5" />
                <span className="text-sm">{member.alamat}</span>
              </div>
            </div>
          </div>

          {/* Card 3: Status Keanggotaan */}
          <div className={`rounded-lg shadow p-6 border ${getStatusCardClass()}`}>
            <h3 className="text-lg font-semibold mb-4 font-oswald flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              Status Keanggotaan
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Paket : </p><p className="font-semibold">{member.paket}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Tanggal Berakhir : </p><p className="font-semibold">{member.habis}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status : </p><span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusTextClass()} ${getStatusCardClass().replace('bg-', 'bg-').replace(' border', '')}`}>
                  {member.status.type}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 4: Riwayat Transaksi */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 font-oswald flex items-center">
              <BanknoteArrowUp className="w-5 h-5 mr-2" />
              Riwayat Transaksi
            </h3>
            {filteredTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2">Tanggal</th>
                      <th className="px-4 py-2">Paket</th>
                      <th className="px-4 py-2">Jumlah</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Berakhir</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((transaksi) => (
                      <tr key={transaksi.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{transaksi.tanggal}</td>
                        <td className="px-4 py-3">{transaksi.paket}</td>
                        <td className="px-4 py-3 font-medium">{transaksi.jumlah}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {transaksi.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">{transaksi.berakhir}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <BanknoteArrowUp className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <h4 className="text-lg font-medium text-gray-600">Riwayat transaksi belum ada</h4>
                <p className="text-gray-500">Member ini belum memiliki riwayat transaksi</p>
              </div>
            )}
          </div>

          {/* Card 5: Riwayat Check-In / Out */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 font-oswald flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Riwayat Check-In / Out
            </h3>
            {filteredCheckIns.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2">Tanggal</th>
                      <th className="px-4 py-2">Check In</th>
                      <th className="px-4 py-2">Check Out</th>
                      <th className="px-4 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCheckIns.map((check) => (
                      <tr key={check.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3">{check.tanggal}</td>
                        <td className="px-4 py-3 font-medium">{check.checkIn}</td>
                        <td className="px-4 py-3">{check.checkOut}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            check.status === "Selesai" 
                              ? "bg-green-100 text-green-800" 
                              : "bg-yellow-100 text-yellow-800"
                          }`}>
                            {check.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 bg-gray-50 rounded-lg">
                <Clock className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <h4 className="text-lg font-medium text-gray-600">Riwayat check-in belum ada</h4>
                <p className="text-gray-500">Member ini belum memiliki riwayat check-in</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}