import { ethers } from "hardhat";
import { upgrades } from "hardhat";

async function main() {
  console.log("Deploying DocumentRegistry to Polygon Mainnet...\n");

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

  // Write deployment addresses to file
  const fs = require("fs");
  const deployment = {
    network: "polygon-mainnet",
    chainId: 137,
    proxy: proxyAddress,
    implementation: implementationAddress,
    admin: deployer.address,
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  };
  fs.writeFileSync("deployment-mainnet.json", JSON.stringify(deployment, null, 2));
  console.log("✅ Deployment info written to deployment-mainnet.json");

  console.log("\nTo verify:");
  console.log(`npx hardhat run scripts/verify-mainnet.ts --network polygon`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});