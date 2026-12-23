import { useMemo, useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, format, isValid, parseISO, startOfMonth, subMonths } from "date-fns";
import { ru } from "date-fns/locale";
import type { TDailyQuestion, TGratitude, TMetaCard, TMood } from "../../api";
import { useGetProgressRange } from "../../hooks/useProgress";
import { DayDetailsModal } from "./DayDetailsModal";

export const MOOD_CONFIG = {
  1: { emoji: "😞", bgColor: "rgba(82, 47, 41, 0.25)", label: "Ужасно" },
  2: { emoji: "😐", bgColor: "rgba(26, 32, 22, 0.25)", label: "Плохо" },
  3: { emoji: "🙂", bgColor: "rgba(92, 107, 68, 0.25)", label: "Нормально" },
  4: { emoji: "😊", bgColor: "rgba(202, 181, 143, 0.3)", label: "Хорошо" },
  5: { emoji: "😁", bgColor: "rgba(208, 207, 140, 0.35)", label: "Супер" },
};

type Kind = "mood" | "gratitude" | "question" | "meta";
type Filter = "all" | Kind;
type DayData = {
  mood?: TMood;
  gratitude: TGratitude[];
  dailyQuestion?: TDailyQuestion;
  metaCard?: TMetaCard;
};
const filters: { key: Filter; label: string; color: string }[] = [
  { key: "all", label: "Все", color: "#b6875a" },
  { key: "mood", label: "Настроение", color: "#5c6b44" },
  { key: "gratitude", label: "Благодарность", color: "#b6875a" },
  { key: "question", label: "Вопросы", color: "#a486a8" },
  { key: "meta", label: "Карты", color: "#728ea4" },
];
const kinds = (day?: DayData): Kind[] => {
  if (!day) return [];
  const result: Kind[] = [];
  if (day.mood) result.push("mood");
  if (day.gratitude.length) result.push("gratitude");
  if (day.dailyQuestion?.hasAnswered) result.push("question");
  if (day.metaCard?.answer?.seen) result.push("meta");
  return result;
};
const keyOf = (value: string) => {
  const date = parseISO(value);
  return isValid(date) ? format(date, "yyyy-MM-dd") : "";
};

export const Calendar = () => {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const history = useGetProgressRange({
    startDate: format(startOfMonth(month), "yyyy-MM-dd"),
    endDate: format(endOfMonth(month), "yyyy-MM-dd"),
  });
  const byDay = useMemo(() => {
    const result = new Map<string, DayData>();
    const get = (date: string) => {
      const key = keyOf(date);
      if (!key) return undefined;
      if (!result.has(key)) result.set(key, { gratitude: [] });
      return result.get(key);
    };
    for (const entry of history.data?.mood ?? []) {
      const day = get(entry.createdAt);
      if (day) day.mood = entry;
    }
    for (const entry of history.data?.gratitude ?? []) get(entry.createdAt)?.gratitude.push(entry);
    for (const entry of history.data?.dailyQuestion ?? []) {
      const day = get(entry.createdAt);
      if (day && entry.hasAnswered) day.dailyQuestion = entry;
    }
    for (const entry of history.data?.metaCard ?? []) {
      const day = get(entry.createdAt);
      if (day && entry.answer?.seen) day.metaCard = entry;
    }
    return result;
  }, [history.data]);
  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: 0, mood: 0, gratitude: 0, question: 0, meta: 0 };
    for (const day of byDay.values()) {
      const types = kinds(day);
      if (types.length) result.all += 1;
      for (const type of types) result[type] += 1;
    }
    return result;
  }, [byDay]);
  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const offset = (month.getDay() + 6) % 7;
  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="grid gap-3">
      <div className="bg-white-primary rounded-2xl p-4 grid gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold text-brown-primary capitalize">{format(month, "LLLL yyyy", { locale: ru })}</h2>
          <div className="flex gap-2">
            <button type="button" className="rounded-full bg-beige-tertiary w-9 h-9" aria-label="Предыдущий месяц" onClick={() => setMonth(subMonths(month, 1))}>←</button>
            <button type="button" className="rounded-full bg-beige-tertiary w-9 h-9" aria-label="Следующий месяц" onClick={() => setMonth(addMonths(month, 1))}>→</button>
          </div>
        </div>
        {history.isLoading ? <p role="status" className="text-sm text-brown-secondary">Загружаем записи…</p> :
          history.isError && !history.data ? <div className="grid gap-2">
            <p className="text-sm text-brown-secondary">Не удалось загрузить календарь.</p>
            <button type="button" className="text-left underline text-brown-primary" onClick={() => { void history.refetch(); }}>Повторить</button>
          </div> : <>
            <p className="text-sm text-brown-secondary">Дней с записями за месяц · {counts.all}</p>
            <div className="grid gap-2">
              <h3 className="text-sm font-semibold text-brown-primary">Показать дни с записями</h3>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Тип записи">
                {filters.map((item) => <button type="button" key={item.key} aria-pressed={filter === item.key}
                  onClick={() => setFilter(item.key)}
                  className={"rounded-full px-3 py-2 text-xs text-brown-primary " + (filter === item.key ? "bg-beige-secondary font-semibold" : "bg-beige-tertiary")}>
                  {item.label} · {counts[item.key]}
                </button>)}
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day) => <span key={day} className="text-center text-xs text-brown-secondary">{day}</span>)}
              {Array.from({ length: offset }, (_, i) => <span key={"empty-" + i} />)}
              {days.map((date) => {
                const key = format(date, "yyyy-MM-dd");
                const day = byDay.get(key);
                const types = kinds(day);
                const matches = filter === "all" ? types.length > 0 : types.includes(filter);
                return <button type="button" key={key} onClick={() => setSelected(date)}
                  aria-label={format(date, "d MMMM", { locale: ru }) + (types.length ? ", есть записи" : ", нет записей")}
                  className={"aspect-square rounded-lg grid place-content-center gap-1 text-sm text-brown-primary " +
                    (key === today ? "ring-1 ring-beige-primary " : "") + (matches ? "bg-beige-secondary" : "bg-beige-tertiary")}>
                  <span>{format(date, "d")}</span>
                  <span className="flex justify-center gap-0.5 min-h-1">
                    {types.filter((type) => filter === "all" || type === filter).map((type) => (
                      <span key={type} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: filters.find((item) => item.key === type)?.color }} />
                    ))}
                  </span>
                </button>;
              })}
            </div>
            <p className="text-xs text-brown-secondary">Выбери день, чтобы открыть его записи.</p>
          </>}
      </div>
      <DayDetailsModal isOpen={!!selected} onClose={() => setSelected(null)}
        date={selected ?? new Date()} dayData={selected ? byDay.get(format(selected, "yyyy-MM-dd")) : undefined} />
    </div>
  );
};
