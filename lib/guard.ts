import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken } from "./token";

export async function adminGuard() {
  const jar = await cookies();
  const ok = await verifyToken(jar.get("fo_session")?.value);
  if (!ok) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  return null;
}
