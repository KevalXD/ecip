/**
 * Manual verification for Tier 2 Step 4 (extraction pipeline). Not part
 * of the application, not a permanent test suite — same situation as
 * scripts/verify-ai-provider.ts and scripts/verify-gemini-provider.ts.
 *
 * IMPORTANT SCOPE NOTE: this script deliberately does NOT import
 * ExtractionService or ExtractionRepository. Those two files statically
 * import model/enum types from ../src/generated/prisma/client.js
 * (AIProvider, EntityKind, EntityResolutionMethod, ExtractionRun, and
 * the .entity/.entityMention/.extractionRun delegates) that do not exist
 * in *this development environment's* generated Prisma client, because
 * `prisma generate` cannot run here (see the Step 1 report — the
 * schema-engine binary download is blocked by this sandbox's network
 * allowlist). That's a client-generation gap, not a defect in the
 * extraction module's code, which is written correctly against
 * prisma/schema.prisma (the source of truth) — but it does mean
 * anything statically importing from the generated client will fail to
 * even load here (real ESM throws on importing a nonexistent named
 * export), not just fail typecheck.
 *
 * What this script verifies instead — everything in modules/extraction
 * that does NOT depend on the generated Prisma client:
 *   1. buildExtractionRequest() produces a well-formed StructuredGenerationRequest
 *   2. rawExtractionOutputSchema correctly accepts valid LLM output
 *   3. ...and rejects invalid shapes (wrong kind, out-of-range confidence, missing fields)
 *   4. computeIdempotencyKey() is deterministic and content-sensitive
 *   5. A full AIProvider round-trip: buildExtractionRequest -> FakeAIProvider.generateStructured -> rawExtractionOutputSchema
 *      (this proves the provider-abstraction integration works; it does not exercise persistence)
 *
 * NOT verified here (requires the repository/service files, which
 * requires a regenerated client in this environment):
 *   - ExtractionService.runForArtifact() end-to-end
 *   - ExtractionRepository persistence (ExtractionRun/Entity/EntityMention writes)
 *   - idempotency skip-on-rerun against a real database
 *   - a live Gemini extraction call through the full pipeline
 *
 * Run with: npx tsx scripts/verify-extraction-pipeline.ts
 * (No DATABASE_URL/env dependency at all — nothing imported here touches config/env.ts.)
 */
import { buildExtractionRequest, EXTRACTION_RESPONSE_SCHEMA } from "../src/modules/extraction/prompt.js";
import { rawExtractionOutputSchema } from "../src/modules/extraction/schema.js";
import { computeIdempotencyKey, hashText, PROMPT_VERSION } from "../src/modules/extraction/idempotency.js";
import { FakeAIProvider } from "../src/modules/ai-provider/providers/fake.provider.js";

let failures = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failures++;
    console.log(`  ✗ ${label}`, detail !== undefined ? JSON.stringify(detail) : "");
  }
}

