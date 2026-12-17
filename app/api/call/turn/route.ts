import { respondToCaller } from "@/lib/ai-turn";
import { toPayload } from "@/lib/engine";
import { updateDb } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    sessionId?: string;
    text?: string;
    dtmf?: string;
    audio?: string;
    mime?: string;
  } | null;
  if (!body?.sessionId) return NextResponse.json({ error: "The call is no longer on the line." }, { status: 400 });

  let missing = false;
  const payload = await updateDb(async (db) => {
    const session = db.calls.find((item) => item.id === body.sessionId);
    const company = session ? db.companies.find((item) => item.id === session.companyId) : undefined;
    if (!session || !company) {
      missing = true;
      return null;
    }
    const result = await respondToCaller(company, session, {
      text: body.text,
      dtmf: body.dtmf,
      audio: body.audio,
      mime: body.mime,
    });
    const audio = result.audio;
    if (result.appointment) {
      db.requests.unshift({
        id: `req_${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`,
        companyId: company.id,
        companyName: company.name,
        callId: session.id,
        name: result.appointment.name,
        service: result.appointment.service,
        when: result.appointment.when,
        language: result.appointment.language,
        status: "new",
        createdAt: new Date().toISOString(),
      });
    }
    return { ...toPayload(session, result), audio, engine: result.engine };
  });
  if (missing || !payload) return NextResponse.json({ error: "That call has ended." }, { status: 404 });
  return NextResponse.json(payload);
}
