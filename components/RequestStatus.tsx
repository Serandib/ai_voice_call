"use client";

import { useRouter } from "next/navigation";

export function RequestStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();

  async function onChange(next: string) {
    await fetch(`/api/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    router.refresh();
  }

  return (
    <select aria-label="Request status" value={status} onChange={(event) => onChange(event.target.value)}>
      <option value="new">New</option>
      <option value="confirmed">Confirmed</option>
      <option value="closed">Closed</option>
    </select>
  );
}
