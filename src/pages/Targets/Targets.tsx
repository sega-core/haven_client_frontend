import { useState } from "react";
import { Tab, Tabs } from "@heroui/tabs";
import { TargetItem, TargetSheet } from "../../modules/Targets";
import { useGetTarget } from "../../hooks/useTarget";
import { useDrawerContext } from "../../components/Drawer";

export const Targets = () => {
  const { openDrawer, closeDrawer } = useDrawerContext();
  const [tab, setTab] = useState<"active" | "archive">("active");
  const targets = useGetTarget();
  const active = (targets.data ?? []).filter((item) => item.status === "active");
  const archived = (targets.data ?? []).filter((item) => item.status !== "active");
  const doneToday = active.filter((item) => item.isCompletedToday).length;
  const create = () => openDrawer({ title: "Создание цели", content: <TargetSheet onClose={closeDrawer} /> });

  return (
    <section className="grid gap-4 w-full">
      <div>
        <h1 className="text-xl font-semibold text-brown-primary">Мои цели</h1>
        <p className="text-sm text-brown-secondary">Отмечай выполненные шаги и возвращайся к истории целей.</p>
      </div>
      {!targets.isLoading && !targets.isError && <div className="rounded-2xl bg-white-primary p-4 grid gap-2">
        <p className="text-sm text-brown-secondary">Сегодня</p>
        <p className="text-brown-primary"><strong className="text-2xl">{doneToday} из {active.length}</strong> активных целей отмечено</p>
        <div className="h-2 rounded-full bg-beige-tertiary overflow-hidden" role="progressbar"
          aria-label="Цели сегодня" aria-valuemin={0} aria-valuemax={active.length || 1} aria-valuenow={doneToday}>
          <div className="h-full rounded-full bg-beige-primary" style={{ width: (active.length ? doneToday / active.length * 100 : 0) + "%" }} />
        </div>
        <p className="text-xs text-brown-secondary">{active.length ? "Отмечай шаг, когда выполнишь его." : "Добавь цель, чтобы запланировать первый шаг."}</p>
      </div>}
      <Tabs aria-label="Список целей" selectedKey={tab} onSelectionChange={(key) => setTab(key as "active" | "archive")}
        radius="full" classNames={{ tabList: "bg-white-primary" }}>
        <Tab key="active" title={"Активные · " + active.length} />
        <Tab key="archive" title={"Архив · " + archived.length} />
      </Tabs>
      {targets.isLoading ? <p role="status" className="text-sm text-brown-secondary">Загружаем цели…</p> :
        targets.isError && !targets.data ? <div className="grid gap-2">
          <p className="text-sm text-brown-secondary">Не удалось загрузить цели.</p>
          <button type="button" className="text-left underline text-brown-primary" onClick={() => { void targets.refetch(); }}>Повторить</button>
        </div> : <>
          <div className="grid gap-3">
            {(tab === "active" ? active : archived).map((item) => <TargetItem key={item.id} {...item} />)}
          </div>
          {!(tab === "active" ? active : archived).length && <p className="rounded-2xl bg-white-primary p-4 text-sm text-brown-secondary">
            {tab === "active" ? "Активных целей пока нет." : "Завершённые и просроченные цели появятся здесь."}
          </p>}
          {tab === "active" && active.length < 2 && <button type="button" onClick={create}
            className="rounded-full bg-beige-primary px-4 py-3 text-white font-semibold">Добавить цель</button>}
        </>}
    </section>
  );
};
