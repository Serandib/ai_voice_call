import { languageChoices } from "@/lib/languages";
import { getDb } from "@/lib/store";
import Link from "next/link";

export default function CompaniesPage() {
  const companies = getDb().companies;
  return (
    <main>
      <div className="row">
        <div>
          <p className="kicker">Companies</p>
          <h1>Lines you answer for</h1>
        </div>
        <Link className="btn primary" href="/admin/companies/new">
          Add a company
        </Link>
      </div>
      <div className="line-grid" style={{ marginTop: 18 }}>
        {companies.map((company) => (
          <article key={company.id} className="line-card">
            <div className="row">
              <span className="kicker">{company.active ? "Accepting calls" : "Paused"}</span>
              <span className="mono">{company.phone}</span>
            </div>
            <h3>{company.name}</h3>
            <div className="pills">
              {languageChoices(company.languages).map((language) => (
                <span className="pill" key={language.code}>
                  {language.nativeLabel}
                </span>
              ))}
            </div>
            <div className="row">
              <Link className="btn ghost" href={`/admin/companies/${company.id}`}>
                Edit information
              </Link>
              <Link className="btn primary" href={`/call/${company.slug}`}>
                Open line
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
