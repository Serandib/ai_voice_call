import { adminGuard } from "@/lib/guard";
import { updateDb } from "@/lib/store";
import type { AppointmentStatus } from "@/lib/types";
import { NextResponse } from "next/server";

const STATUSES: AppointmentStatus[] = ["new", "confirmed", "closed"];

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { status?: AppointmentStatus } | null;
  if (!body?.status || !STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Choose a status." }, { status: 400 });
  }
  let found = false;
  await updateDb((db) => {
    const requestItem = db.requests.find((item) => item.id === id);
    if (!requestItem) return;
    requestItem.status = body.status as AppointmentStatus;
    found = true;
  });
  if (!found) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
