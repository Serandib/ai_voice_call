import { formatDuration, formatStamp, outcomeLabel } from "@/lib/format";
import { getDb } from "@/lib/store";
import Link from "next/link";

export default function CallsPage() {
  const calls = getDb().calls;
  return (
    <main>
      <p className="kicker">Calls</p>
      <h1>What callers asked</h1>
      {calls.length === 0 ? <p className="muted">Calls appear here after someone opens a line.</p> : null}
      <table className="table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Language</th>
            <th>Outcome</th>
            <th>Length</th>
            <th>Started</th>
          </tr>
        </thead>
        <tbody>
          {calls.map((call) => (
            <tr key={call.id}>
              <td>
                <Link href={`/admin/calls/${call.id}`}>{call.companyName}</Link>
              </td>
              <td>{call.language || "—"}</td>
              <td>{outcomeLabel(call.outcome)}</td>
              <td>{formatDuration(call.startedAt, call.endedAt)}</td>
              <td>{formatStamp(call.startedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
