import crypto from "crypto";
import fs from "fs";
import path from "path";

export const AI_LANGUAGES = ["en", "si"] as const;

export type AiLanguage = (typeof AI_LANGUAGES)[number];

export type DeskReply = {
  say: string;
  end: boolean;
  transfer: boolean;
  appointment: { name: string; service: string; when: string } | null;
};

const CHAT_MODELS = [
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
].filter((model, index, models) => model && models.indexOf(model) === index);
const TTS_MODELS = [
  process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts",
].filter((model, index, models) => model && models.indexOf(model) === index);
const TTS_VOICE = process.env.GEMINI_TTS_VOICE || "Leda";

export function geminiKey() {
  const key = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "").trim();
  return key;
}

export function geminiReady() {
  return geminiKey().length > 0;
}

export function isAiLanguage(code: string | null | undefined): code is AiLanguage {
  return code === "en" || code === "si";
}

export function parseDeskReply(raw: string): DeskReply | null {
  const trimmed = raw.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  const json = start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const say = typeof row.say === "string" ? row.say.trim() : "";
  if (!say) return null;
  const source = row.appointment;
  let appointment: DeskReply["appointment"] = null;
  if (source && typeof source === "object") {
    const fields = source as Record<string, unknown>;
    const name = typeof fields.name === "string" ? fields.name.trim() : "";
    const service = typeof fields.service === "string" ? fields.service.trim() : "";
    const when = typeof fields.when === "string" ? fields.when.trim() : "";
    if (name && service && when) {
      appointment = { name: name.slice(0, 80), service: service.slice(0, 120), when: when.slice(0, 160) };
    }
  }
  return {
    say: say.slice(0, 800),
    end: row.end === true,
    transfer: row.transfer === true,
    appointment,
  };
}

type GeminiPart = { text?: string; inlineData?: { mimeType?: string; data?: string } };

type GeminiResponse = {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { message?: string };
};

function scrub(detail: string, key: string) {
  return detail.split(key).join("[key]").slice(0, 180);
}

async function generateOne(model: string, body: unknown, timeoutMs = 2200): Promise<GeminiResponse> {
  const key = geminiKey();
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify(body),
      },
    );
    const payload = (await response.json().catch(() => null)) as GeminiResponse | null;
    if (!response.ok) {
      const detail = payload?.error?.message || "";
      throw new Error(`Gemini ${model} returned ${response.status}. ${scrub(detail, key)}`);
    }
    return payload || {};
  } finally {
    clearTimeout(timer);
  }
}

function textFrom(payload: GeminiResponse) {
  const parts = payload.candidates?.[0]?.content?.parts || [];
  return parts
    .map((part) => part.text || "")
    .join("")
    .trim();
}

function audioFrom(payload: GeminiResponse) {
  const parts = payload.candidates?.[0]?.content?.parts || [];
  return parts.find((part) => part.inlineData?.data)?.inlineData?.data;
}

function pcm16ToWav(pcm: Buffer, sampleRate: number) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function asWav(base64: string) {
  const bytes = Buffer.from(base64, "base64");
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF") return base64;
  return pcm16ToWav(bytes, 24000).toString("base64");
}

