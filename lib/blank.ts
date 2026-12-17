import { uid } from "./id";
import { DAY_ORDER, type Company, type DayHours } from "./types";

export function defaultWeek(open = "09:00", close = "17:00", weekendClosed = true): DayHours[] {
  return DAY_ORDER.map((day) => ({
    day,
    closed: weekendClosed && (day === "sat" || day === "sun"),
    open,
    close,
  }));
}

export function blankCompany(): Company {
  const now = new Date().toISOString();
  return {
    id: uid("co"),
    slug: "",
    name: "",
    industry: "",
    phone: "",
    address: "",
    timezone: "America/New_York",
    active: true,
    acceptAppointments: true,
    allowTransfer: true,
    transferNumber: "",
    languages: ["en", "si"],
    greeting: {
      en: "I can help with appointments, hours, and questions about your visit.",
      si: "හමුවීම්, වේලාවන් සහ ඔබේ පැමිණීම ගැන මට උදව් කළ හැක.",
    },
    about: {},
    hours: defaultWeek(),
    services: [],
    faqs: [],
    internalNotes: "",
    createdAt: now,
    updatedAt: now,
  };
}
