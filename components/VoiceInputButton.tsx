"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Globe, Mic, Square, X } from "lucide-react";

export type VoiceLangCode = "en-US" | "fr-FR";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  readonly length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function formatSpokenSegment(
  rawTranscript: string,
  mode: "paragraph" | "bullets"
): string {
  const cleaned = (rawTranscript || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";

  const capFirst = (str: string) =>
    str.length > 0 ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  if (mode === "bullets") {
    // Split spoken sentences into clean capitalized bullet items
    const sentences = cleaned
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim().replace(/^[•\-*]\s*/, ""))
      .filter(Boolean);
    return sentences.map((s) => `• ${capFirst(s)}`).join("\n");
  }

  return capFirst(cleaned);
}

export function mergeSpokenIntoSummary(existing: string, spoken: string): string {
  const addition = formatSpokenSegment(spoken, "paragraph");
  if (!addition) return existing;
  const trimmed = (existing || "").trimEnd();
  if (!trimmed) return addition;
  const needsSpace = !/\s$/.test(trimmed);
  return `${trimmed}${needsSpace ? " " : ""}${addition}`;
}

interface VoiceInputButtonProps {
  mode: "paragraph" | "bullets";
  dark: boolean;
  onFinalTranscript: (rawTranscript: string) => void;
  onNotify?: (msg: string) => void;
  label?: string;
  testId?: string;
}

