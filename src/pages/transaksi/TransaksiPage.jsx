import { useState, useEffect } from "react";
import { Search, Plus, Minus, User, Users, Package, DollarSign, X, Printer, CheckCircle, History, ShoppingCart, ShoppingBasket } from "lucide-react";
import SearchableSelect from "../../components/SearchableSelect";
import { useNavigate, useLocation } from "react-router-dom";
import StrukPage from "./StrukPage";
import { getCurrentUser } from "../../services/authService";
import * as karyawanService from "../../services/karyawanService";
import { saveTransaction } from "../../services/transactionService";
import * as memberService from "../../services/memberService";
import * as paketService from "../../services/paketService";
import * as produkService from "../../services/produkService";

export default function TransaksiPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("produk");
  const [jenisLayanan, setJenisLayanan] = useState("memberLama");
  const [showBiayaPendaftaranModal, setShowBiayaPendaftaranModal] = useState(false);
  const [biayaPendaftaran, setBiayaPendaftaran] = useState(50000);
  const [biayaPendaftaranAktif, setBiayaPendaftaranAktif] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showStrukModal, setShowStrukModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState(null);

  // Data master dari services
  const [paketList, setPaketList] = useState([]);
  const [produkList, setProdukList] = useState([]);
  const [membersList, setMembersList] = useState([]);

  // State untuk form member baru
  const [formMemberBaru, setFormMemberBaru] = useState({
    nama: "",
    jenisKelamin: "",
    telepon: "",
    alamat: ""
  });

  // State untuk transaksi layanan
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedPaket, setSelectedPaket] = useState(null);
  const [namaTamu, setNamaTamu] = useState("");

  // State untuk transaksi produk
  const [tipePelangganProduk, setTipePelangganProduk] = useState("tamu");
  const [selectedMemberProduk, setSelectedMemberProduk] = useState(null);
  const [namaPelangganProduk, setNamaPelangganProduk] = useState("");
  const [keranjangProduk, setKeranjangProduk] = useState([]);
  const [searchProduk, setSearchProduk] = useState("");

  // State umum untuk pembayaran
  const [metodeBayar, setMetodeBayar] = useState("Cash");
  const [jumlahBayar, setJumlahBayar] = useState(0);
  const [kembalian, setKembalian] = useState(0);
  // Opsi izinkan transaksi Rp0 untuk Member Baru tanpa paket
  const [allowZeroNewMember, setAllowZeroNewMember] = useState(false);

  // Hitung total untuk layanan
  const totalLayanan = (selectedPaket?.harga || 0) + (jenisLayanan === "memberBaru" && biayaPendaftaranAktif ? biayaPendaftaran : 0);

  // Hitung total untuk produk
  const totalProduk = keranjangProduk.reduce((total, item) => total + (item.harga * item.jumlah), 0);

  // Filter produk berdasarkan pencarian
  const filteredProduk = produkList.filter(produk =>
    produk.nama.toLowerCase().includes(searchProduk.toLowerCase())
  );

  // Effect untuk menghitung kembalian
  useEffect(() => {
    if (activeTab === "layanan") {
      setKembalian(jumlahBayar - totalLayanan);
    } else {
      setKembalian(jumlahBayar - totalProduk);
    }
  }, [jumlahBayar, totalLayanan, totalProduk, activeTab]);

  // Effect untuk auto-set jumlah bayar untuk non-cash
  useEffect(() => {
    if (metodeBayar !== "Cash") {
      if (activeTab === "layanan") {
        setJumlahBayar(totalLayanan);
      } else {
        setJumlahBayar(totalProduk);
      }
    } else {
      setJumlahBayar(0);
    }
  }, [metodeBayar, totalLayanan, totalProduk, activeTab]);

  // Load data master dari services saat mount
  useEffect(() => {
    const allPaket = paketService.getAll();
    setPaketList(allPaket);
    setProdukList(produkService.getActive());
    setMembersList(memberService.getAll());
  }, []);

  // Load pengaturan transaksi (biaya pendaftaran & opsi Rp0) dari localStorage saat mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('transaksi_settings');
      if (raw) {
        const cfg = JSON.parse(raw);
        if (typeof cfg.biayaPendaftaran === 'number') setBiayaPendaftaran(cfg.biayaPendaftaran);
        if (typeof cfg.biayaPendaftaranAktif === 'boolean') setBiayaPendaftaranAktif(cfg.biayaPendaftaranAktif);
        if (typeof cfg.allowZeroNewMember === 'boolean') setAllowZeroNewMember(cfg.allowZeroNewMember);
      }
    } catch (_) {
      // ignore
    }
  }, []);

  // Fungsi untuk menangani perubahan form member baru
  const handleChangeFormMemberBaru = (e) => {
    setFormMemberBaru({
      ...formMemberBaru,
      [e.target.name]: e.target.value
    });
  };

  // Fungsi untuk generate kode member
  const generateKodeMember = () => {
    const date = new Date();
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `GP-${date.getDate()}${date.getMonth() + 1}${date.getFullYear().toString().slice(-2)}-${randomNum}`;
  };

  // Generate kode member sekali saat beralih ke Member Baru (agar konsisten antara form dan struk)
  useEffect(() => {
    if (jenisLayanan === "memberBaru" && !formMemberBaru.kodeMember) {
      setFormMemberBaru(prev => ({ ...prev, kodeMember: generateKodeMember() }));
    }
  }, [jenisLayanan]);

  // Fungsi untuk membuka modal konfirmasi
  const handleOpenConfirmModal = () => {
    const { name: kasirName } = getCurrentUser();
    const kasirId = (() => {
      try {
        const all = karyawanService.getAll();
        return all.find(k => (k.nama || '').toLowerCase() === (kasirName || '').toLowerCase())?.id || null;
      } catch {
        return null;
      }
    })();
    if (activeTab === "layanan") {
      setCurrentTransaction({
        type: "layanan",
        data: {
          jenisLayanan,
          selectedPaket,
          selectedMember,
          namaTamu,
          formMemberBaru,
          biayaPendaftaran: jenisLayanan === "memberBaru" && biayaPendaftaranAktif ? biayaPendaftaran : 0,
          totalLayanan,
          metodeBayar,
          jumlahBayar,
          kembalian,
          kasirName,
          kasirId,
        }
      });
    } else {
      setCurrentTransaction({
        type: "produk",
        data: {
          tipePelangganProduk,
          selectedMemberProduk,
          namaPelangganProduk,
          keranjangProduk,
          totalProduk,
          metodeBayar,
          jumlahBayar,
          kembalian,
          kasirName,
          kasirId,
        }
      });
    }
    setShowConfirmModal(true);
  };

  // Fungsi untuk menyimpan transaksi layanan
  const handleSimpanTransaksiLayanan = () => {
    // Update data member via service sesuai jenis layanan
    const tx = currentTransaction;
    const jenis = tx?.data?.jenisLayanan;
    const paket = tx?.data?.selectedPaket;
    if (jenis === 'memberBaru') {
      const created = memberService.create({ ...tx.data.formMemberBaru });
      if (paket) {
        memberService.extendMembership(created.id, paket);
      }
      memberService.appendRiwayat(created.id, {
        tipe: 'layanan',
        paket: paket?.nama || '-',
        total: tx.data.totalLayanan,
        metodeBayar: tx.data.metodeBayar,
      });
      setMembersList(memberService.getAll());
    } else if (jenis === 'memberLama') {
      if (tx?.data?.selectedMember && paket) {
        memberService.extendMembership(tx.data.selectedMember.id, paket);
        memberService.appendRiwayat(tx.data.selectedMember.id, {
          tipe: 'layanan',
          paket: paket.nama,
          total: tx.data.totalLayanan,
          metodeBayar: tx.data.metodeBayar,
        });
        setMembersList(memberService.getAll());
      }
    }

    // Simpan ke riwayat global
    const tipeTransaksi = jenis === 'tamu'
      ? 'Tamu'
      : jenis === 'memberBaru'
        ? (paket ? 'Pendaftaran Member Baru + Paket member' : 'Pendaftaran Member Baru')
        : 'Perpanjangan Member (Khusus Member Lama)';
    saveTransaction({ type: 'layanan', data: { ...tx.data, tipeTransaksi } });
    setShowConfirmModal(false);
    setShowSuccessModal(true);
  };

  // Fungsi untuk menyimpan transaksi produk
  const handleSimpanTransaksiProduk = () => {
    // Kurangi stok via service, lalu simpan transaksi ke riwayat global
    produkService.reduceStock(currentTransaction?.data?.keranjangProduk || []);
    setProdukList(produkService.getActive());
    saveTransaction({ type: 'produk', data: { ...currentTransaction.data } });
    setShowConfirmModal(false);
    setShowSuccessModal(true);
  };

  const handleLihatStruk = () => {
    setShowSuccessModal(false);
    setShowStrukModal(true);
  };

  // Fungsi untuk menambah produk ke keranjang
  const tambahProduk = (produk) => {
    const existingItem = keranjangProduk.find(item => item.id === produk.id);
    if (existingItem) {
      if (existingItem.jumlah < produk.stok) {
        setKeranjangProduk(keranjangProduk.map(item =>
          item.id === produk.id ? { ...item, jumlah: item.jumlah + 1 } : item
        ));
      }
    } else {
      if (produk.stok > 0) {
        setKeranjangProduk([...keranjangProduk, { ...produk, jumlah: 1 }]);
      }
    }
  };

  // Fungsi untuk menghapus produk dari keranjang
  const hapusProduk = (id) => {
    setKeranjangProduk(keranjangProduk.filter(item => item.id !== id));
  };

  // Fungsi untuk mengubah jumlah produk
  const ubahJumlahProduk = (id, jumlah) => {
    const produk = produkList.find(p => p.id === id);
    if (jumlah > produk.stok) {
      jumlah = produk.stok;
    }
    
    if (jumlah < 1) {
      hapusProduk(id);
    } else {
      setKeranjangProduk(keranjangProduk.map(item =>
        item.id === id ? { ...item, jumlah } : item
      ));
    }
  };

  // Fungsi untuk mengosongkan keranjang
  const kosongkanKeranjang = () => {
    setKeranjangProduk([]);
  };

  // Fungsi untuk mencetak struk
  const handleCetakStruk = () => {
    const onAfterPrint = () => {
      window.removeEventListener('afterprint', onAfterPrint);
      window.location.reload();
    };
    window.addEventListener('afterprint', onAfterPrint, { once: true });
    window.print();
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen overflow-y-auto">
      <h1 className="text-2xl font-bold mb-6">Transaksi</h1>
      
      {/* Tabs */}
      <div className="-mx-4 sm:mx-0">
        <div className="flex gap-2 overflow-x-auto px-4 sm:px-0 border-b mb-6 bg-white rounded-lg">
          <button
            className={`flex-shrink-0 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-medium flex items-center gap-2 ${activeTab === "produk" ? "bg-blue-500 text-white" : "text-gray-500"}`}
            onClick={() => setActiveTab("produk")}
          >
            <Package size={18} /> <span className="whitespace-nowrap">Penjualan Produk</span>
          </button>
          <button
            className={`flex-shrink-0 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-medium flex items-center gap-2 ${activeTab === "layanan" ? "bg-blue-500 text-white" : "text-gray-500"}`}
            onClick={() => setActiveTab("layanan")}
          >
            <Users size={18} /> <span className="whitespace-nowrap">Layanan Member/Tamu</span>
          </button>
          <button
            className={`flex-shrink-0 px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base font-medium flex items-center gap-2 text-gray-500`}
            onClick={() => navigate(location.pathname.startsWith('/kasir') ? '/kasir/riwayat-transaksi' : '/admin/riwayat-transaksi')}
          >
            <History size={18} /> <span className="whitespace-nowrap">Riwayat Transaksi</span>
          </button>
        </div>
      </div>

      {activeTab === "produk" ? (
        /* TAB PRODUK */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Daftar Produk */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <h2 className="text-lg font-semibold mb-4">Daftar Produk</h2>
              
              {/* Search Produk */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari produk..."
                  value={searchProduk}
                  onChange={(e) => setSearchProduk(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProduk.map(produk => (
                  <div key={produk.id} className="border rounded-lg p-3 flex flex-col hover:bg-gray-50 transition-colors">
                    <div className="h-32 bg-gray-200 rounded mb-2 flex items-center justify-center">
                      <Package className="w-12 h-12 text-gray-400" />
                    </div>
                    <h3 className="font-medium">{produk.nama}</h3>
                    <p className="text-sm text-gray-600 mb-2">Rp {produk.harga.toLocaleString('id-ID')}</p>
                    <p className="text-xs text-gray-500 mb-3">Stok: {produk.stok}</p>
                    <button
                      onClick={() => tambahProduk(produk)}
                      disabled={produk.stok === 0}
                      className={`mt-auto py-1 px-3 rounded text-sm ${produk.stok === 0 ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
                    >
                      {produk.stok === 0 ? 'Stok Habis' : 'Tambah'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar Kanan - Form Pelanggan, Keranjang & Pembayaran */}
          <div className="space-y-6">
            {/* Form Pelanggan */}
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User size={18} /> Data Pelanggan
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Tipe Pelanggan</label>
                <select
                  value={tipePelangganProduk}
                  onChange={(e) => {
                    setTipePelangganProduk(e.target.value);
                    setSelectedMemberProduk(null);
                    setNamaPelangganProduk("");
                  }}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                >
                  <option value="tamu">Tamu</option>
                  <option value="member">Member</option>
                </select>
              </div>
              {tipePelangganProduk === "member" ? (
                <div>
                  <label className="block text-sm font-medium mb-1">Pilih Member</label>
                  <SearchableSelect
                    options={membersList}
                    value={selectedMemberProduk}
                    onChange={setSelectedMemberProduk}
                    placeholder="Pilih Member"
                    displayValue={(m) => (m ? `${m.kodeMember} - ${m.nama}` : '')}
                    getKey={(m) => m?.id}
                    className="w-full"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Pelanggan</label>
                  <input
                    type="text"
                    value={namaPelangganProduk}
                    onChange={(e) => setNamaPelangganProduk(e.target.value)}
                    className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                    placeholder="Masukkan nama pelanggan"
                  />
                </div>
              )}
            </div>

            {/* Keranjang */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold flex items-center gap-2"><ShoppingBasket size={18} /> Keranjang Belanja</h2>
                {keranjangProduk.length > 0 && (
                  <button
                    onClick={kosongkanKeranjang}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    Kosongkan
                  </button>
                )}
              </div>
              {keranjangProduk.length === 0 ? (
                <p className="text-gray-500 text-center py-4">Keranjang kosong</p>
              ) : (
                <>
                  <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                    {keranjangProduk.map(item => (
                      <div key={item.id} className="flex justify-between items-center border-b pb-3">
                        <div className="flex-1">
                          <span className="font-medium">{item.nama}</span>
                          <p className="text-sm text-gray-600">Rp {item.harga.toLocaleString('id-ID')}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            className="p-1 bg-gray-200 rounded"
                            onClick={() => ubahJumlahProduk(item.id, item.jumlah - 1)}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="w-6 text-center">{item.jumlah}</span>
                          <button 
                            className="p-1 bg-gray-200 rounded"
                            onClick={() => ubahJumlahProduk(item.id, item.jumlah + 1)}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="w-20 text-right">Rp {(item.harga * item.jumlah).toLocaleString('id-ID')}</span>
                        <button 
                          onClick={() => hapusProduk(item.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between mb-2 font-semibold">
                      <span>Subtotal:</span>
                      <span>Rp {totalProduk.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Pembayaran */}
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <DollarSign size={18} /> Pembayaran
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Metode Bayar</label>
                <select
                  value={metodeBayar}
                  onChange={(e) => setMetodeBayar(e.target.value)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                >
                  <option value="Cash">Cash</option>
                  <option value="Transfer">Transfer</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Jumlah Bayar</label>
                <input
                  type="number"
                  value={jumlahBayar}
                  onChange={(e) => setJumlahBayar(parseInt(e.target.value) || 0)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                  disabled={metodeBayar !== "Cash"}
                />
                <p className="text-sm text-gray-500 mt-1">Rp {jumlahBayar.toLocaleString('id-ID')}</p>
              </div>
              <div className="flex justify-between mb-4 font-semibold">
                <span>Kembalian:</span>
                <span className={kembalian < 0 ? "text-red-600" : "text-green-600"}>
                  Rp {kembalian.toLocaleString('id-ID')}
                </span>
              </div>
              <button
                onClick={handleOpenConfirmModal}
                className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                disabled={totalProduk === 0 || (metodeBayar === "Cash" && jumlahBayar < totalProduk)}
              >
                <ShoppingCart size={18} />
                Bayar
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB LAYANAN */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Layanan */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-4 mb-6">
              <h2 className="text-lg font-semibold mb-4">Layanan Member/Tamu</h2>
              
              {/* Pengaturan Biaya Pendaftaran */}
              <div className="mb-4 flex justify-between items-center">
                <span className="text-sm text-gray-600">Atur biaya pendaftaran member baru</span>
                <button
                  onClick={() => setShowBiayaPendaftaranModal(true)}
                  className="text-blue-500 text-sm flex items-center gap-1 hover:text-blue-700"
                >
                  <DollarSign size={14} /> Pengaturan Biaya Pendaftaran
                </button>
              </div>
              
              {/* Pilihan Jenis Layanan */}
              <div className="grid grid-cols-3 gap-2 mb-6">
                <button
                  className={`p-3 text-center rounded border ${jenisLayanan === "memberBaru" ? "bg-blue-100 border-blue-500 text-blue-700" : "border-gray-300"}`}
                  onClick={() => {
                    setJenisLayanan("memberBaru");
                    setSelectedMember(null);
                    setSelectedPaket(null);
                  }}
                >
                  Member Baru
                </button>
                <button
                  className={`p-3 text-center rounded border ${jenisLayanan === "memberLama" ? "bg-blue-100 border-blue-500 text-blue-700" : "border-gray-300"}`}
                  onClick={() => {
                    setJenisLayanan("memberLama");
                    setSelectedPaket(null);
                  }}
                >
                  Member Lama
                </button>
                <button
                  className={`p-3 text-center rounded border ${jenisLayanan === "tamu" ? "bg-blue-100 border-blue-500 text-blue-700" : "border-gray-300"}`}
                  onClick={() => {
                    setJenisLayanan("tamu");
                    setSelectedMember(null);
                    setSelectedPaket(null);
                  }}
                >
                  Tamu
                </button>
              </div>
              
              {/* Form berdasarkan jenis layanan */}
              {jenisLayanan === "memberBaru" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nama Lengkap <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="nama"
                        value={formMemberBaru.nama}
                        onChange={handleChangeFormMemberBaru}
                        className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Jenis Kelamin <span className="text-red-500">*</span></label>
                      <select
                        name="jenisKelamin"
                        value={formMemberBaru.jenisKelamin}
                        onChange={handleChangeFormMemberBaru}
                        className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                        required
                      >
                        <option value="">Pilih Jenis Kelamin</option>
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nomor Telepon <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="telepon"
                        value={formMemberBaru.telepon}
                        onChange={handleChangeFormMemberBaru}
                        className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Kode Member</label>
                      <input
                        type="text"
                        value={formMemberBaru.kodeMember || ""}
                        className="w-full p-2 border rounded bg-gray-100"
                        disabled
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Alamat</label>
                    <textarea
                      name="alamat"
                      value={formMemberBaru.alamat}
                      onChange={handleChangeFormMemberBaru}
                      className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                      rows="3"
                    ></textarea>
                  </div>
                </div>
              )}
              
              {jenisLayanan === "memberLama" && (
                <div>
                  <label className="block text-sm font-medium mb-1">Pilih Member</label>
                  <SearchableSelect
                    options={membersList}
                    value={selectedMember}
                    onChange={setSelectedMember}
                    placeholder="Pilih Member"
                    displayValue={(m) => (m ? `${m.kodeMember} - ${m.nama}` : '')}
                    getKey={(m) => m?.id}
                    className="w-full"
                  />
                  {selectedMember && (
                    <div className="mt-4 border rounded-lg p-4 bg-gray-50">
                      <h3 className="font-medium mb-2">Info Member</h3>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Nama:</span> {selectedMember.nama}
                        </div>
                        <div>
                          <span className="text-gray-600">Paket:</span> {selectedMember.paket}
                        </div>
                        <div>
                          <span className="text-gray-600">Masa Aktif:</span> {selectedMember.habis}
                        </div>
                        <div>
                          <span className="text-gray-600">Status:</span> 
                          <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                            selectedMember.status.type === "AKTIF" ? "bg-green-100 text-green-800" :
                            selectedMember.status.type === "TIDAK AKTIF" ? "bg-red-100 text-red-800" :
                            "bg-yellow-100 text-yellow-800"
                          }`}>
                            {selectedMember.status.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {jenisLayanan === "tamu" && (
                <div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Nama Tamu</label>
                    <input
                      type="text"
                      value={namaTamu}
                      onChange={(e) => setNamaTamu(e.target.value)}
                      className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                      placeholder="Masukkan nama tamu"
                    />
                  </div>
                </div>
              )}
            </div>
            
            {/* Pilihan Paket */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Pilih Paket</h3>
                {selectedPaket && (
                  <button
                    onClick={() => setSelectedPaket(null)}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    Batalkan Pilihan
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {paketList
                  .filter(paket => jenisLayanan === "tamu" ? paket.durasi === 1 : paket.durasi !== "member")
                  .map(paket => (
                    <div
                      key={paket.id}
                      className={`border rounded p-4 cursor-pointer transition-all ${
                        selectedPaket?.id === paket.id 
                          ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-200' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedPaket(paket)}
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium">{paket.nama}</h4>
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded">
                          {paket.durasi === 1 ? "Tamu" : "Member"}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-blue-600 mt-2">Rp {paket.harga.toLocaleString('id-ID')}</p>
                      <p className="text-xs text-gray-600 mt-2">Durasi: {paket.durasi} Hari</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar Kanan - Detail Transaksi dan Pembayaran */}
          <div className="space-y-6">
            {/* Detail Transaksi */}
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="text-lg font-semibold mb-4">Detail Transaksi</h2>
              <div className="space-y-3 mb-4">
                {selectedPaket && (
                  <div className="flex justify-between items-center">
                    <div>
                      <span>Paket {selectedPaket.nama}</span>
                      <span className="block text-sm text-gray-600">Rp {selectedPaket.harga.toLocaleString('id-ID')}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedPaket(null)}
                      className="text-red-500 hover:text-red-700"
                    >
                      ✕
                    </button>
                  </div>
                )}
                {jenisLayanan === "memberBaru" && biayaPendaftaranAktif && (
                  <div className="flex justify-between">
                    <span>Biaya Pendaftaran</span>
                    <span>Rp {biayaPendaftaran.toLocaleString('id-ID')}</span>
                  </div>
                )}
              </div>
              <div className="border-t pt-3">
                <div className="flex justify-between mb-2 font-semibold">
                  <span>Total:</span>
                  <span>Rp {totalLayanan.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>

            {/* Pembayaran */}
            <div className="bg-white rounded-lg shadow p-4">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <DollarSign size={18} /> Pembayaran
              </h2>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Metode Bayar</label>
                <select
                  value={metodeBayar}
                  onChange={(e) => setMetodeBayar(e.target.value)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                >
                  <option value="Cash">Cash</option>
                  <option value="Transfer">Transfer</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Jumlah Bayar</label>
                <input
                  type="number"
                  value={jumlahBayar}
                  onChange={(e) => setJumlahBayar(parseInt(e.target.value) || 0)}
                  className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                  disabled={metodeBayar !== "Cash"}
                />
                <p className="text-sm text-gray-500 mt-1">Rp {jumlahBayar.toLocaleString('id-ID')}</p>
              </div>
              
              <div className="flex justify-between mb-4 font-semibold">
                <span>Kembalian:</span>
                <span className={kembalian < 0 ? "text-red-600" : "text-green-600"}>
                  Rp {kembalian.toLocaleString('id-ID')}
                </span>
              </div>
              <button
                onClick={handleOpenConfirmModal}
                className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 justify-center"
                disabled={(
                  !selectedPaket &&
                  !(jenisLayanan === "memberBaru" && ((biayaPendaftaranAktif && biayaPendaftaran > 0) || allowZeroNewMember))
                ) || (metodeBayar === "Cash" && jumlahBayar < totalLayanan)}
              >
                <ShoppingCart size={18} />
                Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Biaya Pendaftaran */}
      {showBiayaPendaftaranModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Pengaturan Biaya Pendaftaran</h3>
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={biayaPendaftaranAktif}
                  onChange={() => setBiayaPendaftaranAktif(!biayaPendaftaranAktif)}
                  className="mr-2 rounded focus:ring-blue-500"
                />
                Aktifkan Biaya Pendaftaran
              </label>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Biaya Pendaftaran (Rp)</label>
              <input
                type="number"
                value={biayaPendaftaran}
                onChange={(e) => setBiayaPendaftaran(parseInt(e.target.value) || 0)}
                className="w-full p-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
                disabled={!biayaPendaftaranAktif}
              />
            </div>
            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={allowZeroNewMember}
                  onChange={() => setAllowZeroNewMember(!allowZeroNewMember)}
                  className="mr-2 rounded focus:ring-blue-500"
                />
                Izinkan transaksi Rp0 untuk pendaftaran tanpa paket
              </label>
              <p className="text-xs text-gray-500 mt-1 ml-6">Jika aktif, pendaftaran member baru dapat diproses tanpa memilih paket dan tanpa biaya pendaftaran.</p>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowBiayaPendaftaranModal(false)}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  try {
                    localStorage.setItem('transaksi_settings', JSON.stringify({
                      biayaPendaftaran,
                      biayaPendaftaranAktif,
                      allowZeroNewMember,
                    }));
                  } catch (_) {}
                  setShowBiayaPendaftaranModal(false);
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Transaksi */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Konfirmasi Transaksi</h3>
            
            {currentTransaction?.type === "layanan" ? (
              <div className="space-y-3">
                <p className="font-medium">Detail Layanan:</p>
                <div className="bg-gray-50 p-3 rounded">
                  <p><span className="font-medium">Jenis:</span> {
                    currentTransaction.data.jenisLayanan === "memberBaru" ? "Member Baru" :
                    currentTransaction.data.jenisLayanan === "memberLama" ? "Member Lama" : "Tamu"
                  }</p>
                  {currentTransaction.data.selectedMember && (
                    <p><span className="font-medium">Member:</span> {currentTransaction.data.selectedMember.nama}</p>
                  )}
                  {currentTransaction.data.namaTamu && (
                    <p><span className="font-medium">Nama Tamu:</span> {currentTransaction.data.namaTamu}</p>
                  )}
                  {currentTransaction.data.formMemberBaru.nama && (
                    <p><span className="font-medium">Member Baru:</span> {currentTransaction.data.formMemberBaru.nama}</p>
                  )}
                  <p><span className="font-medium">Paket:</span> {currentTransaction.data.selectedPaket ? currentTransaction.data.selectedPaket.nama : '-'}</p>
                  {currentTransaction.data.selectedPaket && (
                    <p><span className="font-medium">Harga Paket:</span> Rp {currentTransaction.data.selectedPaket.harga.toLocaleString('id-ID')}</p>
                  )}
                  {currentTransaction.data.biayaPendaftaran > 0 && (
                    <p><span className="font-medium">Biaya Pendaftaran:</span> Rp {currentTransaction.data.biayaPendaftaran.toLocaleString('id-ID')}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="font-medium">Detail Produk:</p>
                <div className="bg-gray-50 p-3 rounded max-h-40 overflow-y-auto">
                  {currentTransaction.data.keranjangProduk.map(item => (
                    <div key={item.id} className="flex justify-between border-b py-1">
                      <span>{item.nama} x {item.jumlah}</span>
                      <span>Rp {(item.harga * item.jumlah).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-4 border-t pt-3">
              <div className="flex justify-between font-medium">
                <span>Total:</span>
                <span>Rp {
                  currentTransaction?.type === "layanan" 
                    ? currentTransaction.data.totalLayanan.toLocaleString('id-ID')
                    : currentTransaction.data.totalProduk.toLocaleString('id-ID')
                }</span>
              </div>
              <div className="flex justify-between mt-1">
                <span>Metode Bayar:</span>
                <span>{currentTransaction?.data.metodeBayar}</span>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
              >
                Batal
              </button>
              <button
                onClick={currentTransaction?.type === "layanan" ? handleSimpanTransaksiLayanan : handleSimpanTransaksiProduk}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Konfirmasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pembayaran Berhasil */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md text-center">
            <div className="flex flex-col items-center gap-3">
              <CheckCircle size={48} className="text-green-500" />
              <h3 className="text-xl font-semibold">Pembayaran Berhasil</h3>
              <p className="text-sm text-gray-600">Transaksi telah disimpan.</p>
              <div className="mt-2 w-full border-t pt-3 text-left">
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>Rp {(
                    currentTransaction?.type === "layanan"
                      ? currentTransaction?.data.totalLayanan
                      : currentTransaction?.data.totalProduk
                  )?.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm mt-1">
                  <span>Metode</span>
                  <span>{currentTransaction?.data.metodeBayar}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
              >
                Tutup
              </button>
              <button
                onClick={handleLihatStruk}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Lihat / Cetak Struk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Struk */}
      {showStrukModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <StrukPage 
              transaction={currentTransaction} 
              onClose={() => setShowStrukModal(false)}
              onPrint={handleCetakStruk}
            />
          </div>
        </div>
      )}
    </div>
  );
}