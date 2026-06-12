// BansosDApp/client/src/App.js

import React, { useState, useEffect } from "react";
import Web3 from "web3";
import BansosContract from "./contracts/Bansos.json";
import { verifikasiNIK, LABEL_KELAYAKAN } from "./mockDtksDatabase";
import "./App.css";

function App() {
  const [account, setAccount] = useState("Belum terkoneksi");
  const [contract, setContract] = useState(null);
  const [adminAddress, setAdminAddress] = useState("");

  // Input Form (Hanya untuk Admin)
  const [ganacheAccounts, setGanacheAccounts] = useState([]);
  const [namaInput, setNamaInput] = useState("");
  const [nikInput, setNikInput] = useState("");
  const [alamatInput, setAlamatInput] = useState("");

  // === STATE BARU: Validasi Kelayakan ===
  const [nikVerifikasi, setNikVerifikasi] = useState("");
  const [hasilVerifikasi, setHasilVerifikasi] = useState(null); // null | object hasil
  const [isVerifying, setIsVerifying] = useState(false);
  const [isEligible, setIsEligible] = useState(false);

  // DATA REAL-TIME (Untuk Semua Orang)
  const [allWarga, setAllWarga] = useState([]);

  // Status Warga Login
  const [statusWarga, setStatusWarga] = useState(null);

  useEffect(() => {
    loadWeb3();
    loadBlockchainData();

    // Auto Refresh saat ganti akun di MetaMask
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', function () {
        window.location.reload();
      });
      window.ethereum.on('chainChanged', function () {
        window.location.reload();
      });
    }
  }, []);

  // Update data tabel otomatis setiap 3 detik
  useEffect(() => {
    if (contract) {
      const interval = setInterval(() => {
        fetchAllWarga(contract);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [contract]);

  const loadWeb3 = async () => {
    if (window.ethereum) {
      window.web3 = new Web3(window.ethereum);
      await window.ethereum.request({ method: 'eth_requestAccounts' });

      // Auto-switch MetaMask ke jaringan Ganache (chain ID 1337 = 0x539)
      const GANACHE_CHAIN_ID = '0x539';
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: GANACHE_CHAIN_ID }],
        });
      } catch (switchError) {
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: GANACHE_CHAIN_ID,
              chainName: 'Ganache Local',
              rpcUrls: ['http://127.0.0.1:7545'],
              nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
            }],
          });
        }
      }
    } else {
      window.alert("MetaMask tidak terdeteksi!");
    }
  };

  const loadBlockchainData = async () => {
    const web3 = window.web3;
    const accounts = await web3.eth.getAccounts();
    setAccount(accounts[0]);

    const networkId = Number(await web3.eth.net.getId());
    const deployedNetwork = BansosContract.networks[networkId];

    if (!deployedNetwork) {
      alert("Kontrak belum terdeploy di network ini!");
      return;
    }

    const bansos = new web3.eth.Contract(
      BansosContract.abi,
      deployedNetwork.address
    );

    setContract(bansos);

    const admin = await bansos.methods.admin().call();
    setAdminAddress(admin);

    await fetchAllWarga(bansos);

    const ganacheWeb3 = new Web3("http://127.0.0.1:7545");
    const allAccounts = await ganacheWeb3.eth.getAccounts();
    const nonAdminAccounts = allAccounts.filter(acc => acc.toLowerCase() !== admin.toLowerCase());
    setGanacheAccounts(nonAdminAccounts);

    if (accounts[0] && accounts[0].toLowerCase() !== admin.toLowerCase()) {
      try {
        const data = await bansos.methods.getPenerima(accounts[0]).call();
        if (data[1] !== "") {
          setStatusWarga({
            nama: data[0],
            nik: data[1],
            alamat: data[2],
            isRegistered: data[3],
            isConfirmed: data[4],
          });
        }
      } catch (e) {
        console.log("User belum terdaftar");
      }
    }
  };

  const fetchAllWarga = async (contractInstance) => {
    try {
      const listAddress = await contractInstance.methods.getAllBeneficiaries().call();
      const dataLengkap = await Promise.all(listAddress.map(async (addr) => {
        const detail = await contractInstance.methods.getPenerima(addr).call();
        return {
          wallet: addr,
          nama: detail[0],
          nik: detail[1],
          alamat: detail[2],
          status: detail[4]
        };
      }));
      setAllWarga(dataLengkap);
    } catch (err) {
      console.log("Gagal tarik data:", err);
    }
  };

  // ===================================================
  // FUNGSI BARU: Verifikasi Kelayakan via Mock DTKS API
  // ===================================================
  const verifikasiKelayakan = async () => {
    if (nikVerifikasi.trim().length !== 16) {
      alert("NIK harus terdiri dari 16 digit angka!");
      return;
    }

    setIsVerifying(true);
    setHasilVerifikasi(null);
    setIsEligible(false);
    setNamaInput("");
    setAlamatInput("");
    setNikInput("");

    try {
      const result = await verifikasiNIK(nikVerifikasi);

      if (!result.ditemukan) {
        setHasilVerifikasi({ ditemukan: false });
        setIsEligible(false);
      } else {
        const { data } = result;
        const semuaLayak = Object.values(data.kelayakan).every(v => v === true);

        setHasilVerifikasi({ ditemukan: true, data });
        setIsEligible(semuaLayak);

        if (semuaLayak) {
          // Auto-fill form jika layak
          setNamaInput(data.nama);
          setAlamatInput(data.alamat);
          setNikInput(nikVerifikasi);
        }
      }
    } catch (err) {
      console.error("Gagal verifikasi:", err);
      alert("Terjadi kesalahan saat menghubungi sistem DTKS.");
    } finally {
      setIsVerifying(false);
    }
  };

  const resetFormVerifikasi = () => {
    setNikVerifikasi("");
    setHasilVerifikasi(null);
    setIsEligible(false);
    setNamaInput("");
    setNikInput("");
    setAlamatInput("");
  };

  const daftarkanWarga = async (e) => {
    e.preventDefault();
    const registeredWallets = allWarga.map(w => w.wallet.toLowerCase());
    const targetWallet = ganacheAccounts.find(acc => !registeredWallets.includes(acc.toLowerCase()));
    if (!targetWallet) {
      alert("Semua akun Ganache sudah terpakai!");
      return;
    }
    try {
      await contract.methods.addBeneficiary(targetWallet, namaInput, nikInput, alamatInput).send({ from: account });
      alert(`SUKSES DAFTAR!\nWallet otomatis: ${targetWallet}`);
      resetFormVerifikasi();
      fetchAllWarga(contract);
    } catch (error) {
      alert("GAGAL: Mungkin NIK sudah terdaftar.");
    }
  };

  const konfirmasiBansos = async () => {
    try {
      await contract.methods.confirmReceipt().send({ from: account });
      alert("SUKSES CAIR!");
      window.location.reload();
    } catch (error) {
      alert("GAGAL: Ditolak Blockchain.");
    }
  };

  // --- KOMPONEN PANEL HASIL VERIFIKASI ---
  const renderPanelVerifikasi = () => {
    if (isVerifying) {
      return (
        <div className="verification-panel verifying">
          <div className="verify-loading">
            <div className="spinner"></div>
            <div>
              <p className="verify-loading-title">Menghubungi Sistem DTKS...</p>
              <p className="verify-loading-sub">Memeriksa 5 parameter kelayakan</p>
            </div>
          </div>
        </div>
      );
    }

    if (!hasilVerifikasi) return null;

    if (!hasilVerifikasi.ditemukan) {
      return (
        <div className="verification-panel not-found">
          <div className="verification-header">
            <span className="verify-icon">🔍</span>
            <div>
              <p className="verify-status-label">Hasil Verifikasi Sistem DTKS</p>
              <h4 className="verify-status-title not-found-title">NIK Tidak Ditemukan</h4>
            </div>
          </div>
          <p className="verify-notfound-msg">
            NIK <code>{nikVerifikasi}</code> tidak terdaftar dalam basis data DTKS Nasional.
            Pastikan NIK yang dimasukkan valid dan sudah terdaftar secara resmi.
          </p>
        </div>
      );
    }

    const { data } = hasilVerifikasi;
    const semuaLayak = isEligible;

    return (
      <div className={`verification-panel ${semuaLayak ? 'eligible' : 'not-eligible'}`}>
        <div className="verification-header">
          <span className="verify-icon">{semuaLayak ? '✅' : '❌'}</span>
          <div>
            <p className="verify-status-label">Hasil Verifikasi Sistem DTKS</p>
            <h4 className={`verify-status-title ${semuaLayak ? 'eligible-title' : 'not-eligible-title'}`}>
              {semuaLayak ? 'LAYAK MENERIMA BLT KESRA' : 'TIDAK LAYAK — PENDAFTARAN DITOLAK'}
            </h4>
          </div>
        </div>

        <div className="verify-warga-name">
          <span className="verify-name-label">Nama Warga</span>
          <span className="verify-name-value">👤 {data.nama}</span>
        </div>

        <div className="param-list">
          <p className="param-list-title">Rincian 5 Parameter Kelayakan:</p>
          {Object.entries(data.kelayakan).map(([key, val]) => (
            <div key={key} className={`param-item ${val ? 'param-pass' : 'param-fail'}`}>
              <span className={`param-icon ${val ? 'pass' : 'fail'}`}>
                {val ? '✅' : '❌'}
              </span>
              <span className="param-label">{LABEL_KELAYAKAN[key]}</span>
              <span className={`param-status ${val ? 'pass' : 'fail'}`}>
                {val ? 'Memenuhi' : 'Tidak Memenuhi'}
              </span>
            </div>
          ))}
        </div>

        {semuaLayak && (
          <div className="verify-autofill-notice">
            <span>🔄</span>
            <span>Data Nama dan Alamat telah terisi otomatis dari sistem DTKS.</span>
          </div>
        )}
      </div>
    );
  };

  // --- KOMPONEN TABEL MONITORING ---
  const renderTabelMonitoring = () => (
    <div className="monitoring-section">
      <div className="section-header">
        <div className="header-icon">📊</div>
        <div>
          <h3 className="section-title">Monitoring Transparansi Publik</h3>
          <p className="section-subtitle">Data real-time dari blockchain</p>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Penerima</th>
              <th>NIK</th>
              <th>Alamat</th>
              <th>Status</th>
              <th>Wallet Address</th>
            </tr>
          </thead>
          <tbody>
            {allWarga.map((warga, index) => (
              <tr key={index}>
                <td>{index + 1}</td>
                <td className="name-cell">{warga.nama}</td>
                <td className="nik-cell">{warga.nik}</td>
                <td>{warga.alamat}</td>
                <td>
                  <span className={`status-badge ${warga.status ? 'status-confirmed' : 'status-pending'}`}>
                    {warga.status ? "Sudah Cair ✓" : "Menunggu ⏳"}
                  </span>
                </td>
                <td className="wallet-cell">{warga.wallet}</td>
              </tr>
            ))}
            {allWarga.length === 0 && (
              <tr>
                <td colSpan="6" className="empty-state">
                  <div className="empty-icon">📋</div>
                  <p>Belum ada data penerima terdaftar</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  // --- TAMPILAN ADMIN ---
  const renderAdminDashboard = () => (
    <div className="dashboard-container">
      <div className="dashboard-header admin-header">
        <div className="header-badge">Admin</div>
        <h2 className="dashboard-title">Kontrol Pusat Kemensos</h2>
        <p className="dashboard-subtitle">Kelola data penerima bantuan sosial</p>
      </div>

      {/* FORM INPUT */}
      <div className="form-card">
        <div className="form-header">
          <span className="form-icon">➕</span>
          <h4 className="form-title">Tambah Penerima Baru</h4>
        </div>

        {/* === LANGKAH 1: INPUT NIK + TOMBOL VERIFIKASI === */}
        <div className="step-section">
          <div className="step-badge">Langkah 1</div>
          <p className="step-desc">Masukkan NIK warga, lalu klik <strong>"Verifikasi Kelayakan"</strong> untuk memeriksa 5 syarat mutlak BLT Kesra.</p>

          <div className="nik-input-row">
            <div className="form-group nik-group">
              <label className="form-label">NIK (16 Digit)</label>
              <input
                type="text"
                placeholder="Contoh: 3578012345678901"
                value={nikVerifikasi}
                onChange={(e) => {
                  setNikVerifikasi(e.target.value);
                  // Reset verifikasi sebelumnya jika NIK diubah
                  if (hasilVerifikasi) {
                    setHasilVerifikasi(null);
                    setIsEligible(false);
                    setNamaInput("");
                    setAlamatInput("");
                    setNikInput("");
                  }
                }}
                maxLength={16}
                className={`form-input nik-verify-input ${hasilVerifikasi ? (isEligible ? 'input-eligible' : 'input-not-eligible') : ''}`}
              />
            </div>

            <button
              type="button"
              onClick={verifikasiKelayakan}
              disabled={isVerifying || nikVerifikasi.trim().length !== 16}
              className="btn-verify"
            >
              {isVerifying ? (
                <>
                  <span className="btn-spinner"></span>
                  Memeriksa...
                </>
              ) : (
                <>
                  <span className="btn-icon">🔍</span>
                  Verifikasi Kelayakan
                </>
              )}
            </button>
          </div>
        </div>

        {/* === PANEL HASIL VERIFIKASI === */}
        {renderPanelVerifikasi()}

        {/* === LANGKAH 2: FORM DATA WARGA (auto-fill jika layak) === */}
        {hasilVerifikasi && hasilVerifikasi.ditemukan && (
          <form onSubmit={daftarkanWarga} className="input-form">
            <div className="step-section">
              <div className={`step-badge ${isEligible ? 'step-badge-active' : 'step-badge-disabled'}`}>Langkah 2</div>
              <p className="step-desc">
                {isEligible
                  ? 'Data warga berhasil diverifikasi. Periksa data di bawah, lalu simpan ke Blockchain.'
                  : 'Warga tidak memenuhi syarat kelayakan. Pendaftaran tidak dapat dilanjutkan.'}
              </p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  value={namaInput}
                  readOnly={isEligible}
                  onChange={(e) => !isEligible && setNamaInput(e.target.value)}
                  required
                  className={`form-input ${isEligible ? 'input-readonly' : ''}`}
                />
              </div>

              <div className="form-group">
                <label className="form-label">NIK Terverifikasi</label>
                <input
                  type="text"
                  value={nikInput}
                  readOnly
                  className="form-input input-readonly"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Alamat Lengkap</label>
              <input
                type="text"
                value={alamatInput}
                readOnly={isEligible}
                onChange={(e) => !isEligible && setAlamatInput(e.target.value)}
                required
                className={`form-input ${isEligible ? 'input-readonly' : ''}`}
              />
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary"
                disabled={!isEligible}
              >
                <span className="btn-icon">💾</span>
                Simpan ke Blockchain
              </button>

              <button
                type="button"
                onClick={resetFormVerifikasi}
                className="btn-reset"
              >
                <span className="btn-icon">🔄</span>
                Reset Form
              </button>
            </div>
          </form>
        )}

        {/* Tampilkan tombol simpan saat belum ada hasil verifikasi juga (agar terlihat disabled) */}
        {!hasilVerifikasi && (
          <div className="form-actions-preview">
            <button type="button" className="btn-primary" disabled>
              <span className="btn-icon">🔒</span>
              Simpan ke Blockchain
            </button>
            <p className="lock-hint">Lakukan verifikasi kelayakan NIK terlebih dahulu</p>
          </div>
        )}
      </div>

      {/* TABEL */}
      {renderTabelMonitoring()}
    </div>
  );

  // --- TAMPILAN WARGA ---
  const renderWargaDashboard = () => (
    <div className="dashboard-container">
      <div className="dashboard-header user-header">
        <div className="header-badge">Penerima</div>
        <h2 className="dashboard-title">Dashboard Saya</h2>
        <p className="dashboard-subtitle">Informasi status bantuan sosial Anda</p>
      </div>

      {/* KARTU STATUS PERSONAL */}
      <div className="status-card">
        {statusWarga ? (
          <>
            <div className="status-content">
              <div className="info-group">
                <label className="info-label">Nama Penerima</label>
                <div className="info-value">{statusWarga.nama}</div>
              </div>

              <div className="info-group">
                <label className="info-label">Nomor Induk Kependudukan</label>
                <div className="info-value">{statusWarga.nik}</div>
              </div>

              <div className="divider"></div>

              <div className={`status-box ${statusWarga.isConfirmed ? 'status-confirmed' : 'status-pending'}`}>
                <div className="status-icon">
                  {statusWarga.isConfirmed ? '✓' : '⏳'}
                </div>
                <div>
                  <p className="status-label">Status Bantuan</p>
                  <h3 className="status-text">
                    {statusWarga.isConfirmed ? "Sudah Diterima" : "Menunggu Konfirmasi"}
                  </h3>
                </div>
              </div>

              {!statusWarga.isConfirmed && (
                <button onClick={konfirmasiBansos} className="btn-confirm">
                  <span className="btn-icon">✓</span>
                  Konfirmasi Penerimaan Bantuan
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="access-denied">
            <div className="denied-icon">⛔</div>
            <h3 className="denied-title">Akses Ditolak</h3>
            <p className="denied-text">
              Wallet Anda tidak terdaftar dalam sistem Kemensos.<br />
              Silakan hubungi kantor Dinas Sosial setempat.
            </p>
          </div>
        )}
      </div>

      {/* TABEL */}
      {renderTabelMonitoring()}
    </div>
  );

  return (
    <div className="App">
      {/* HEADER APLIKASI */}
      <header className="app-header">
        <div className="header-content">
          <div className="brand">
            <div className="logo">🏛️</div>
            <div>
              <h1 className="app-title">Sistem DApp Bansos</h1>
              <p className="app-subtitle">Kementerian Sosial Republik Indonesia</p>
            </div>
          </div>

          <div className="wallet-info">
            <span className="wallet-label">Wallet Aktif</span>
            <code className="wallet-address">{account}</code>
          </div>
        </div>
      </header>

      {/* KONTEN UTAMA */}
      <main className="app-main">
        {account.toLowerCase() === adminAddress.toLowerCase() ? renderAdminDashboard() : renderWargaDashboard()}
      </main>

      {/* FOOTER */}
      <footer className="app-footer">
        <p>© 2026 Kementerian Sosial RI • Powered by Blockchain Technology</p>
      </footer>
    </div>
  );
}

export default App;