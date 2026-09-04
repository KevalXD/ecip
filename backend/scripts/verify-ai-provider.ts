/**
 * Manual verification for the Tier 2 Step 2 AI provider abstraction.
 * Not part of the application (never imported by app.ts/server.ts) and
 * not a permanent test suite — this repo has no test framework yet.
 * Run with:
 *
 *   AI_PROVIDER=fake     DATABASE_URL=postgresql://unused npx tsx scripts/verify-ai-provider.ts
 *   AI_PROVIDER=gemini   DATABASE_URL=postgresql://unused npx tsx scripts/verify-ai-provider.ts
 *
 * DATABASE_URL is required only because config/env.ts validates the
 * whole environment eagerly on import — this script never touches
 * Prisma/the database.
 */
import { getAIProvider } from "../src/modules/ai-provider/index.js";
import { isProviderError } from "../src/modules/ai-provider/errors.js";
import env from "../src/config/env.js";

async function main() {
  console.log(`AI_PROVIDER=${env.AI_PROVIDER}`);

  let provider;
  try {
    provider = getAIProvider();
  } catch (error) {
    if (isProviderError(error)) {
      console.log(`getAIProvider() threw ProviderError as expected for an unbuilt provider:`);
      console.log(`  kind=${error.kind} provider=${error.provider} message="${error.message}"`);
      return;
    }
    throw error;
  }

  console.log(`Resolved provider.id = "${provider.id}"`);

  const textResult = await provider.generateText({
    messages: [
      { role: "system", content: "You are a test harness." },
      { role: "user", content: "hello world" },
    ],
  });
  console.log("generateText ->", JSON.stringify(textResult));
  if (!textResult.ok) throw new Error("Expected generateText to succeed with the fake provider");

  interface DummyShape {
    foo: string;
  }
  const structuredResult = await provider.generateStructured<DummyShape>({
    messages: [{ role: "user", content: "irrelevant for the fake provider" }],
    responseSchema: { type: "object", properties: { foo: { type: "string" } }, required: ["foo"] },
  });
  console.log("generateStructured ->", JSON.stringify(structuredResult));
  if (!structuredResult.ok) throw new Error("Expected generateStructured to succeed with the fake provider");

  console.log("\nOK — abstraction round-trips correctly for AI_PROVIDER=fake.");
}

main().catch((error) => {
  console.error("Verification script failed:", error);
  process.exit(1);
});
