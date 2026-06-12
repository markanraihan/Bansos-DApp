// ==============================================================
//   MOCK DTKS DATABASE — Simulasi Data Terpadu Kesejahteraan Sosial
//   Digunakan untuk Pre-Validation sebelum mendaftar ke Blockchain
//   File ini menggantikan pemanggilan API real ke server DTKS
// ==============================================================

const dtksDatabase = [
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3204085012760008",
    nama: "Reny Riantini",
    alamat: "Jl. Cilengkrang II No. 2, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273251507690006",
    nama: "Taryana",
    alamat: "Jl. Cilengkrang II No. 34, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273250305540001",
    nama: "Masri",
    alamat: "Jl. Cilengkrang II No. 39, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273252801600003",
    nama: "Undang Wahyudin",
    alamat: "Jl. Cilengkrang II No. 23, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273256908740001",
    nama: "Kartika",
    alamat: "Jl. Cilengkrang II No. 11, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273260803650003",
    nama: "Dedi Supardi",
    alamat: "Jl. Cilengkrang II No. 18, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273255808670003",
    nama: "Entin Suratini",
    alamat: "Jl. Cilengkrang II No. 27, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273255602730003",
    nama: "Idas Saridah",
    alamat: "Jl. Cilengkrang II No. 7, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ✅ LAYAK - Semua syarat terpenuhi
  {
    nik: "3273252309780001",
    nama: "Usep Wijaya",
    alamat: "Jl. Cilengkrang II No. 15, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ❌ TIDAK LAYAK - Penerima bansos lain
  {
    nik: "3273250406660005",
    nama: "Ajid",
    alamat: "Jl. Cilengkrang II No. 35, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: false,
    },
  },// ❌ TIDAK LAYAK - Pendapatan diatas UMP dan ASN
  {
    nik: "3273251002010007",
    nama: "Gilang Maulana Ismail",
    alamat: "Jl. Cilengkrang II No. 24, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: false,
      pendapatanBawahUMP: false,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ❌ TIDAK LAYAK - Dokumen tidak valid
  {
    nik: "32732520047880002",
    nama: "Heri Hamdini",
    alamat: "Jl. Cilengkrang II No. 13, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: true,
      dokumenValid: false,
      bukanPenerimaBansosLain: true,
    },
  },
  // ❌ TIDAK LAYAK - Pendapatan diatas UMP
  {
    nik: "3273250485850002",
    nama: "Diki Ganda Saputra",
    alamat: "Jl. Cilengkrang II No. 24, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: true,
      pendapatanBawahUMP: false,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
  // ❌ TIDAK LAYAK - ASN
  {
    nik: "3273282009350001",
    nama: "samal",
    alamat: "Jl. Cilengkrang II No. 33, Kp. Galumpit RT 01/RW 11, Kel. Palasari, Kec. Cibiru, Bandung",
    kelayakan: {
      terdaftarDTKS: true,
      bukanASN: false,
      pendapatanBawahUMP: true,
      dokumenValid: true,
      bukanPenerimaBansosLain: true,
    },
  },
];

// Label deskriptif untuk setiap parameter kelayakan
export const LABEL_KELAYAKAN = {
  terdaftarDTKS: "Terdaftar di DTKS",
  bukanASN: "Bukan ASN",
  pendapatanBawahUMP: "Pendapatan di Bawah UMP",
  dokumenValid: "Dokumen e-KTP / KK Valid",
  bukanPenerimaBansosLain: "Bukan Penerima Bansos Aktif",
};

/**
 * Fungsi utama verifikasi NIK ke Mock Database
 * Dibungkus Promise + delay untuk mensimulasikan pemanggilan API nyata
 *
 * @param {string} nik - 16 digit NIK warga
 * @returns {Promise<{ditemukan: boolean, data: object|null}>}
 */
export const verifikasiNIK = (nik) => {
  return new Promise((resolve) => {
    // Simulasi network latency API call (1500ms)
    setTimeout(() => {
      const warga = dtksDatabase.find((w) => w.nik === nik.trim());
      if (!warga) {
        resolve({ ditemukan: false, data: null });
      } else {
        resolve({ ditemukan: true, data: warga });
      }
    }, 1500);
  });
};

export default dtksDatabase;
