import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce.number().int().positive().default(5000),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Tier 2 — AI provider abstraction (see modules/ai-provider). Only the
  // *selection* is validated here; only "fake" and "gemini" are actually
  // implemented yet — openrouter/ollama are recognized values so this
  // schema doesn't need to change again when they are, but resolving one
  // today throws (see factory.ts). No provider API keys are read here for
  // providers not yet implemented — each provider's own step adds its own.
  AI_PROVIDER: z.enum(["fake", "gemini", "openrouter", "ollama"]).default("fake"),

  // Gemini. Optional at the schema level (most of the app runs fine with
  // AI_PROVIDER=fake and no key at all) — GeminiProvider itself throws a
  // ProviderError{kind:"AUTH"} if this is missing at the moment it's
  // actually selected, rather than this schema requiring it globally.
  GEMINI_API_KEY: z.string().min(1).optional(),
  // Never hard-code a model name at a call site — GeminiProvider reads
  // this. Change models by changing this value, not application code.
  GEMINI_MODEL: z.string().default("gemini-2.5-flash"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("\n❌ Invalid environment configuration\n");

  for (const issue of parsed.error.issues) {
    console.error(`• ${issue.path.join(".")}: ${issue.message}`);
  }

  process.exit(1);
}

export const env = parsed.data;

export default env;