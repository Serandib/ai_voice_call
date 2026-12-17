import { beginCall, createSession, takeTurn } from "../lib/engine";
import { parseDeskReply } from "../lib/gemini";
import { seedCompanies } from "../lib/seed";
import type { CallSession, Company } from "../lib/types";

function fail(message: string): never {
  throw new Error(message);
}

function said(session: CallSession) {
  return session.transcript
    .filter((line) => line.role === "ai")
    .map((line) => line.text)
    .join("\n");
}

function caller(company: Company, steps: { text?: string; dtmf?: string }[]) {
  const session = createSession(company);
  beginCall(company, session);
  const results = steps.map((step) => takeTurn(company, session, step));
  return { session, results, speech: said(session) };
}

const [dental, hotel] = seedCompanies();

const opened = createSession(dental);
const first = beginCall(dental, opened);
if (!first.segments.some((segment) => segment.text.includes("For English, press 1"))) {
  fail("Language menu missing English");
}
if (!first.segments.some((segment) => segment.lang === "si-LK" && segment.text.includes("සිංහල"))) {
  fail("Language menu missing Sinhala");
}
if (opened.phase !== "language") fail("Call should start on language selection");

const sinhalaDental = caller(dental, [{ dtmf: "2" }]);
if (sinhalaDental.session.language !== "si") fail("Digit 2 should select Sinhala");
if (!sinhalaDental.speech.includes("සිංහල")) fail("Sinhala confirmation missing");
if (!sinhalaDental.speech.includes("මම ඔබට කෙසේ උදව් කරන්නද?")) fail("Sinhala prompt missing");

const hours = caller(dental, [{ dtmf: "1" }, { text: "What are your hours?" }]);
if (!/sunday/i.test(hours.speech) || !/closed/i.test(hours.speech)) fail("Sunday closure missing");
if (!hours.speech.includes("Weekly hours")) fail("Weekly hours missing");

const whitening = caller(dental, [{ dtmf: "1" }, { text: "How much is whitening?" }]);
if (!whitening.speech.includes("$350")) fail("Whitening price missing");
if (whitening.speech.includes("$999")) fail("Invented price");

const insurance = caller(dental, [{ dtmf: "1" }, { text: "Do you accept insurance?" }]);
if (!/dental plans/i.test(insurance.speech)) fail("Insurance answer missing");

const unknown = caller(dental, [{ dtmf: "1" }, { text: "Can you recommend a stock to buy?" }]);
if (!/hours/i.test(unknown.speech)) fail("Fallback should offer hours");

const booking = caller(dental, [
  { dtmf: "1" },
  { text: "I need an appointment for whitening" },
  { text: "Maria Alvarez" },
  { text: "Friday at 10" },
  { text: "yes" },
]);
const saved = booking.results.at(-1)?.appointment;
if (!saved || saved.name !== "Maria Alvarez" || !saved.service.includes("Whitening") || saved.when !== "Friday at 10") {
  fail(`Booking not saved: ${JSON.stringify(saved)}`);
}

const transfer = caller(dental, [{ dtmf: "1" }, { text: "I want to speak to a person" }]);
if (transfer.results.at(-1)?.transferNumber !== "+1 (415) 555-0199") fail("Transfer number missing");
if (!transfer.results.at(-1)?.ended) fail("Transfer should end the call");

const switched = caller(dental, [{ dtmf: "1" }, { text: "speak sinhala" }]);
if (switched.session.language !== "si") fail("Language switch failed");

const pool = caller(hotel, [{ dtmf: "1" }, { text: "When is the pool open?" }]);
if (!pool.speech.includes("7:00 AM")) fail("Hotel pool answer missing");
if (/whitening/i.test(pool.speech)) fail("Hotel leaked dental content");

const sinhala = caller(hotel, [{ dtmf: "2" }, { text: "ඇතුළු" }]);
if (sinhala.session.language !== "si") fail("Sinhala digit failed");
if (!sinhala.speech.includes("ප.ව. 2.00")) fail("Sinhala check-in answer missing");

const allNight = caller(hotel, [{ dtmf: "1" }, { text: "Are you open today?" }]);
if (!allNight.speech.includes("24 hours")) fail("Hotel should answer that the desk is open all day");

const parsed = parseDeskReply(
  '{"say":"Hello from the desk.","end":false,"transfer":false,"appointment":{"name":"Ann","service":"Whitening","when":"Friday"}}',
);
if (!parsed || parsed.say !== "Hello from the desk." || parsed.appointment?.service !== "Whitening") {
  fail("Gemini reply parser failed");
}
if (parseDeskReply("not json")) fail("Invalid Gemini JSON should be ignored");

console.log("Front office call flow checks passed.");
