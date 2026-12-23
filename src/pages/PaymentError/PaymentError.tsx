import { Link } from "react-router-dom";
import { ROUTES } from "../../containers/Routes/Routes.constants";

export const PaymentError = () => (
  <section className="rounded-2xl bg-white-primary p-4 grid gap-3 text-brown-primary">
    <h1 className="text-xl font-semibold">Не удалось завершить оплату</h1>
    <p className="text-sm text-brown-secondary">Если деньги уже списаны, обратись в поддержку перед повторной оплатой.</p>
    <a href="https://t.me/sega_core" target="_blank" rel="noopener noreferrer" className="underline">Написать в поддержку ↗</a>
    <Link className="rounded-full bg-beige-primary text-white text-center px-4 py-2" to={ROUTES.PRACTICE}>Вернуться к практикам</Link>
  </section>
);
