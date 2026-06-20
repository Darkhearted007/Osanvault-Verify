import { ethers, run } from "hardhat";

async function main() {
  const fs = require("fs");
  const deployment = JSON.parse(fs.readFileSync("deployment-amoy.json", "utf8"));
  const proxyAddress = deployment.proxy;

  console.log(`Verifying DocumentRegistry implementation on Amoy...`);
  console.log(`Proxy address: ${proxyAddress}`);

  await run("verify:verify", {
    address: proxyAddress,
    constructorArguments: [],
  });

  console.log("✅ Verification complete!");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});