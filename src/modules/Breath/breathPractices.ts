export type BreathPhase = {
  label: string;
  seconds: number;
  motion: "expand" | "contract" | "full" | "empty";
};

export type BreathPractice = {
  id: string;
  title: string;
  description: string;
  rhythm: string;
  phases: BreathPhase[];
  durations: number[];
  colors: [string, string, string];
  artwork: "square" | "waves" | "sun" | "moon" | "petals";
};

const inhale = (seconds: number): BreathPhase => ({ label: "Вдох", seconds, motion: "expand" });
const exhale = (seconds: number): BreathPhase => ({ label: "Выдох", seconds, motion: "contract" });

export const BREATH_PRACTICES: BreathPractice[] = [
  {
    id: "box",
    title: "Квадратное дыхание",
    description: "Четыре равные фазы с паузами после вдоха и выдоха.",
    rhythm: "4 · 4 · 4 · 4",
    phases: [inhale(4), { label: "Пауза после вдоха", seconds: 4, motion: "full" }, exhale(4), { label: "Пауза после выдоха", seconds: 4, motion: "empty" }],
    durations: [60, 180, 300, 600],
    colors: ["#e0e8d1", "#738661", "#b4c39d"],
    artwork: "square",
  },
  {
    id: "long-exhale",
    title: "Длинный выдох",
    description: "Мягкий вдох и более длинный выдох без задержек.",
    rhythm: "4 · 6",
    phases: [inhale(4), exhale(6)],
    durations: [60, 180, 300, 600],
    colors: ["#d9e8e4", "#53837d", "#9fc2ba"],
    artwork: "waves",
  },
  {
    id: "even",
    title: "Ровное дыхание",
    description: "Одинаковая длина вдоха и выдоха в спокойном ритме.",
    rhythm: "5 · 5",
    phases: [inhale(5), exhale(5)],
    durations: [60, 180, 300, 600],
    colors: ["#f3e4c4", "#a77a3d", "#dfc18a"],
    artwork: "sun",
  },
  {
    id: "478",
    title: "Дыхание 4–7–8",
    description: "Четыре цикла с паузой после вдоха и плавным выдохом.",
    rhythm: "4 · 7 · 8",
    phases: [inhale(4), { label: "Пауза после вдоха", seconds: 7, motion: "full" }, exhale(8)],
    durations: [76],
    colors: ["#e8dfea", "#80688a", "#bda8c6"],
    artwork: "moon",
  },
  {
    id: "gentle",
    title: "Мягкий ритм",
    description: "Короткий вдох и спокойный выдох для начала практики.",
    rhythm: "3 · 4",
    phases: [inhale(3), exhale(4)],
    durations: [60, 180, 300],
    colors: ["#f1ded3", "#ac735c", "#d9ad98"],
    artwork: "petals",
  },
];
