import { expect } from "chai";
import { ethers, upgrades } from "hardhat";
import { Signer } from "ethers";
import { DocumentRegistry } from "../typechain-types";

describe("DocumentRegistry", function () {
  let documentRegistry: DocumentRegistry;
  let admin: Signer;
  let registrar: Signer;
  let revoker: Signer;
  let disputeManager: Signer;
  let user: Signer;
  let anotherUser: Signer;
  let unauthorized: Signer;

  const TEST_HASH = ethers.keccak256(ethers.toUtf8Bytes("test-document-001"));
  const ANOTHER_HASH = ethers.keccak256(ethers.toUtf8Bytes("test-document-002"));

  before(async function () {
    [admin, registrar, revoker, disputeManager, user, anotherUser, unauthorized] = await ethers.getSigners();
  });

  beforeEach(async function () {
    const DocumentRegistryFactory = await ethers.getContractFactory("DocumentRegistry");
    documentRegistry = (await upgrades.deployProxy(DocumentRegistryFactory, [await admin.getAddress()], {
      initializer: "initialize",
      kind: "uups",
    })) as unknown as DocumentRegistry;
    await documentRegistry.waitForDeployment();
  });

  describe("Initialization", function () {
    it("should set the correct admin", async function () {
      const adminAddr = await admin.getAddress();
      const DEFAULT_ADMIN_ROLE = await documentRegistry.DEFAULT_ADMIN_ROLE();
      expect(await documentRegistry.hasRole(DEFAULT_ADMIN_ROLE, adminAddr)).to.be.true;
    });

    it("should grant all roles to admin on initialization", async function () {
      const adminAddr = await admin.getAddress();
      expect(await documentRegistry.hasRole(await documentRegistry.REGISTRAR_ROLE(), adminAddr)).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.REVOKER_ROLE(), adminAddr)).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.DISPUTE_MANAGER_ROLE(), adminAddr)).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.PAUSER_ROLE(), adminAddr)).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.UPGRADER_ROLE(), adminAddr)).to.be.true;
    });

    it("should return correct version", async function () {
      expect(await documentRegistry.version()).to.equal("1.0.0");
    });

    it("should have zero documents on init", async function () {
      expect(await documentRegistry.getDocumentCount()).to.equal(0);
    });
  });

  describe("Document Registration", function () {
    it("should register a new document", async function () {
      const adminAddr = await admin.getAddress();
      const tx = await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
      await expect(tx)
        .to.emit(documentRegistry, "DocumentRegistered")
        .withArgs(TEST_HASH, "title_deed", adminAddr, await ethers.provider.getBlock("latest").then(b => b!.timestamp));

      expect(await documentRegistry.isDocumentRegistered(TEST_HASH)).to.be.true;
      expect(await documentRegistry.getDocumentCount()).to.equal(1);
    });

    it("should reject duplicate hash registration", async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
      await expect(
        documentRegistry.registerDocument(TEST_HASH, "survey_plan", "ipfs://QmTest2")
      ).to.be.revertedWith("DocumentRegistry: hash already registered");
    });

    it("should reject empty docType", async function () {
      await expect(
        documentRegistry.registerDocument(TEST_HASH, "", "ipfs://QmTest")
      ).to.be.revertedWith("DocumentRegistry: empty docType");
    });

    it("should reject zero hash", async function () {
      await expect(
        documentRegistry.registerDocument(ethers.ZeroHash, "title_deed", "ipfs://QmTest")
      ).to.be.revertedWith("DocumentRegistry: invalid hash");
    });

    it("should reject non-registrar callers", async function () {
      await expect(
        documentRegistry.connect(unauthorized).registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest")
      ).to.be.revertedWithCustomError;
    });

    it("should allow registrar role to register", async function () {
      const registrarAddr = await registrar.getAddress();
      await documentRegistry.grantRegistrarRole(registrarAddr);
      await documentRegistry.connect(registrar).registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
      expect(await documentRegistry.isDocumentRegistered(TEST_HASH)).to.be.true;
    });
  });

  describe("Document Verification", function () {
    beforeEach(async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
    });

    it("should verify an existing document", async function () {
      const result = await documentRegistry.verifyDocument(TEST_HASH);
      expect(result.isRegistered).to.be.true;
      expect(result.status).to.equal(0); // Active
      expect(result.owner).to.equal(await admin.getAddress());
      expect(result.docType).to.equal("title_deed");
      expect(result.registeredAt).to.be.gt(0);
    });

    it("should return false for non-existent document", async function () {
      const result = await documentRegistry.verifyDocument(ANOTHER_HASH);
      expect(result.isRegistered).to.be.false;
    });

    it("should return correct status for revoked documents", async function () {
      await documentRegistry.revokeDocument(TEST_HASH, "Fraudulent document");
      const result = await documentRegistry.verifyDocument(TEST_HASH);
      expect(result.status).to.equal(1); // Revoked
    });

    it("should return correct status for disputed documents", async function () {
      await documentRegistry.disputeDocument(TEST_HASH, "Ownership dispute");
      const result = await documentRegistry.verifyDocument(TEST_HASH);
      expect(result.status).to.equal(2); // Disputed
    });
  });

  describe("Ownership Transfer", function () {
    beforeEach(async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
    });

    it("should transfer ownership", async function () {
      const anotherUserAddr = await anotherUser.getAddress();
      const tx = await documentRegistry.transferOwnership(TEST_HASH, anotherUserAddr, "Sale agreement #123");

      await expect(tx)
        .to.emit(documentRegistry, "OwnershipTransferred")
        .withArgs(TEST_HASH, await admin.getAddress(), anotherUserAddr, await ethers.provider.getBlock("latest").then(b => b!.timestamp));

      const doc = await documentRegistry.getDocument(TEST_HASH);
      expect(doc.owner).to.equal(anotherUserAddr);
    });

    it("should reject transfer from non-owner", async function () {
      await expect(
        documentRegistry.connect(unauthorized).transferOwnership(TEST_HASH, await anotherUser.getAddress(), "Unauthorized")
      ).to.be.revertedWith("DocumentRegistry: only the current owner can transfer");
    });

    it("should reject transfer to zero address", async function () {
      await expect(
        documentRegistry.transferOwnership(TEST_HASH, ethers.ZeroAddress, "Invalid")
      ).to.be.revertedWith("DocumentRegistry: new owner cannot be zero address");
    });

    it("should record ownership history", async function () {
      const anotherUserAddr = await anotherUser.getAddress();
      await documentRegistry.transferOwnership(TEST_HASH, anotherUserAddr, "Sale");

      const history = await documentRegistry.getDocumentHistory(TEST_HASH);
      expect(history.length).to.equal(2); // initial + transfer
      expect(history[0].previousOwner).to.equal(ethers.ZeroAddress);
      expect(history[0].newOwner).to.equal(await admin.getAddress());
      expect(history[1].previousOwner).to.equal(await admin.getAddress());
      expect(history[1].newOwner).to.equal(anotherUserAddr);
    });
  });

  describe("Document Revocation", function () {
    beforeEach(async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
    });

    it("should revoke a document", async function () {
      const tx = await documentRegistry.revokeDocument(TEST_HASH, "Duplicate title found");

      await expect(tx)
        .to.emit(documentRegistry, "DocumentRevoked")
        .withArgs(TEST_HASH, await admin.getAddress(), "Duplicate title found", await ethers.provider.getBlock("latest").then(b => b!.timestamp));

      const doc = await documentRegistry.getDocument(TEST_HASH);
      expect(doc.status).to.equal(1); // Revoked
    });

    it("should reject revocation without reason", async function () {
      await expect(
        documentRegistry.revokeDocument(TEST_HASH, "")
      ).to.be.revertedWith("DocumentRegistry: reason required");
    });

    it("should reject revoking already revoked document", async function () {
      await documentRegistry.revokeDocument(TEST_HASH, "Fraud");
      await expect(
        documentRegistry.revokeDocument(TEST_HASH, "Again")
      ).to.be.revertedWith("DocumentRegistry: document is not active");
    });

    it("should reject revocation from non-revoker", async function () {
      await expect(
        documentRegistry.connect(unauthorized).revokeDocument(TEST_HASH, "Bad")
      ).to.be.revertedWithCustomError;
    });
  });

  describe("Dispute Management", function () {
    beforeEach(async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
    });

    it("should dispute a document", async function () {
      const tx = await documentRegistry.disputeDocument(TEST_HASH, "Claiming ownership");

      await expect(tx)
        .to.emit(documentRegistry, "DocumentDisputed")
        .withArgs(TEST_HASH, await admin.getAddress(), "Claiming ownership", await ethers.provider.getBlock("latest").then(b => b!.timestamp));

      const doc = await documentRegistry.getDocument(TEST_HASH);
      expect(doc.status).to.equal(2); // Disputed
    });

    it("should resolve a dispute", async function () {
      await documentRegistry.disputeDocument(TEST_HASH, "Dispute");
      const tx = await documentRegistry.resolveDispute(TEST_HASH);

      await expect(tx)
        .to.emit(documentRegistry, "DisputeResolved")
        .withArgs(TEST_HASH, await admin.getAddress(), await ethers.provider.getBlock("latest").then(b => b!.timestamp));

      const doc = await documentRegistry.getDocument(TEST_HASH);
      expect(doc.status).to.equal(0); // Active
    });

    it("should reject resolving non-disputed document", async function () {
      await expect(
        documentRegistry.resolveDispute(TEST_HASH)
      ).to.be.revertedWith("DocumentRegistry: document is not disputed");
    });
  });

  describe("Pause Functionality", function () {
    beforeEach(async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
    });

    it("should pause and unpause the contract", async function () {
      await documentRegistry.pause();
      await expect(
        documentRegistry.registerDocument(ANOTHER_HASH, "title_deed", "ipfs://QmTest2")
      ).to.be.reverted;

      await documentRegistry.unpause();
      await documentRegistry.registerDocument(ANOTHER_HASH, "title_deed", "ipfs://QmTest2");
      expect(await documentRegistry.isDocumentRegistered(ANOTHER_HASH)).to.be.true;
    });

    it("should reject pause from non-pauser", async function () {
      await expect(
        documentRegistry.connect(unauthorized).pause()
      ).to.be.revertedWithCustomError;
    });
  });

  describe("Document History and Pagination", function () {
    it("should return single initial ownership record", async function () {
      await documentRegistry.registerDocument(TEST_HASH, "title_deed", "ipfs://QmTest");
      const history = await documentRegistry.getDocumentHistory(TEST_HASH);
      expect(history.length).to.equal(1);
      expect(history[0].previousOwner).to.equal(ethers.ZeroAddress);
      expect(history[0].newOwner).to.equal(await admin.getAddress());
    });

    it("should paginate document hashes", async function () {
      const hash1 = ethers.keccak256(ethers.toUtf8Bytes("doc1"));
      const hash2 = ethers.keccak256(ethers.toUtf8Bytes("doc2"));
      const hash3 = ethers.keccak256(ethers.toUtf8Bytes("doc3"));

      await documentRegistry.registerDocument(hash1, "type1", "meta1");
      await documentRegistry.registerDocument(hash2, "type2", "meta2");
      await documentRegistry.registerDocument(hash3, "type3", "meta3");

      expect(await documentRegistry.getDocumentCount()).to.equal(3);

      const page1 = await documentRegistry.getDocumentsPaginated(0, 2);
      expect(page1.length).to.equal(2);
      expect(page1[0]).to.equal(hash1);
      expect(page1[1]).to.equal(hash2);

      const page2 = await documentRegistry.getDocumentsPaginated(2, 2);
      expect(page2.length).to.equal(1);
      expect(page2[0]).to.equal(hash3);
    });
  });

  describe("Role Management", function () {
    it("should grant and revoke registrar role", async function () {
      const registrarAddr = await registrar.getAddress();
      await documentRegistry.grantRegistrarRole(registrarAddr);
      expect(await documentRegistry.hasRole(await documentRegistry.REGISTRAR_ROLE(), registrarAddr)).to.be.true;

      await documentRegistry.revokeRole(await documentRegistry.REGISTRAR_ROLE(), registrarAddr);
      expect(await documentRegistry.hasRole(await documentRegistry.REGISTRAR_ROLE(), registrarAddr)).to.be.false;
    });

    it("should manage all role types", async function () {
      await documentRegistry.grantRevokerRole(await revoker.getAddress());
      await documentRegistry.grantPauserRole(await disputeManager.getAddress());
      await documentRegistry.grantUpgraderRole(await anotherUser.getAddress());

      expect(await documentRegistry.hasRole(await documentRegistry.REVOKER_ROLE(), await revoker.getAddress())).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.PAUSER_ROLE(), await disputeManager.getAddress())).to.be.true;
      expect(await documentRegistry.hasRole(await documentRegistry.UPGRADER_ROLE(), await anotherUser.getAddress())).to.be.true;
    });
  });

  describe("getDocument", function () {
    it("should return full document details", async function () {
      await documentRegistry.registerDocument(TEST_HASH, "survey_plan", "ipfs://QmSurvey");
      const doc = await documentRegistry.getDocument(TEST_HASH);

      expect(doc.documentHash).to.equal(TEST_HASH);
      expect(doc.docType).to.equal("survey_plan");
      expect(doc.metadata).to.equal("ipfs://QmSurvey");
      expect(doc.owner).to.equal(await admin.getAddress());
      expect(doc.status).to.equal(0); // Active
    });

    it("should revert for non-existent document", async function () {
      await expect(
        documentRegistry.getDocument(ANOTHER_HASH)
      ).to.be.revertedWith("DocumentRegistry: hash not registered");
    });
  });
});