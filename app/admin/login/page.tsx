import { LoginForm } from "@/components/LoginForm";

function safeNext(next?: string) {
  if (!next || !next.startsWith("/admin") || next.startsWith("/admin/login")) return "/admin";
  return next;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <main className="login-wrap">
      <LoginForm nextPath={safeNext(next)} />
    </main>
  );
}
