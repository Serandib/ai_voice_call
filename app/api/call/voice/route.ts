import { geminiReady, openVoice, type AiLanguage } from "@/lib/gemini";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { text?: string; language?: string } | null;
  const text = (body?.text || "").trim().slice(0, 700);
  const language: AiLanguage | "both" = body?.language === "si" || body?.language === "both" ? body.language : "en";
  if (!text || !geminiReady()) return new NextResponse(null, { status: 204 });
  const voice = openVoice(text, language);
  if (!voice) return new NextResponse(null, { status: 204 });
  if (voice.kind === "wav") {
    return new NextResponse(new Uint8Array(voice.bytes), {
      headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
    });
  }
  return new NextResponse(voice.stream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "X-Audio-Rate": "24000",
      "Cache-Control": "no-store",
    },
  });
}
