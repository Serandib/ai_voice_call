import { formatStamp, outcomeLabel } from "@/lib/format";
import { getDb } from "@/lib/store";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function CallDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const call = getDb().calls.find((item) => item.id === id);
  if (!call) notFound();
  return (
    <main>
      <p className="kicker">{outcomeLabel(call.outcome)}</p>
      <h1>{call.companyName}</h1>
      <p className="muted">
        {formatStamp(call.startedAt)} · {call.language || "Language not chosen"}
      </p>
      <div className="transcript-pane" style={{ color: "inherit" }}>
        {call.transcript.map((line) => (
          <article key={line.id} className="bubble ai" style={{ background: line.role === "caller" ? "#1c5c45" : "#24302b", color: "#f6efe2" }}>
            <small>{line.role === "ai" ? "Desk" : "Caller"}</small>
            {line.text}
          </article>
        ))}
      </div>
      <p>
        <Link href="/admin/calls">All calls</Link>
      </p>
    </main>
  );
}
