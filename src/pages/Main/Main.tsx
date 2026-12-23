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

  return (
    <div className="grid gap-4 w-full">
      <Card />
      <div id={EOnboardingTargetId.PROGRESS_LINE}>
        <ProgressLineZen goal={data?.progressPoint} />
      </div>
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
