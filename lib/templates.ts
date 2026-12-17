import { defaultWeek } from "./blank";
import { uid } from "./id";
import type { Company, Faq, Service } from "./types";

function service(name: string, description: string, price: string, duration: string): Service {
  return { id: uid("svc"), name: { en: name }, description: { en: description }, price, duration };
}

function faq(keywords: string[], question: string, answer: string): Faq {
  return { id: uid("faq"), keywords, question: { en: question }, answer: { en: answer } };
}

export function applyTemplate(kind: "clinic" | "hotel", current: Company): Company {
  if (kind === "hotel") {
    return {
      ...current,
      industry: current.industry || "Hotel",
      timezone: current.timezone || "Asia/Colombo",
      languages: current.languages.length ? current.languages : ["en", "si"],
      hours: defaultWeek("00:00", "23:59", false),
      greeting: {
        ...current.greeting,
        en: current.greeting.en || "I can help with rooms, arrival times, and questions about your stay.",
      },
      services: [
        service("Room reservation", "We hold rooms by date and guest name.", "Rates vary by date", ""),
        service("Airport pickup", "A driver meets you at arrivals.", "40 dollars each way", ""),
        service("Late checkout", "Stay in the room past the usual departure time.", "30 dollars until 2 PM", ""),
      ],
      faqs: [
        faq(["check-in", "check in", "arrival"], "What time is check-in?", "Check-in is 2:00 PM. Check-out is 11:00 AM."),
        faq(["breakfast"], "Is breakfast included?", "Breakfast runs from 6:30 to 10:30 AM for stays that include it."),
        faq(["cancellation", "cancel policy"], "What is the cancellation policy?", "You can cancel without a fee until 48 hours before arrival."),
      ],
    };
  }

  return {
    ...current,
    industry: current.industry || "Clinic",
    hours: defaultWeek("08:00", "17:00", true),
    greeting: {
      ...current.greeting,
      en: current.greeting.en || "I can help with appointments, hours, and questions about your visit.",
    },
    services: [
      service("Consultation", "A first visit to review what you need.", "120 dollars", "about 40 minutes"),
      service("Follow-up", "A return visit for an existing patient.", "80 dollars", "about 20 minutes"),
    ],
    faqs: [
      faq(["insurance", "coverage"], "Do you accept insurance?", "We accept most major plans. Bring your card and a photo ID."),
      faq(["parking", "park"], "Where can I park?", "Use the building garage and bring the ticket to the desk for validation."),
      faq(["cancellation", "cancel policy"], "What is the cancellation policy?", "Please give 24 hours' notice. A late cancellation may include a fee."),
    ],
  };
}
