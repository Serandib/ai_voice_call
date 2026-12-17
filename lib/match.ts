import { getLanguage } from "./languages";
import { phrase } from "./phrases";
import type { Company, Faq } from "./types";

export type Intent =
  | "goodbye"
  | "human"
  | "languages"
  | "hours"
  | "location"
  | "about"
  | "services"
  | "book";

const KEYWORDS: Record<Intent, string[]> = {
  goodbye: [
    "goodbye",
    "bye",
    "that's all",
    "thats all",
    "nothing else",
    "hang up",
    "adios",
    "hasta luego",
    "au revoir",
    "auf wiederhoren",
    "até logo",
    "ate logo",
    "अलविदा",
    "வணக்கம் போதும்",
    "ඉවරයි",
    "مع السلامة",
    "再见",
    "没事了",
  ],
  human: [
    "real person",
    "speak to a person",
    "talk to a person",
    "talk to someone",
    "transfer me",
    "representative",
    "operator",
    "receptionist",
    "customer service",
    "human",
    "hablar con una persona",
    "parler a quelqu'un",
    "parler à quelqu'un",
    "mit einer person",
    "falar com uma pessoa",
    "किसी व्यक्ति से बात",
    "ஒருவரிடம் பேச",
    "කෙනෙකු සමඟ",
    "التحدث مع موظف",
    "转接人工",
    "人工",
  ],
  languages: [
    "what languages",
    "which languages",
    "do you speak",
    "language do you",
    "que idiomas",
    "quelles langues",
    "welche sprachen",
  ],
  hours: [
    "hours",
    "hour",
    "opening",
    "open today",
    "are you open",
    "closing",
    "business hours",
    "horario",
    "horaires",
    "ouvert",
    "ferme",
    "öffnungszeiten",
    "geöffnet",
    "horário",
    "समय",
    "खुले",
    "நேரம்",
    "වේලාවන්",
    "වේලාව",
    "විවෘත",
    "ساعات العمل",
    "营业时间",
  ],
  location: [
    "address",
    "location",
    "direction",
    "directions",
    "where are you",
    "where is",
    "direccion",
    "dirección",
    "ubicacion",
    "ubicación",
    "adresse",
    "endereço",
    "endereco",
    "पता",
    "முகவரி",
    "ලිපිනය",
    "العنوان",
    "地址",
  ],
  about: [
    "who are you",
    "what do you do",
    "tell me about",
    "about the company",
    "about you",
  ],
  services: [
    "service",
    "services",
    "price",
    "prices",
    "cost",
    "fee",
    "how much",
    "what do you offer",
    "servicios",
    "precio",
    "tarif",
    "preise",
    "leistungen",
    "serviços",
    "सेवाएँ",
    "சேவைகள்",
    "සේවා",
    "الخدمات",
    "服务项目",
    "费用",
  ],
  book: [
    "book",
    "booking",
    "appointment",
    "schedule",
    "reservation",
    "reserve",
    "cita",
    "reservar",
    "rendez-vous",
    "rendezvous",
    "reserver",
    "réserver",
    "termin",
    "buchen",
    "agendar",
    "marcar",
    "अपॉइंटमेंट",
    "சந்திப்பு",
    "වෙන්කිරීම",
    "වෙන්කිරීමක්",
    "حجز موعد",
    "预约",
  ],
};

const INTENT_ORDER: Intent[] = [
  "goodbye",
  "human",
  "languages",
  "hours",
  "location",
  "about",
  "services",
  "book",
];

