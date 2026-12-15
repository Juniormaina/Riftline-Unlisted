// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title RiftlineRegistry
/// @notice Tamper-evident anchor for verified dossiers. Only a hash of the
///         dossier is stored, so investors can check that the document they
///         were given is the one that passed verification.
contract RiftlineRegistry {
    struct Record {
        string companyName;
        string country;
        string sector;
        uint256 score;
        string dossierHash;
        uint256 verifiedAt;
        bool exists;
    }

    mapping(string => Record) private _records;
    string[] private _ids;
    address public owner;

    event CompanyVerified(string indexed id, string country, uint256 score, string dossierHash, uint256 verifiedAt);

    modifier onlyOwner() {
        require(msg.sender == owner, "RiftlineRegistry: caller is not the owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function verifyCompany(
        string calldata id,
        string calldata companyName,
        string calldata country,
        string calldata sector,
        uint256 score,
        string calldata dossierHash
    ) external onlyOwner {
        require(bytes(id).length > 0, "RiftlineRegistry: empty id");
        require(bytes(companyName).length > 0, "RiftlineRegistry: empty name");
        require(bytes(dossierHash).length > 0, "RiftlineRegistry: empty hash");
        require(score <= 100, "RiftlineRegistry: score above 100");

        if (!_records[id].exists) _ids.push(id);
        _records[id] = Record(companyName, country, sector, score, dossierHash, block.timestamp, true);
        emit CompanyVerified(id, country, score, dossierHash, block.timestamp);
    }

    function getCompany(string calldata id) external view returns (Record memory) {
        return _records[id];
    }

    function count() external view returns (uint256) {
        return _ids.length;
    }

    function idAt(uint256 index) external view returns (string memory) {
        require(index < _ids.length, "RiftlineRegistry: index out of bounds");
        return _ids[index];
    }
}
