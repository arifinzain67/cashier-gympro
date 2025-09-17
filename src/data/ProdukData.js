// File: src/data/ProdukData.js
export const produkData = [
    { 
      id: 1, 
      kode: "PRD-001",
      nama: "Air Mineral", 
      kategori: "Minuman", 
      harga: 5000, 
      stok: 50,
      totalTerjual: 120,
      status: "Aktif",
      foto: "https://www.freepik.com/free-photo/front-view-various-sizes-bottles-filled-with-water_10839171.htm#fromView=search&page=1&position=25&uuid=6126696d-56c5-4bf0-bea7-94826b000726&query=mineral+water",
      tanggalDibuat: "2023-01-15",
      tanggalDiperbarui: "2023-10-20",
      riwayatStok: [
        { id: 1, tanggal: "2023-10-20", tipe: "Masuk", jumlah: 20, keterangan: "Restok dari supplier" },
        { id: 2, tanggal: "2023-10-15", tipe: "Keluar", jumlah: 5, keterangan: "Penjualan" },
        { id: 3, tanggal: "2023-10-10", tipe: "Masuk", jumlah: 30, keterangan: "Restok dari supplier" },
        { id: 4, tanggal: "2023-10-05", tipe: "Keluar", jumlah: 10, keterangan: "Penjualan" },
      ]
    },
    { 
      id: 2, 
      kode: "PRD-002",
      nama: "Protein Bar", 
      kategori: "Makanan", 
      harga: 20000, 
      stok: 20,
      totalTerjual: 85,
      status: "Aktif",
      foto: "https://sl.bing.net/gcERYqoCfO8l",
      tanggalDibuat: "2023-02-10",
      tanggalDiperbarui: "2023-10-18",
      riwayatStok: [
        { id: 1, tanggal: "2023-10-18", tipe: "Masuk", jumlah: 15, keterangan: "Restok dari supplier" },
        { id: 2, tanggal: "2023-10-12", tipe: "Keluar", jumlah: 8, keterangan: "Penjualan" },
      ]
    },
    { 
      id: 3, 
      kode: "PRD-003",
      nama: "Kaos Gym", 
      kategori: "Pakaian", 
      harga: 100000, 
      stok: 10,
      totalTerjual: 45,
      status: "Aktif",
      foto: "https://sl.bing.net/gcERYqoCfO8l",
      tanggalDibuat: "2023-03-05",
      tanggalDiperbarui: "2023-10-15",
      riwayatStok: [
        { id: 1, tanggal: "2023-10-15", tipe: "Masuk", jumlah: 5, keterangan: "Restok dari supplier" },
        { id: 2, tanggal: "2023-10-10", tipe: "Keluar", jumlah: 3, keterangan: "Penjualan" },
      ]
    },
    { 
      id: 4, 
      kode: "PRD-004",
      nama: "Handuk", 
      kategori: "Aksesoris", 
      harga: 45000, 
      stok: 15,
      totalTerjual: 30,
      status: "Tidak Aktif",
      foto: "https://sl.bing.net/gcERYqoCfO8l",
      tanggalDibuat: "2023-04-20",
      tanggalDiperbarui: "2023-10-12",
      riwayatStok: [
        { id: 1, tanggal: "2023-10-12", tipe: "Masuk", jumlah: 10, keterangan: "Restok dari supplier" },
        { id: 2, tanggal: "2023-10-05", tipe: "Keluar", jumlah: 5, keterangan: "Penjualan" },
      ]
    },
    { 
      id: 5, 
      kode: "PRD-005",
      nama: "Botol Minum", 
      kategori: "Aksesoris", 
      harga: 75000, 
      stok: 25,
      totalTerjual: 60,
      status: "Aktif",
      foto: "https://sl.bing.net/gcERYqoCfO8l",
      tanggalDibuat: "2023-05-15",
      tanggalDiperbarui: "2023-10-10",
      riwayatStok: [
        { id: 1, tanggal: "2023-10-10", tipe: "Masuk", jumlah: 20, keterangan: "Restok dari supplier" },
        { id: 2, tanggal: "2023-10-03", tipe: "Keluar", jumlah: 10, keterangan: "Penjualan" },
      ]
    },
  ];