import { Avatar } from "../../../components/Avatar";
import AvatarComunity from "../../../assets/images/avatarComunity.png";

export const Group = () => (
  <a href="https://t.me/+IxpdS49NqalkMGRi" target="_blank" rel="noopener noreferrer"
    className="rounded-3xl bg-white-primary p-4 grid gap-3 text-brown-primary">
    <div className="flex items-center gap-3">
      <Avatar image={AvatarComunity} disableLoading />
      <div>
        <h2 className="font-semibold text-lg">Группа Haven</h2>
        <p className="text-sm text-brown-secondary">Сообщество в Telegram</p>
      </div>
    </div>
    <span className="rounded-full bg-beige-primary text-white px-4 py-2 text-center font-medium">Открыть Telegram ↗</span>
  </a>
);
