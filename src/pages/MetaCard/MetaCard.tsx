import { MetaCardBanner } from "../../modules/MetaCard";
import { Link } from "react-router-dom";
import { ROUTES } from "../../containers/Routes/Routes.constants";

export const MetaCard = () => {
  return (
    <div className="grid gap-4 w-full">
      <div>
        <h1 className="text-xl font-semibold text-brown-primary">Метафорическая карта</h1>
        <p className="text-sm text-brown-secondary">Рассмотри образ и запиши собственные ассоциации.</p>
      </div>
      <MetaCardBanner />
      <div className="rounded-2xl bg-white-primary p-4 grid gap-2">
        <h2 className="font-semibold text-brown-primary">Как проходить практику</h2>
        <ol className="list-decimal pl-5 text-sm text-brown-primary">
          <li>Опиши детали, которые заметил(а) первыми.</li>
          <li>Назови чувства, которые вызывает образ.</li>
          <li>Запиши, с чем он ассоциируется у тебя сегодня.</li>
        </ol>
        <Link to={ROUTES.ARCHIVE} className="text-sm underline text-brown-primary">Посмотреть прошлые записи</Link>
      </div>
    </div>
  );
};
