// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title IDocumentRegistry
 * @notice Interface for the ÒsánVault Verify document registry system
 * @dev Defines the public API for registering and verifying property documents
 *      on Polygon blockchain using SHA-256 digital fingerprints
 */
interface IDocumentRegistry {
    /* ──────── Types ──────── */

    /// @notice Status of a registered document
    enum DocumentStatus {
        Active,   // Document is valid and verified
        Revoked,  // Document has been revoked (fraudulent or superseded)
        Disputed  // Document is under dispute
    }

    /// @notice Core document record stored on-chain
    struct Document {
        bytes32 documentHash;        // SHA-256 hash of the document
        string docType;              // Type of document (e.g., "title_deed", "survey_plan")
        string metadata;             // Off-chain pointer / IPFS CID / metadata URI
        address owner;               // Current owner of the property/document
        DocumentStatus status;       // Current status of the document
        uint256 registeredAt;        // Timestamp when the document was first registered
        uint256 updatedAt;           // Timestamp of the last update
    }

    /// @notice Ownership transfer record
    struct OwnershipRecord {
        address previousOwner;        // Previous owner address
        address newOwner;             // New owner address
        uint256 transferredAt;        // Timestamp of transfer
        string reason;                // Reason for transfer (sale, inheritance, etc.)
    }

    /* ──────── Events ──────── */

    /// @notice Emitted when a new document is registered
    event DocumentRegistered(
        bytes32 indexed documentHash,
        string docType,
        address indexed owner,
        uint256 timestamp
    );

    /// @notice Emitted when document ownership is transferred
    event OwnershipTransferred(
        bytes32 indexed documentHash,
        address indexed previousOwner,
        address indexed newOwner,
        uint256 timestamp
    );

    /// @notice Emitted when a document is revoked
    event DocumentRevoked(
        bytes32 indexed documentHash,
        address indexed revokedBy,
        string reason,
        uint256 timestamp
    );

    /// @notice Emitted when a document is verified (read operation)
    event DocumentVerified(
        bytes32 indexed documentHash,
        DocumentStatus status,
        address indexed verifiedBy,
        uint256 timestamp
    );

    /// @notice Emitted when a document is disputed
    event DocumentDisputed(
        bytes32 indexed documentHash,
        address indexed disputedBy,
        string reason,
        uint256 timestamp
    );

    /// @notice Emitted when a dispute is resolved (document reinstated)
    event DisputeResolved(
        bytes32 indexed documentHash,
        address indexed resolvedBy,
        uint256 timestamp
    );

    /* ──────── Functions ──────── */

    /**
     * @notice Register a new document on-chain
     * @param documentHash SHA-256 hash of the document
     * @param docType Type of document (e.g., "title_deed", "survey_plan")
     * @param metadata URI/CID pointing to off-chain metadata
     * @return True if registration was successful
     *
     * Requirements:
     * - Hash must not already be registered
     * - Caller must have REGISTRAR_ROLE
     * - Contract must not be paused
     */
    function registerDocument(
        bytes32 documentHash,
        string calldata docType,
        string calldata metadata
    ) external returns (bool);

    /**
     * @notice Verify a document by its hash
     * @param documentHash SHA-256 hash to verify
     * @return isRegistered Whether the hash exists
     * @return status Current DocumentStatus
     * @return owner Current owner address
     * @return docType Type of document
     * @return registeredAt Timestamp of registration
     */
    function verifyDocument(
        bytes32 documentHash
    )
        external
        view
        returns (
            bool isRegistered,
            DocumentStatus status,
            address owner,
            string memory docType,
            uint256 registeredAt
        );

    /**
     * @notice Transfer ownership of a document
     * @param documentHash SHA-256 hash of the document
     * @param newOwner Address of the new owner
     * @param reason Reason for the transfer
     * @return True if transfer was successful
     *
     * Requirements:
     * - Hash must be registered and active
     * - Caller must be the current owner
     * - New owner must not be zero address
     * - Contract must not be paused
     */
    function transferOwnership(
        bytes32 documentHash,
        address newOwner,
        string calldata reason
    ) external returns (bool);

    /**
     * @notice Revoke a document (mark as invalid)
     * @param documentHash SHA-256 hash of the document
     * @param reason Reason for revocation
     * @return True if revocation was successful
     *
     * Requirements:
     * - Hash must be registered and active
     * - Caller must have REVOKER_ROLE
     * - Contract must not be paused
     */
    function revokeDocument(
        bytes32 documentHash,
        string calldata reason
    ) external returns (bool);

    /**
     * @notice Get the full ownership history of a document
     * @param documentHash SHA-256 hash of the document
     * @return Array of OwnershipRecord structs
     */
    function getDocumentHistory(
        bytes32 documentHash
    ) external view returns (OwnershipRecord[] memory);

    /**
     * @notice Get complete document details
     * @param documentHash SHA-256 hash of the document
     * @return Document struct with all details
     */
    function getDocument(
        bytes32 documentHash
    ) external view returns (Document memory);

    /**
     * @notice Get total number of registered documents
     * @return Count of documents
     */
    function getDocumentCount() external view returns (uint256);

    /**
     * @notice Check if a document hash is registered
     * @param documentHash SHA-256 hash to check
     * @return True if registered
     */
    function isDocumentRegistered(bytes32 documentHash) external view returns (bool);

    /**
     * @notice Mark a document as disputed
     * @param documentHash SHA-256 hash of the document
     * @param reason Reason for the dispute
     * @return True if dispute was successful
     */
    function disputeDocument(
        bytes32 documentHash,
        string calldata reason
    ) external returns (bool);

    /**
     * @notice Resolve a dispute and reinstate document
     * @param documentHash SHA-256 hash of the document
     * @return True if resolution was successful
     */
    function resolveDispute(bytes32 documentHash) external returns (bool);

    /**
     * @notice Get paginated list of document hashes
     * @param offset Starting index
     * @param limit Number of items to return
     * @return Array of document hashes
     */
    function getDocumentsPaginated(
        uint256 offset,
        uint256 limit
    ) external view returns (bytes32[] memory);
}