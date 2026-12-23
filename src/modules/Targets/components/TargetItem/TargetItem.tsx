import { Button } from "@heroui/button";
import { Block } from "../../../../components/Block";
import { Typography } from "../../../../components/Typography";
import { Icon } from "../../../../components/Icon";
import { ProgressLine } from "../../../../components/ProgressLine";
import { TTarget } from "../../../../api";
import { formatDateRange } from "../../../../utils";
import { DAYS } from "../DayPanel/DayPanel.constant";
import { useDeleteTarget, useDoneTarget } from "../../../../hooks";
import { useState } from "react";

export const TargetItem = (target: TTarget) => {
  const {
    title,
    startDate,
    endDate,
    notifyTime,
    weekdays,
    completionRate,
    color,
    id,
    status,
    isCompletedToday,
    isCanCompletedToday,
  } = target;

  const { mutate, isPending, isError } = useDeleteTarget();
  const done = useDoneTarget();
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <Block>
      <div className="flex justify-between items-center">
        <Typography
          type="body-md"
          className="text-brown-primary flex-1 truncate"
          weight="medium"
        >
          {title}
        </Typography>
        <div>
          {/* <Button
            isIconOnly
            onPress={() => alert("edit")}
            variant="light"
            size="sm"
            radius="full"
          >
            <Icon name="PenSquare" width={20} height={20} />
          </Button> */}
          <Button
            isIconOnly
            aria-label={"Удалить цель «" + title + "»"}
            onPress={() => setConfirmDelete(true)}
            variant="light"
            size="sm"
            radius="full"
          >
            <Icon name="Trash" width={20} height={20} />
          </Button>
        </div>
      </div>
      {confirmDelete && <div className="rounded-xl bg-beige-tertiary p-3 grid gap-2">
        <p className="text-sm text-brown-primary">Удалить эту цель?</p>
        {isError && <p role="alert" className="text-sm text-red-primary">Не удалось удалить цель.</p>}
        <div className="flex gap-2">
          <Button size="sm" variant="light" onPress={() => setConfirmDelete(false)} isDisabled={isPending}>Отмена</Button>
          <Button size="sm" color="danger" onPress={() => mutate(id)} isLoading={isPending}>Удалить</Button>
        </div>
      </div>}
      <Typography type="body-s" className="text-brown-primary">
        {formatDateRange(startDate, endDate)}
      </Typography>
      <div className="flex items-center gap-1.5">
        {notifyTime && (
          <div>
            <Icon name="AlarmClock" />
          </div>
        )}
        <div>
          <Typography type="body-s" className="text-brown-primary">
            {notifyTime?.slice(0, 5)}{" "}
            {weekdays
              .map((item) => DAYS.find((day) => day.id === item)?.title)
              .join(", ")}
          </Typography>
        </div>
      </div>
      <ProgressLine
        value={completionRate}
        color={color}
        height={3}
      />
      <p className="text-xs text-brown-secondary">Выполнено · {completionRate}%</p>
      {status === "active" && (
        isCompletedToday ? <p className="text-sm text-cold-green-primary">✓ Сегодня отмечено</p> :
          <Button size="sm" radius="full" className="bg-beige-primary text-white"
            isDisabled={!isCanCompletedToday} isLoading={done.isPending} onPress={() => done.mutate(id)}>
            {isCanCompletedToday ? "Отметить шаг сегодня" : "Сегодня отметка недоступна"}
          </Button>
      )}
      {done.isError && <p role="alert" className="text-sm text-red-primary">Не удалось отметить шаг. Попробуй снова.</p>}
    </Block>
  );
};