export default function VoiceInputButton({
  mode,
  dark,
  onFinalTranscript,
  onNotify,
  label = "Dictate",
  testId,
}: VoiceInputButtonProps) {
  const [lang, setLang] = useState<VoiceLangCode>("en-US");
  const [listening, setListening] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [interimText, setInterimText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onFinalRef = useRef(onFinalTranscript);
  const onNotifyRef = useRef(onNotify);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    onNotifyRef.current = onNotify;
  }, [onNotify]);

  // Elapsed recording timer
  useEffect(() => {
    if (!listening) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [listening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore teardown errors
      }
      recognitionRef.current = null;
    };
  }, []);

  const stopRecording = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    recognitionRef.current = null;
    setListening(false);
    setInterimText("");
    setElapsedSec(0);
  }, []);

  const startRecording = useCallback(
    (targetLang: VoiceLangCode) => {
      setNotice(null);
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setNotice(
          "Voice dictation isn't supported in this browser. Try Chrome, Edge, or Safari with microphone access."
        );
        return;
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore previous cleanup errors
      }

      try {
        const recognition = new Ctor();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = targetLang;

        recognition.onstart = () => {
          setElapsedSec(0);
          setInterimText("");
          setListening(true);
        };

        recognition.onresult = (event: SpeechRecognitionEventLike) => {
          let finalChunk = "";
          let interimChunk = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result?.[0]?.transcript || "";
            if (result.isFinal) {
              finalChunk += transcript + " ";
            } else {
              interimChunk += transcript;
            }
          }

          setInterimText(interimChunk.trim());

          const cleanedFinal = finalChunk.trim();
          if (cleanedFinal) {
            onFinalRef.current(cleanedFinal);
            onNotifyRef.current?.(
              mode === "bullets"
                ? "Added dictated bullet to Work Experience"
                : "Added dictated text to Professional Summary"
            );
          }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
          const code = event?.error || "unknown";
          if (code === "not-allowed" || code === "service-not-allowed") {
            setNotice(
              "Microphone permission was denied. Allow mic access in your browser bar and try again."
            );
          } else if (code === "audio-capture") {
            setNotice("No microphone was detected on this device.");
          } else if (code === "no-speech") {
            setNotice("No speech detected — tap Dictate and speak clearly into your microphone.");
          } else if (code === "network") {
            setNotice("Voice recognition requires an active internet connection in this browser.");
          } else if (code !== "aborted") {
            setNotice("Voice dictation paused. Tap Dictate to try again.");
          }
          setListening(false);
          setInterimText("");
          setElapsedSec(0);
          recognitionRef.current = null;
        };

        recognition.onend = () => {
          setListening(false);
          setInterimText("");
          setElapsedSec(0);
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setNotice(
          "Could not start microphone dictation. Check browser mic permissions and try again."
        );
        setListening(false);
        setElapsedSec(0);
        recognitionRef.current = null;
      }
    },
    [mode]
  );

  const handleToggle = () => {
    if (listening) {
      stopRecording();
    } else {
      startRecording(lang);
    }
  };

  const handleLangChange = (nextLang: VoiceLangCode) => {
    setLang(nextLang);
    if (listening) {
      stopRecording();
      window.setTimeout(() => startRecording(nextLang), 120);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="inline-flex items-center gap-1">
        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={listening}
          data-testid={testId}
          title={
            listening
              ? "Stop voice dictation"
              : `Dictate in ${lang === "en-US" ? "English" : "French"}`
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
            listening
              ? "bg-rose-600 border-rose-600 text-white shadow-2xs"
              : dark
              ? "bg-slate-800 border-slate-700 text-slate-200 hover:border-[#1a91f0] hover:text-[#7ac5ff]"
              : "bg-white border-slate-200 text-[#1e2532] hover:border-[#1a91f0] hover:text-[#117dd3]"
          }`}
        >
          {listening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-pulse shrink-0" />
              <Square size={10} className="fill-white shrink-0" />
              <span className="tabular-nums">Stop · {formatElapsed(elapsedSec)}</span>
            </>
          ) : (
            <>
              <Mic size={12} className="text-[#1a91f0] shrink-0" />
              <span>{label}</span>
            </>
          )}
        </button>

        {/* Compact EN / FR Language Selector */}
        <div
          className={`inline-flex items-center rounded-lg border px-1 py-0.5 text-[10px] font-bold ${
            dark
              ? "bg-slate-900 border-slate-700 text-slate-300"
              : "bg-slate-50 border-slate-200 text-slate-600"
          }`}
          title="Dictation language (English / French)"
        >
          <Globe size={10} className="text-[#1a91f0] ml-0.5 mr-1 shrink-0" />
          <select
            aria-label={`Dictation language for ${mode === "bullets" ? "Work Experience" : "Professional Summary"}`}
            value={lang}
            onChange={(e) => handleLangChange(e.target.value as VoiceLangCode)}
            className={`bg-transparent text-[10.5px] font-bold focus:outline-none cursor-pointer pr-0.5 ${
              dark ? "text-slate-200" : "text-[#1e2532]"
            }`}
          >
            <option value="en-US" className={dark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"}>
              EN
            </option>
            <option value="fr-FR" className={dark ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"}>
              FR
            </option>
          </select>
        </div>
      </div>

      {/* Live Interim Transcript Preview while Recording */}
      {listening && (
        <div
          data-testid={testId ? `${testId}-live-preview` : undefined}
          aria-live="polite"
          className={`rounded-xl border px-2.5 py-2 flex items-start gap-2 text-[11px] leading-snug ${
            dark
              ? "bg-rose-950/35 border-rose-500/40 text-rose-100"
              : "bg-rose-50 border-rose-200 text-rose-950"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse mt-1 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-bold text-[10px] uppercase tracking-wider opacity-80">
              Listening ({lang === "en-US" ? "English" : "Français"}) · {formatElapsed(elapsedSec)}
            </p>
            <p className="italic break-words mt-0.5">
              {interimText
                ? `"${interimText}"`
                : mode === "bullets"
                ? "Speak an achievement — it will be formatted as a bullet..."
                : "Speak your summary — finalized phrases appear automatically..."}
            </p>
          </div>
        </div>
      )}

      {/* Graceful Unsupported / Permission Fallback Notice */}
      {notice && (
        <div
          role="status"
          data-testid={testId ? `${testId}-notice` : undefined}
          className={`rounded-xl border px-2.5 py-2 flex items-start justify-between gap-2 text-[11px] leading-snug ${
            dark
              ? "bg-amber-950/35 border-amber-500/40 text-amber-200"
              : "bg-amber-50 border-amber-200 text-amber-900"
          }`}
        >
          <span className="inline-flex items-start gap-1.5">
            <AlertCircle size={13} className="shrink-0 mt-0.5 text-amber-500" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss voice dictation notice"
            className="p-0.5 rounded opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
          >
            <X size={12} />
          </button>
        </div>
      )}
    </div>
  );
}
