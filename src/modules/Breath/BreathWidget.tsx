import { useCallback, useEffect, useRef, useState } from "react";
import type { BreathPractice } from "./breathPractices";

type Status = "idle" | "running" | "paused" | "completed";

const phaseAt = (practice: BreathPractice, elapsed: number) => {
  const cycle = practice.phases.reduce((sum, phase) => sum + phase.seconds, 0);
  const position = (elapsed / 1000) % cycle;
  let offset = 0;
  for (let index = 0; index < practice.phases.length; index += 1) {
    const phase = practice.phases[index];
    if (position < offset + phase.seconds) {
      return {
        phase,
        progress: (position - offset) / phase.seconds,
        key: Math.floor(elapsed / 1000 / cycle) + ":" + index,
      };
    }
    offset += phase.seconds;
  }
  return { phase: practice.phases[0], progress: 0, key: "0:0" };
};

const formatTime = (seconds: number) =>
  Math.floor(seconds / 60).toString().padStart(2, "0") + ":" + (seconds % 60).toString().padStart(2, "0");

export const BreathWidget = ({ practice }: { practice: BreathPractice }) => {
  const [duration, setDuration] = useState(practice.durations[0]);
  const [status, setStatus] = useState<Status>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [sound, setSound] = useState(false);
  const base = useRef(0);
  const startedAt = useRef(0);
  const audio = useRef<AudioContext | null>(null);
  const lastCue = useRef("");
  const cycleSeconds = practice.phases.reduce((sum, phase) => sum + phase.seconds, 0);
  const targetMs = Math.ceil(duration / cycleSeconds) * cycleSeconds * 1000;
  const phaseInfo = phaseAt(practice, elapsed);
  const remaining = Math.ceil(Math.max(0, targetMs - elapsed) / 1000);
  const scale = phaseInfo.phase.motion === "expand" ? 0.72 + phaseInfo.progress * 0.28
    : phaseInfo.phase.motion === "contract" ? 1 - phaseInfo.progress * 0.28
      : phaseInfo.phase.motion === "full" ? 1 : 0.72;

  const playCue = useCallback(() => {
    const ctx = audio.current;
    if (!ctx || ctx.state !== "running") return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.value = 440;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(now);
    oscillator.stop(now + 0.46);
  }, []);

  const pause = useCallback(() => {
    const value = Math.min(targetMs, base.current + performance.now() - startedAt.current);
    base.current = value;
    setElapsed(value);
    setStatus(value >= targetMs ? "completed" : "paused");
  }, [targetMs]);

  useEffect(() => {
    if (status !== "running") return;
    const interval = window.setInterval(() => {
      const value = Math.min(targetMs, base.current + performance.now() - startedAt.current);
      setElapsed(value);
      if (value >= targetMs) {
        base.current = targetMs;
        setStatus("completed");
      }
    }, 50);
    const onVisibility = () => { if (document.hidden) pause(); };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [status, targetMs, pause]);

  useEffect(() => {
    if (status !== "running" || !sound || lastCue.current === phaseInfo.key) return;
    lastCue.current = phaseInfo.key;
    playCue();
  }, [status, sound, phaseInfo.key, playCue]);

  useEffect(() => () => {
    if (audio.current) {
      void audio.current.close().catch(() => undefined);
      audio.current = null;
    }
  }, []);

  const start = () => {
    if (sound) {
      try {
        const AudioClass = window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioClass && !audio.current) audio.current = new AudioClass();
        if (audio.current?.state === "suspended") void audio.current.resume().catch(() => undefined);
      } catch {
        setSound(false);
      }
    }
    if (status !== "paused") {
      base.current = 0;
      setElapsed(0);
    }
    lastCue.current = "";
    startedAt.current = performance.now();
    setStatus("running");
  };

  const reset = () => {
    base.current = 0;
    lastCue.current = "";
    setElapsed(0);
    setStatus("idle");
  };

  return (
    <div className="grid gap-4 text-center text-brown-primary">
      <div className="relative mx-auto grid h-60 w-60 max-w-full place-items-center">
        <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="110" cy="110" r="101" fill="none" stroke="var(--stroke-beige-secondary)" strokeWidth="4" />
          <circle cx="110" cy="110" r="101" fill="none" stroke={practice.colors[1]} strokeWidth="4"
            strokeLinecap="round" strokeDasharray={2 * Math.PI * 101}
            strokeDashoffset={2 * Math.PI * 101 * (1 - (status === "idle" ? 0 : phaseInfo.progress))} />
        </svg>
        <div className="breath-orb h-40 w-40 rounded-full"
          style={{ background: "radial-gradient(circle at 35% 30%, " + practice.colors[0] + ", " + practice.colors[2] + " 55%, " + practice.colors[1] + ")",
            transform: "scale(" + (status === "idle" ? 0.72 : status === "completed" ? 0.72 : scale) + ")" }} />
        <span className="absolute rounded-full bg-white-primary/80 px-3 py-1 text-sm font-semibold">
          {status === "completed" ? "Готово" : status === "idle" ? "Начало" : status === "paused" ? "Пауза" : phaseInfo.phase.label}
        </span>
      </div>
      <div>
        <p className="text-2xl font-semibold tabular-nums" aria-label="Оставшееся время">{formatTime(remaining)}</p>
        <p className="text-sm text-brown-secondary" aria-live="polite">
          {status === "running" ? phaseInfo.phase.label : status === "completed" ? "Практика завершена" : status === "paused" ? "Продолжи, когда будет удобно" : "Следуй за кругом в удобном темпе"}
        </p>
      </div>
      {status === "idle" && (
        <div className="flex flex-wrap justify-center gap-2 text-xs text-brown-primary" aria-label="Фазы одного цикла">
          {practice.phases.map((phase) => (
            <span key={phase.label} className="rounded-full bg-beige-tertiary px-3 py-1">
              {phase.label} · {phase.seconds} с
            </span>
          ))}
        </div>
      )}
      {(status === "idle" || status === "completed") && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Длительность">
          {practice.durations.map((seconds) => (
            <button type="button" key={seconds} aria-pressed={duration === seconds}
              onClick={() => { setDuration(seconds); reset(); }}
              className={"rounded-full px-3 py-2 text-sm " + (duration === seconds ? "bg-beige-secondary font-semibold" : "bg-beige-tertiary")}>
              {practice.id === "478" ? "4 цикла" : "≈ " + seconds / 60 + " мин"}
            </button>
          ))}
        </div>
      )}
      <label className="flex items-center justify-center gap-2 text-sm">
        <input type="checkbox" checked={sound} disabled={status === "running"} onChange={(event) => setSound(event.target.checked)} />
        Звуковые сигналы
      </label>
      <div className="flex gap-2">
        {status !== "idle" && status !== "completed" && (
          <button type="button" onClick={reset} className="flex-1 rounded-full bg-beige-tertiary px-4 py-3">Сбросить</button>
        )}
        <button type="button" onClick={status === "running" ? pause : start}
          className="flex-1 rounded-full bg-beige-primary px-4 py-3 font-semibold text-white">
          {status === "running" ? "Пауза" : status === "paused" ? "Продолжить" : status === "completed" ? "Повторить" : "Начать"}
        </button>
      </div>
      <p className="text-xs text-brown-secondary">Дыши комфортно. Если закружилась голова или стало неприятно, остановись и вернись к обычному дыханию.</p>
    </div>
  );
};
