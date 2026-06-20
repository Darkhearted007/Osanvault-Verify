/**
 * Export ABIs and TypeScript interfaces for frontend/backend integration
 *
 * Usage: npx hardhat run scripts/export-abi.ts
 */
import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const artifactsDir = path.join(__dirname, "..", "artifacts", "contracts");

  const contracts = [
    "DocumentRegistry.sol/DocumentRegistry.json",
    "interfaces/IDocumentRegistry.sol/IDocumentRegistry.json",
  ];

  const outputDir = path.join(__dirname, "..", "abis");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  for (const contract of contracts) {
    const artifactPath = path.join(artifactsDir, contract);
    if (!fs.existsSync(artifactPath)) {
      console.warn(`Warning: Artifact not found: ${artifactPath}`);
      continue;
    }

    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    const name = path.basename(contract, ".json").replace(".sol", "");

    // Export ABI
    const abiPath = path.join(outputDir, `${name}.abi.json`);
    fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2));
    console.log(`✅ Exported ABI: ${abiPath}`);

    // Export TypeScript interface
    const tsPath = path.join(outputDir, `${name}.ts`);
    const events = artifact.abi.filter((item: any) => item.type === "event");
    const functions = artifact.abi.filter((item: any) => item.type === "function");

    let tsContent = `// Auto-generated ABI and type definitions for ${name}\n`;
    tsContent += `// Generated at: ${new Date().toISOString()}\n\n`;
    tsContent += `export const ${name}ABI = ${JSON.stringify(artifact.abi, null, 2)} as const;\n\n`;
    tsContent += `// Contract address type\n`;
    tsContent += `export type ${name}Address = \`0x$\{string\}\`;\n\n`;
    tsContent += `// Events\n`;
    for (const event of events) {
      const inputs = event.inputs.map((i: any) => `${i.name}: ${i.type}`).join(", ");
      tsContent += `export type ${event.name}Event = { ${inputs} };\n`;
    }
    tsContent += `\n// Function names\n`;
    tsContent += `export type ${name}Functions = ${JSON.stringify(functions.map((f: any) => f.name))};\n`;

    fs.writeFileSync(tsPath, tsContent);
    console.log(`✅ Exported TypeScript: ${tsPath}`);
  }

  console.log("\n✅ All ABIs and interfaces exported to abis/ directory");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});