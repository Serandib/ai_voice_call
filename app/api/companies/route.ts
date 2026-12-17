import { adminGuard } from "@/lib/guard";
import { getDb, updateDb } from "@/lib/store";
import { parseCompany } from "@/lib/validate";
import { NextResponse } from "next/server";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  return NextResponse.json({ companies: getDb().companies });
}

export async function POST(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const body = await request.json().catch(() => null);
  let error = "";
  let company;
  await updateDb((db) => {
    const parsed = parseCompany(body, db);
    if ("error" in parsed) {
      error = parsed.error;
      return;
    }
    company = parsed.company;
    db.companies.unshift(parsed.company);
  });
  if (!company) return NextResponse.json({ error: error || "Could not add the company." }, { status: 400 });
  return NextResponse.json({ company });
}
