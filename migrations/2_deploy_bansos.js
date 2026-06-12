// BansosDApp/migrations/2_deploy_bansos.js

// Mengambil hasil kompilasi Smart Contract "Bansos"
const Bansos = artifacts.require("Bansos");

module.exports = function (deployer) {
    // Memerintahkan Truffle untuk mengirim (deploy) kontrak ke blockchain
    deployer.deploy(Bansos);
};