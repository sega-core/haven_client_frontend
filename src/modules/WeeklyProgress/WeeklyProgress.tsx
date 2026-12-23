import { useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { useGetProgressRange } from "../../hooks/useProgress";
import { ROUTES } from "../../containers/Routes/Routes.constants";
import { MOOD_TAGS_MAP } from "../Mood/Mood.constants";
import { summarizeHistory } from "./reflectionSummary";

const moodLabels: Record<number, string> = {
  1: "Ужасно",
  2: "Плохо",
  3: "Нормально",
  4: "Хорошо",
  5: "Супер",
};

type Summary = ReturnType<typeof summarizeHistory>;

const MoodChart = ({ days }: { days: Summary["days"] }) => {
  const [selectedKey, setSelectedKey] = useState("");
  const points = days.flatMap((day, index) => day.mood ? [{
    key: day.key,
    date: day.date,
    mood: day.mood,
    x: 25 + index * 282 / Math.max(1, days.length - 1),
    y: 108 - (day.mood.level - 1) * 23,
    index,
  }] : []);
  const selected = points.find((point) => point.key === selectedKey) ?? points[points.length - 1];

  if (!selected) {
    return <p className="text-sm text-brown-secondary">Отметь настроение, и здесь появится история по дням.</p>;
  }

  return (
    <div className="grid gap-2">
      <svg viewBox="0 0 320 132" className="w-full" role="img"
        aria-label="График отметок настроения. Пропущенные дни не соединены.">
        {[1, 2, 3, 4, 5].map((level) => {
          const y = 108 - (level - 1) * 23;
          return <g key={level}>
            <line x1="25" x2="307" y1={y} y2={y} stroke="var(--stroke-beige-secondary)" />
            <text x="12" y={y + 4} fontSize="11" textAnchor="middle" fill="var(--text-brown-primary)">{level}</text>
          </g>;
        })}
        {points.map((point, index) => {
          const previous = points[index - 1];
          return <g key={point.key}>
            {previous && previous.index === point.index - 1 &&
              <line x1={previous.x} y1={previous.y} x2={point.x} y2={point.y}
                stroke="var(--stroke-beige-primary)" strokeWidth="2.5" />}
            <circle cx={point.x} cy={point.y} r={point.key === selected.key ? 5 : 3.5}
              fill="var(--background-beige-primary)" />
          </g>;
        })}
        <text x="25" y="126" fontSize="10" fill="var(--text-brown-primary)">{format(days[0].date, "d MMM", { locale: ru })}</text>
        <text x="307" y="126" fontSize="10" textAnchor="end" fill="var(--text-brown-primary)">{format(days[days.length - 1].date, "d MMM", { locale: ru })}</text>
      </svg>
      <label className="grid gap-1 text-sm text-brown-primary">
        Отметка за день
        <select className="rounded-xl bg-beige-tertiary p-2 text-brown-primary"
          value={selected.key} onChange={(event) => setSelectedKey(event.target.value)}>
          {[...points].reverse().map((point) => (
            <option key={point.key} value={point.key}>
              {format(point.date, "d MMMM", { locale: ru })} · {moodLabels[point.mood.level]}
            </option>
          ))}
        </select>
      </label>
      {!!selected.mood.tags?.length && <p className="text-sm text-brown-secondary">
        Чувства · {selected.mood.tags.map((tag) => MOOD_TAGS_MAP[tag]?.label).filter(Boolean).join(", ") || "без названий"}
      </p>}
      {selected.mood.comment && <p className="text-sm text-brown-primary line-clamp-3">{selected.mood.comment}</p>}
      <p className="text-xs text-brown-secondary">Шкала от 1 «Ужасно» до 5 «Супер». За день показана последняя отметка.</p>
    </div>
  );
};

export const WeeklyProgress = () => {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<7 | 30>(7);
  const today = format(new Date(), "yyyy-MM-dd");
  const dates = useMemo(() => {
    const end = new Date(today + "T12:00:00");
    return {
      start: format(subDays(end, period - 1), "yyyy-MM-dd"),
      previousStart: format(subDays(end, period * 2 - 1), "yyyy-MM-dd"),
      previousEnd: format(subDays(end, period), "yyyy-MM-dd"),
    };
  }, [today, period]);
  const history = useGetProgressRange({ startDate: dates.start, endDate: today });
  const previous = useGetProgressRange({ startDate: dates.previousStart, endDate: dates.previousEnd });
  const summary = useMemo(() => summarizeHistory(dates.start, period, history.data), [dates.start, period, history.data]);
  const prior = useMemo(() => summarizeHistory(dates.previousStart, period, previous.data), [dates.previousStart, period, previous.data]);
  const topTag = summary.tags.find((item) => item.days >= 2 && MOOD_TAGS_MAP[item.tag]);
  const moodLevels = new Set(summary.days.flatMap((day) => day.mood ? [day.mood.level] : []));
  const canCompare = !!previous.data && !previous.isError && prior.activeDays >= 3 && summary.activeDays >= 3;

  return (
    <section id="reflection-statistics" className="rounded-2xl bg-white-primary p-4 grid gap-4" aria-label="Статистика дневника">
      <div className="grid gap-2">
        <p className="text-sm text-brown-secondary">Твой путь в Haven</p>
        <h2 className="text-lg font-semibold text-brown-primary">Статистика дневника</h2>
        <div className="flex gap-2" role="group" aria-label="Период статистики">
          {([7, 30] as const).map((value) => (
            <button type="button" key={value} aria-pressed={period === value}
              onClick={() => setPeriod(value)}
              className={"rounded-full px-4 py-2 text-sm text-brown-primary " +
                (period === value ? "bg-beige-secondary font-semibold" : "bg-beige-tertiary")}>
              {value} дней
            </button>
          ))}
        </div>
      </div>
      {history.isLoading ? <p role="status" className="text-sm text-brown-secondary">Загружаем историю…</p> :
        history.isError && !history.data ? <div className="grid gap-2">
          <p className="text-sm text-brown-secondary">Не удалось загрузить историю.</p>
          <button type="button" className="text-left underline text-brown-primary" onClick={() => { void history.refetch(); }}>Попробовать снова</button>
        </div> : (
          <>
            <div className="grid gap-1 text-brown-primary">
              <p><strong className="text-2xl">{summary.activeDays} из {period}</strong> <span className="text-sm">дней с записями</span></p>
              <p className="text-xs text-brown-secondary">
                {previous.isLoading ? "Загружаем сравнение…" : previous.isError
                  ? "Сравнение временно недоступно."
                  : canCompare
                    ? "За предыдущие " + period + " дней было " + prior.activeDays + " дней с записями."
                    : "Сравнение появится, когда в обоих периодах будет хотя бы 3 дня с записями."}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-brown-primary">
              {[
                [summary.moodDays, "Дней с настроением"],
                [summary.gratitudes.length, "Благодарностей"],
                [summary.answers.length, "Ответов"],
              ].map(([count, label]) => (
                <div key={label} className="rounded-xl bg-beige-tertiary p-2">
                  <strong className="block text-xl">{count}</strong>
                  <span className="text-xs">{label}</span>
                </div>
              ))}
            </div>
            <div className="grid gap-2">
              <h3 className="font-semibold text-brown-primary">Настроение по дням</h3>
              <MoodChart key={period} days={summary.days} />
            </div>
            <div className="rounded-xl bg-beige-tertiary p-3 grid gap-1">
              <h3 className="font-semibold text-brown-primary">Что можно заметить</h3>
              <p className="text-sm text-brown-primary">
                {topTag
                  ? "Чувство «" + MOOD_TAGS_MAP[topTag.tag].label + "» встречалось в " + topTag.days + " дн. с отметками. Вспомни, что происходило в эти дни."
                  : summary.moodDays >= 3
                    ? "За " + summary.moodDays + " дн. ты выбирал(а) " + moodLevels.size + " из 5 уровней настроения. Открой отметки за разные дни и сравни контекст."
                    : "Когда появятся повторяющиеся отметки чувств, здесь можно будет увидеть их и вспомнить контекст."}
              </p>
              {topTag && <p className="text-xs text-brown-secondary">Наблюдение основано на выбранных тобой отметках.</p>}
            </div>
            {!!(summary.gratitudes.length || summary.answers.length) && (
              <details className="text-brown-primary">
                <summary className="cursor-pointer font-medium">Вернуться к последним записям</summary>
                <div className="grid gap-3 pt-3 text-sm">
                  {summary.gratitudes[0] && <div>
                    <p className="text-xs text-brown-secondary">Благодарность · {format(new Date(summary.gratitudes[0].createdAt), "d MMM", { locale: ru })}</p>
                    <p className="line-clamp-3">{summary.gratitudes[0].comment}</p>
                  </div>}
                  {summary.answers[0] && <div>
                    <p className="text-xs text-brown-secondary">Вопрос дня</p>
                    <p className="font-medium">{summary.answers[0].question}</p>
                    <p className="line-clamp-3">{summary.answers[0].userAnswer}</p>
                  </div>}
                </div>
              </details>
            )}
            <button type="button" className="text-left text-brown-primary font-medium underline"
              onClick={() => navigate(ROUTES.ARCHIVE)}>Открыть архив записей</button>
          </>
        )}
    </section>
  );
};
