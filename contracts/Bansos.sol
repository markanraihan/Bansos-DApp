// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Bansos {
    address public admin;

    struct Beneficiary {
        string nama;
        string nik;
        string alamat;
        bool isRegistered;
        bool isConfirmed;
    }

    mapping(address => Beneficiary) public beneficiaries;
    mapping(string => bool) private nikRegistered;
    
    // Dashboard Real-time
    address[] public beneficiaryList;

    modifier onlyAdmin() {
        require(msg.sender == admin, "Hanya Admin yang boleh akses ini");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function addBeneficiary(address _wallet, string memory _nama, string memory _nik, string memory _alamat) public onlyAdmin {
        require(!beneficiaries[_wallet].isRegistered, "Wallet ini sudah terdaftar");
        require(!nikRegistered[_nik], "NIK ini sudah terdaftar (Anti-Double-Dipping)");

        beneficiaries[_wallet] = Beneficiary(_nama, _nik, _alamat, true, false);
        nikRegistered[_nik] = true;
        
        // Simpan alamat ke daftar absen agar bisa dipanggil dashboard
        beneficiaryList.push(_wallet);
    }

    function confirmReceipt() public {
        require(beneficiaries[msg.sender].isRegistered, "Anda tidak terdaftar sebagai penerima");
        require(!beneficiaries[msg.sender].isConfirmed, "Anda sudah melakukan konfirmasi sebelumnya! (Anti-Double-Dipping)");

        beneficiaries[msg.sender].isConfirmed = true;
    }

    function getPenerima(address _wallet) public view returns (string memory, string memory, string memory, bool, bool) {
        Beneficiary memory b = beneficiaries[_wallet];
        return (b.nama, b.nik, b.alamat, b.isRegistered, b.isConfirmed);
    }

    // FUNGSI BARU: Panggil semua daftar alamat untuk Dashboard
    function getAllBeneficiaries() public view returns (address[] memory) {
        return beneficiaryList;
    }
}