"use client";

import { uid } from "@/lib/id";
import { LANGUAGES, TIMEZONES, getLanguage } from "@/lib/languages";
import { applyTemplate } from "@/lib/templates";
import { DAY_ORDER, type Company, type DayKey } from "@/lib/types";
import { slugify } from "@/lib/validate";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DAY_LABEL: Record<DayKey, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export function CompanyForm({ initial, mode }: { initial: Company; mode: "create" | "edit" }) {
  const router = useRouter();
  const [company, setCompany] = useState(initial);
  const [contentLang, setContentLang] = useState(initial.languages[0] || "en");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const activeLang = company.languages.includes(contentLang) ? contentLang : company.languages[0] || "en";

  function patch(partial: Partial<Company>) {
    setCompany((current) => ({ ...current, ...partial }));
    setNotice("");
  }

  async function save() {
    setPending(true);
    setError("");
    const response = await fetch(mode === "create" ? "/api/companies" : `/api/companies/${initial.id}`, {
      method: mode === "create" ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(company),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.error || "Could not save this company.");
      return;
    }
    if (mode === "create") {
      router.push(`/admin/companies/${data.company.id}`);
      router.refresh();
      return;
    }
    setNotice("Saved. The next call uses this record.");
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Remove ${company.name}? Past calls stay in the log.`)) return;
    const response = await fetch(`/api/companies/${initial.id}`, { method: "DELETE" });
    if (response.ok) {
      router.push("/admin/companies");
      router.refresh();
    }
  }

  function moveLanguage(code: string, direction: -1 | 1) {
    const languages = [...company.languages];
    const index = languages.indexOf(code);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= languages.length) return;
    [languages[index], languages[target]] = [languages[target], languages[index]];
    patch({ languages });
  }

  function copyEnglish() {
    if (activeLang === "en") return;
    patch({
      greeting: { ...company.greeting, [activeLang]: company.greeting[activeLang] || company.greeting.en || "" },
      about: { ...company.about, [activeLang]: company.about[activeLang] || company.about.en || "" },
      services: company.services.map((service) => ({
        ...service,
        name: { ...service.name, [activeLang]: service.name[activeLang] || service.name.en || "" },
        description: { ...service.description, [activeLang]: service.description[activeLang] || service.description.en || "" },
      })),
      faqs: company.faqs.map((faq) => ({
        ...faq,
        question: { ...faq.question, [activeLang]: faq.question[activeLang] || faq.question.en || "" },
        answer: { ...faq.answer, [activeLang]: faq.answer[activeLang] || faq.answer.en || "" },
      })),
    });
  }

  const menu = company.languages.map((code, index) => getLanguage(code).menu(String(index + 1))).join(" ");

  return (
    <div>
      {mode === "create" ? (
        <div className="checks" style={{ marginBottom: 16 }}>
          <button className="btn ghost" type="button" onClick={() => patch(applyTemplate("clinic", company))}>
            Start from a clinic
          </button>
          <button className="btn ghost" type="button" onClick={() => patch(applyTemplate("hotel", company))}>
            Start from a hotel
          </button>
        </div>
      ) : null}

      <section className="form-section">
        <p className="kicker">Step 1</p>
        <h2>Company</h2>
        <div className="fields">
          <label className="field">
            <span>Name</span>
            <input
              value={company.name}
              onChange={(event) => {
                const name = event.target.value;
                patch({ name, slug: slugTouched ? company.slug : slugify(name) });
              }}
            />
          </label>
          <label className="field">
            <span>Line address</span>
            <input
              value={company.slug}
              onChange={(event) => {
                setSlugTouched(true);
                patch({ slug: event.target.value });
              }}
            />
          </label>
          <label className="field">
            <span>Industry</span>
            <input value={company.industry} onChange={(event) => patch({ industry: event.target.value })} />
          </label>
          <label className="field">
            <span>Published number</span>
            <input value={company.phone} onChange={(event) => patch({ phone: event.target.value })} />
          </label>
          <label className="field wide">
            <span>Address</span>
            <input value={company.address} onChange={(event) => patch({ address: event.target.value })} />
          </label>
          <label className="field">
            <span>Timezone</span>
            <select value={company.timezone} onChange={(event) => patch({ timezone: event.target.value })}>
              {[...new Set([company.timezone, ...TIMEZONES])].map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Transfer number</span>
            <input value={company.transferNumber} onChange={(event) => patch({ transferNumber: event.target.value })} />
          </label>
          <p className="muted wide">
            Callers open <span className="mono">/call/{company.slug || "your-line"}</span>
            {company.slug ? (
              <>
                {" "}
                <Link href={`/call/${company.slug}`}>Open this line</Link>
              </>
            ) : null}
          </p>
          <div className="checks wide">
            <label className="check">
              <input type="checkbox" checked={company.active} onChange={(event) => patch({ active: event.target.checked })} />
              Line is accepting calls
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={company.acceptAppointments}
                onChange={(event) => patch({ acceptAppointments: event.target.checked })}
              />
              Take appointment requests
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={company.allowTransfer}
                onChange={(event) => patch({ allowTransfer: event.target.checked })}
              />
              Allow transfer to a person
            </label>
          </div>
        </div>
      </section>

      <section className="form-section">
        <p className="kicker">Step 2</p>
        <h2>Languages the caller can choose</h2>
        <p className="muted">The line offers English and Sinhala. The first language speaks the welcome. Key 1 is the first language, key 2 is the second.</p>
        <div className="checks">
          {LANGUAGES.map((language) => {
            const selected = company.languages.includes(language.code);
            return (
              <button
                key={language.code}
                className="btn ghost"
                type="button"
                onClick={() => {
                  if (selected) {
                    if (company.languages.length === 1) return;
                    patch({ languages: company.languages.filter((code) => code !== language.code) });
                  } else if (company.languages.length < 9) {
                    patch({ languages: [...company.languages, language.code] });
                  }
                }}
              >
                {selected ? "On" : "Add"} {language.nativeLabel}
              </button>
            );
          })}
        </div>
        <div className="ordered">
          {company.languages.map((code, index) => {
            const language = getLanguage(code);
            return (
              <div className="row" key={code}>
                <strong>
                  {index + 1}. {language.nativeLabel}
                </strong>
                <span>
                  <button className="btn ghost" type="button" onClick={() => moveLanguage(code, -1)}>
                    Earlier
                  </button>
                  <button className="btn ghost" type="button" onClick={() => moveLanguage(code, 1)}>
                    Later
                  </button>
                </span>
              </div>
            );
          })}
        </div>
        <p className="muted">Callers hear: {menu}</p>
      </section>

      <section className="form-section">
        <p className="kicker">Step 3</p>
        <h2>What the desk should say</h2>
        <div className="checks">
          {company.languages.map((code) => (
            <button
              key={code}
              className={code === activeLang ? "btn primary" : "btn ghost"}
              type="button"
              onClick={() => setContentLang(code)}
            >
              {getLanguage(code).nativeLabel}
            </button>
          ))}
          {activeLang !== "en" ? (
            <button className="btn ghost" type="button" onClick={copyEnglish}>
              Fill blanks from English
            </button>
          ) : null}
        </div>
        <div className="fields" style={{ marginTop: 12 }}>
          <label className="field wide">
            <span>Greeting after the language is chosen</span>
            <textarea
              rows={3}
              value={company.greeting[activeLang] || ""}
              onChange={(event) => patch({ greeting: { ...company.greeting, [activeLang]: event.target.value } })}
            />
          </label>
          <label className="field wide">
            <span>About the company</span>
            <textarea
              rows={3}
              value={company.about[activeLang] || ""}
              onChange={(event) => patch({ about: { ...company.about, [activeLang]: event.target.value } })}
            />
          </label>
          {!company.greeting[activeLang] && company.greeting.en ? (
            <p className="banner wide">This greeting is empty. Callers hear the English greeting.</p>
          ) : null}
        </div>
      </section>

      <section className="form-section">
        <p className="kicker">Step 4</p>
        <h2>Hours</h2>
        <table className="hours-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Closed</th>
              <th>Open</th>
              <th>Close</th>
            </tr>
          </thead>
          <tbody>
            {DAY_ORDER.map((day) => {
              const row = company.hours.find((item) => item.day === day);
              return (
                <tr key={day}>
                  <td>{DAY_LABEL[day]}</td>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`${DAY_LABEL[day]} closed`}
                      checked={Boolean(row?.closed)}
                      onChange={(event) =>
                        patch({
                          hours: company.hours.map((item) => (item.day === day ? { ...item, closed: event.target.checked } : item)),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      value={row?.open || "09:00"}
                      disabled={row?.closed}
                      onChange={(event) =>
                        patch({
                          hours: company.hours.map((item) => (item.day === day ? { ...item, open: event.target.value } : item)),
                        })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="time"
                      value={row?.close || "17:00"}
                      disabled={row?.closed}
                      onChange={(event) =>
                        patch({
                          hours: company.hours.map((item) => (item.day === day ? { ...item, close: event.target.value } : item)),
                        })
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="muted">Use 00:00 to 23:59 on every day for a desk that never closes.</p>
      </section>

      <section className="form-section">
        <p className="kicker">Step 5</p>
        <h2>Services</h2>
        {company.services.map((service) => (
          <article key={service.id} className="service-card">
            <div className="fields">
              <label className="field">
                <span>Name ({getLanguage(activeLang).nativeLabel})</span>
                <input
                  value={service.name[activeLang] || ""}
                  onChange={(event) =>
                    patch({
                      services: company.services.map((item) =>
                        item.id === service.id ? { ...item, name: { ...item.name, [activeLang]: event.target.value } } : item,
                      ),
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Fee</span>
                <input
                  value={service.price}
                  onChange={(event) =>
                    patch({
                      services: company.services.map((item) => (item.id === service.id ? { ...item, price: event.target.value } : item)),
                    })
                  }
                />
              </label>
              <label className="field wide">
                <span>Description</span>
                <textarea
                  rows={2}
                  value={service.description[activeLang] || ""}
                  onChange={(event) =>
                    patch({
                      services: company.services.map((item) =>
                        item.id === service.id
                          ? { ...item, description: { ...item.description, [activeLang]: event.target.value } }
                          : item,
                      ),
                    })
                  }
                />
              </label>
              <label className="field">
                <span>Duration</span>
                <input
                  value={service.duration}
                  onChange={(event) =>
                    patch({
                      services: company.services.map((item) =>
                        item.id === service.id ? { ...item, duration: event.target.value } : item,
                      ),
                    })
                  }
                />
              </label>
              <button
                className="btn danger"
                type="button"
                onClick={() => patch({ services: company.services.filter((item) => item.id !== service.id) })}
              >
                Remove service
              </button>
            </div>
          </article>
        ))}
        <button
          className="btn ghost"
          type="button"
          onClick={() =>
            patch({
              services: [
                ...company.services,
                { id: uid("svc"), name: {}, description: {}, price: "", duration: "" },
              ],
            })
          }
        >
          Add a service
        </button>
      </section>

      <section className="form-section">
        <p className="kicker">Step 6</p>
        <h2>Questions the desk can answer</h2>
        <p className="muted">Write the words a caller might say, then the answer. The desk will not invent an answer that is not here.</p>
        {company.faqs.map((faq) => (
          <article key={faq.id} className="faq-card">
            <div className="fields">
              <label className="field wide">
                <span>Caller words, separated by commas</span>
                <input
                  value={faq.keywords.join(", ")}
                  onChange={(event) =>
                    patch({
                      faqs: company.faqs.map((item) =>
                        item.id === faq.id
                          ? { ...item, keywords: event.target.value.split(",").map((word) => word.trim()) }
                          : item,
                      ),
                    })
                  }
                />
              </label>
              <label className="field wide">
                <span>Question</span>
                <input
                  value={faq.question[activeLang] || ""}
                  onChange={(event) =>
                    patch({
                      faqs: company.faqs.map((item) =>
                        item.id === faq.id ? { ...item, question: { ...item.question, [activeLang]: event.target.value } } : item,
                      ),
                    })
                  }
                />
              </label>
              <label className="field wide">
                <span>Answer</span>
                <textarea
                  rows={3}
                  value={faq.answer[activeLang] || ""}
                  onChange={(event) =>
                    patch({
                      faqs: company.faqs.map((item) =>
                        item.id === faq.id ? { ...item, answer: { ...item.answer, [activeLang]: event.target.value } } : item,
                      ),
                    })
                  }
                />
              </label>
              <button
                className="btn danger"
                type="button"
                onClick={() => patch({ faqs: company.faqs.filter((item) => item.id !== faq.id) })}
              >
                Remove question
              </button>
            </div>
          </article>
        ))}
        <button
          className="btn ghost"
          type="button"
          onClick={() =>
            patch({
              faqs: [...company.faqs, { id: uid("faq"), keywords: [], question: {}, answer: {} }],
            })
          }
        >
          Add a question
        </button>
      </section>

      <section className="form-section">
        <p className="kicker">Step 7</p>
        <h2>Notes for your team</h2>
        <label className="field">
          <span>Internal notes. Callers never hear this.</span>
          <textarea rows={3} value={company.internalNotes} onChange={(event) => patch({ internalNotes: event.target.value })} />
        </label>
      </section>

      <div className="savebar">
        <span>{error || notice || "The voice line reads only this record."}</span>
        <span>
          {mode === "edit" ? (
            <button className="btn danger" type="button" onClick={remove}>
              Remove
            </button>
          ) : null}{" "}
          <button className="btn copper" type="button" onClick={save} disabled={pending}>
            {pending ? "Saving" : "Save company"}
          </button>
        </span>
      </div>
    </div>
  );
}
