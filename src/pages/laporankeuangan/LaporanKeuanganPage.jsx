import { useState } from "react";
import { CalendarDays, Wallet, BarChart3 } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function LaporanKeuanganPage() {
  // Dummy ringkasan laporan
  const [laporan] = useState({
    pendapatanHarian: 500000,
    pendapatanBulanan: 12000000,
    pendapatanTahunan: 145000000,
  });

  // Dummy data
  const dataHarian = [
    { hari: "01", pendapatan: 400000 },
    { hari: "02", pendapatan: 600000 },
    { hari: "03", pendapatan: 350000 },
    { hari: "04", pendapatan: 500000 },
    { hari: "05", pendapatan: 700000 },
  ];

  const dataBulanan = [
    { bulan: "Jan", pendapatan: 10000000 },
    { bulan: "Feb", pendapatan: 12000000 },
    { bulan: "Mar", pendapatan: 8000000 },
    { bulan: "Apr", pendapatan: 15000000 },
    { bulan: "Mei", pendapatan: 14000000 },
    { bulan: "Jun", pendapatan: 17000000 },
  ];

  const dataTahunan = [
    { tahun: "2021", pendapatan: 95000000 },
    { tahun: "2022", pendapatan: 120000000 },
    { tahun: "2023", pendapatan: 135000000 },
    { tahun: "2024", pendapatan: 145000000 },
  ];

  // State filter
  const [filter, setFilter] = useState("Bulanan");

  // Tentukan data grafik + tabel sesuai filter
  let chartData = [];
  let xKey = "";
  let yFormatter = (val) => `Rp${val.toLocaleString("id-ID")}`;

  if (filter === "Harian") {
    chartData = dataHarian;
    xKey = "hari";
    yFormatter = (val) => `Rp${(val / 1000).toFixed(0)}k`;
  } else if (filter === "Bulanan") {
    chartData = dataBulanan;
    xKey = "bulan";
    yFormatter = (val) => `Rp${(val / 1000000).toFixed(0)}jt`;
  } else if (filter === "Tahunan") {
    chartData = dataTahunan;
    xKey = "tahun";
    yFormatter = (val) => `Rp${(val / 1000000).toFixed(0)}jt`;
  }

  return (
    <main className="flex-1 overflow-y-auto mt-16 p-6 bg-gray-50">
      <h2 className="text-xl sm:text-2xl font-bold font-epundaSlab mb-6">
        Laporan Keuangan
      </h2>

      {/* Ringkasan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
        {/* Harian */}
        <div className="bg-white p-4 rounded-lg shadow border flex justify-between items-center">
          <div>
            <h3 className="text-xs font-semibold text-blue-600">
              Pendapatan Harian
            </h3>
            <p className="text-xl font-bold text-gray-800">
              Rp {laporan.pendapatanHarian.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="ml-4 p-3 bg-blue-100 text-blue-600 rounded-full">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>

        {/* Bulanan */}
        <div className="bg-white p-4 rounded-lg shadow border flex justify-between items-center">
          <div>
            <h3 className="text-xs font-semibold text-green-600">
              Pendapatan Bulanan
            </h3>
            <p className="text-xl font-bold text-gray-800">
              Rp {laporan.pendapatanBulanan.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="ml-4 p-3 bg-green-100 text-green-600 rounded-full">
            <Wallet className="w-6 h-6" />
          </div>
        </div>

        {/* Tahunan */}
        <div className="bg-white p-4 rounded-lg shadow border flex justify-between items-center">
          <div>
            <h3 className="text-xs font-semibold text-indigo-600">
              Pendapatan Tahunan
            </h3>
            <p className="text-xl font-bold text-gray-800">
              Rp {laporan.pendapatanTahunan.toLocaleString("id-ID")}
            </p>
          </div>
          <div className="ml-4 p-3 bg-indigo-100 text-indigo-600 rounded-full">
            <BarChart3 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Grafik + Tabel */}
      <div className="bg-white p-4 rounded-lg shadow border mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold font-epundaSlab">
            Grafik Pendapatan {filter}
          </h3>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border rounded px-3 py-1 text-sm focus:ring focus:ring-blue-200"
          >
            <option value="Harian">Harian</option>
            <option value="Bulanan">Bulanan</option>
            <option value="Tahunan">Tahunan</option>
          </select>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={xKey} />
            <YAxis tickFormatter={yFormatter} />
            <Tooltip formatter={(val) => `Rp${val.toLocaleString("id-ID")}`} />
            <Line
              type="monotone"
              dataKey="pendapatan"
              stroke="#3b82f6"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tabel Ringkasan */}
      <div className="bg-white p-4 rounded-lg shadow border">
        <h3 className="text-lg font-semibold font-epundaSlab mb-4">
          Ringkasan Pendapatan {filter}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 border">{filter}</th>
                <th className="px-4 py-2 border">Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border">{row[xKey]}</td>
                  <td className="px-4 py-2 border">
                    Rp {row.pendapatan.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
