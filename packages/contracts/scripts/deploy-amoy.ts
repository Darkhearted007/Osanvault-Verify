import { ethers } from "hardhat";
import { upgrades } from "hardhat";

async function main() {
  console.log("Deploying DocumentRegistry to Polygon Amoy Testnet...\n");

  const [deployer] = await ethers.getSigners();
  console.log(`Deployer: ${deployer.address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} MATIC\n`);

  const DocumentRegistry = await ethers.getContractFactory("DocumentRegistry");
  const contract = await upgrades.deployProxy(DocumentRegistry, [deployer.address], {
    initializer: "initialize",
    kind: "uups",
  });

  await contract.waitForDeployment();

  const proxyAddress = await contract.getAddress();
  const implementationAddress = await upgrades.erc1967.getImplementationAddress(ethers.provider, proxyAddress);

  console.log("✅ DocumentRegistry deployed!");
  console.log(`Proxy:        ${proxyAddress}`);
  console.log(`Implementation: ${implementationAddress}`);
  console.log(`Admin:        ${deployer.address}\n`);

  // Verify initial state
  const version = await contract.version();
  console.log(`Contract version: ${version}`);
  console.log(`Owner/DEFAULT_ADMIN: ${await contract.hasRole(await contract.DEFAULT_ADMIN_ROLE(), deployer.address)}`);
  console.log(`REGISTRAR role granted: ${await contract.hasRole(await contract.REGISTRAR_ROLE(), deployer.address)}`);
  console.log(`REVOKER role granted: ${await contract.hasRole(await contract.REVOKER_ROLE(), deployer.address)}`);

  // Write deployment addresses to file
  const fs = require("fs");
  const deployment = {
    network: "amoy",
    chainId: 80002,
    proxy: proxyAddress,
    implementation: implementationAddress,
    admin: deployer.address,
    timestamp: new Date().toISOString(),
    version: version,
  };
  fs.writeFileSync("deployment-amoy.json", JSON.stringify(deployment, null, 2));
  console.log("\n✅ Deployment info written to deployment-amoy.json");

  console.log("\nTo verify:");
  console.log(`npx hardhat run scripts/verify-amoy.ts --network amoy`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});