// BansosDApp/test/truffle-config.js

module.exports = {
  networks: {
    development: {
      host: "127.0.0.1",     // Localhost (default: none)
      port: 7545,            // Port standar Ganache GUI
      network_id: "*",       // Match any network id
    },
  },

  // Konfigurasi Compiler Solidity
  compilers: {
    solc: {
      version: "0.8.19",      // Menggunakan versi Solidity yang stabil
    }
  }
};