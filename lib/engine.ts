import { getLanguage, languageChoices } from "./languages";
import {
  bestFaq,
  matchingFaqs,
  cleanName,
  detectIntent,
  explicitLanguage,
  isCancelBooking,
  isNo,
  isRepeat,
  isYes,
  normalize,
  pickText,
  wantsLanguageMenu,
  type Intent,
} from "./match";
import { phrase } from "./phrases";
import type { CallPayload, CallSession, Company, EngineResult, SaySegment, Service, Suggestion } from "./types";

function seg(lang: string, text: string): SaySegment {
  return { text, lang: getLanguage(lang).bcp47 };
}

function now() {
  return new Date().toISOString();
}

function pushLine(session: CallSession, role: "ai" | "caller", text: string) {
  if (!text.trim()) return;
  session.transcript.push({
    id: `ln_${session.transcript.length + 1}_${role}`,
    role,
    text: text.trim(),
    at: now(),
  });
}

function suggestionsFor(company: Company, session: CallSession): Suggestion[] {
  if (session.phase === "language" || !session.language) {
    return languageChoices(company.languages).map((language) => ({
      label: `${language.digit}  ${language.nativeLabel}`,
      value: language.nativeLabel,
    }));
  }
  const labels = phrase(session.language).suggestions;
  return [
    { label: labels.hours, value: labels.hours },
    { label: labels.location, value: labels.location },
    { label: labels.services, value: labels.services },
    { label: labels.book, value: labels.book },
    { label: labels.human, value: labels.human },
  ];
}

function finish(
  session: CallSession,
  company: Company,
  segments: SaySegment[],
  extra: Partial<EngineResult> = {},
): EngineResult {
  pushLine(session, "ai", segments.map((item) => item.text).join(" "));
  if (extra.ended) {
    session.phase = "ended";
    session.endedAt = now();
    session.outcome = extra.transferNumber ? "transferred" : "completed";
  }
  return {
    segments,
    suggestions: extra.ended ? [] : suggestionsFor(company, session),
    ended: Boolean(extra.ended),
    transferNumber: extra.transferNumber,
    appointment: extra.appointment,
  };
}

function menuSegments(company: Company): SaySegment[] {
  return languageChoices(company.languages).map((language) => ({
    text: getLanguage(language.code).menu(language.digit),
    lang: language.bcp47,
  }));
}

function greetingSegments(company: Company, lang: string): SaySegment[] {
  const spoken = phrase(lang);
  const greeting = pickText(company.greeting, lang);
  const text = [spoken.confirmed, greeting, spoken.howCanIHelp].filter(Boolean).join(" ");
  return [seg(lang, text)];
}

function safeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date());
    return timeZone;
  } catch {
    return "UTC";
  }
}

const DAY_INDEX = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };

