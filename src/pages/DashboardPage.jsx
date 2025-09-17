import { useState } from "react";
// 📊 Import Recharts
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
  } from "recharts";
  
  // 📌 Import Icons
  import {
    Users,
    Wallet,
    CalendarDays,
    LogIn,
    AlertCircle,
    UserRoundCheck,
    BanknoteArrowUp,
    WalletMinimal,
    UsersRound
  } from "lucide-react";

export default function DashboardPage() {
    const today = new Date();

  // Array nama hari & bulan (singkat)
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sept", "Okt", "Nov", "Des"];

  // Ambil bagian tanggal
  const dayName = days[today.getDay()];
  const day = String(today.getDate()).padStart(2, "0"); // biar 01, 02, dst
  const month = months[today.getMonth()];
  const year = today.getFullYear();

  // Satukan format
  const formattedDate = `${dayName}, ${day} ${month} ${year}`;

  // 🔹 Data Dashboard
  const [dashboardData] = useState({
    totalMember: 48,
    memberAktif: 13,
    pendapatanBulan: 400000,
    transaksiBulan: 6,
    pendapatanHari: 0,
    tanggalHari: formattedDate,
    checkInHari: 0,
    membershipHabis: 0,
    membershipWarning: "Dalam 3 hari ke depan",
  });

  // 🔹 Data Grafik Pendapatan Bulanan
  const chartData = [
    { bulan: "Jan", pendapatan: 2000000 },
    { bulan: "Feb", pendapatan: 3200000 },
    { bulan: "Mar", pendapatan: 1800000 },
    { bulan: "Apr", pendapatan: 4000000 },
    { bulan: "Mei", pendapatan: 2800000 },
    { bulan: "Jun", pendapatan: 3500000 },
  ];

  // 🔹 Data Check-in Hari Ini
  const checkinData = [
    { member: "Andi", waktu: "08:30", status: "Hadir" },
    { member: "Budi", waktu: "09:15", status: "Hadir" },
    { member: "Citra", waktu: "10:00", status: "Hadir" },
  ];

    return (
      <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
        <h2 className="text-2xl font-bold font-epundaSlab mb-6">Dashboard</h2>
        
        {/* Card Statistik */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">

            {/* Total Member */}
            <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border-2 border-blue-100 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-semibold text-blue-600 font-epundaSlab">TOTAL MEMBER</h3>
                <p className="text-2xl font-bold text-gray-800">{dashboardData.totalMember}</p>
                <p className="text-xs text-green-600 mt-1 flex items-center"><UserRoundCheck className="w-4 h-4 mr-0.5" /> {dashboardData.memberAktif} Member Aktif</p>
              </div>
              <div className="ml-4 p-3 bg-blue-100 text-blue-600 rounded-full">
                <Users className="w-6 h-6" />
              </div>
            </div>

            {/* Pendapatan Bulan Ini */}
            <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border-2 border-green-100 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-semibold text-green-600 font-epundaSlab">PENDAPATAN BULAN INI</h3>
                <p className="text-2xl font-bold text-gray-800">Rp {dashboardData.pendapatanBulan.toLocaleString("id-ID")}</p>
                <p className="text-xs text-green-600 mt-1 flex items-center"><BanknoteArrowUp className="w-4 h-4 mr-0.5" /> {dashboardData.transaksiBulan} Transaksi</p>
              </div>
              <div className="ml-4 p-3 bg-green-100 text-green-600 rounded-full">
                <Wallet className="w-6 h-6" />
              </div>
            </div>

            {/* Pendapatan Hari Ini */}
            <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border-2 border-indigo-100 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-semibold text-indigo-600 font-epundaSlab">PENDAPATAN HARI INI</h3>
                <p className="text-2xl font-bold text-gray-800">Rp {dashboardData.pendapatanHari.toLocaleString("id-ID")}</p>
                <p className="text-xs text-indigo-600 mt-1 flex items-center"><CalendarDays className="w-4 h-4 mr-0.5" /> {dashboardData.tanggalHari}</p>
              </div>
              <div className="ml-4 p-3 bg-indigo-100 text-indigo-600 rounded-full">
                <WalletMinimal className="w-6 h-6" />
              </div>
            </div>

            {/* Check-in Hari Ini */}
            <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border-2 border-cyan-100 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-semibold text-cyan-600 font-epundaSlab">CHECK-IN HARI INI</h3>
                <p className="text-2xl font-bold text-gray-800">{dashboardData.checkInHari}</p>
                <p className="text-xs text-cyan-600 mt-1 flex items-center"><CalendarDays className="w-4 h-4 mr-0.5" /> {dashboardData.tanggalHari}</p>
              </div>
              <div className="ml-4 p-3 bg-cyan-100 text-cyan-600 rounded-full">
                <LogIn className="w-6 h-6" />
              </div>
            </div>

            {/* Membership Akan Berakhir */}
            <div className="bg-white p-4 rounded-lg shadow hover:shadow-md transition border-2 border-yellow-100 flex justify-between items-center">
              <div>
                <h3 className="text-xs font-semibold text-yellow-600 font-epundaSlab">MEMBERSHIP AKAN BERAKHIR</h3>
                <p className="text-2xl font-bold text-gray-800">{dashboardData.membershipHabis}</p>
                <p className="text-xs text-yellow-600 mt-1 flex items-center"><AlertCircle className="w-4 h-4 mr-0.5" /> {dashboardData.membershipWarning}</p>
              </div>
              <div className="ml-4 p-3 bg-yellow-100 text-yellow-600 rounded-full">
                <UsersRound className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Grafik + Tabel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Grafik Pendapatan */}
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 font-epundaSlab">
                Pendapatan Bulanan
              </h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="bulan" />
                  <YAxis
                    tickFormatter={(val) => `Rp${val / 1000}k`}
                  />
                  <Tooltip
                    formatter={(val) =>
                      `Rp${val.toLocaleString("id-ID")}`
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="pendapatan"
                    stroke="#3b82f6"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Tabel Check-in Hari Ini */}
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4 font-epundaSlab">
                Check-in Hari Ini
              </h3>
              <input
                type="text"
                placeholder="Cari member..."
                className="mb-3 w-full border rounded px-3 py-2 text-sm focus:ring focus:ring-blue-200 focus:outline-none"
              />
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 border">Member</th>
                      <th className="px-4 py-2 border">Waktu</th>
                      <th className="px-4 py-2 border">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkinData.map((row, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-2 border">{row.member}</td>
                        <td className="px-4 py-2 border">{row.waktu}</td>
                        <td className="px-4 py-2 border">{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
      </main>
    );
    
  }
  