"use client";

import { languageChoices } from "@/lib/languages";
import type { CallPayload, Suggestion } from "@/lib/types";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Line = {
  name: string;
  slug: string;
  phone: string;
  industry: string;
  active: boolean;
  languages: { code: string; digit: string; label: string; nativeLabel: string; bcp47: string }[];
};

export function CallScreen({ line, gemini }: { line: Line; gemini: boolean }) {
  const [live, setLive] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [status, setStatus] = useState("Ready");
  const [caption, setCaption] = useState("Call the desk. It will ask which language to use.");
  const [transcript, setTranscript] = useState<CallPayload["transcript"]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [language, setLanguage] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const [transfer, setTransfer] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [micNote, setMicNote] = useState("");
  const sessionId = useRef("");
  const turn = useRef(0);
  const cancelSpeak = useRef(false);
  const mounted = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playCtx = useRef<AudioContext | null>(null);
  const sources = useRef<AudioBufferSourceNode[]>([]);
  const voiceAbort = useRef<AbortController | null>(null);
  const stopCapture = useRef<(() => void) | null>(null);
  const discardCapture = useRef(false);

  useEffect(() => {
    if (!gemini) return;
    void fetch("/api/call/warm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: line.slug }),
    });
  }, [gemini, line.slug]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const id = sessionId.current;
      if (!id) return;
      void fetch("/api/call/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id }),
        keepalive: true,
      });
    };
  }, []);

  function ensureAudio() {
    if (!playCtx.current || playCtx.current.state === "closed") playCtx.current = new AudioContext();
    if (playCtx.current.state === "suspended") void playCtx.current.resume();
    return playCtx.current;
  }

  function stopTalking() {
    cancelSpeak.current = true;
    discardCapture.current = true;
    voiceAbort.current?.abort();
    voiceAbort.current = null;
    for (const source of sources.current) {
      try {
        source.stop();
      } catch {
        // Already finished.
      }
    }
    sources.current = [];
    stopCapture.current?.();
    stopCapture.current = null;
    audioRef.current?.pause();
  }

  function applyPayload(payload: CallPayload) {
    sessionId.current = payload.sessionId;
    setPhase(payload.phase);
    setLanguage(payload.language);
    setTranscript(payload.transcript);
    setSuggestions(payload.suggestions);
    setEnded(payload.ended);
    setTransfer(payload.transferNumber || "");
    const latest = payload.segments.map((segment) => segment.text).filter(Boolean).join(" ") || payload.transcript.at(-1)?.text || "";
    setCaption(latest);
  }

  async function playAudio(audioBase64: string, turnId: number, callEnded: boolean) {
    cancelSpeak.current = false;
    setStatus("Speaking");
    const bytes = Uint8Array.from(atob(audioBase64), (char) => char.charCodeAt(0));
    const wav = bytes.length > 3 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70;
    const url = URL.createObjectURL(new Blob([bytes], { type: wav ? "audio/wav" : "audio/mpeg" }));
    await new Promise<void>((resolve) => {
      const audio = new Audio(url);
      audioRef.current = audio;
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        URL.revokeObjectURL(url);
        if (audioRef.current === audio) audioRef.current = null;
        resolve();
      };
      audio.onended = finish;
      audio.onerror = finish;
      window.setTimeout(finish, 30000);
      if (cancelSpeak.current || turnId !== turn.current) {
        finish();
        return;
      }
      void audio.play().catch(finish);
    });
    if (turnId === turn.current) setStatus(callEnded ? "Ended" : "Your turn");
  }

  function spokenLine(payload: CallPayload) {
    const text = payload.segments
      .map((segment) => segment.text.trim())
      .filter(Boolean)
      .join(" ")
      .slice(0, 700);
    if (!text) return null;
    const sinhala = payload.segments.some((segment) => segment.lang.toLowerCase().startsWith("si") && segment.text.trim());
    const english = payload.segments.some((segment) => !segment.lang.toLowerCase().startsWith("si") && segment.text.trim());
    const speech = sinhala && english ? "both" : sinhala ? "si" : "en";
    return { text, speech };
  }

  async function playPcm(body: ReadableStream<Uint8Array>, turnId: number, rate: number) {
    const ctx = ensureAudio();
    const reader = body.getReader();
    let leftover = new Uint8Array(0);
    let next = ctx.currentTime + 0.04;
    let started = false;
    while (!cancelSpeak.current && turnId === turn.current) {
      const chunk = await reader.read();
      if (chunk.done) break;
      const merged = new Uint8Array(leftover.length + chunk.value.length);
      merged.set(leftover);
      merged.set(chunk.value, leftover.length);
      const even = merged.length - (merged.length % 2);
      leftover = merged.subarray(even);
      if (even < 2) continue;
      const count = even / 2;
      const floats = new Float32Array(count);
      const view = new DataView(merged.buffer, merged.byteOffset, even);
      for (let index = 0; index < count; index += 1) floats[index] = view.getInt16(index * 2, true) / 32768;
      const buffer = ctx.createBuffer(1, count, rate);
      buffer.getChannelData(0).set(floats);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      const when = Math.max(next, ctx.currentTime + 0.02);
      source.start(when);
      sources.current.push(source);
      next = when + buffer.duration;
      started = true;
      if (turnId === turn.current) setStatus("Speaking");
    }
    if (started && !cancelSpeak.current && turnId === turn.current) {
      const remain = Math.max(0, next - ctx.currentTime);
      await new Promise((resolve) => window.setTimeout(resolve, remain * 1000 + 40));
    }
  }

  async function playGemini(text: string, speech: string, turnId: number, callEnded: boolean) {
    cancelSpeak.current = false;
    const controller = new AbortController();
    voiceAbort.current = controller;
    try {
      const response = await fetch("/api/call/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: speech }),
        signal: controller.signal,
      });
      if (cancelSpeak.current || turnId !== turn.current) return;
      if (!response.ok || response.status === 204 || !response.body) return;
      const type = response.headers.get("content-type") || "";
      if (type.includes("wav") || type.includes("mpeg")) {
        const bytes = new Uint8Array(await response.arrayBuffer());
        const url = URL.createObjectURL(new Blob([bytes], { type: type.includes("mpeg") ? "audio/mpeg" : "audio/wav" }));
        await new Promise<void>((resolve) => {
          const audio = new Audio(url);
          audioRef.current = audio;
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            URL.revokeObjectURL(url);
            if (audioRef.current === audio) audioRef.current = null;
            resolve();
          };
          audio.onended = finish;
          audio.onerror = finish;
          window.setTimeout(finish, 30000);
          if (cancelSpeak.current || turnId !== turn.current) {
            finish();
            return;
          }
          setStatus("Speaking");
          void audio.play().catch(finish);
        });
        if (turnId === turn.current) setStatus(callEnded ? "Ended" : "Your turn");
        return;
      }
      const rate = Number(response.headers.get("x-audio-rate") || 24000);
      await playPcm(response.body, turnId, Number.isFinite(rate) && rate > 0 ? rate : 24000);
    } catch {
      // The caller moved on, or Gemini did not speak.
    }
    if (turnId === turn.current) setStatus(callEnded ? "Ended" : "Your turn");
  }

  function blobToBase64(blob: Blob) {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || "").split(",")[1] || "");
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function captureCaller(turnId: number) {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setMicNote("The microphone is unavailable. Type the request instead.");
      return;
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setMicNote("The microphone is unavailable. Type the request instead.");
      return;
    }
    if (turnId !== turn.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    discardCapture.current = false;
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
    const recorder = new MediaRecorder(stream, { mimeType: mime });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data);
    };
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    let heard = false;
    let quietSince = 0;
    const started = Date.now();
    const timer = window.setInterval(() => {
      if (turnId !== turn.current) {
        finish();
        return;
      }
      analyser.getByteTimeDomainData(samples);
      let energy = 0;
      for (const sample of samples) {
        const value = (sample - 128) / 128;
        energy += value * value;
      }
      const now = Date.now();
      if (Math.sqrt(energy / samples.length) > 0.035) {
        heard = true;
        quietSince = 0;
      } else if (heard && !quietSince) {
        quietSince = now;
      } else if (heard && now - quietSince > 380) {
        finish();
      }
      if (now - started > 8000) finish();
    }, 50);
    const finish = () => {
      window.clearInterval(timer);
      if (recorder.state !== "inactive") recorder.stop();
    };
    stopCapture.current = finish;
    recorder.onstop = () => {
      stopCapture.current = null;
      stream.getTracks().forEach((track) => track.stop());
      void context.close();
      const discarded = discardCapture.current;
      discardCapture.current = false;
      if (discarded || !heard || turnId !== turn.current) return;
      const blob = new Blob(chunks, { type: recorder.mimeType || mime });
      void blobToBase64(blob).then((audio) => {
        if (turnId === turn.current && audio) void submit({ audio, mime: blob.type });
      });
    };
    setStatus("Listening");
    setMicNote("");
    recorder.start();
  }

  async function voiceReply(payload: CallPayload, turnId: number) {
    const spoken = spokenLine(payload);
    if (gemini && spoken) await playGemini(spoken.text, spoken.speech, turnId, payload.ended);
    else if (payload.audio) await playAudio(payload.audio, turnId, payload.ended);
    else if (turnId === turn.current) setStatus(payload.ended ? "Ended" : "Your turn");
    if (payload.ended || turnId !== turn.current) return;
    if (gemini && (payload.language === "en" || payload.language === "si")) void captureCaller(turnId);
  }

  async function submit(input: { text?: string; dtmf?: string; audio?: string; mime?: string }) {
    if (!sessionId.current || ended) return;
    ensureAudio();
    stopTalking();
    const turnId = ++turn.current;
    setError("");
    setStatus("One moment");
    const response = await fetch("/api/call/turn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: sessionId.current, ...input }),
    });
    const payload = (await response.json()) as CallPayload & { error?: string };
    if (turnId !== turn.current) return;
    if (!response.ok) {
      setError(payload.error || "The desk missed that.");
      setStatus("Your turn");
      return;
    }
    applyPayload(payload);
    await voiceReply(payload, turnId);
  }

  async function start() {
    ensureAudio();
    setError("");
    setLive(true);
    setPhase("connecting");
    setStatus("Ringing");
    const response = await fetch("/api/call/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: line.slug }),
    });
    const payload = (await response.json()) as CallPayload & { error?: string };
    if (!mounted.current) {
      if (payload.sessionId) {
        void fetch("/api/call/end", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: payload.sessionId }),
          keepalive: true,
        });
      }
      return;
    }
    if (!response.ok) {
      setError(payload.error || "This line did not connect.");
      setStatus("Ready");
      setPhase("idle");
      setLive(false);
      return;
    }
    const turnId = ++turn.current;
    applyPayload(payload);
    await voiceReply(payload, turnId);
  }

  async function hangUp() {
    stopTalking();
    turn.current += 1;
    if (sessionId.current && !ended) {
      await fetch("/api/call/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId.current }),
      });
    }
    setEnded(true);
    setStatus("Ended");
    setPhase("ended");
  }

  const direction = language === "ar" ? "rtl" : "ltr";

  return (
    <main className="call-shell">
      <section className="phone">
        <div className="phone-top">
          <Link className="back" href="/">
            All lines
          </Link>
          <span className="mono">{line.phone || "Unlisted"}</span>
        </div>
        <div>
          <p className="kicker">{line.industry || "Company line"}</p>
          <h1>{line.name}</h1>
        </div>
        <div className={`orb ${live && !ended ? (status === "Speaking" ? "speaking" : "listening") : "idle"}`} />
        <p className="status">{status}</p>
        <p className="caption" dir={direction} aria-live="polite">
          {caption}
        </p>
        {!live ? (
          <button className="btn copper" type="button" onClick={start} disabled={!line.active}>
            {line.active ? `Call ${line.name}` : "This line is paused"}
          </button>
        ) : null}
        {phase === "language" ? (
          <div className="keypad">
            {line.languages.map((item) => (
              <button key={item.code} className="key" type="button" onClick={() => submit({ dtmf: item.digit })}>
                <b>{item.digit}</b>
                {item.nativeLabel}
              </button>
            ))}
          </div>
        ) : null}
        {(phase === "conversation" || phase.startsWith("booking")) && !ended ? (
          <div className="chips">
            {suggestions.map((item) => (
              <button key={item.value} className="chip" type="button" onClick={() => submit({ text: item.value })}>
                {item.label}
              </button>
            ))}
            <button className="chip" type="button" onClick={() => submit({ dtmf: "0" })}>
              0 Team
            </button>
          </div>
        ) : null}
        {(phase === "language" || phase === "conversation" || phase.startsWith("booking")) && !ended ? (
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              const text = draft.trim();
              if (!text) return;
              setDraft("");
              void submit({ text });
            }}
          >
            <input
              aria-label="Type your request"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Type if you would rather not speak"
            />
            <button className="btn primary" type="submit">
              Send
            </button>
          </form>
        ) : null}
        {micNote ? <p className="guide">{micNote}</p> : null}
        {error ? <p className="banner">{error}</p> : null}
        {transfer ? <p>Team number {transfer}</p> : null}
        {live ? (
          <div className="call-actions">
            <button className="btn danger" type="button" onClick={hangUp} disabled={ended}>
              {ended ? "Call ended" : "End call"}
            </button>
          </div>
        ) : (
          <ol className="guide">
            <li>The desk asks you to choose a language.</li>
            <li>Say or type what you need.</li>
            <li>It answers from this company&apos;s hours, services, and questions.</li>
            {gemini ? <li>English and Sinhala are heard and spoken by Gemini.</li> : null}
          </ol>
        )}
      </section>
      <section className="transcript-pane" aria-label="Call transcript">
        <p className="kicker">Transcript</p>
        {transcript.length === 0 ? (
          <p className="guide">
            Languages on this line: {languageChoices(line.languages.map((item) => item.code)).map((item) => item.nativeLabel).join(", ")}
          </p>
        ) : (
          transcript.map((item) => (
            <article key={item.id} className={`bubble ${item.role}`} dir={direction}>
              <small>{item.role === "ai" ? "Desk" : "Caller"}</small>
              {item.text}
            </article>
          ))
        )}
      </section>
    </main>
  );
}
