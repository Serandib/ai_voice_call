import { beginCall, createSession, toPayload } from "@/lib/engine";
import { updateDb } from "@/lib/store";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { slug?: string } | null;
  const slug = body?.slug?.trim();
  if (!slug) return NextResponse.json({ error: "Choose a company line." }, { status: 400 });

  let missing = false;
  const payload = await updateDb((db) => {
    const company = db.companies.find((item) => item.slug === slug);
    if (!company) {
      missing = true;
      return null;
    }
    const session = createSession(company);
    const result = beginCall(company, session);
    db.calls.unshift(session);
    return toPayload(session, result);
  });
  if (missing || !payload) return NextResponse.json({ error: "This line does not exist." }, { status: 404 });
  return NextResponse.json(payload);
}