export async function transcribeCaller(audioBase64: string, mime: string, language: AiLanguage) {
  const bytes = Buffer.from(audioBase64, "base64");
  if (bytes.length < 800) return "";
  if (bytes.length > 8_000_000) throw new Error("Recording is too long.");
  const mimeType = (mime || "audio/webm").split(";")[0] || "audio/webm";
  const languageName = language === "si" ? "Sinhala" : "English";
  const payload = await generateOne(
    CHAT_MODELS[0],
    {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Transcribe this phone caller. They are speaking ${languageName}. Return only the spoken words. If there is no speech, return NONE.`,
            },
            { inlineData: { mimeType, data: audioBase64 } },
          ],
        },
      ],
      generationConfig: { temperature: 0, maxOutputTokens: 80, thinkingConfig: { thinkingLevel: "MINIMAL" } },
    },
    4000,
  );
  const text = textFrom(payload).replace(/^["']|["']$/g, "").trim();
  if (!text || text.toUpperCase() === "NONE") return "";
  return text.slice(0, 500);
}

export async function completeDesk(input: {
  language: AiLanguage;
  facts: string;
  history: { role: "ai" | "caller"; text: string }[];
  caller: string;
}) {
  const languageName = input.language === "si" ? "Sinhala" : "English";
  const system = [
    `You are the telephone front desk for one company. Speak only in ${languageName}.`,
    input.language === "si"
      ? "The say field must be entirely in Sinhala script. Do not answer in English."
      : "The say field must be entirely in English.",
    "This is a live phone call. Use one to three short spoken sentences.",
    "Use only the company record below. If a fact is missing, say you do not have that detail. Do not invent prices, policies, medical advice, or availability.",
    "If canBook is true and the caller wants an appointment, collect their name, one listed service, and a day and time. Set appointment only after they confirm all three. Otherwise appointment is null.",
    "Set transfer to true only when they ask for a person and transferNumber is not empty. Say that number in the reply.",
    "Set end to true when they say goodbye or when you transfer them.",
    "Reply as JSON with keys say, end, transfer, and appointment. appointment is null or {name, service, when}.",
    `Company record:\n${input.facts}`,
  ].join("\n");

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];
  for (const line of input.history.slice(-4)) {
    const role = line.role === "ai" ? "model" : "user";
    const previous = contents[contents.length - 1];
    if (previous?.role === role) previous.parts[0].text += `\n${line.text}`;
    else contents.push({ role, parts: [{ text: line.text }] });
  }
  const previous = contents[contents.length - 1];
  if (previous?.role === "user") previous.parts[0].text += `\n${input.caller}`;
  else contents.push({ role: "user", parts: [{ text: input.caller }] });
  if (contents[0]?.role === "model") contents.unshift({ role: "user", parts: [{ text: "The call has started." }] });

  const payload = await generateOne(
    CHAT_MODELS[0],
    {
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 400,
        responseMimeType: "application/json",
        thinkingConfig: { thinkingLevel: "MINIMAL" },
      },
    },
    4000,
  );
  const parsed = parseDeskReply(textFrom(payload));
  if (!parsed) throw new Error("Gemini returned an unreadable desk reply.");
  return parsed;
}

const spokenClips = new Map<string, Buffer>();

function voiceDir() {
  return process.env.VERCEL ? path.join("/tmp", "voice-cache") : path.join(process.cwd(), "data", "voice-cache");
}

function voiceKey(text: string, language: string) {
  return `${language}\n${TTS_VOICE}\n${text.trim()}`;
}

function readCachedVoice(key: string) {
  const memory = spokenClips.get(key);
  if (memory) return memory;
  try {
    const file = path.join(voiceDir(), `${crypto.createHash("sha256").update(key).digest("hex")}.wav`);
    if (!fs.existsSync(file)) return null;
    const bytes = fs.readFileSync(file);
    spokenClips.set(key, bytes);
    return bytes;
  } catch {
    return null;
  }
}

function storeVoice(key: string, wav: Buffer) {
  spokenClips.set(key, wav);
  try {
    const dir = voiceDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${crypto.createHash("sha256").update(key).digest("hex")}.wav`), wav);
  } catch {
    // The clip is already in memory. A read-only disk must not fail the call.
  }
}

function speechStyle(language: AiLanguage | "both") {
  if (language === "si") return "Speak as a woman. Read this Sinhala exactly, in Sinhala. Do not translate it.";
  if (language === "both") {
    return "Speak as a woman. Read the English sentences in English, then read the Sinhala sentence in Sinhala. Do not skip or translate the Sinhala.";
  }
  return "Speak as a woman, in a warm clear voice.";
}

function speechBody(text: string, language: AiLanguage | "both") {
  return {
    contents: [
      {
        role: "user",
        parts: [{ text, speechMetadata: { style: speechStyle(language) } }],
      },
    ],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { voice: TTS_VOICE } },
    },
  };
}

function pullAudio(payload: GeminiResponse) {
  const parts = payload.candidates?.[0]?.content?.parts || [];
  const inline = parts.find((part) => part.inlineData?.data)?.inlineData;
  if (!inline?.data) return null;
  return { bytes: Buffer.from(inline.data, "base64"), mime: inline.mimeType || "" };
}

export function cachedVoice(text: string, language: AiLanguage | "both") {
  const spoken = text.trim().slice(0, 700);
  if (!spoken) return null;
  return readCachedVoice(voiceKey(spoken, language));
}

function pcmFrom(bytes: Buffer) {
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF") {
    const marker = bytes.indexOf("data");
    if (marker >= 0 && marker + 8 <= bytes.length) {
      const size = bytes.readUInt32LE(marker + 4);
      const start = marker + 8;
      return bytes.subarray(start, Math.min(bytes.length, start + size));
    }
  }
  return bytes;
}

type VoiceJob = {
  chunks: Buffer[];
  waiters: Array<() => void>;
  done: boolean;
};

const voiceJobs = new Map<string, VoiceJob>();

function wake(job: VoiceJob) {
  const waiting = job.waiters.splice(0);
  for (const resolve of waiting) resolve();
}

function takePcm(job: VoiceJob, collected: Buffer[], bytes: Buffer) {
  const pcm = pcmFrom(bytes);
  if (!pcm.length) return false;
  collected.push(pcm);
  job.chunks.push(pcm);
  wake(job);
  return true;
}

