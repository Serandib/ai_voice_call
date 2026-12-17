import { formatStamp, outcomeLabel } from "@/lib/format";
import { getDb } from "@/lib/store";
import Link from "next/link";

export default function OverviewPage() {
  const db = getDb();
  const openRequests = db.requests.filter((request) => request.status === "new").length;

  return (
    <main>
      <p className="kicker">Overview</p>
      <div className="row">
        <h1>The desk</h1>
        <Link className="btn primary" href="/admin/companies/new">
          Add a company
        </Link>
      </div>
      <section className="stat-grid">
        <article className="stat">
          <b>{db.companies.length}</b>
          Companies
        </article>
        <article className="stat">
          <b>{db.calls.length}</b>
          Calls kept
        </article>
        <article className="stat">
          <b>{openRequests}</b>
          New requests
        </article>
      </section>
      <section className="panel">
        <h2>How a call runs</h2>
        <ol>
          <li>The caller opens a company line.</li>
          <li>The desk asks them to select a language.</li>
          <li>English and Sinhala continue with Gemini, using only that company&apos;s saved facts.</li>
          <li>The answer still comes only from that company&apos;s record.</li>
        </ol>
        {process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY ? (
          <p>Gemini is connected for English and Sinhala calls.</p>
        ) : (
          <p className="banner">Add GEMINI_API_KEY to .env.local and restart the app. Until then, English and Sinhala use the saved replies.</p>
        )}
      </section>
      <section className="panel" style={{ marginTop: 14 }}>
        <h2>Recent calls</h2>
        {db.calls.length === 0 ? <p className="muted">No calls yet. Open a line from the public desk.</p> : null}
        <table className="table">
          <tbody>
            {db.calls.slice(0, 6).map((call) => (
              <tr key={call.id}>
                <td>
                  <Link href={`/admin/calls/${call.id}`}>{call.companyName}</Link>
                </td>
                <td>{call.language || "No language yet"}</td>
                <td>{outcomeLabel(call.outcome)}</td>
                <td>{formatStamp(call.startedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
