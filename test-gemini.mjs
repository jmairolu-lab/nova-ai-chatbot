import { GoogleGenAI } from "@google/genai";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

function redactApiKey(value) {
  return apiKey ? String(value).split(apiKey).join("[REDACTED]") : String(value);
}

if (!apiKey) {
  console.error("Gemini test failed: GEMINI_API_KEY is not set.");
  process.exitCode = 1;
} else {
  const ai = new GoogleGenAI({ apiKey });

  try {
    if (process.argv.includes("--list-models")) {
      const availableModels = await ai.models.list({
        config: { pageSize: 100 },
      });

      for await (const availableModel of availableModels) {
        if (
          availableModel.name?.includes("gemini") &&
          availableModel.supportedActions?.includes("generateContent")
        ) {
          console.log(availableModel.name);
        }
      }
    } else {
      const response = await ai.models.generateContent({
        model,
        contents: "Say hi",
      });
      const reply = response.text?.trim();

      if (!reply) {
        throw new Error("Gemini returned an empty response.");
      }

      console.log(`Model: ${model}`);
      console.log(`Reply: ${reply}`);
    }
  } catch (error) {
    console.error("Gemini test failed:");
    console.error(
      JSON.stringify(
        {
          name: error?.name ?? "UnknownError",
          status: error?.status ?? error?.statusCode ?? error?.code ?? "unknown",
          message: redactApiKey(error?.message ?? error),
          stack: error?.stack ? redactApiKey(error.stack) : undefined,
        },
        null,
        2,
      ),
    );
    process.exitCode = 1;
  }
}
