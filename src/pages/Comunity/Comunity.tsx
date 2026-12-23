import { Group } from "../../modules/Comunity";

export const Comunity = () => {
  return (
    <div className="grid gap-4 w-full">
      <div>
        <h1 className="text-xl font-semibold text-brown-primary">Сообщество Haven</h1>
        <p className="text-sm text-brown-secondary">Общайся с другими участниками в группе Telegram.</p>
      </div>
      <Group/>
      <div className="rounded-2xl bg-white-primary p-4 grid gap-2">
        <h2 className="font-semibold text-brown-primary">Как начать</h2>
        <p className="text-sm text-brown-secondary">Открой группу, прочитай закреплённые сообщения и присоединяйся к обсуждению, когда будешь готов(а). Делись только тем, чем хочешь поделиться.</p>
      </div>
    </div>
  );
};
