/**
 * Step 5 support script — "leave real Entity/EntityMention data in place
 * long enough to hit the HTTP endpoint."
 *
 * This is deliberately NOT a modification of scripts/e2e-verify-extraction.ts.
 * That script is correct for what it verifies (Step 4: does the pipeline
 * write the right DB rows) and its unconditional `finally` cleanup is
 * intentional there. This script exists because that cleanup makes it
 * structurally unusable for what Step 5 needs to verify instead: the HTTP
 * read path (repository -> mapper -> controller -> route), which requires
 * a live curl against a running server *between* extraction and cleanup —
 * something a single non-interactive script invocation can't pause for.
 *
 * Same synthetic-data shape and safety conventions as the Step 4 script
 * (isSynthetic: true, "[E2E-TEST]" title prefix, pre-run leftover check),
 * reusing the real ExtractionService — no test doubles, no application
 * code changes.
 *
 * This script does NOT delete anything. You clean up manually afterward
 * (instructions printed at the end, or use `npm run db:studio`).
 *
 * Run with: npx tsx scripts/verify-step5-entities-persist.ts
 */
import prisma from "../src/config/prisma.js";
import { ExtractionService } from "../src/modules/extraction/index.js";

const TEST_MARKER = "[E2E-TEST]";
const SYNTHETIC_TEXT = "Acme Corporation is headquartered in Bengaluru and was founded in 1998.";

async function warnIfLeftoverTestData() {
  const leftover = await prisma.businessObject.findMany({
    where: { title: { startsWith: TEST_MARKER } },
    select: { id: true, title: true, createdAt: true },
  });
  if (leftover.length > 0) {
    console.warn(`⚠ Found ${leftover.length} pre-existing ${TEST_MARKER} business object(s) already in the DB:`);
    for (const bo of leftover) console.warn(`  ${bo.id}  "${bo.title}"  created ${bo.createdAt.toISOString()}`);
    console.warn("  Not touched by this run. Clean up manually if stale (see instructions at the end).\n");
  }
}

async function main() {
  await warnIfLeftoverTestData();

  console.log("1. Creating synthetic BusinessObject + Artifact (isSynthetic: true)...");
  const businessObject = await prisma.businessObject.create({
    data: {
      title: `${TEST_MARKER} Step 5 Entities Endpoint Verification`,
      type: "OTHER",
      description: "Temporary record for verifying GET /business-objects/:id/entities against real data. NOT auto-deleted — clean up manually.",
    },
  });
  const artifact = await prisma.artifact.create({
    data: {
      businessObjectId: businessObject.id,
      title: `${TEST_MARKER} Sample synthetic document`,
      type: "DOCUMENT",
      source: "step5-verification-temporary",
      isSynthetic: true,
      extractedText: SYNTHETIC_TEXT,
    },
  });
  console.log(`   businessObject.id = ${businessObject.id}`);
  console.log(`   artifact.id       = ${artifact.id}`);
  console.log(`   extractedText     = ${JSON.stringify(SYNTHETIC_TEXT)}\n`);

  console.log("2. Running ExtractionService.runForArtifact() — makes ONE live Gemini call...");
  const service = new ExtractionService();
  const outcome = await service.runForArtifact(artifact.id);
  console.log("   Outcome:", JSON.stringify(outcome, null, 2), "\n");

  if (outcome.status !== "created") {
    console.error(`✗ Expected status "created", got "${outcome.status}". Records above still exist — inspect, then clean up manually.`);
    if (outcome.error) console.error(`  error: ${outcome.error.kind} — ${outcome.error.message}`);
    process.exitCode = 1;
    await prisma.$disconnect();
    return;
  }

  const mentions = await prisma.entityMention.findMany({
    where: { artifactId: artifact.id },
    include: { entity: true },
  });
  console.log(`3. Persisted ${mentions.length} EntityMention row(s):`);
  for (const m of mentions) {
    console.log(`     - "${m.rawLabel}" (${m.kind}, confidence=${m.confidence}) -> Entity ${m.entityId} ("${m.entity?.canonicalLabel}")`);
  }

  console.log("\n✓ Records left in place on purpose. Now, in another terminal, run:\n");
  console.log(`   curl -s http://localhost:5000/business-objects/${businessObject.id}/entities/ | jq\n`);
  console.log("   (or open http://localhost:3000/business-objects/" + businessObject.id + " in the browser)\n");
  console.log("When done verifying, clean up with ONE of:");
  console.log(`   - npm run db:studio, then delete BusinessObject id=${businessObject.id} (cascades to Artifact/ExtractionRun/Entity/EntityMention)`);
  console.log(`   - or: npx tsx -e "import('./src/config/prisma.js').then(({default:p})=>p.businessObject.delete({where:{id:'${businessObject.id}'}}).then(()=>p.$disconnect()))"`);

  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Script crashed:", error);
  await prisma.$disconnect();
  process.exit(1);
});
