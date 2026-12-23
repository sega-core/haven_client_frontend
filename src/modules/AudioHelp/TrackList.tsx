import { useEffect, useRef, useState } from "react";
import { STATIC_TRACKS } from "./Track.constants";

const timeLabel = (seconds: number) => {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
};

export const TrackList = () => {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState(false);
  const [sleep, setSleep] = useState<{ minutes: number; until: number } | null>(null);

  useEffect(() => {
    if (!sleep) return;
    const timeout = window.setTimeout(() => {
      audio.current?.pause();
      setSleep(null);
    }, Math.max(0, sleep.until - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [sleep]);

  const play = (next: number) => {
    const player = audio.current;
    if (!player) return;
    if (index !== next || error) {
      player.src = STATIC_TRACKS[next].src;
      player.load();
      setIndex(next);
      setPosition(0);
      setDuration(0);
    }
    setError(false);
    void player.play().catch((reason: unknown) => {
      if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(true);
    });
  };
  const toggle = (next: number) => {
    if (index === next && playing) audio.current?.pause();
    else play(next);
  };
  const seek = (value: number) => {
    if (!audio.current || !duration) return;
    audio.current.currentTime = Math.min(duration, Math.max(0, value));
    setPosition(audio.current.currentTime);
  };

  return (
    <section className="grid gap-4">
      <div>
        <h1 className="text-xl font-semibold text-brown-primary">Аудиопрактики</h1>
        <p className="text-sm text-brown-secondary">Выбери запись, устройся удобно и слушай в своём темпе.</p>
      </div>
      <audio ref={audio} preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onTimeUpdate={() => setPosition(audio.current?.currentTime ?? 0)}
        onLoadedMetadata={() => setDuration(Number.isFinite(audio.current?.duration) ? audio.current?.duration ?? 0 : 0)}
        onEnded={() => { if (index !== null) play((index + 1) % STATIC_TRACKS.length); }}
        onError={() => { setError(true); setPlaying(false); }} />
      {index !== null && <div className="rounded-3xl bg-white-primary p-4 grid gap-3">
        <p className="text-xs text-brown-secondary">Сейчас выбран</p>
        <h2 className="font-semibold text-lg text-brown-primary">{STATIC_TRACKS[index].title}</h2>
        <input type="range" min={0} max={duration || 1} step={1} value={Math.min(position, duration || 1)}
          disabled={!duration} onChange={(event) => seek(Number(event.target.value))}
          aria-label="Позиция воспроизведения" className="w-full accent-[#b6875a]" />
        <div className="flex justify-between text-xs text-brown-secondary"><span>{timeLabel(position)}</span><span>{timeLabel(duration)}</span></div>
        <div className="flex justify-center gap-3">
          <button type="button" className="rounded-full bg-beige-tertiary px-4 py-2" onClick={() => play((index - 1 + STATIC_TRACKS.length) % STATIC_TRACKS.length)} aria-label="Предыдущая запись">←</button>
          <button type="button" className="rounded-full bg-beige-primary text-white px-5 py-2" onClick={() => toggle(index)}>{playing ? "Пауза" : "Слушать"}</button>
          <button type="button" className="rounded-full bg-beige-tertiary px-4 py-2" onClick={() => play((index + 1) % STATIC_TRACKS.length)} aria-label="Следующая запись">→</button>
        </div>
      </div>}
      {error && <p role="alert" className="text-sm text-brown-primary">Не удалось воспроизвести запись. Нажми «Слушать», чтобы повторить.</p>}
      <div className="grid gap-2">
        {STATIC_TRACKS.map((track, i) => <button key={track.id} type="button" onClick={() => toggle(i)}
          className={"flex items-center gap-3 text-left rounded-2xl p-3 " + (index === i ? "bg-beige-secondary" : "bg-white-primary")}>
          <span className={"grid place-items-center w-10 h-10 rounded-xl " + track.coverColor} aria-hidden="true">{index === i && playing ? "Ⅱ" : "▶"}</span>
          <span className="grid"><strong className="text-brown-primary">{track.title}</strong><span className="text-xs text-brown-secondary">{track.artist}</span></span>
          <span className="sr-only">{index === i && playing ? "Пауза" : "Слушать"}</span>
        </button>)}
      </div>
      <label className="flex items-center justify-between gap-2 text-sm text-brown-primary">
        Таймер остановки
        <select className="rounded-xl bg-white-primary p-2" value={sleep?.minutes ?? 0}
          onChange={(event) => {
            const minutes = Number(event.target.value);
            setSleep(minutes ? { minutes, until: Date.now() + minutes * 60000 } : null);
          }}>
          <option value={0}>Выключен</option>
          <option value="15">15 минут</option><option value="30">30 минут</option><option value="60">60 минут</option>
        </select>
      </label>
    </section>
  );
};
