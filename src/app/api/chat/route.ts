import { NextRequest, NextResponse } from "next/server";
import { ChatHistoryTurn, generateChatResponse } from "@/lib/chatbot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());
  return NextResponse.json({
    ok: true,
    engine: hasGemini ? "gemini" : hasOpenAI ? "openai" : "cinebot-smart",
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message = String(body?.message || "").trim();

    if (!message) {
      return NextResponse.json(
        { ok: false, error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > 600) {
      return NextResponse.json(
        { ok: false, error: "Message is too long (max 600 characters)." },
        { status: 400 }
      );
    }

    const history: ChatHistoryTurn[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (h: unknown): h is ChatHistoryTurn =>
              Boolean(h) &&
              typeof h === "object" &&
              ((h as ChatHistoryTurn).role === "user" ||
                (h as ChatHistoryTurn).role === "assistant") &&
              typeof (h as ChatHistoryTurn).content === "string"
          )
          .slice(-10)
      : [];

    const result = await generateChatResponse({
      message,
      city: typeof body?.city === "string" ? body.city : undefined,
      history,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Failed to process chat",
      },
      { status: 500 }
    );
  }
}
