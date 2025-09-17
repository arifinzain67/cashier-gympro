import { useState, useEffect } from "react";
import { Search, Clock, UserCheck, History } from "lucide-react";
import { membersData, riwayatCheckIn } from "../../data/membersData";
import ConfirmModal from "../../components/ConfirmModal";
import Toast from "../../components/Toast";
import LoadingOverlay from "../../components/LoadingOverlay";

export default function AbsensiMemberPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("checkin");
  const [selectedMember, setSelectedMember] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [notification, setNotification] = useState({ show: false, type: '', message: '' });
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeCheckIns, setActiveCheckIns] = useState([]);
  const [checkInHistory, setCheckInHistory] = useState([]);

  // Filter data untuk simulasi check-in aktif
  useEffect(() => {
    // Simulasi data check-in aktif (yang belum check-out)
    const active = riwayatCheckIn
      .filter(item => item.checkOut === "-")
      .map(item => {
        const member = membersData.find(m => m.id === item.memberId);
        return {
          id: item.id,
          memberId: item.memberId,
          kodeMember: member.kodeMember,
          nama: member.nama,
          tanggal: item.tanggal,
          jamCheckIn: item.checkIn,
        };
      });
    
    setActiveCheckIns(active);

    // Simulasi riwayat check-in
    const history = riwayatCheckIn.map(item => {
      const member = membersData.find(m => m.id === item.memberId);
      return {
        id: item.id,
        kodeMember: member.kodeMember,
        nama: member.nama,
        tanggal: item.tanggal,
        jamCheckIn: item.checkIn,
        jamCheckOut: item.checkOut,
        status: item.checkOut === "-" ? "Masih Ada" : "Sudah CheckOut"
      };
    });
    
    setCheckInHistory(history);
  }, []);

  const filteredMembers = membersData.filter((member) =>
    member.nama.toLowerCase().includes(search.toLowerCase()) ||
    member.kodeMember.toLowerCase().includes(search.toLowerCase())
  );

  const handleCheckIn = (member) => {
    // Cek status member
    if (member.status.type !== "AKTIF") {
      setNotification({ show: true, type: 'error', message: 'Member tidak dapat Check-In karena status tidak aktif.' });
      setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
      return;
    }

    // Cek apakah member sudah check-in
    const isAlreadyCheckedIn = activeCheckIns.some(checkIn => checkIn.memberId === member.id);
    if (isAlreadyCheckedIn) {
      setNotification({ show: true, type: 'error', message: 'Member sedang dalam gym. Lakukan Check-Out terlebih dahulu.' });
      setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
      return;
    }

    setSelectedMember(member);
    setShowConfirmModal(true);
  };

  const confirmCheckIn = async () => {
    setIsProcessing(true);
    try {
      // Simulasi check-in
      const newCheckIn = {
        id: Date.now(),
        memberId: selectedMember.id,
        kodeMember: selectedMember.kodeMember,
        nama: selectedMember.nama,
        tanggal: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
        jamCheckIn: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      };

      setActiveCheckIns((prev) => [...prev, newCheckIn]);

      const newHistoryItem = {
        ...newCheckIn,
        jamCheckOut: "-",
        status: "Masih Ada"
      };

      setCheckInHistory((prev) => [newHistoryItem, ...prev]);
      setShowConfirmModal(false);
      setNotification({ show: true, type: 'success', message: `Check-In berhasil untuk ${selectedMember.nama}` });
      setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckOut = async (memberId) => {
    setIsProcessing(true);
    try {
      // Simulasi check-out
      const target = activeCheckIns.find((c) => c.memberId === memberId);
      const updatedActiveCheckIns = activeCheckIns.filter(checkIn => checkIn.memberId !== memberId);
      setActiveCheckIns(updatedActiveCheckIns);

      const updatedHistory = checkInHistory.map(item => {
        if (item.memberId === memberId && item.jamCheckOut === "-") {
          return {
            ...item,
            jamCheckOut: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            status: "Sudah CheckOut"
          };
        }
        return item;
      });
      setCheckInHistory(updatedHistory);

      const nama = target?.nama || (membersData.find((m) => m.id === memberId)?.nama) || "Member";
      setNotification({ show: true, type: 'success', message: `Check-Out berhasil untuk ${nama}` });
      setTimeout(() => setNotification({ show: false, type: '', message: '' }), 3000);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      {/* Overlay Processing */}
      <LoadingOverlay show={isProcessing} message="Memproses..." />

      {/* Toast Notification */}
      <Toast 
        show={notification.show}
        type={notification.type}
        message={notification.message}
        onClose={() => setNotification({ show: false, type: '', message: '' })}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
        <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab">Absensi Member</h2>
      </div>

      {/* Tabs */}
      <div className="flex mb-6 border-b">
        <button
          className={`px-4 py-2 font-medium flex items-center gap-2 ${activeTab === "checkin" ? "border-b-2 border-blue-500 text-blue-600" : "text-gray-500"}`}
          onClick={() => setActiveTab("checkin")}
        >
          <UserCheck size={18} /> Check-In Member
        </button>
        <button
          className={`px-4 py-2 font-medium flex items-center gap-2 ${activeTab === "active" ? "border-b-2 border-blue-500 text-blue-600" : "text-gray-500"}`}
          onClick={() => setActiveTab("active")}
        >
          <Clock size={18} /> Sedang Check-In
        </button>
        <button
          className={`px-4 py-2 font-medium flex items-center gap-2 ${activeTab === "history" ? "border-b-2 border-blue-500 text-blue-600" : "text-gray-500"}`}
          onClick={() => setActiveTab("history")}
        >
          <History size={18} /> Riwayat
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari member... (Nama atau Kode Member)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200 text-sm sm:text-base"
        />
      </div>

      {/* Check-In Member Card */}
      {activeTab === "checkin" && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-lg font-semibold mb-4">Check-In Member</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.map((member) => (
              <div 
                key={member.id} 
                className="border rounded-lg p-4 cursor-pointer hover:bg-green-100 transition-colors"
                onClick={() => handleCheckIn(member)}
              >
                <div className="flex items-center gap-3 mb-2">
                  <img 
                    src={member.fotoProfil} 
                    alt={member.nama} 
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-medium">{member.nama}</h4>
                    <p className="text-sm text-gray-500">{member.kodeMember}</p>
                  </div>
                </div>
                <div className="text-sm">
                  <p>Paket: {member.paket}</p>
                  <p className={member.status.type === "AKTIF" ? "text-green-600" : "text-red-600"}>
                    Status: {member.status.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Check-Ins Card */}
      {activeTab === "active" && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-lg font-semibold mb-4">Member Yang Sedang Check-In</h3>
          {activeCheckIns.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Tidak ada member yang sedang check-in</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 border">Kode Member</th>
                    <th className="px-4 py-2 border">Nama</th>
                    <th className="px-4 py-2 border">Tanggal</th>
                    <th className="px-4 py-2 border">Jam Check-In</th>
                    <th className="px-4 py-2 border">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {activeCheckIns.map((checkIn) => (
                    <tr key={checkIn.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 border">{checkIn.kodeMember}</td>
                      <td className="px-4 py-2 border">{checkIn.nama}</td>
                      <td className="px-4 py-2 border">{checkIn.tanggal}</td>
                      <td className="px-4 py-2 border">{checkIn.jamCheckIn}</td>
                      <td className="px-4 py-2 border">
                        <button
                          onClick={() => handleCheckOut(checkIn.memberId)}
                          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                        >
                          Check-Out
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Check-In History Card */}
      {activeTab === "history" && (
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <h3 className="text-lg font-semibold mb-4">Riwayat Check-In / Out</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 border">Kode Member</th>
                  <th className="px-4 py-2 border">Nama</th>
                  <th className="px-4 py-2 border">Tanggal</th>
                  <th className="px-4 py-2 border">Jam Check-In</th>
                  <th className="px-4 py-2 border">Jam Check-Out</th>
                  <th className="px-4 py-2 border">Status</th>
                </tr>
              </thead>
              <tbody>
                {checkInHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 border">{item.kodeMember}</td>
                    <td className="px-4 py-2 border">{item.nama}</td>
                    <td className="px-4 py-2 border">{item.tanggal}</td>
                    <td className="px-4 py-2 border">{item.jamCheckIn}</td>
                    <td className="px-4 py-2 border">{item.jamCheckOut}</td>
                    <td className="px-4 py-2 border">
                      {item.status === "Masih Ada" ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                          Masih Ada
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                          Sudah CheckOut
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Check-In */}
      <ConfirmModal
        isOpen={showConfirmModal}
        title="Konfirmasi Check-In"
        confirmText="Konfirmasi"
        confirmButtonClass="bg-blue-500 hover:bg-blue-600"
        onConfirm={confirmCheckIn}
        onCancel={() => setShowConfirmModal(false)}
        disabled={isProcessing}
      >
        <p>Apakah Anda yakin ingin check-in member berikut?</p>
        <div className="my-4 p-3 bg-gray-100 rounded">
          <p><strong>Nama:</strong> {selectedMember?.nama}</p>
          <p><strong>Kode Member:</strong> {selectedMember?.kodeMember}</p>
          <p><strong>Paket:</strong> {selectedMember?.paket}</p>
        </div>
      </ConfirmModal>

      {/* Status modal diganti dengan Toast */}
    </main>
  );
}