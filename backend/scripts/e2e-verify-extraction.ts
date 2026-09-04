/**
 * Stage B E2E verification for Tier 2 Step 4.
 *
 * Exercises the REAL pipeline — no mocks, no fakes:
 *   Artifact.extractedText -> ExtractionService.runForArtifact()
 *     -> AIProvider (the configured GeminiProvider) -> Gemini API
 *     -> structured validation -> ExtractionRun / Entity / EntityMention
 *
 * Requires, in the environment this is run in (NOT this sandbox — see
 * the accompanying report for why):
 *   - `npx prisma generate` already run against the current schema
 *   - A reachable Postgres database (DATABASE_URL)
 *   - AI_PROVIDER=gemini, GEMINI_API_KEY set (Stage A / Step 3 already verified this)
 *
 * Safety:
 *   - Creates exactly ONE synthetic BusinessObject and ONE synthetic
 *     Artifact (title-prefixed "[E2E-TEST]", isSynthetic: true), never
 *     touches any existing row.
 *   - Wrapped in try/finally: cleanup runs even if extraction throws.
 *   - Cleanup deletes the BusinessObject; Prisma cascades handle
 *     Artifact / ExtractionRun / EntityMention / Entity from there (see
 *     schema.prisma's onDelete: Cascade chain) — the script then
 *     re-queries to CONFIRM zero rows remain, rather than assuming the
 *     cascade worked.
 *   - Makes exactly ONE live Gemini call (one generateStructured call
 *     inside the one runForArtifact() invocation).
 *   - Never prints GEMINI_API_KEY or any env value.
 *
 * Run with: npx tsx scripts/e2e-verify-extraction.ts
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
    console.warn(`⚠ Found ${leftover.length} pre-existing ${TEST_MARKER} business object(s) from a previous run that didn't clean up:`);
    for (const bo of leftover) console.warn(`  ${bo.id}  "${bo.title}"  created ${bo.createdAt.toISOString()}`);
    console.warn("  These are NOT touched by this run - clean them up manually if they're stale.\n");
  }
}

async function main() {
  await warnIfLeftoverTestData();

  console.log("1. Creating synthetic BusinessObject + Artifact...");
  const businessObject = await prisma.businessObject.create({
    data: {
      title: `${TEST_MARKER} Extraction Pipeline Verification`,
      type: "OTHER",
      description: "Temporary record created by scripts/e2e-verify-extraction.ts. Should be auto-deleted by the script itself - safe to delete manually if found.",
    },
  });
  const artifact = await prisma.artifact.create({
    data: {
      businessObjectId: businessObject.id,
      title: `${TEST_MARKER} Sample synthetic document`,
      type: "DOCUMENT",
      source: "e2e-verification-temporary",
      isSynthetic: true,
      extractedText: SYNTHETIC_TEXT,
    },
  });
  console.log(`   businessObject.id = ${businessObject.id}`);
  console.log(`   artifact.id       = ${artifact.id}`);
  console.log(`   extractedText     = ${JSON.stringify(SYNTHETIC_TEXT)}\n`);

  let outcome;
  try {
    console.log("2. Running ExtractionService.runForArtifact() — this makes ONE live Gemini call...");
    const service = new ExtractionService();
    outcome = await service.runForArtifact(artifact.id);
    console.log("   Outcome:", JSON.stringify(outcome, null, 2), "\n");

    if (outcome.status !== "created") {
      console.error(`✗ Expected status "created", got "${outcome.status}". Treating as a failed E2E run.`);
      if (outcome.error) console.error(`  error: ${outcome.error.kind} — ${outcome.error.message}`);
      process.exitCode = 1;
      return;
    }

    console.log("3. Verifying the resulting database records directly (not trusting the returned outcome alone)...");
    const run = await prisma.extractionRun.findUnique({ where: { id: outcome.extractionRunId! } });
    const mentions = await prisma.entityMention.findMany({
      where: { artifactId: artifact.id },
      include: { entity: true },
    });

    console.log(`   ExtractionRun   id=${run?.id}  status=${run?.status}  provider=${run?.provider}  model=${run?.model}`);
    console.log(`   EntityMention rows: ${mentions.length}`);
    for (const m of mentions) {
      console.log(`     - "${m.rawLabel}" (${m.kind}, confidence=${m.confidence}) -> Entity ${m.entityId} ("${m.entity?.canonicalLabel}")`);
    }
    const distinctEntityIds = new Set(mentions.map((m) => m.entityId));
    console.log(`   Distinct Entity rows referenced: ${distinctEntityIds.size}\n`);

    const dbMatchesOutcome =
      run?.status === "SUCCEEDED" &&
      mentions.length === outcome.mentionsCreated &&
      distinctEntityIds.size === outcome.entitiesCreated + outcome.entitiesMatched;

    console.log(dbMatchesOutcome ? "✓ Database state matches the returned outcome.\n" : "✗ Database state does NOT match the returned outcome — investigate before trusting this pipeline.\n");
    if (!dbMatchesOutcome) process.exitCode = 1;
  } catch (error) {
    console.error("✗ Extraction pipeline threw an unexpected error:", error);
    process.exitCode = 1;
  } finally {
    console.log("4. Cleaning up synthetic test records...");
    await prisma.businessObject.delete({ where: { id: businessObject.id } }).catch((cleanupError) => {
      console.error("✗ CLEANUP FAILED — synthetic test data may still be in the database:", cleanupError);
      console.error(`  Manually delete businessObject.id = ${businessObject.id} (cascades to the rest).`);
      process.exitCode = 1;
    });

    const [remainingArtifact, remainingRuns, remainingMentions, remainingEntities] = await Promise.all([
      prisma.artifact.findUnique({ where: { id: artifact.id } }),
      prisma.extractionRun.findMany({ where: { artifactId: artifact.id } }),
      prisma.entityMention.findMany({ where: { artifactId: artifact.id } }),
      prisma.entity.findMany({ where: { businessObjectId: businessObject.id } }),
    ]);

    const fullyCleaned = !remainingArtifact && remainingRuns.length === 0 && remainingMentions.length === 0 && remainingEntities.length === 0;

    console.log(
      fullyCleaned
        ? "✓ Cleanup confirmed — zero rows remain for this test's businessObjectId/artifactId (Artifact, ExtractionRun, EntityMention, Entity all gone)."
        : `✗ Cleanup INCOMPLETE — remaining: artifact=${!!remainingArtifact} runs=${remainingRuns.length} mentions=${remainingMentions.length} entities=${remainingEntities.length}`
    );
    if (!fullyCleaned) process.exitCode = 1;

    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("E2E script crashed outside the main try/finally:", error);
  process.exit(1);
});
