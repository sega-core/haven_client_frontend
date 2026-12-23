import { useMemo, useState } from "react";
import { addDays, format, isValid, parseISO } from "date-fns";
import { ru } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import type { TDailyQuestion, TGratitude, TMood } from "../../api";
import { ROUTES } from "../../containers/Routes/Routes.constants";

type RangeData = {
  mood: TMood[];
  gratitude: TGratitude[];
  dailyQuestion: TDailyQuestion[];
};

type Props = {
  startDate: string;
  data?: RangeData;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
};

const moodLabels: Record<number, string> = {
  1: "Ужасно",
  2: "Плохо",
  3: "Нормально",
  4: "Хорошо",
  5: "Супер",
};

const dayKey = (value: string) => {
  const date = parseISO(value);
  return isValid(date) ? format(date, "yyyy-MM-dd") : "";
};

export const WeeklyProgress = ({
  startDate,
  data,
  isLoading,
  isError,
  onRetry,
}: Props) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const summary = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = addDays(parseISO(startDate), index);
      return { date, key: format(date, "yyyy-MM-dd"), mood: undefined as TMood | undefined };
    });
    const byKey = new Map(days.map((day) => [day.key, day]));
    const active = new Set<string>();
    let gratitude = 0;
    let answers = 0;
    for (const mood of data?.mood ?? []) {
      const day = byKey.get(dayKey(mood.createdAt));
      if (!day) continue;
      active.add(day.key);
      if (!day.mood || Date.parse(mood.createdAt) > Date.parse(day.mood.createdAt)) {
        day.mood = mood;
      }
    }
    for (const entry of data?.gratitude ?? []) {
      const key = dayKey(entry.createdAt);
      if (!byKey.has(key)) continue;
      active.add(key);
      gratitude += 1;
    }
    for (const entry of data?.dailyQuestion ?? []) {
      const key = dayKey(entry.createdAt);
      if (!byKey.has(key) || !entry.hasAnswered) continue;
      active.add(key);
      answers += 1;
    }
    return { days, activeDays: active.size, gratitude, answers };
  }, [data, startDate]);

  return (
    <section className="rounded-2xl bg-white-primary p-4 grid gap-3" aria-label="Прогресс за неделю">
      <div>
        <p className="text-sm text-brown-secondary">Последние 7 дней</p>
        <h2 className="text-lg font-semibold text-brown-primary">Твой путь в Haven</h2>
      </div>
      {isLoading ? (
        <p className="text-sm text-brown-secondary" role="status">Загружаем историю…</p>
      ) : isError ? (
        <div className="grid gap-2">
          <p className="text-sm text-brown-secondary">Не удалось загрузить историю.</p>
          <button type="button" className="text-brown-primary underline text-left" onClick={onRetry}>
            Попробовать снова
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-baseline gap-2 text-brown-primary">
            <span className="text-2xl font-semibold">{summary.activeDays} из 7</span>
            <span className="text-sm">дней с записями</span>
          </div>
          <div
            className="grid grid-cols-7 gap-1"
            role="img"
            aria-label={summary.activeDays + " из 7 дней с записями"}
          >
            {summary.days.map((day) => {
              const hasEntry = (data?.mood ?? []).some((entry) => dayKey(entry.createdAt) === day.key)
                || (data?.gratitude ?? []).some((entry) => dayKey(entry.createdAt) === day.key)
                || (data?.dailyQuestion ?? []).some((entry) => entry.hasAnswered && dayKey(entry.createdAt) === day.key);
              return (
                <div key={day.key} className="grid gap-1 text-center">
                  <div className={"h-2 rounded-full " + (hasEntry ? "bg-beige-primary" : "bg-beige-tertiary")} />
                  <span className="text-xs text-brown-secondary">{format(day.date, "EEEEEE", { locale: ru })}</span>
                </div>
              );
            })}
          </div>
          <p className="text-sm text-brown-secondary">
            {summary.activeDays
              ? "Записи помогают замечать изменения и возвращаться к важным моментам."
              : "Сделай первую запись, чтобы начать собирать свою историю."}
          </p>
          <button
            type="button"
            className="text-left text-brown-primary font-medium underline"
            aria-expanded={expanded}
            aria-controls="weekly-progress-details"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Свернуть итог" : "Посмотреть итог недели"}
          </button>
          {expanded && (
            <div id="weekly-progress-details" className="grid gap-3 border-t border-beige-tertiary pt-3">
              <div className="grid grid-cols-2 gap-2 text-sm text-brown-primary">
                <div className="rounded-xl bg-beige-tertiary p-3">
                  <strong className="block text-lg">{summary.gratitude}</strong> Благодарностей
                </div>
                <div className="rounded-xl bg-beige-tertiary p-3">
                  <strong className="block text-lg">{summary.answers}</strong> Ответов на вопросы
                </div>
              </div>
              <h3 className="font-medium text-brown-primary">Настроение по дням</h3>
              <div className="grid grid-cols-7 gap-1" aria-label="История настроения">
                {summary.days.map((day) => (
                  <div key={day.key} className="grid gap-1 text-center">
                    <div className="h-20 rounded-lg bg-beige-tertiary flex items-end justify-center p-1">
                      {day.mood && (
                        <div
                          className="w-full rounded-md bg-beige-primary"
                          style={{ height: day.mood.level * 18 + "%" }}
                          title={moodLabels[day.mood.level]}
                        />
                      )}
                    </div>
                    <span className="text-xs text-brown-secondary">{format(day.date, "dd.MM")}</span>
                    <span className="text-xs text-brown-primary break-words">
                      {day.mood ? moodLabels[day.mood.level] : "Нет записи"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-brown-secondary">Если за день несколько отметок, показана последняя.</p>
              <button
                type="button"
                className="text-left text-brown-primary font-medium underline"
                onClick={() => navigate(ROUTES.ARCHIVE)}
              >
                Открыть архив записей
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
