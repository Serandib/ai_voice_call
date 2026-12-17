import { beginCall, createSession } from "@/lib/engine";
import { geminiReady, openVoice, voiceForSegments } from "@/lib/gemini";
import { getDb } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  if (!geminiReady()) return NextResponse.json({ ready: false });
  const body = (await request.json().catch(() => null)) as { slug?: string } | null;
  const slug = body?.slug?.trim();
  if (!slug) return NextResponse.json({ ready: false });
  const company = getDb().companies.find((item) => item.slug === slug);
  if (!company) return NextResponse.json({ ready: false });
  const spoken = voiceForSegments(beginCall(company, createSession(company)).segments);
  if (!spoken) return NextResponse.json({ ready: false });
  const voice = openVoice(spoken.text, spoken.language);
  return NextResponse.json({ ready: voice?.kind === "wav" });
}
