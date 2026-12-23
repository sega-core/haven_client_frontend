import { useState } from "react";
import { Tabs, Tab } from "@heroui/tabs";
import { PracticeBundleCard, PracticeCard } from "../../modules/Practice";
import { useGetPractice, useGetPracticeBundle } from "../../hooks";

type TabKey = "my" | "bundle" | "practice";

export const Practice = () => {
  const [tab, setTab] = useState<TabKey>("my");
  const [search, setSearch] = useState("");
  const practices = useGetPractice();
  const bundles = useGetPracticeBundle();
  const term = search.trim().toLocaleLowerCase("ru");
  const matches = (item: { title: string; description: string; tags: string[] }) =>
    [item.title, item.description, ...(item.tags ?? [])].join(" ").toLocaleLowerCase("ru").includes(term);
  const ownPractices = (practices.data ?? []).filter((item) => item.isPurchased && matches(item));
  const ownBundles = (bundles.data ?? []).filter((item) => item.isPurchased && matches(item));
  const visiblePractices = (practices.data ?? []).filter((item) => item.isActive && matches(item));
  const visibleBundles = (bundles.data ?? []).filter((item) => item.isActive && matches(item));
  const loading = tab === "my" ? practices.isLoading || bundles.isLoading
    : tab === "practice" ? practices.isLoading : bundles.isLoading;
  const error = tab === "my" ? practices.isError || bundles.isError
    : tab === "practice" ? practices.isError : bundles.isError;
  const count = tab === "my" ? ownPractices.length + ownBundles.length
    : tab === "practice" ? visiblePractices.length : visibleBundles.length;
  const retry = () => {
    if (tab !== "bundle") void practices.refetch();
    if (tab !== "practice") void bundles.refetch();
  };

  return (
    <section className="grid gap-4 w-full">
      <div>
        <h1 className="text-xl font-semibold text-brown-primary">Практики</h1>
        <p className="text-sm text-brown-secondary">Выбери упражнение по теме или вернись к купленным практикам.</p>
      </div>
      <Tabs aria-label="Каталог практик" selectedKey={tab} onSelectionChange={(key) => setTab(key as TabKey)}
        radius="full" classNames={{ tabList: "bg-white-tertiary", tabContent: "group-data-[selected=true]:text-beige-primary" }}>
        <Tab key="my" title="Мои" />
        <Tab key="bundle" title="Коллекции" />
        <Tab key="practice" title="Каталог" />
      </Tabs>
      <label className="grid gap-1 text-sm text-brown-primary">
        Поиск по названию и теме
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)}
          placeholder="Например, спокойствие" className="rounded-xl bg-white-primary border border-beige-secondary p-3" />
      </label>
      {loading ? <p role="status" className="text-sm text-brown-secondary">Загружаем каталог…</p> :
        error ? <div className="rounded-xl bg-white-primary p-4 grid gap-2">
          <p className="text-sm text-brown-primary">Не удалось загрузить часть каталога.</p>
          <button type="button" className="text-left underline text-brown-primary" onClick={retry}>Повторить</button>
        </div> : count === 0 ? <div className="rounded-2xl bg-white-primary p-5 grid gap-3">
          <p className="text-brown-primary">{term ? "Ничего не найдено." : tab === "my" ? "У тебя пока нет купленных практик." : "В этом разделе пока пусто."}</p>
          {term ? <button type="button" className="text-left underline text-brown-primary" onClick={() => setSearch("")}>Очистить поиск</button> :
            tab === "my" && <button type="button" className="text-left underline text-brown-primary" onClick={() => setTab("practice")}>Открыть каталог</button>}
        </div> : <div className="grid gap-3">
          {tab === "my" && <>
            {ownPractices.map((item) => <PracticeCard item={item} key={"practice-" + item.id} />)}
            {ownBundles.map((item) => <PracticeBundleCard item={item} key={"bundle-" + item.id} />)}
          </>}
          {tab === "practice" && visiblePractices.map((item) => <PracticeCard item={item} key={item.id} />)}
          {tab === "bundle" && visibleBundles.map((item) => <PracticeBundleCard item={item} key={item.id} />)}
        </div>}
    </section>
  );
};
