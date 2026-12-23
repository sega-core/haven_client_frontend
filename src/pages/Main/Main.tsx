import { WeeklyProgress } from "../../modules/WeeklyProgress/WeeklyProgress";
import { ProgressLineZen } from "../../components/ProgressLineZen";
import { GratitudeCard } from "../../modules/Gratitude";
import { MoodCard } from "../../modules/Mood";
import { TargetCards } from "../../modules/Targets";
import { DailyQuestionCard } from "../../modules/DailyQuestion";
import { EOnboardingTargetId, useGetProgress } from "../../hooks";
import { SkeletonMetric } from "../../components/Skeleton";
import { Card } from "../../components/Card";

export const Main = () => {
  const { data, isLoading } = useGetProgress();
  const trackers = [
    { label: "Настроение", id: EOnboardingTargetId.MOOD, done: !!data?.mood?.isDone },
    { label: "Благодарность", id: EOnboardingTargetId.GRATITUDE, done: !!data?.gratitude?.isDone },
    { label: "Вопрос дня", id: EOnboardingTargetId.DAILY_QUESTION, done: !!data?.dailyQuestion?.isDone },
  ];

  return (
    <div className="grid gap-4 w-full">
      <Card />
      <div id={EOnboardingTargetId.PROGRESS_LINE}>
        <ProgressLineZen goal={data?.progressPoint} />
      </div>
      {!isLoading && data && <section className="rounded-2xl bg-white-primary p-4 grid gap-2">
        <h2 className="font-semibold text-brown-primary">Сегодняшние записи</h2>
        <p className="text-sm text-brown-secondary">{trackers.filter((item) => item.done).length} из 3 заполнено</p>
        <div className="flex flex-wrap gap-2">
          {trackers.map((item) => <button type="button" key={item.id}
            className={"rounded-full px-3 py-2 text-sm text-brown-primary " + (item.done ? "bg-cold-green-secondary" : "bg-beige-tertiary")}
            onClick={() => document.getElementById(item.id)?.scrollIntoView({ block: "start" })}>
            {item.done ? "✓ " : "○ "}{item.label}
          </button>)}
        </div>
      </section>}
      <WeeklyProgress />
      <TargetCards />
      <SkeletonMetric isLoading={isLoading}>
        <div id={EOnboardingTargetId.MOOD}>
          <MoodCard data={data?.mood} />
          <p className="px-2 pt-1 text-xs text-brown-secondary">
            Отметки появятся в <a className="underline" href="#reflection-statistics">графике настроения</a>.
          </p>
        </div>
        <div id={EOnboardingTargetId.GRATITUDE}>
          <GratitudeCard data={data?.gratitude.listOfGratitude} />
          <p className="px-2 pt-1 text-xs text-brown-secondary">
            Возвращайся к хорошим моментам в архиве и статистике дневника.
          </p>
        </div>
        <div id={EOnboardingTargetId.DAILY_QUESTION} className="mb-20">
          <DailyQuestionCard data={data?.dailyQuestion} />
          <p className="px-2 pt-1 text-xs text-brown-secondary">
            Ответы сохраняются в архиве, чтобы позже сравнить свои мысли.
          </p>
        </div>
      </SkeletonMetric>
    </div>
  );
};
