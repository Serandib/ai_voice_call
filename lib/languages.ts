export type LanguageDef = {
  code: string;
  label: string;
  nativeLabel: string;
  bcp47: string;
  aliases: string[];
  menu: (digit: string) => string;
};

export const LANGUAGES: LanguageDef[] = [
  {
    code: "en",
    label: "English",
    nativeLabel: "English",
    bcp47: "en-US",
    aliases: ["english"],
    menu: (d) => `For English, press ${d}.`,
  },
  {
    code: "si",
    label: "Sinhala",
    nativeLabel: "සිංහල",
    bcp47: "si-LK",
    aliases: ["sinhala", "sinhalese", "සිංහල"],
    menu: (d) => `සිංහල සඳහා ${d} ඔබන්න.`,
  },
];

export const TIMEZONES = [
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "Europe/London",
  "Europe/Paris",
  "Asia/Colombo",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
];

export function getLanguage(code: string): LanguageDef {
  return LANGUAGES.find((language) => language.code === code) ?? LANGUAGES[0];
}

export function languageChoices(codes: string[]) {
  return codes.map((code, index) => {
    const language = getLanguage(code);
    return {
      code,
      digit: String(index + 1),
      label: language.label,
      nativeLabel: language.nativeLabel,
      bcp47: language.bcp47,
    };
  });
}
