import { takeTurn } from "./engine";
import { getLanguage } from "./languages";
import { bestFaq, detectIntent, explicitLanguage, wantsLanguageMenu } from "./match";
import { completeDesk, geminiReady, isAiLanguage, transcribeCaller, type AiLanguage } from "./gemini";
import { phrase } from "./phrases";
import type { CallSession, Company, EngineResult } from "./types";

export type DeskTurn = EngineResult & { audio?: string; engine: "gemini" | "desk" };

function stamp() {
  return new Date().toISOString();
}

function pushLine(session: CallSession, role: "ai" | "caller", text: string) {
  session.transcript.push({
    id: `ln_${session.transcript.length + 1}_${role}`,
    role,
    text,
    at: stamp(),
  });
}

function chips(language: string) {
  const labels = phrase(language).suggestions;
  return [
    { label: labels.hours, value: labels.hours },
    { label: labels.location, value: labels.location },
    { label: labels.services, value: labels.services },
    { label: labels.book, value: labels.book },
    { label: labels.human, value: labels.human },
  ];
}

function companyFacts(company: Company, session: CallSession) {
  let today = "";
  try {
    today = new Intl.DateTimeFormat("en-US", {
      timeZone: company.timezone || "UTC",
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(new Date());
  } catch {
    today = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  }
  return JSON.stringify({
    today,
    name: company.name,
    industry: company.industry,
    phone: company.phone,
    address: company.address,
    timezone: company.timezone,
    about: company.about,
    greeting: company.greeting[session.language || "en"] || company.greeting.en || "",
    hours: company.hours.map((row) => (row.closed ? `${row.day}: closed` : `${row.day}: ${row.open}-${row.close}`)),
    services: company.services.map((service) => ({
      name: service.name[session.language || "en"] || service.name.en || "",
      description: service.description[session.language || "en"] || service.description.en || "",
      price: service.price,
    })),
    answers: company.faqs.map((faq) => ({
      question: faq.question[session.language || "en"] || faq.question.en || "",
      answer: faq.answer[session.language || "en"] || faq.answer.en || "",
    })),
    canBook: company.acceptAppointments,
    transferNumber: company.allowTransfer ? company.transferNumber : "",
    detailsAlreadyCollected: session.draft,
  });
}

async function aiTurn(company: Company, session: CallSession, text: string, language: AiLanguage): Promise<DeskTurn> {
  const reply = await completeDesk({
    language,
    facts: companyFacts(company, session),
    history: session.transcript.map((line) => ({ role: line.role, text: line.text })),
    caller: text,
  });
  pushLine(session, "caller", text);
  pushLine(session, "ai", reply.say);

  const transfer = reply.transfer && company.allowTransfer && Boolean(company.transferNumber);
  const ended = reply.end || transfer;
  if (ended) {
    session.phase = "ended";
    session.endedAt = stamp();
    session.outcome = transfer ? "transferred" : "completed";
  } else {
    session.phase = "conversation";
  }
  session.draft = {};

  return {
    segments: [{ text: reply.say, lang: getLanguage(language).bcp47 }],
    suggestions: ended ? [] : chips(language),
    ended,
    transferNumber: transfer ? company.transferNumber : undefined,
    appointment:
      reply.appointment && company.acceptAppointments
        ? { ...reply.appointment, language }
        : undefined,
    engine: "gemini",
  };
}

function coveredByRecord(company: Company, session: CallSession, text: string) {
  if (session.phase.startsWith("booking")) return true;
  if (session.phase !== "conversation") return false;
  const lang = session.language || "en";
  if (detectIntent(text, lang)) return true;
  return Boolean(bestFaq(text, company, lang));
}

function deskTurn(company: Company, session: CallSession, input: { text?: string; dtmf?: string }): DeskTurn {
  return { ...takeTurn(company, session, input), engine: "desk" };
}

export async function respondToCaller(
  company: Company,
  session: CallSession,
  input: { text?: string; dtmf?: string; audio?: string; mime?: string },
): Promise<DeskTurn> {
  let text = (input.text || "").trim();
  const dtmf = input.dtmf || "";

  if (input.audio && !text && isAiLanguage(session.language) && geminiReady()) {
    try {
      text = await transcribeCaller(input.audio, input.mime || "audio/webm", session.language);
    } catch (error) {
      console.error("Gemini transcription failed.", error instanceof Error ? error.message : "Unknown error");
    }
  }

  const languageControlled = Boolean(text && (wantsLanguageMenu(text) || explicitLanguage(text, company.languages, true)));
  if (!text && !dtmf) return deskTurn(company, session, {});
  if (
    session.phase === "language" ||
    session.phase === "ended" ||
    dtmf ||
    languageControlled ||
    !isAiLanguage(session.language) ||
    !geminiReady() ||
    coveredByRecord(company, session, text)
  ) {
    return deskTurn(company, session, { text, dtmf });
  }

  try {
    return await aiTurn(company, session, text, session.language);
  } catch (error) {
    console.error("Gemini desk failed. Using the saved record.", error instanceof Error ? error.message : "Unknown error");
    return deskTurn(company, session, { text, dtmf });
  }
}
