import { AdminShell } from "@/components/AdminShell";
import { verifyToken } from "@/lib/token";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function DeskLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const ok = await verifyToken(jar.get("fo_session")?.value);
  if (!ok) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
