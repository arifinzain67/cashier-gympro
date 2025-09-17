import { useState, useEffect } from "react";
import { Printer, X, Instagram, Facebook } from "lucide-react";

export default function StrukPage({ transaction, onClose, onPrint }) {
  const [printSize, setPrintSize] = useState("58"); // "58" | "80"

  useEffect(() => {
    const cleanup = () => document.body.classList.remove("print-80");
    window.addEventListener("afterprint", cleanup);
    return () => window.removeEventListener("afterprint", cleanup);
  }, []);

  const handleClickPrint = () => {
    if (printSize === "80") {
      document.body.classList.add("print-80");
    } else {
      document.body.classList.remove("print-80");
    }
    onPrint();
    // fallback cleanup jika afterprint tidak terpanggil di beberapa browser
    setTimeout(() => document.body.classList.remove("print-80"), 1000);
  };
  const getCurrentDateTime = () => {
    const now = new Date();
    return now.toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div id="struk-print" className="p-6 bg-white rounded-lg max-w-md mx-auto print:shadow-none print:rounded-none print:max-w-none print:w-full">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold">GYMPRO</h1>
        <p className="text-sm">Fitness Center & Health Club</p>
        <p className="text-xs mt-2">Jl. Fitness No. 123, Jakarta</p>
        <p className="text-xs">Telp: (021) 1234-5678</p>
      </div>

      <div className="border-t border-b py-3 my-3">
        <div className="flex justify-between text-sm">
          <span>Tanggal :</span>
          <span>{getCurrentDateTime()}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>No. Transaksi :</span>
          <span>TRX-{Math.floor(Math.random() * 10000).toString().padStart(4, '0')}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Kasir :</span>
          <span>{transaction?.data.kasirName || '-'}</span>
        </div>
      </div>

      {transaction?.type === "layanan" ? (
        <>
          <h2 className="font-semibold text-lg mb-2">LAYANAN MEMBER</h2>
          <div className="space-y-2 mb-4">
            {transaction.data.selectedPaket ? (
              <div className="flex justify-between">
                <span>Paket {transaction.data.selectedPaket.nama}</span>
                <span>Rp {transaction.data.selectedPaket.harga.toLocaleString('id-ID')}</span>
              </div>
            ) : (
              <div className="flex justify-between">
                <span>Paket</span>
                <span>-</span>
              </div>
            )}
            {transaction.data.biayaPendaftaran > 0 && (
              <div className="flex justify-between">
                <span>Biaya Pendaftaran :</span>
                <span>Rp {transaction.data.biayaPendaftaran.toLocaleString('id-ID')}</span>
              </div>
            )}
          </div>
          
          <div className="my-3">
            {transaction.data.jenisLayanan === "memberBaru" && (
              <p>Member Baru : {transaction.data.formMemberBaru.nama} ({transaction.data.formMemberBaru.kodeMember})</p>
            )}
            {transaction.data.jenisLayanan === "memberLama" && transaction.data.selectedMember && (
              <p>Member : {transaction.data.selectedMember.nama} ({transaction.data.selectedMember.kodeMember})</p>
            )}
            {transaction.data.jenisLayanan === "tamu" && (
              <p>Pelanggan : {transaction.data.namaTamu}</p>
            )}
          </div>
        </>
      ) : (
        <>
          <h2 className="font-semibold text-l mb-2">PEMBELIAN PRODUK</h2>
          <div className="space-y-3 mb-4">
            {transaction.data.keranjangProduk.map(item => (
              <div key={item.id} className="flex justify-between">
                <div>
                  <span>{item.nama}</span>
                  <span className="block text-sm">({item.jumlah} x Rp {item.harga.toLocaleString('id-ID')})</span>
                </div>
                <span>Rp {(item.harga * item.jumlah).toLocaleString('id-ID')}</span>
              </div>
            ))}
          </div>
          
          <div className="my-3">
            {transaction.data.tipePelangganProduk === "member" && transaction.data.selectedMemberProduk ? (
              <p>Member : {transaction.data.selectedMemberProduk.nama} ({transaction.data.selectedMemberProduk.kodeMember})</p>
            ) : (
              <p>Pelanggan : {transaction.data.namaPelangganProduk}</p>
            )}
          </div>
        </>
      )}

      <div className="border-t border-b py-3 my-3">
        <div className="flex justify-between font-semibold">
          <span>Total:</span>
          <span>Rp {
            transaction?.type === "layanan" 
              ? transaction.data.totalLayanan.toLocaleString('id-ID')
              : transaction.data.totalProduk.toLocaleString('id-ID')
          }</span>
        </div>
        <div className="flex justify-between text-s">
          <span>Metode Bayar    :</span>
          <span>{transaction?.data.metodeBayar}</span>
        </div>
        <div className="flex justify-between text-s">
          <span>Jumlah Bayar        :</span>
          <span>Rp {transaction?.data.jumlahBayar.toLocaleString('id-ID')}</span>
        </div>
        <div className="flex justify-between text-s">
          <span>Kembalian           :</span>
          <span>Rp {transaction?.data.kembalian.toLocaleString('id-ID')}</span>
        </div>
      </div>

      <div className="flex justify-center items-center gap-1 mt-2 text-xs">
        <Instagram size={15}/>gympro
        <Facebook size={15}/>GymPro
      </div>

      <div className="text-center mt-2">
        <p className="text-xs">Terima kasih atas kunjungan Anda</p>
        <p className="text-xs">Sampai jumpa kembali</p>
      </div>

      <div className="flex justify-center items-center gap-4 mt-6 print:hidden">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="print-size" className="text-gray-600">Ukuran Kertas</label>
          <select
            id="print-size"
            value={printSize}
            onChange={(e) => setPrintSize(e.target.value)}
            className="border border-gray-300 rounded px-2 py-1"
          >
            <option value="58">58 mm</option>
            <option value="80">80 mm</option>
          </select>
        </div>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-red-500 text-white rounded flex items-center gap-1 hover:bg-red-600"
        >
          <X size={20} /> Tutup
        </button>
        <button
          onClick={handleClickPrint}
          className="px-4 py-2 bg-blue-500 text-white rounded flex items-center gap-1 hover:bg-blue-600"
        >
          <Printer size={20} /> Cetak Struk
        </button>
      </div>
    </div>
  );
}