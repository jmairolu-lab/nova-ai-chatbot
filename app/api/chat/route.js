import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "@/lib/systemPrompt";

const MAX_MESSAGES = 100;
const MAX_MESSAGE_LENGTH = 20000;

function jsonError(message, status, detail) {
  const body = detail ? { error: message, detail } : { error: message };
  return Response.json(body, { status });
}

function getProviderStatus(error) {
  const status = Number(error?.status ?? error?.statusCode ?? error?.code);
  const details = `${error?.code ?? ""} ${error?.message ?? ""}`;
  if (status === 429 || /429|RESOURCE_EXHAUSTED/i.test(details)) {
    return 429;
  }
  return 500;
}

function getSafeErrorDetails(error, apiKey) {
  const rawMessage =
    typeof error?.message === "string" ? error.message : String(error);
  const message = apiKey
    ? rawMessage.split(apiKey).join("[REDACTED]")
    : rawMessage;
  const status =
    error?.status ?? error?.statusCode ?? error?.code ?? "unknown";

  console.error(
    "[api/chat] Gemini request failed",
    JSON.stringify({
      name: error?.name ?? "UnknownError",
      status,
      message,
    }),
  );

  return message;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError("Please send a valid JSON request.", 400);
  }

  if (!Array.isArray(body?.messages) || body.messages.length === 0) {
    return jsonError("Please include at least one chat message.", 400);
  }
  if (body.messages.length > MAX_MESSAGES) {
    return jsonError("This conversation is too long. Start a new chat to continue.", 400);
  }

  const validMessages = body.messages.every(
    (message) =>
      message &&
      typeof message === "object" &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= MAX_MESSAGE_LENGTH,
  );

  if (!validMessages) {
    return jsonError("Each message must have a role and non-empty text under 20,000 characters.", 400);
  }
  if (body.messages[0].role !== "user") {
    return jsonError("A conversation must start with a user message.", 400);
  }
  if (body.messages.at(-1).role !== "user") {
    return jsonError("The latest message must be from you.", 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  console.info(
    `[api/chat] GEMINI_API_KEY loaded: isSet=${Boolean(apiKey)}, length=${apiKey?.length ?? 0}`,
  );
  if (!apiKey) {
    return jsonError(
      "Gemini is not configured yet. Add GEMINI_API_KEY to your .env.local file and restart the app.",
      500,
    );
  }

  const contents = body.messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  let iterator;
  let firstChunk;

  try {
    const stream = await ai.models.generateContentStream({
      model,
      contents,
      config: { systemInstruction: SYSTEM_PROMPT },
    });
    iterator = stream[Symbol.asyncIterator]();
    // Read one chunk before sending headers so setup and quota errors can be JSON responses.
    firstChunk = await iterator.next();
  } catch (error) {
    const status = getProviderStatus(error);
    const detail = getSafeErrorDetails(error, apiKey);
    const message =
      status === 429
        ? "Nova is receiving too many requests right now. Please wait a moment and retry."
        : "Nova couldn’t connect to Gemini. Please try again in a moment.";
    return jsonError(message, status, detail);
  }

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        let chunk = firstChunk;
        while (!chunk.done) {
          if (typeof chunk.value?.text === "string") {
            controller.enqueue(encoder.encode(chunk.value.text));
          }
          chunk = await iterator.next();
        }
        controller.close();
      } catch (error) {
        getSafeErrorDetails(error, apiKey);
        controller.error(error);
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
