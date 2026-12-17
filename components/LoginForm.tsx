"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setPending(false);
    if (!response.ok) {
      setError("That password does not open the desk.");
      return;
    }
    router.push(nextPath);
    router.refresh();
  }

  return (
    <form className="login" onSubmit={onSubmit}>
      <p className="kicker">Desk admin</p>
      <h1>Sign in to add companies.</h1>
      <p className="muted">Each company gets a voice line. You write the hours, services, and answers the desk is allowed to say.</p>
      <label className="field">
        <span>Password</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
        />
      </label>
      {error ? <p className="banner">{error}</p> : null}
      <p className="muted">
        Demo password: <span className="mono">admin123</span>
      </p>
      <button className="btn primary" type="submit" disabled={pending || !password}>
        {pending ? "Checking" : "Enter the desk"}
      </button>
    </form>
  );
}
