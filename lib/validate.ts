import { LANGUAGES } from "./languages";
import { DAY_ORDER, type Company, type Database, type DayKey } from "./types";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function localized(value: unknown, languages: string[]) {
  const source = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const next: Record<string, string> = {};
  for (const code of languages) {
    const line = text(source[code], 1200);
    if (line) next[code] = line;
  }
  return next;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function parseCompany(body: unknown, db: Database, currentId?: string): { company: Company } | { error: string } {
  const input = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const existing = currentId ? db.companies.find((company) => company.id === currentId) : undefined;
  if (currentId && !existing) return { error: "Company not found." };

  const name = text(input.name, 120);
  if (!name) return { error: "Add the company name." };

  const slug = slugify(text(input.slug, 80) || name);
  if (!SLUG.test(slug)) return { error: "Use a short line name made of letters, numbers, and dashes." };
  if (db.companies.some((company) => company.slug === slug && company.id !== currentId)) {
    return { error: "Another company already uses that line address." };
  }

  const languages = Array.isArray(input.languages)
    ? input.languages
        .filter((code): code is string => typeof code === "string" && LANGUAGES.some((language) => language.code === code))
        .filter((code, index, all) => all.indexOf(code) === index)
        .slice(0, 9)
    : [];
  if (!languages.length) return { error: "Choose at least one language." };

  const hoursInput = Array.isArray(input.hours) ? input.hours : [];
  const hours = DAY_ORDER.map((day) => {
    const row = hoursInput.find((item) => item && typeof item === "object" && (item as { day?: string }).day === day) as
      | { closed?: boolean; open?: string; close?: string }
      | undefined;
    const open = text(row?.open, 5) || "09:00";
    const close = text(row?.close, 5) || "17:00";
    return {
      day: day as DayKey,
      closed: Boolean(row?.closed),
      open: CLOCK.test(open) ? open : "09:00",
      close: CLOCK.test(close) ? close : "17:00",
    };
  });

  const services = (Array.isArray(input.services) ? input.services : [])
    .map((item, index) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return {
        id: text(row.id, 40) || `svc_${index + 1}`,
        name: localized(row.name, languages),
        description: localized(row.description, languages),
        price: text(row.price, 80),
        duration: text(row.duration, 80),
      };
    })
    .filter((service) => Object.values(service.name).some(Boolean))
    .slice(0, 30);

  const faqs = (Array.isArray(input.faqs) ? input.faqs : [])
    .map((item, index) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const keywords = text(Array.isArray(row.keywords) ? row.keywords.join(", ") : row.keywords, 400)
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean)
        .slice(0, 12);
      return {
        id: text(row.id, 40) || `faq_${index + 1}`,
        keywords,
        question: localized(row.question, languages),
        answer: localized(row.answer, languages),
      };
    })
    .filter((faq) => Object.values(faq.answer).some(Boolean) || Object.values(faq.question).some(Boolean))
    .slice(0, 40);

  let timezone = text(input.timezone, 80) || "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date());
  } catch {
    timezone = "UTC";
  }

  const now = new Date().toISOString();
  const company: Company = {
    id: existing?.id || text(input.id, 40) || `co_${crypto.randomUUID().slice(0, 8)}`,
    slug,
    name,
    industry: text(input.industry, 80),
    phone: text(input.phone, 40),
    address: text(input.address, 200),
    timezone,
    active: input.active !== false,
    acceptAppointments: input.acceptAppointments !== false,
    allowTransfer: input.allowTransfer !== false,
    transferNumber: text(input.transferNumber, 40),
    languages,
    greeting: localized(input.greeting, languages),
    about: localized(input.about, languages),
    hours,
    services,
    faqs,
    internalNotes: text(input.internalNotes, 2000),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
  return { company };
}
