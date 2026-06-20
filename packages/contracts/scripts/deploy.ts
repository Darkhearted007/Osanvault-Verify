import { ethers, upgrades } from 'hardhat';

async function main() {
  console.log('Deploying DocumentRegistry...');

  const DocumentRegistry = await ethers.getContractFactory('DocumentRegistry');
  const contract = await upgrades.deployProxy(DocumentRegistry, [], {
    initializer: 'initialize',
    kind: 'uups',
  });

  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  console.log(`DocumentRegistry deployed to: ${contractAddress}`);

  // Verify on Polygonscan (if not on hardhat network)
  if (network.name !== 'hardhat') {
    console.log('Waiting for block confirmations...');
    await contract.deploymentTransaction()?.wait(5);

    await run('verify:verify', {
      address: contractAddress,
      constructorArguments: [],
    });
    console.log('Contract verified on Polygonscan');
  }

  console.log('Deployment complete!');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});