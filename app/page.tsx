import { languageChoices } from "@/lib/languages";
import { getDb } from "@/lib/store";
import Link from "next/link";

export default function HomePage() {
  const companies = getDb().companies.filter((company) => company.active);

  return (
    <main>
      <header className="topbar">
        <Link href="/" className="brand">
          <span className="mark">F</span>
          <span>
            <strong>Front Office</strong>
            <span>Voice lines</span>
          </span>
        </Link>
        <Link className="btn ghost" href="/admin">
          Admin desk
        </Link>
      </header>
      <section className="hero">
        <div>
          <p className="kicker">Many companies, one desk</p>
          <h1>The front desk that picks up.</h1>
          <p>
            A caller reaches a company line, chooses a language, then asks for what they need. The desk answers from that
            company&apos;s hours, services, and questions, and can take an appointment or pass the call to a person.
          </p>
        </div>
        <div className="sample" aria-label="Example call">
          <p>
            <span className="who">Desk</span>
            Thank you for calling Northline Dental. For English, press 1. සිංහල සඳහා 2 ඔබන්න.
          </p>
          <p>
            <span className="who">Caller</span>
            English. I need a cleaning next Tuesday.
          </p>
          <p>
            <span className="who">Desk</span>
            May I have your name for the request?
          </p>
        </div>
      </section>
      <section className="steps">
        <article className="step">
          <b>1</b>
          Add the company in the admin desk.
        </article>
        <article className="step">
          <b>2</b>
          Choose the languages callers can select.
        </article>
        <article className="step">
          <b>3</b>
          Enter hours, services, and the answers the desk may give.
        </article>
        <article className="step">
          <b>4</b>
          Open the line. The first thing the caller hears is the language choice.
        </article>
      </section>
      <section className="section">
        <h2>Company lines</h2>
        {companies.length === 0 ? <p>No lines are accepting calls. Add one from the admin desk.</p> : null}
        <div className="line-grid">
          {companies.map((company) => (
            <article key={company.id} className="line-card">
              <div className="row">
                <span className="kicker">{company.industry || "Company"}</span>
                <span className="mono">{company.phone}</span>
              </div>
              <h3>{company.name}</h3>
              <p className="muted">{company.address}</p>
              <div className="pills">
                {languageChoices(company.languages).map((language) => (
                  <span key={language.code} className="pill">
                    {language.digit} {language.nativeLabel}
                  </span>
                ))}
              </div>
              <Link className="btn primary" href={`/call/${company.slug}`}>
                Call {company.name}
              </Link>
            </article>
          ))}
        </div>
      </section>
      <p className="footer">BluePeek Front Office. The desk speaks only what each company has written down.</p>
    </main>
  );
}
