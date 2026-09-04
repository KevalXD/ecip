/**
 * Manual verification for Tier 2 Step 3 (GeminiProvider). Not part of the
 * application and not a permanent test suite (this repo has no test
 * framework yet — same situation as scripts/verify-ai-provider.ts).
 *
 * Everything below except the final, clearly-gated section runs against
 * an INJECTED FAKE CLIENT (see GeminiProviderOptions.client) — it never
 * touches the network and never needs a real GEMINI_API_KEY. This is
 * deliberate: it lets us verify request-shaping, response-mapping, and
 * error-mapping logic — the actual code that would run against a real
 * Gemini response — without spending free-tier quota or requiring
 * credentials that aren't available in every environment this runs in.
 *
 * Run with:
 *   DATABASE_URL=postgresql://unused npx tsx scripts/verify-gemini-provider.ts
 *
 * DATABASE_URL is required only because config/env.ts validates the
 * whole environment eagerly on import — this script never touches
 * Prisma/the database.
 *
 * If GEMINI_API_KEY IS set when this runs, one additional real call is
 * attempted at the end (see "LIVE CALL" section) — a single short
 * generateText request, not generateStructured, to keep it to exactly
 * one network call. If it is not set, that section prints that live
 * generation was not tested and why, rather than fabricating a result.
 */
import { GeminiProvider } from "../src/modules/ai-provider/providers/gemini.provider.js";
import { mapGeminiError } from "../src/modules/ai-provider/providers/gemini.errors.js";
import type { GeminiClientLike } from "../src/modules/ai-provider/providers/gemini.client.js";
import env from "../src/config/env.js";

let failures = 0;

function check(label: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failures++;
    console.log(`  ✗ ${label}`, detail !== undefined ? JSON.stringify(detail) : "");
  }
}

function fakeClient(impl: GeminiClientLike["generateContent"]): GeminiClientLike {
  return { generateContent: impl };
}

