type ParsedArguments = { sku?: string; family?: string; allReady?: boolean; dryRun?: boolean; execute?: boolean; force?: boolean; localOnly?: boolean };

function parseArguments(values: string[]): ParsedArguments {
  const parsed: ParsedArguments = {};
  for (let index = 0; index < values.length; index += 1) {
    const value = values[index];
    if (value === "--") continue;
    if (value === "--sku") parsed.sku = values[++index];
    else if (value === "--family") parsed.family = values[++index];
    else if (value === "--all-ready") parsed.allReady = true;
    else if (value === "--dry-run") parsed.dryRun = true;
    else if (value === "--execute") parsed.execute = true;
    else if (value === "--force") parsed.force = true;
    else if (value === "--local-only") parsed.localOnly = true;
    else throw new Error(`Unknown argument: ${value}`);
  }
  const scopeCount = Number(Boolean(parsed.sku)) + Number(Boolean(parsed.family)) + Number(Boolean(parsed.allReady));
  if (scopeCount !== 1) throw new Error("Choose exactly one scope: --sku, --family, or --all-ready.");
  if (parsed.force && !parsed.execute) throw new Error("--force requires --execute.");
  if (parsed.localOnly && !parsed.execute) throw new Error("--local-only requires --execute.");
  return parsed;
}

async function main() {
  const { loadLocalImageEnvironment } = await import("../lib/ai/images/environment");
  const { getLocalImageConfig } = await import("../lib/ai/images/local-config");
  await loadLocalImageEnvironment();
  const args = parseArguments(process.argv.slice(2));
  const { prepareApplicationGeneration, runApplicationGeneration } = await import("../lib/ai/images/application-image-service");
  const selection = { sku: args.sku, family: args.family, allReady: args.allReady };
  const planned = await prepareApplicationGeneration(selection);
  const execute = Boolean(args.execute && !args.dryRun);

  const config = getLocalImageConfig();
  console.log(`${execute ? "EXECUTION" : "DRY RUN"}${args.localOnly ? " (LOCAL ONLY)" : ""} — ${planned.length} SKU(s), ${planned.length * 2} image request(s), provider ${config.provider}.`);
  for (const item of planned) for (const plan of item.plans) {
    console.log(`${item.product.slug} · ${plan.role} · ${plan.application}`);
    console.log(`  reference: ${plan.referencePath}`);
    console.log(`  storage: ${plan.storagePath}`);
    console.log(`  prompt: ${plan.prompt}`);
  }
  const results = await runApplicationGeneration({ ...selection, execute, force: args.force, localOnly: args.localOnly });
  for (const result of results) console.log(`${result.status.toUpperCase()} · ${result.sku} · ${result.role} · ${result.storagePath} · ${result.message}`);
  if (!execute) console.log("No provider call, Storage upload, or database write was made. Add --execute only after local readiness and visual approval.");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Application image generation command failed.");
  process.exitCode = 1;
});
