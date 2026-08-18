export type GeminiContent = {
  role: "user" | "model";
  parts: Array<{ text: string }>;
};

type GeminiRequestOptions = {
  apiKey: string;
  contents: GeminiContent[];
  model?: string;
  fetchImpl?: typeof fetch;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
};

const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

export async function generateGeminiContent({
  apiKey,
  contents,
  model = "gemini-3.6-flash",
  fetchImpl = fetch,
}: GeminiRequestOptions): Promise<string> {
  if (!apiKey.trim()) throw new Error("GEMINI_API_KEY is not configured");
  if (contents.length === 0) throw new Error("At least one message is required");

  const response = await fetchImpl(
    `${GEMINI_API_BASE}/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({ contents }),
    },
  );
  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    throw new Error(
      data.error?.message || `Gemini request failed (${response.status})`,
    );
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) throw new Error("Gemini returned no text");
  return text;
}