async function main() {
  // --- 1. buildExtractionRequest ------------------------------------------
  console.log("1. buildExtractionRequest()");
  const request = buildExtractionRequest({
    artifactText: "Acme Corporation is headquartered in Bengaluru and was founded in 1998.",
    businessObjectTitle: "Apollo Project",
    businessObjectType: "PROJECT",
  });
  check("has a system message", request.messages.some((m) => m.role === "system"));
  check("has a user message containing the artifact text", request.messages.some((m) => m.role === "user" && m.content.includes("Acme Corporation")));
  check("responseSchema is EXTRACTION_RESPONSE_SCHEMA", request.responseSchema === EXTRACTION_RESPONSE_SCHEMA);
  check("sets a bounded maxOutputTokens", typeof request.maxOutputTokens === "number" && request.maxOutputTokens > 0);
  console.log();

  // --- 2. rawExtractionOutputSchema accepts valid output ------------------
  console.log("2. rawExtractionOutputSchema — valid output");
  const validOutput = {
    entities: [
      { label: "Acme Corporation", kind: "BUSINESS_OBJECT_REFERENCE", excerpt: "Acme Corporation is headquartered", confidence: 0.9 },
      { label: "Bengaluru", kind: "OTHER", confidence: 0.6 },
      { label: "1998", kind: "DATE", confidence: 0.8 },
    ],
  };
  const validParsed = rawExtractionOutputSchema.safeParse(validOutput);
  check("parses successfully", validParsed.success, validParsed.success ? undefined : validParsed.error.issues);
  if (validParsed.success) {
    check("preserves entity count", validParsed.data.entities.length === 3, validParsed.data.entities.length);
  }
  console.log();

  // --- 3. rawExtractionOutputSchema rejects invalid shapes ----------------
  console.log("3. rawExtractionOutputSchema — invalid shapes are rejected");
  const invalidCases: Array<{ label: string; value: unknown }> = [
    { label: "unknown kind value", value: { entities: [{ label: "X", kind: "SPACESHIP", confidence: 0.5 }] } },
    { label: "confidence > 1", value: { entities: [{ label: "X", kind: "OTHER", confidence: 1.5 }] } },
    { label: "confidence < 0", value: { entities: [{ label: "X", kind: "OTHER", confidence: -0.1 }] } },
    { label: "missing label", value: { entities: [{ kind: "OTHER", confidence: 0.5 }] } },
    { label: "missing kind", value: { entities: [{ label: "X", confidence: 0.5 }] } },
    { label: "entities not an array", value: { entities: "not-an-array" } },
    { label: "missing entities key entirely", value: {} },
    { label: "empty label string", value: { entities: [{ label: "", kind: "OTHER", confidence: 0.5 }] } },
  ];
  for (const { label, value } of invalidCases) {
    const result = rawExtractionOutputSchema.safeParse(value);
    check(label, result.success === false);
  }
  // Empty entities array IS valid (the model finding nothing is a legitimate outcome, not an error).
  check("empty entities array is accepted", rawExtractionOutputSchema.safeParse({ entities: [] }).success === true);
  console.log();

  // --- 4. computeIdempotencyKey determinism -------------------------------
  console.log("4. computeIdempotencyKey()");
  const baseParams = { artifactId: "artifact-1", extractedTextHash: hashText("hello"), provider: "gemini", model: "gemini-2.5-flash", promptVersion: PROMPT_VERSION };
  const key1 = computeIdempotencyKey(baseParams);
  const key2 = computeIdempotencyKey({ ...baseParams });
  const keyDifferentText = computeIdempotencyKey({ ...baseParams, extractedTextHash: hashText("goodbye") });
  const keyDifferentModel = computeIdempotencyKey({ ...baseParams, model: "gemini-3-flash" });
  check("same inputs -> same key", key1 === key2);
  check("different content -> different key", key1 !== keyDifferentText);
  check("different model -> different key", key1 !== keyDifferentModel);
  check("key is a hex string", /^[0-9a-f]{64}$/.test(key1), key1);
  console.log();

  // --- 5. Full AIProvider round-trip via the fake provider ----------------
  console.log("5. buildExtractionRequest -> FakeAIProvider.generateStructured -> rawExtractionOutputSchema");
  console.log("   (proves the provider-abstraction wiring; does NOT exercise persistence — see script header)");
  const fakeProvider = new FakeAIProvider();
  const providerResult = await fakeProvider.generateStructured<unknown>(request);
  check("FakeAIProvider call succeeds", providerResult.ok === true);
  if (providerResult.ok) {
    // FakeAIProvider returns `{}` for generateStructured (see its own
    // docs — it proves plumbing, not realistic output), so validate that
    // the empty-object case is correctly REJECTED (missing "entities"),
    // demonstrating the validation step actually does something rather
    // than rubber-stamping whatever the provider returns.
    const fakeParsed = rawExtractionOutputSchema.safeParse(providerResult.data.data);
    check("empty fake response is correctly rejected by validation (missing 'entities')", fakeParsed.success === false);
  }
  console.log();

  console.log(`${failures === 0 ? "OK" : "FAILED"} — ${failures} check(s) failed.`);
  if (failures > 0) process.exit(1);
}

main().catch((error) => {
  console.error("Verification script crashed:", error);
  process.exit(1);
});
