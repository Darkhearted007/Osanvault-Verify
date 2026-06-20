// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "./interfaces/IDocumentRegistry.sol";

/**
 * @title DocumentRegistry
 * @notice Core smart contract for ÒsánVault Verify — a blockchain-backed
 *         property document verification platform
 * @dev Uses UUPS upgradeable pattern with OpenZeppelin v5. Supports role-based
 *      access control, emergency pausing, and is optimized for Polygon gas economics.
 *
 *      Roles:
 *      - DEFAULT_ADMIN_ROLE: Full admin (multisig)
 *      - REGISTRAR_ROLE: Can register new documents
 *      - REVOKER_ROLE: Can revoke documents
 *      - DISPUTE_MANAGER_ROLE: Can manage disputes
 *      - PAUSER_ROLE: Can pause/unpause the contract
 *      - UPGRADER_ROLE: Can upgrade the contract
 *
 * @custom:security-contact security@osanvault.io
 */
contract DocumentRegistry is
    IDocumentRegistry,
    AccessControlUpgradeable,
    UUPSUpgradeable,
    PausableUpgradeable
{
    /* ──────── Role Definitions ──────── */

    bytes32 public constant REGISTRAR_ROLE = keccak256("REGISTRAR_ROLE");
    bytes32 public constant REVOKER_ROLE = keccak256("REVOKER_ROLE");
    bytes32 public constant DISPUTE_MANAGER_ROLE = keccak256("DISPUTE_MANAGER_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    /* ──────── Storage ──────── */

    /// @notice Mapping from document hash to Document struct
    mapping(bytes32 => Document) private _documents;

    /// @notice Mapping from document hash to ownership history array
    mapping(bytes32 => OwnershipRecord[]) private _ownershipHistory;

    /// @notice Array of all registered document hashes (for enumeration)
    bytes32[] private _documentHashes;

    /// @notice Mapping from document hash to its index in _documentHashes
    mapping(bytes32 => uint256) private _documentIndex;

    /* ──────── Events (local, complement the interface events) ──────── */

    /// @notice Emitted when the contract is initialized
    event ContractInitialized(address indexed admin, uint256 timestamp);

    /* ──────── Modifiers ──────── */

    /// @notice Ensure the document hash is registered
    modifier onlyRegisteredHash(bytes32 documentHash) {
        require(_documents[documentHash].registeredAt != 0, "DocumentRegistry: hash not registered");
        _;
    }

    /// @notice Ensure the document is active (not revoked or disputed)
    modifier onlyActiveDocument(bytes32 documentHash) {
        require(
            _documents[documentHash].status == DocumentStatus.Active,
            "DocumentRegistry: document is not active"
        );
        _;
    }

    /* ──────── Constructor / Initializer ──────── */

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @notice Initialize the upgradeable contract
     * @param admin Address that will receive the DEFAULT_ADMIN_ROLE
     *
     * Grants all roles to the admin for role management. The admin should
     * typically be a multisig wallet for production deployments.
     */
    function initialize(address admin) external initializer {
        require(admin != address(0), "DocumentRegistry: admin cannot be zero address");

        __AccessControl_init();
        __Pausable_init();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(REGISTRAR_ROLE, admin);
        _grantRole(REVOKER_ROLE, admin);
        _grantRole(DISPUTE_MANAGER_ROLE, admin);
        _grantRole(PAUSER_ROLE, admin);
        _grantRole(UPGRADER_ROLE, admin);

        emit ContractInitialized(admin, block.timestamp);
    }

    /* ──────── Document Registration ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function registerDocument(
        bytes32 documentHash,
        string calldata docType,
        string calldata metadata
    ) external override whenNotPaused onlyRole(REGISTRAR_ROLE) returns (bool) {
        require(documentHash != bytes32(0), "DocumentRegistry: invalid hash");
        require(_documents[documentHash].registeredAt == 0, "DocumentRegistry: hash already registered");
        require(bytes(docType).length > 0, "DocumentRegistry: empty docType");

        Document storage doc = _documents[documentHash];
        doc.documentHash = documentHash;
        doc.docType = docType;
        doc.metadata = metadata;
        doc.owner = _msgSender();
        doc.status = DocumentStatus.Active;
        doc.registeredAt = block.timestamp;
        doc.updatedAt = block.timestamp;

        // Add to enumeration
        _documentIndex[documentHash] = _documentHashes.length;
        _documentHashes.push(documentHash);

        // Record initial ownership
        _ownershipHistory[documentHash].push(OwnershipRecord({
            previousOwner: address(0),
            newOwner: _msgSender(),
            transferredAt: block.timestamp,
            reason: "Initial registration"
        }));

        emit DocumentRegistered(documentHash, docType, _msgSender(), block.timestamp);
        return true;
    }

    /* ──────── Document Verification ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function verifyDocument(
        bytes32 documentHash
    )
        external
        view
        override
        returns (
            bool isRegistered,
            DocumentStatus status,
            address owner,
            string memory docType,
            uint256 registeredAt
        )
    {
        Document storage doc = _documents[documentHash];
        if (doc.registeredAt == 0) {
            return (false, DocumentStatus.Active, address(0), "", 0);
        }
        return (true, doc.status, doc.owner, doc.docType, doc.registeredAt);
    }

    /**
     * @inheritdoc IDocumentRegistry
     */
    function isDocumentRegistered(bytes32 documentHash) external view override returns (bool) {
        return _documents[documentHash].registeredAt != 0;
    }

    /**
     * @inheritdoc IDocumentRegistry
     */
    function getDocument(bytes32 documentHash) external view override returns (Document memory) {
        require(_documents[documentHash].registeredAt != 0, "DocumentRegistry: hash not registered");
        return _documents[documentHash];
    }

    /**
     * @inheritdoc IDocumentRegistry
     */
    function getDocumentCount() external view override returns (uint256) {
        return _documentHashes.length;
    }

    /**
     * @inheritdoc IDocumentRegistry
     */
    function getDocumentsPaginated(
        uint256 offset,
        uint256 limit
    ) external view override returns (bytes32[] memory) {
        require(limit > 0 && limit <= 100, "DocumentRegistry: invalid limit");
        uint256 total = _documentHashes.length;
        if (offset >= total) {
            return new bytes32[](0);
        }
        uint256 end = offset + limit;
        if (end > total) {
            end = total;
        }
        uint256 resultLength = end - offset;
        bytes32[] memory result = new bytes32[](resultLength);
        for (uint256 i = 0; i < resultLength; i++) {
            result[i] = _documentHashes[offset + i];
        }
        return result;
    }

    /* ──────── Ownership Transfer ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function transferOwnership(
        bytes32 documentHash,
        address newOwner,
        string calldata reason
    )
        external
        override
        whenNotPaused
        onlyRegisteredHash(documentHash)
        onlyActiveDocument(documentHash)
        returns (bool)
    {
        require(newOwner != address(0), "DocumentRegistry: new owner cannot be zero address");
        require(
            _documents[documentHash].owner == _msgSender(),
            "DocumentRegistry: only the current owner can transfer"
        );

        address previousOwner = _documents[documentHash].owner;
        _documents[documentHash].owner = newOwner;
        _documents[documentHash].updatedAt = block.timestamp;

        _ownershipHistory[documentHash].push(OwnershipRecord({
            previousOwner: previousOwner,
            newOwner: newOwner,
            transferredAt: block.timestamp,
            reason: reason
        }));

        emit OwnershipTransferred(documentHash, previousOwner, newOwner, block.timestamp);
        return true;
    }

    /* ──────── Document Revocation ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function revokeDocument(
        bytes32 documentHash,
        string calldata reason
    )
        external
        override
        whenNotPaused
        onlyRole(REVOKER_ROLE)
        onlyRegisteredHash(documentHash)
        onlyActiveDocument(documentHash)
        returns (bool)
    {
        require(bytes(reason).length > 0, "DocumentRegistry: reason required");

        _documents[documentHash].status = DocumentStatus.Revoked;
        _documents[documentHash].updatedAt = block.timestamp;

        emit DocumentRevoked(documentHash, _msgSender(), reason, block.timestamp);
        return true;
    }

    /* ──────── Dispute Management ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function disputeDocument(
        bytes32 documentHash,
        string calldata reason
    )
        external
        override
        whenNotPaused
        onlyRegisteredHash(documentHash)
        onlyActiveDocument(documentHash)
        returns (bool)
    {
        require(bytes(reason).length > 0, "DocumentRegistry: reason required");

        _documents[documentHash].status = DocumentStatus.Disputed;
        _documents[documentHash].updatedAt = block.timestamp;

        emit DocumentDisputed(documentHash, _msgSender(), reason, block.timestamp);
        return true;
    }

    /**
     * @inheritdoc IDocumentRegistry
     */
    function resolveDispute(
        bytes32 documentHash
    )
        external
        override
        whenNotPaused
        onlyRole(DISPUTE_MANAGER_ROLE)
        onlyRegisteredHash(documentHash)
        returns (bool)
    {
        require(
            _documents[documentHash].status == DocumentStatus.Disputed,
            "DocumentRegistry: document is not disputed"
        );

        _documents[documentHash].status = DocumentStatus.Active;
        _documents[documentHash].updatedAt = block.timestamp;

        emit DisputeResolved(documentHash, _msgSender(), block.timestamp);
        return true;
    }

    /* ──────── Document History ──────── */

    /**
     * @inheritdoc IDocumentRegistry
     */
    function getDocumentHistory(
        bytes32 documentHash
    )
        external
        view
        override
        onlyRegisteredHash(documentHash)
        returns (OwnershipRecord[] memory)
    {
        return _ownershipHistory[documentHash];
    }

    /* ──────── Pause / Unpause ──────── */

    /**
     * @notice Pause the contract (emergency stop)
     * @dev Only callable by PAUSER_ROLE
     */
    function pause() external onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @notice Unpause the contract
     * @dev Only callable by PAUSER_ROLE
     */
    function unpause() external onlyRole(PAUSER_ROLE) {
        _unpause();
    }

    /* ──────── Role Management Helpers ──────── */

    /**
     * @notice Grant REGISTRAR_ROLE to an account
     * @param account Address to grant the role to
     */
    function grantRegistrarRole(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(REGISTRAR_ROLE, account);
    }

    /**
     * @notice Grant REVOKER_ROLE to an account
     * @param account Address to grant the role to
     */
    function grantRevokerRole(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(REVOKER_ROLE, account);
    }

    /**
     * @notice Grant PAUSER_ROLE to an account
     * @param account Address to grant the role to
     */
    function grantPauserRole(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(PAUSER_ROLE, account);
    }

    /**
     * @notice Grant UPGRADER_ROLE to an account
     * @param account Address to grant the role to
     */
    function grantUpgraderRole(address account) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(UPGRADER_ROLE, account);
    }

    /* ──────── UUPS Upgrade Authorization ──────── */

    /**
     * @notice Authorize the UUPS upgrade
     * @dev Only callable by UPGRADER_ROLE. The new implementation must not
     *      call selfdestruct or delegatecall into untrusted contracts.
     * @param newImplementation Address of the new implementation contract
     */
    function _authorizeUpgrade(
        address newImplementation
    )
        internal
        view
        override
        onlyRole(UPGRADER_ROLE)
    {
        // Sanity check: the new implementation should be a contract
        require(
            newImplementation.code.length > 0,
            "DocumentRegistry: new implementation is not a contract"
        );
    }

    /* ──────── Version ──────── */

    /**
     * @notice Returns the contract version for upgrade tracking
     * @return Version string
     */
    function version() external pure virtual returns (string memory) {
        return "1.0.0";
    }
}