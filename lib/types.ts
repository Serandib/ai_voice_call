export const DAY_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type DayKey = (typeof DAY_ORDER)[number];

export type Localized = Record<string, string>;

export type DayHours = {
  day: DayKey;
  closed: boolean;
  open: string;
  close: string;
};

export type Service = {
  id: string;
  name: Localized;
  description: Localized;
  price: string;
  duration: string;
};

export type Faq = {
  id: string;
  keywords: string[];
  question: Localized;
  answer: Localized;
};

export type Company = {
  id: string;
  slug: string;
  name: string;
  industry: string;
  phone: string;
  address: string;
  timezone: string;
  active: boolean;
  acceptAppointments: boolean;
  allowTransfer: boolean;
  transferNumber: string;
  languages: string[];
  greeting: Localized;
  about: Localized;
  hours: DayHours[];
  services: Service[];
  faqs: Faq[];
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type Phase =
  | "language"
  | "conversation"
  | "booking_name"
  | "booking_service"
  | "booking_when"
  | "booking_confirm"
  | "ended";

export type TranscriptLine = {
  id: string;
  role: "ai" | "caller";
  text: string;
  at: string;
};

export type Draft = {
  name?: string;
  service?: string;
  when?: string;
};

export type CallOutcome = "in_progress" | "completed" | "transferred" | "abandoned";

export type CallSession = {
  id: string;
  companyId: string;
  companyName: string;
  startedAt: string;
  endedAt?: string;
  language: string | null;
  phase: Phase;
  draft: Draft;
  transcript: TranscriptLine[];
  outcome: CallOutcome;
};

export type AppointmentStatus = "new" | "confirmed" | "closed";

export type AppointmentRequest = {
  id: string;
  companyId: string;
  companyName: string;
  callId: string;
  name: string;
  service: string;
  when: string;
  language: string;
  status: AppointmentStatus;
  createdAt: string;
};

export type Database = {
  companies: Company[];
  calls: CallSession[];
  requests: AppointmentRequest[];
};

export type SaySegment = {
  text: string;
  lang: string;
};

export type Suggestion = {
  label: string;
  value: string;
};

export type EngineResult = {
  segments: SaySegment[];
  suggestions: Suggestion[];
  ended: boolean;
  transferNumber?: string;
  appointment?: {
    name: string;
    service: string;
    when: string;
    language: string;
  };
};

export type CallPayload = {
  sessionId: string;
  phase: Phase;
  language: string | null;
  segments: SaySegment[];
  transcript: TranscriptLine[];
  suggestions: Suggestion[];
  ended: boolean;
  transferNumber?: string;
  outcome: CallOutcome;
  audio?: string;
  engine?: "gemini" | "desk";
};
