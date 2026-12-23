import { Link } from "react-router-dom";
import { ROUTES } from "../../containers/Routes/Routes.constants";

export const PaymentSuccess = () => (
  <section className="rounded-2xl bg-white-primary p-4 grid gap-3 text-brown-primary">
    <h1 className="text-xl font-semibold">Возвращение с оплаты</h1>
    <p className="text-sm text-brown-secondary">Проверь доступ к купленной практике в разделе «Мои».</p>
    <Link className="rounded-full bg-beige-primary text-white text-center px-4 py-2" to={ROUTES.PRACTICE}>К практикам</Link>
  </section>
);
