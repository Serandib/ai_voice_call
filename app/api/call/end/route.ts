import { endSession } from "@/lib/engine";
import { updateDb } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { sessionId?: string } | null;
  if (!body?.sessionId) return NextResponse.json({ ok: true });
  await updateDb((db) => {
    const session = db.calls.find((item) => item.id === body.sessionId);
    if (session) endSession(session);
  });
  return NextResponse.json({ ok: true });
}
