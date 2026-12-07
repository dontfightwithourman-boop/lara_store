import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, readJson } from "@/lib/api";
import { DEFAULT_MODEL, MODEL_IDS, MODELS, runAgent, type ChatTurn } from "@/lib/ai/agent";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** Configuration and model list for the assistant tab. */
export async function GET() {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  return Response.json(
    {
      configured: Boolean(process.env.FREEMODEL_API_KEY),
      defaultModel: DEFAULT_MODEL,
      models: MODELS,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const guard = await adminGuard();
  if (guard.response) return guard.response;
  if (!isSameOrigin(request)) return fail(403, "forbidden", "Same-origin requests only.");

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_body", "A JSON body is required.");

  const rawMessages = Array.isArray(body.messages) ? body.messages : null;
  if (!rawMessages?.length) return fail(400, "no_messages", "Send at least one message.");

  const messages: ChatTurn[] = [];
  for (const item of rawMessages.slice(-30)) {
    if (!item || typeof item !== "object") continue;
    const turn = item as { role?: unknown; content?: unknown };
    if (turn.role !== "user" && turn.role !== "assistant") continue;
    if (typeof turn.content !== "string" || !turn.content.trim()) continue;
    messages.push({ role: turn.role, content: turn.content.slice(0, 32000) });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return fail(400, "invalid_messages", "The last message must come from the user.");
  }

  const model = typeof body.model === "string" && MODEL_IDS.includes(body.model) ? body.model : DEFAULT_MODEL;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: unknown) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // The browser disconnected; the loop will notice through request.signal.
        }
      };

      try {
        for await (const event of runAgent({ messages, model, signal: request.signal })) {
          send(event);
          if (request.signal.aborted) break;
        }
      } catch (error) {
        if (!request.signal.aborted) {
          send({
            type: "error",
            message: error instanceof Error ? error.message : "ارتباط با سرویس مدل ناموفق بود.",
          });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed.
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