export function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeReg(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function hasAny(text: string, words: string[]) {
  const n = normalize(text);
  return words.some((word) => {
    const token = normalize(word);
    if (!token) return false;
    if (token.length <= 3) {
      return new RegExp(`(?:^|\\s)${escapeReg(token)}(?:\\s|$)`).test(n);
    }
    return n.includes(token);
  });
}

export function detectIntent(text: string, lang: string): Intent | null {
  const labels = phrase(lang).suggestions;
  const extras: Partial<Record<Intent, string[]>> = {
    hours: [labels.hours],
    location: [labels.location],
    services: [labels.services],
    book: [labels.book],
    human: [labels.human],
  };
  for (const intent of INTENT_ORDER) {
    if (hasAny(text, [...KEYWORDS[intent], ...(extras[intent] ?? [])])) return intent;
  }
  return null;
}

const YES_WORDS = ["yes", "yeah", "yep", "correct", "confirm", "si", "sí", "oui", "ja", "sim", "हाँ", "ஆம்", "ඔව්", "نعم", "是", "对", "好"];
const NO_WORDS = ["no", "nope", "wrong", "change", "non", "nein", "não", "nao", "नहीं", "இல்லை", "නැහැ", "لا", "不", "不是"];

export function isYes(text: string) {
  return hasAny(text, YES_WORDS);
}

export function isNo(text: string) {
  const n = normalize(text);
  if (n.split(" ").length > 6) return false;
  return hasAny(text, NO_WORDS);
}

export function isRepeat(text: string) {
  return hasAny(text, [
    "repeat",
    "say that again",
    "come again",
    "pardon",
    "repite",
    "repita",
    "repetez",
    "répétez",
    "nochmal",
    "wiederholen",
  ]);
}

export function isCancelBooking(text: string) {
  const n = normalize(text);
  if (!n || n.split(" ").length > 4) return false;
  return ["cancel", "stop", "never mind", "nevermind", "forget it", "anular", "annuler"].some(
    (word) => n === normalize(word) || n.startsWith(`${normalize(word)} `),
  );
}

export function wantsLanguageMenu(text: string) {
  const n = normalize(text);
  return n === "language" || n === "languages" || /change language|switch language|other language/.test(n);
}

export function uniqueLanguage(text: string, enabled: string[]) {
  const n = normalize(text);
  const hits = new Set<string>();
  for (const code of enabled) {
    const language = getLanguage(code);
    const names = [language.nativeLabel, language.label, ...language.aliases];
    for (const name of names) {
      const token = normalize(name);
      if (token.length <= 3) continue;
      if (n.includes(token)) hits.add(code);
    }
  }
  if (hits.size !== 1) return null;
  return [...hits][0];
}

export function explicitLanguage(text: string, enabled: string[], allowBare: boolean) {
  const n = normalize(text);
  const prefixed = n.match(/^(?:please\s+)?(?:speak|in|auf|en)\s+(.+)$/);
  if (prefixed) return uniqueLanguage(prefixed[1], enabled);
  if (!allowBare) return null;
  if (n.split(" ").length > 2) return null;
  return uniqueLanguage(n, enabled);
}

export function pickText(map: Record<string, string> | undefined, lang: string) {
  if (!map) return "";
  const direct = map[lang]?.trim();
  if (direct) return direct;
  const english = map.en?.trim();
  if (english) return english;
  for (const value of Object.values(map)) {
    if (value?.trim()) return value.trim();
  }
  return "";
}

function scoreFaq(text: string, faq: Faq, lang: string) {
  const n = normalize(text);
  const tokens = new Set(n.split(" ").filter((token) => token.length > 3));
  let score = 0;
  for (const keyword of faq.keywords) {
    const token = normalize(keyword);
    if (token && n.includes(token)) score += token.length >= 6 ? 5 : 3;
  }
  const question = normalize(pickText(faq.question, lang));
  score += question.split(" ").filter((token) => token.length > 3 && tokens.has(token)).length;
  return score;
}

export function matchingFaqs(text: string, company: Company, lang: string): Faq[] {
  return company.faqs
    .map((faq) => ({ faq, score: scoreFaq(text, faq, lang) }))
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.faq);
}

export function bestFaq(text: string, company: Company, lang: string): Faq | null {
  return matchingFaqs(text, company, lang)[0] ?? null;
}

export function cleanName(text: string) {
  return text
    .replace(/^(my name is|this is|i am|i'm|it's|it is|me llamo|soy|je m'appelle|je suis|ich heiße|ich bin)\s+/i, "")
    .replace(/[.]/g, "")
    .trim()
    .slice(0, 80);
}
