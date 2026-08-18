import assert from "node:assert/strict";
import test from "node:test";
import { generateGeminiContent } from "../app/gemini-api.ts";

const apiKey = process.env.GEMINI_API_KEY?.trim();
const hasRealApiKey =
  Boolean(apiKey) && apiKey !== "replace_with_your_gemini_api_key";

test(
  "real Gemini API key can generate a small response",
  { skip: hasRealApiKey ? false : "Set a real GEMINI_API_KEY in .env.local" },
  async () => {
    const text = await generateGeminiContent({
      apiKey: apiKey!,
      model: process.env.GEMINI_MODEL || "gemini-3.6-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: "Reply with exactly the word OK." }],
        },
      ],
    });

    assert.ok(text.length > 0, "Gemini should return non-empty text");
    console.log(`Gemini integration response: ${text}`);
  },
);