async function main() {
  console.log(`Backend AI_PROVIDER=${env.AI_PROVIDER}, GEMINI_MODEL=${env.GEMINI_MODEL}`);
  console.log(`GEMINI_API_KEY present in this environment: ${env.GEMINI_API_KEY ? "yes" : "no"}\n`);

  // --- 1. Configuration validation: missing API key -----------------------
  console.log("1. Construction without an API key (AUTH failure expected)");
  try {
    // Explicitly pass an empty apiKey so this doesn't depend on whether
    // GEMINI_API_KEY happens to be set in the real environment.
    new GeminiProvider({ apiKey: "" });
    check("throws when apiKey is empty", false);
  } catch (error) {
    const err = error as { kind?: string; provider?: string };
    check("throws ProviderError", (error as Error).name === "ProviderError");
    check("kind === AUTH", err.kind === "AUTH", err.kind);
    check("provider === gemini", err.provider === "gemini", err.provider);
    check("message never contains an API key value", !(error as Error).message.includes("AIza"));
  }
  console.log();

  // --- 2. Construction succeeds with a key + injected fake client --------
  console.log("2. Construction with an explicit key + injected fake client");
  const echoClient = fakeClient(async (params) => ({
    text: `echo:${params.contents.map((c) => c.parts.map((p) => p.text).join(" ")).join(" ")}`,
  }));
  const provider = new GeminiProvider({ apiKey: "test-key-not-real", model: "gemini-2.5-flash", client: echoClient });
  check("provider.id === 'gemini'", provider.id === "gemini", provider.id);
  console.log();

  // --- 3. generateText happy path -----------------------------------------
  console.log("3. generateText (via injected client)");
  const textResult = await provider.generateText({
    messages: [
      { role: "system", content: "You are a test harness." },
      { role: "user", content: "hello world" },
    ],
  });
  check("ok === true", textResult.ok === true, textResult);
  if (textResult.ok) {
    check("data.text contains echoed content", textResult.data.text.includes("hello world"), textResult.data);
    check("meta.provider === gemini", textResult.meta.provider === "gemini");
    check("meta.model === gemini-2.5-flash", textResult.meta.model === "gemini-2.5-flash", textResult.meta.model);
  }
  console.log();

  // --- 4. generateStructured happy path -----------------------------------
  console.log("4. generateStructured, valid JSON (via injected client)");
  const validJsonClient = fakeClient(async () => ({ text: '{"foo":"bar"}' }));
  const structuredProvider = new GeminiProvider({ apiKey: "test-key-not-real", client: validJsonClient });
  interface DummyShape {
    foo: string;
  }
  const structuredResult = await structuredProvider.generateStructured<DummyShape>({
    messages: [{ role: "user", content: "irrelevant for the fake client" }],
    responseSchema: { type: "object", properties: { foo: { type: "string" } }, required: ["foo"] },
  });
  check("ok === true", structuredResult.ok === true, structuredResult);
  if (structuredResult.ok) {
    check("data.data.foo === 'bar'", structuredResult.data.data.foo === "bar", structuredResult.data);
  }
  console.log();

  // --- 5. generateStructured malformed output -----------------------------
  console.log("5. generateStructured, malformed JSON (via injected client)");
  const malformedClient = fakeClient(async () => ({ text: "this is not json {" }));
  const malformedProvider = new GeminiProvider({ apiKey: "test-key-not-real", client: malformedClient });
  const malformedResult = await malformedProvider.generateStructured<DummyShape>({
    messages: [{ role: "user", content: "irrelevant" }],
    responseSchema: { type: "object" },
  });
  check("ok === false", malformedResult.ok === false, malformedResult);
  if (!malformedResult.ok) {
    check("kind === INVALID_RESPONSE", malformedResult.error.kind === "INVALID_RESPONSE", malformedResult.error.kind);
  }
  console.log();

  // --- 6. Provider/API failure handling — error mapping for common cases -
  console.log("6. Error mapping (mapGeminiError, fabricated error shapes — no network)");
  const cases: Array<{ label: string; error: unknown; expectedKind: string }> = [
    { label: "401 -> AUTH", error: { status: 401, message: "invalid api key" }, expectedKind: "AUTH" },
    { label: "403 -> AUTH", error: { status: 403, message: "permission denied" }, expectedKind: "AUTH" },
    { label: "429 -> RATE_LIMITED", error: { status: 429, message: "quota exceeded" }, expectedKind: "RATE_LIMITED" },
    { label: "500 -> UNAVAILABLE", error: { status: 500, message: "internal error" }, expectedKind: "UNAVAILABLE" },
    { label: "503 -> UNAVAILABLE", error: { status: 503, message: "overloaded" }, expectedKind: "UNAVAILABLE" },
    { label: "unrecognized status -> UNKNOWN", error: { status: 418, message: "teapot" }, expectedKind: "UNKNOWN" },
    {
      label: "AbortError -> TIMEOUT",
      error: Object.assign(new Error("aborted"), { name: "AbortError" }),
      expectedKind: "TIMEOUT",
    },
    { label: "totally unrecognized shape -> UNKNOWN", error: "a plain string error", expectedKind: "UNKNOWN" },
  ];
  for (const { label, error, expectedKind } of cases) {
    const mapped = mapGeminiError(error);
    check(label, mapped.kind === expectedKind, mapped.kind);
  }
  console.log();

  // --- 7. Provider/API failure surfaces through generateText/generateStructured ---
  console.log("7. A thrown client error surfaces as ok:false with the mapped kind");
  const throwingClient = fakeClient(async () => {
    throw { status: 429, message: "rate limited" };
  });
  const throwingProvider = new GeminiProvider({ apiKey: "test-key-not-real", client: throwingClient });
  const throwingResult = await throwingProvider.generateText({ messages: [{ role: "user", content: "hi" }] });
  check("ok === false", throwingResult.ok === false, throwingResult);
  if (!throwingResult.ok) {
    check("kind === RATE_LIMITED", throwingResult.error.kind === "RATE_LIMITED", throwingResult.error.kind);
  }
  console.log();

  // --- 8. Interface compatibility ------------------------------------------
  console.log("8. Interface compatibility");
  check(
    "GeminiProvider exposes exactly the AIProvider surface (id, generateText, generateStructured)",
    typeof provider.id === "string" &&
      typeof provider.generateText === "function" &&
      typeof provider.generateStructured === "function"
  );
  console.log();

  // --- LIVE CALL (gated — only if a real key is present in this env) ------
  console.log("LIVE CALL (real Gemini API, gated on GEMINI_API_KEY being set)");
  if (!env.GEMINI_API_KEY) {
    console.log("  SKIPPED — no GEMINI_API_KEY set in this environment. Live generation was not tested.");
    console.log("  (Everything above tested request-shaping/response-mapping/error-mapping via an injected");
    console.log("   fake client — real network behavior is unverified until this is run with a real key.)");
  } else {
    console.log("  GEMINI_API_KEY is set — attempting exactly ONE short generateText call...");
    const liveProvider = new GeminiProvider();
    const liveResult = await liveProvider.generateText({
      messages: [{ role: "user", content: "Reply with exactly the word: OK" }],
      maxOutputTokens: 10,
    });
    if (liveResult.ok) {
      console.log(`  ✓ Live call succeeded. model=${liveResult.meta.model} latencyMs=${liveResult.meta.latencyMs.toFixed(0)}`);
      console.log(`  Response text: ${JSON.stringify(liveResult.data.text)}`);
    } else {
      failures++;
      console.log(`  ✗ Live call failed: kind=${liveResult.error.kind} message=${liveResult.error.message}`);
    }
  }

  console.log(`\n${failures === 0 ? "OK" : "FAILED"} — ${failures} check(s) failed.`);
  if (failures > 0) process.exit(1);
}

main().catch((error) => {
  console.error("Verification script crashed:", error);
  process.exit(1);
});
