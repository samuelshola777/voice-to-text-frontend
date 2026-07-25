"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

interface TextToSpeechProps {
  text: string;
  className?: string;
  buttonSize?: "small" | "normal";
}

export function TextToSpeech({ text, className = "", buttonSize = "normal" }: TextToSpeechProps) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handlePlay() {
    if (!supported || !text.trim()) return;

    const synth = window.speechSynthesis;
    if (paused) {
      synth.resume();
      setPaused(false);
      setSpeaking(true);
      return;
    }

    synth.cancel(); // cancel existing utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };

    synth.speak(utterance);
    setSpeaking(true);
    setPaused(false);
  }

  function handlePause() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.pause();
      setPaused(true);
      setSpeaking(false);
    }
  }

  function handleStop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      setPaused(false);
    }
  }

  if (!supported) return null;

  const btnClass = `button button-secondary ${buttonSize === "small" ? "button-small" : ""} ${className}`;

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}>
      {!speaking && !paused ? (
        <button
          type="button"
          className={btnClass}
          onClick={handlePlay}
          disabled={!text.trim()}
          title="Read note text out loud"
        >
          <Volume2 aria-hidden="true" size={buttonSize === "small" ? 15 : 18} />
          <span>Read Aloud</span>
        </button>
      ) : speaking ? (
        <>
          <button
            type="button"
            className={btnClass}
            onClick={handlePause}
            title="Pause speech"
          >
            <Pause aria-hidden="true" size={buttonSize === "small" ? 15 : 18} />
            <span>Pause</span>
          </button>
          <button
            type="button"
            className="button button-danger-ghost button-small"
            onClick={handleStop}
            title="Stop speech"
          >
            <Square aria-hidden="true" size={14} />
            <span>Stop</span>
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className={btnClass}
            onClick={handlePlay}
            title="Resume speech"
          >
            <Play aria-hidden="true" size={buttonSize === "small" ? 15 : 18} />
            <span>Resume</span>
          </button>
          <button
            type="button"
            className="button button-danger-ghost button-small"
            onClick={handleStop}
            title="Stop speech"
          >
            <Square aria-hidden="true" size={14} />
            <span>Stop</span>
          </button>
        </>
      )}
    </div>
  );
}
