import { adminGuard } from "@/lib/guard";
import { updateDb } from "@/lib/store";
import { parseCompany } from "@/lib/validate";
import { NextResponse } from "next/server";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  let error = "";
  let company;
  await updateDb((db) => {
    const parsed = parseCompany(body, db, id);
    if ("error" in parsed) {
      error = parsed.error;
      return;
    }
    const index = db.companies.findIndex((item) => item.id === id);
    if (index < 0) {
      error = "Company not found.";
      return;
    }
    db.companies[index] = parsed.company;
    company = parsed.company;
  });
  if (!company) return NextResponse.json({ error: error || "Could not save." }, { status: 400 });
  return NextResponse.json({ company });
}

export async function DELETE(_request: Request, context: Context) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await context.params;
  await updateDb((db) => {
    db.companies = db.companies.filter((company) => company.id !== id);
  });
  return NextResponse.json({ ok: true });
}
