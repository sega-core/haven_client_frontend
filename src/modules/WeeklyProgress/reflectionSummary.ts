import { addDays, format, isValid, parseISO } from "date-fns";
import type { TDailyQuestion, TGratitude, TMood } from "../../api";

type History = {
  mood: TMood[];
  gratitude: TGratitude[];
  dailyQuestion: TDailyQuestion[];
};

const dateKey = (value: string) => {
  const date = parseISO(value);
  return isValid(date) ? format(date, "yyyy-MM-dd") : "";
};

export const summarizeHistory = (
  startDate: string,
  length: number,
  history?: History,
) => {
  const days = Array.from({ length }, (_, index) => {
    const date = addDays(parseISO(startDate), index);
    return {
      date,
      key: format(date, "yyyy-MM-dd"),
      active: false,
      mood: undefined as TMood | undefined,
    };
  });
  const byKey = new Map(days.map((day) => [day.key, day]));
  const tagDays = new Map<string, Set<string>>();
  const gratitudes: TGratitude[] = [];
  const answers: TDailyQuestion[] = [];

  for (const mood of history?.mood ?? []) {
    const day = byKey.get(dateKey(mood.createdAt));
    if (!day) continue;
    day.active = true;
    if (!day.mood || Date.parse(mood.createdAt) > Date.parse(day.mood.createdAt)) {
      day.mood = mood;
    }
    for (const tag of mood.tags ?? []) {
      if (!tagDays.has(tag)) tagDays.set(tag, new Set());
      tagDays.get(tag)?.add(day.key);
    }
  }
  for (const entry of history?.gratitude ?? []) {
    const day = byKey.get(dateKey(entry.createdAt));
    if (!day) continue;
    day.active = true;
    gratitudes.push(entry);
  }
  for (const entry of history?.dailyQuestion ?? []) {
    const day = byKey.get(dateKey(entry.createdAt));
    if (!day || !entry.hasAnswered) continue;
    day.active = true;
    answers.push(entry);
  }
  const newestFirst = (a: { createdAt: string }, b: { createdAt: string }) =>
    Date.parse(b.createdAt) - Date.parse(a.createdAt);
  gratitudes.sort(newestFirst);
  answers.sort(newestFirst);
  const tags = Array.from(tagDays, ([tag, dates]) => ({ tag, days: dates.size }))
    .sort((a, b) => b.days - a.days || a.tag.localeCompare(b.tag));

  return {
    days,
    activeDays: days.filter((day) => day.active).length,
    moodDays: days.filter((day) => day.mood).length,
    gratitudes,
    answers,
    tags,
  };
};
