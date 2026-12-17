import { RequestStatus } from "@/components/RequestStatus";
import { formatStamp } from "@/lib/format";
import { getDb } from "@/lib/store";

export default function RequestsPage() {
  const requests = getDb().requests;
  return (
    <main>
      <p className="kicker">Requests</p>
      <h1>Appointments the desk took</h1>
      {requests.length === 0 ? <p className="muted">When a caller confirms a time, the request lands here.</p> : null}
      <table className="table">
        <thead>
          <tr>
            <th>When asked</th>
            <th>Company</th>
            <th>Name</th>
            <th>Service</th>
            <th>Requested time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.id}>
              <td>{formatStamp(request.createdAt)}</td>
              <td>{request.companyName}</td>
              <td>{request.name}</td>
              <td>{request.service}</td>
              <td>{request.when}</td>
              <td>
                <RequestStatus id={request.id} status={request.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