function dayLabel(day: keyof typeof DAY_INDEX, lang: string) {
  const date = new Date(Date.UTC(2024, 0, 1 + DAY_INDEX[day]));
  return new Intl.DateTimeFormat(getLanguage(lang).bcp47, {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);
}

function todayKey(timeZone: string): keyof typeof DAY_INDEX {
  const short = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(new Date());
  const map: Record<string, keyof typeof DAY_INDEX> = {
    Mon: "mon",
    Tue: "tue",
    Wed: "wed",
    Thu: "thu",
    Fri: "fri",
    Sat: "sat",
    Sun: "sun",
  };
  return map[short] ?? "mon";
}

function formatClock(hhmm: string, lang: string) {
  const [hour, minute] = hhmm.split(":").map(Number);
  const date = new Date(Date.UTC(2024, 0, 1, hour || 0, minute || 0));
  return new Intl.DateTimeFormat(getLanguage(lang).bcp47, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date);
}

function isAllDay(row: Company["hours"][number]) {
  return !row.closed && row.open === "00:00" && (row.close === "23:59" || row.close === "24:00");
}

function describeHours(company: Company, lang: string) {
  const spoken = phrase(lang);
  if (company.hours.length > 0 && company.hours.every(isAllDay)) return spoken.openAllWeek;
  const today = todayKey(safeZone(company.timezone));
  const row = company.hours.find((item) => item.day === today);
  const todayName = dayLabel(today, lang);
  const todaySentence =
    !row || row.closed
      ? spoken.closedToday(todayName)
      : spoken.openToday(todayName, formatClock(row.open, lang), formatClock(row.close, lang));
  const week = company.hours
    .map((item) => {
      const name = dayLabel(item.day, lang);
      if (item.closed) return spoken.closedDay(name);
      return spoken.openDay(name, formatClock(item.open, lang), formatClock(item.close, lang));
    })
    .join(" ");
  return `${todaySentence} ${spoken.hoursLead} ${week}`;
}

function serviceNames(company: Company, lang: string) {
  return company.services.map((service) => pickText(service.name, lang)).filter(Boolean);
}

function matchServices(text: string, company: Company, lang: string) {
  const normalized = normalize(text);
  return company.services.filter((service) => {
    const name = normalize(pickText(service.name, lang));
    if (!name) return false;
    if (normalized.includes(name)) return true;
    return name
      .split(/\s+/)
      .filter((token) => token.length > 3)
      .some((token) => normalized.includes(token));
  });
}

function faqIsSpecific(faq: { keywords: string[] }, text: string) {
  const normalized = normalize(text);
  return faq.keywords.some((keyword) => {
    const token = normalize(keyword);
    return token.length >= 4 && normalized.includes(token);
  });
}

function describeService(service: Service, lang: string) {
  return phrase(lang).serviceDetail(
    pickText(service.name, lang),
    service.price,
    service.duration,
    pickText(service.description, lang),
  );
}

function answerIntent(company: Company, lang: string, intent: Intent, text: string): string {
  const spoken = phrase(lang);
  if (intent === "goodbye") return spoken.goodbye;
  if (intent === "human") {
    if (!company.allowTransfer || !company.transferNumber) return spoken.noTransfer;
    return spoken.transfer(company.transferNumber);
  }
  if (intent === "languages") {
    const list = languageChoices(company.languages)
      .map((language) => language.nativeLabel)
      .join(", ");
    return spoken.languagesAre(list);
  }
  if (intent === "hours") return describeHours(company, lang);
  if (intent === "location") {
    return company.address ? spoken.addressLead(company.address) : spoken.noAddress;
  }
  if (intent === "about") {
    return pickText(company.about, lang) || spoken.reached(company.name);
  }
  if (intent === "services") {
    const matches = matchServices(text, company, lang);
    if (matches.length === 1) return describeService(matches[0], lang);
    const names = serviceNames(company, lang);
    if (!names.length) return spoken.noServices;
    const details = company.services.map((service) => describeService(service, lang)).join(" ");
    return `${spoken.servicesLead} ${details}`;
  }
  return spoken.fallback;
}

function slotPrompt(company: Company, session: CallSession) {
  const lang = session.language || company.languages[0] || "en";
  const spoken = phrase(lang);
  if (session.phase === "booking_name") return spoken.askName;
  if (session.phase === "booking_service") return spoken.askService(serviceNames(company, lang).join(", "));
  if (session.phase === "booking_when") return spoken.askWhen;
  if (session.phase === "booking_confirm" && session.draft.name && session.draft.service && session.draft.when) {
    return spoken.confirmAsk(session.draft.name, session.draft.service, session.draft.when);
  }
  return spoken.howCanIHelp;
}

function sideQuestion(company: Company, session: CallSession, text: string): SaySegment[] | null {
  const lang = session.language || "en";
  const faq = bestFaq(text, company, lang);
  const intent = detectIntent(text, lang);
  const specific = Boolean(faq && faqIsSpecific(faq, text));
  if (intent === "goodbye" || intent === "human" || (intent === "book" && !specific)) return null;
  let answer = "";
  if (faq && (specific || !intent || intent === "about")) answer = pickText(faq.answer, lang);
  else if (intent) answer = answerIntent(company, lang, intent, text);
  else if (faq) answer = pickText(faq.answer, lang);
  if (!answer) return null;
  return [seg(lang, answer), seg(lang, slotPrompt(company, session))];
}

function transferResult(company: Company, session: CallSession): EngineResult {
  const lang = session.language || company.languages[0] || "en";
  const spoken = phrase(lang);
  if (!company.allowTransfer || !company.transferNumber) {
    return finish(session, company, [seg(lang, spoken.noTransfer)]);
  }
  return finish(session, company, [seg(lang, spoken.transfer(company.transferNumber))], {
    ended: true,
    transferNumber: company.transferNumber,
  });
}

function startBooking(company: Company, session: CallSession, text: string): EngineResult {
  const lang = session.language || "en";
  const spoken = phrase(lang);
  if (!company.acceptAppointments) {
    return finish(session, company, [seg(lang, spoken.noBooking)]);
  }
  const matches = matchServices(text, company, lang);
  session.draft = matches.length === 1 ? { service: pickText(matches[0].name, lang) } : {};
  session.phase = "booking_name";
  return finish(session, company, [seg(lang, spoken.askName)]);
}

function handleBooking(company: Company, session: CallSession, text: string): EngineResult {
  const lang = session.language || "en";
  const spoken = phrase(lang);
  if (isCancelBooking(text)) {
    session.phase = "conversation";
    session.draft = {};
    return finish(session, company, [seg(lang, spoken.cancelBooking)]);
  }
  if (detectIntent(text, lang) === "goodbye") {
    return finish(session, company, [seg(lang, spoken.goodbye)], { ended: true });
  }
  if (detectIntent(text, lang) === "human") return transferResult(company, session);

  if (session.phase === "booking_confirm") {
    if (isYes(text) && session.draft.name && session.draft.service && session.draft.when) {
      const appointment = {
        name: session.draft.name,
        service: session.draft.service,
        when: session.draft.when,
        language: lang,
      };
      session.draft = {};
      session.phase = "conversation";
      return finish(session, company, [seg(lang, spoken.bookingSaved)], { appointment });
    }
    if (isNo(text)) {
      session.draft.when = undefined;
      session.phase = "booking_when";
      return finish(session, company, [seg(lang, spoken.askWhen)]);
    }
  }

  const aside = sideQuestion(company, session, text);
  if (aside) return finish(session, company, aside);

  if (session.phase === "booking_name") {
    if (detectIntent(text, lang)) return finish(session, company, [seg(lang, spoken.askName)]);
    const name = cleanName(text);
    if (name.length < 2) return finish(session, company, [seg(lang, spoken.askName)]);
    session.draft.name = name;
    if (session.draft.service) {
      session.phase = "booking_when";
      return finish(session, company, [seg(lang, spoken.askWhen)]);
    }
    session.phase = "booking_service";
    return finish(session, company, [seg(lang, spoken.askService(serviceNames(company, lang).join(", ")))]);
  }

  if (session.phase === "booking_service") {
    const matches = matchServices(text, company, lang);
    if (matches.length !== 1) {
      return finish(session, company, [seg(lang, spoken.serviceMissing(serviceNames(company, lang).join(", ")))]);
    }
    session.draft.service = pickText(matches[0].name, lang);
    session.phase = "booking_when";
    return finish(session, company, [seg(lang, spoken.askWhen)]);
  }

  if (session.phase === "booking_when") {
    if (text.trim().length < 3) return finish(session, company, [seg(lang, spoken.askWhen)]);
    session.draft.when = text.trim().slice(0, 160);
    session.phase = "booking_confirm";
    return finish(session, company, [
      seg(lang, spoken.confirmAsk(session.draft.name || "", session.draft.service || "", session.draft.when)),
    ]);
  }

  return finish(session, company, [seg(lang, spoken.confirmRetry)]);
}

function handleConversation(company: Company, session: CallSession, text: string): EngineResult {
  const lang = session.language || "en";
  const spoken = phrase(lang);
  const intent = detectIntent(text, lang);
  const faq = bestFaq(text, company, lang);
  const specific = Boolean(faq && faqIsSpecific(faq, text));
  if (intent === "goodbye") return finish(session, company, [seg(lang, spoken.goodbye)], { ended: true });
  if (intent === "human") return transferResult(company, session);
  if (intent === "book" && !specific) return startBooking(company, session, text);
  const several = matchingFaqs(text, company, lang).filter((item) => faqIsSpecific(item, text));
  if (several.length > 1) {
    const say = several
      .map((item) => pickText(item.answer, lang))
      .filter(Boolean)
      .join(" ");
    if (say) return finish(session, company, [seg(lang, say)]);
  }
  if (faq && (specific || !intent || intent === "about")) {
    return finish(session, company, [seg(lang, pickText(faq.answer, lang))]);
  }
  if (intent) return finish(session, company, [seg(lang, answerIntent(company, lang, intent, text))]);
  if (faq) return finish(session, company, [seg(lang, pickText(faq.answer, lang))]);
  return finish(session, company, [seg(lang, spoken.fallback)]);
}

function handleLanguage(company: Company, session: CallSession, text: string, dtmf: string): EngineResult {
  const choices = languageChoices(company.languages);
  const byDigit = choices.find((language) => language.digit === dtmf);
  const bySpeech = text ? uniqueLanguageChoice(text, company.languages) : null;
  const selected = byDigit?.code || bySpeech;
  if (!selected) {
    const lead = company.languages[0] || "en";
    return finish(session, company, [seg(lead, phrase(lead).menuMiss), ...menuSegments(company)]);
  }
  session.language = selected;
  session.phase = "conversation";
  return finish(session, company, greetingSegments(company, selected));
}

function uniqueLanguageChoice(text: string, enabled: string[]) {
  return explicitLanguage(text, enabled, true);
}

export function createSession(company: Company): CallSession {
  return {
    id: `call_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`,
    companyId: company.id,
    companyName: company.name,
    startedAt: now(),
    language: null,
    phase: "language",
    draft: {},
    transcript: [],
    outcome: "in_progress",
  };
}

export function beginCall(company: Company, session: CallSession): EngineResult {
  const lead = company.languages[0] || "en";
  if (!company.active) {
    return finish(session, company, [seg(lead, phrase(lead).closedLine(company.name))], { ended: true });
  }
  session.phase = "language";
  return finish(session, company, [seg(lead, phrase(lead).welcome(company.name)), ...menuSegments(company)]);
}

export function takeTurn(
  company: Company,
  session: CallSession,
  input: { text?: string; dtmf?: string },
): EngineResult {
  if (session.phase === "ended" || session.outcome !== "in_progress") {
    return { segments: [], suggestions: [], ended: true };
  }
  const text = (input.text ?? "").trim().slice(0, 500);
  const dtmf = (input.dtmf ?? "").replace(/\D/g, "").slice(0, 1);
  const lang = session.language || company.languages[0] || "en";
  if (!text && !dtmf) {
    return finish(session, company, [seg(lang, phrase(lang).didntCatch)]);
  }
  pushLine(session, "caller", text || `Key ${dtmf}`);

  if (session.phase === "language") return handleLanguage(company, session, text, dtmf);
  if (dtmf === "0") return transferResult(company, session);
  if (text && isRepeat(text)) {
    const previous = [...session.transcript].reverse().find((line) => line.role === "ai");
    return finish(session, company, [seg(lang, previous?.text || phrase(lang).didntCatch)]);
  }
  if (text && wantsLanguageMenu(text)) {
    session.phase = "language";
    session.language = null;
    return finish(session, company, menuSegments(company));
  }
  if (text) {
    const switched = explicitLanguage(text, company.languages, session.phase === "conversation");
    if (switched && switched !== session.language) {
      session.language = switched;
      session.phase = "conversation";
      session.draft = {};
      return finish(session, company, greetingSegments(company, switched));
    }
  }
  if (session.phase !== "conversation") return handleBooking(company, session, text);
  return handleConversation(company, session, text);
}

export function endSession(session: CallSession) {
  if (session.outcome !== "in_progress") return;
  session.outcome = "abandoned";
  session.phase = "ended";
  session.endedAt = now();
}

export function toPayload(session: CallSession, result: EngineResult): CallPayload {
  return {
    sessionId: session.id,
    phase: session.phase,
    language: session.language,
    segments: result.segments,
    transcript: session.transcript,
    suggestions: result.suggestions,
    ended: result.ended,
    transferNumber: result.transferNumber,
    outcome: session.outcome,
  };
}