async function produceVoice(key: string, spoken: string, language: AiLanguage | "both", job: VoiceJob) {
  const collected: Buffer[] = [];
  let sent = false;
  const body = speechBody(spoken, language);
  try {
    for (const model of TTS_MODELS.slice(0, 2)) {
      if (sent) break;
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiKey(),
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!response.ok || !response.body) {
        if (response.status === 429 || response.status === 503 || response.status === 404) continue;
        break;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let pending = "";
      let raw = "";
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        const piece = decoder.decode(chunk.value, { stream: true });
        raw += piece;
        pending += piece;
        const lines = pending.split("\n");
        pending = lines.pop() || "";
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const data = trimmed.slice(5).trim();
          if (!data || data === "[DONE]") continue;
          try {
            if (takePcm(job, collected, pullAudio(JSON.parse(data) as GeminiResponse)?.bytes || Buffer.alloc(0))) sent = true;
          } catch {
            continue;
          }
        }
      }
      if (!sent && raw.trim()) {
        try {
          const parsed = JSON.parse(raw) as GeminiResponse | GeminiResponse[];
          const rows = Array.isArray(parsed) ? parsed : [parsed];
          for (const row of rows) {
            if (takePcm(job, collected, pullAudio(row)?.bytes || Buffer.alloc(0))) sent = true;
          }
        } catch {
          // The stream had no audio object.
        }
      }
      if (sent) break;
      break;
    }
    if (!sent) {
      const payload = await generateOne(TTS_MODELS[0], body, 12000);
      if (takePcm(job, collected, pullAudio(payload)?.bytes || Buffer.alloc(0))) sent = true;
    }
    if (sent && collected.length) storeVoice(key, pcm16ToWav(Buffer.concat(collected), 24000));
  } catch (error) {
    console.error("Gemini speech failed.", error instanceof Error ? error.message : "Unknown error");
  } finally {
    job.done = true;
    wake(job);
    voiceJobs.delete(key);
  }
}

export function voiceForSegments(segments: { text: string; lang: string }[]) {
  const text = segments
    .map((segment) => segment.text.trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 700);
  if (!text) return null;
  const sinhala = segments.some((segment) => segment.lang.toLowerCase().startsWith("si") && segment.text.trim());
  const english = segments.some((segment) => !segment.lang.toLowerCase().startsWith("si") && segment.text.trim());
  const language: AiLanguage | "both" = sinhala && english ? "both" : sinhala ? "si" : "en";
  return { text, language };
}

export function openVoice(text: string, language: AiLanguage | "both") {
  const spoken = text.trim().slice(0, 700);
  if (!spoken) return null;
  const key = voiceKey(spoken, language);
  const cached = readCachedVoice(key);
  if (cached) return { kind: "wav" as const, bytes: cached };
  let job = voiceJobs.get(key);
  if (!job) {
    job = { chunks: [], waiters: [], done: false };
    voiceJobs.set(key, job);
    void produceVoice(key, spoken, language, job);
  }
  const current = job;
  return {
    kind: "pcm" as const,
    stream: new ReadableStream<Uint8Array>({
      async start(controller) {
        let index = 0;
        try {
          while (true) {
            while (index < current.chunks.length) {
              try {
                controller.enqueue(new Uint8Array(current.chunks[index]));
              } catch {
                return;
              }
              index += 1;
            }
            if (current.done) break;
            await new Promise<void>((resolve) => current.waiters.push(resolve));
          }
        } finally {
          try {
            controller.close();
          } catch {
            // The caller already stopped listening.
          }
        }
      },
    }),
  };
}

export async function speakReply(segments: { text: string; lang: string }[]) {
  const spoken = voiceForSegments(segments);
  if (!spoken) return undefined;
  return speakText(spoken.text, spoken.language);
}

export async function speakText(text: string, language: AiLanguage | "both") {
  const spoken = text.trim().slice(0, 700);
  if (!spoken) return undefined;
  const key = voiceKey(spoken, language);
  const cached = readCachedVoice(key);
  if (cached) return cached.toString("base64");
  const style =
    language === "si"
      ? "Speak as a woman. Read this Sinhala exactly, in Sinhala. Do not translate it."
      : language === "both"
        ? "Speak as a woman. Read the English sentences in English, then read the Sinhala sentence in Sinhala. Do not skip or translate the Sinhala."
        : "Speak as a woman, in a warm clear voice.";
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          {
            text: spoken,
            speechMetadata: { style },
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: { voice: TTS_VOICE } },
    },
  };
  for (const model of TTS_MODELS.slice(0, 2)) {
    try {
      const payload = await generateOne(model, body, 12000);
      const audio = audioFrom(payload);
      if (!audio) continue;
      const wav = Buffer.from(asWav(audio), "base64");
      storeVoice(key, wav);
      return wav.toString("base64");
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      console.error("Gemini speech failed.", message);
      if (!/returned (429|503|404)/.test(message)) return undefined;
    }
  }
  return undefined;
}
