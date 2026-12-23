import { format, parseISO, subDays } from "date-fns";
import { WeeklyProgress } from "../../modules/WeeklyProgress/WeeklyProgress";
import { useGetProgressRange } from "../../hooks";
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
  const endDate = format(new Date(), "yyyy-MM-dd");
  const startDate = format(subDays(parseISO(endDate), 6), "yyyy-MM-dd");
  const history = useGetProgressRange({ startDate, endDate });

  return (
    <div className="grid gap-4 w-full">
      <Card />
      <div id={EOnboardingTargetId.PROGRESS_LINE}>
        <ProgressLineZen goal={data?.progressPoint} />
      </div>
      <WeeklyProgress
        startDate={startDate}
        data={history.data}
        isLoading={history.isLoading}
        isError={history.isError}
        onRetry={() => { void history.refetch(); }}
      />
      <TargetCards />
      <SkeletonMetric isLoading={isLoading}>
        <div id={EOnboardingTargetId.MOOD}>
          <MoodCard data={data?.mood} />
        </div>
        <div id={EOnboardingTargetId.GRATITUDE}>
          <GratitudeCard data={data?.gratitude.listOfGratitude} />
        </div>
        <div id={EOnboardingTargetId.DAILY_QUESTION} className="mb-20">
          <DailyQuestionCard data={data?.dailyQuestion} />
        </div>
      </SkeletonMetric>
    </div>
  );
};
