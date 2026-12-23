import { Link } from "react-router-dom";
import { ROUTES } from "../../containers/Routes/Routes.constants";

export const Subscription = () => (
  <section className="rounded-2xl bg-white-primary p-4 grid gap-3">
    <h1 className="text-xl font-semibold text-brown-primary">Подписка</h1>
    <p className="text-sm text-brown-secondary">По вопросам подписки обратись в поддержку Haven.</p>
    <a className="rounded-full bg-beige-primary text-white px-4 py-2 text-center" href="https://t.me/sega_core" target="_blank" rel="noopener noreferrer">Написать в поддержку ↗</a>
    <Link className="text-sm underline text-brown-primary" to={ROUTES.PROFILE}>Вернуться в профиль</Link>
  </section>
);
