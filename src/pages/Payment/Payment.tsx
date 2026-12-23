import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { openLink } from "@tma.js/sdk-react";
import { useGetPayment } from "../../hooks/usePayment";
import { ROUTES } from "../../containers/Routes/Routes.constants";

type PaymentState = { url?: string; invId?: number | string };
type Status = "checking" | "paid" | "pending" | "missing";

export const Payment = () => {
  const { state } = useLocation();
  const { url, invId } = (state as PaymentState | null) ?? {};
  const navigate = useNavigate();
  const { mutateAsync } = useGetPayment();
  const launched = useRef(false);
  const [status, setStatus] = useState<Status>(invId == null ? "missing" : "checking");
  const [attempt, setAttempt] = useState(0);
  const [linkError, setLinkError] = useState(false);

  const openPayment = () => {
    if (!url) return;
    try {
      openLink(url);
      setLinkError(false);
    } catch {
      setLinkError(true);
    }
  };

  useEffect(() => {
    if (url && !launched.current) {
      launched.current = true;
      try { openLink(url); } catch { setLinkError(true); }
    }
  }, [url]);

  useEffect(() => {
    if (invId == null) {
      setStatus("missing");
      return;
    }
    let cancelled = false;
    let timer: number | undefined;
    let count = 0;
    setStatus("checking");
    const check = async () => {
      try {
        const result = await mutateAsync(invId);
        if (cancelled) return;
        if (result.status === "paid") {
          setStatus("paid");
          return;
        }
      } catch {
        if (cancelled) return;
      }
      count += 1;
      if (count >= 5) setStatus("pending");
      else timer = window.setTimeout(() => { void check(); }, 5000);
    };
    timer = window.setTimeout(() => { void check(); }, 3000);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [invId, attempt, mutateAsync]);

  return (
    <section className="w-full rounded-3xl bg-white-primary p-6 grid gap-4 text-center text-brown-primary" aria-live="polite">
      <h1 className="text-xl font-semibold">
        {status === "paid" ? "Оплата подтверждена" : status === "checking" ? "Проверяем оплату" : status === "pending" ? "Оплата пока не подтверждена" : "Нет данных платежа"}
      </h1>
      <p className="text-sm text-brown-secondary">
        {status === "paid" ? "Практика доступна в разделе «Мои»." :
          status === "checking" ? "Это может занять несколько секунд." :
            status === "pending" ? "Если ты уже оплатил(а), проверь статус ещё раз. Повторно платить не нужно." :
              "Вернись в каталог и открой страницу покупки заново."}
      </p>
      {linkError && <p role="alert" className="text-sm">Не удалось открыть страницу оплаты.</p>}
      {status !== "paid" && status !== "missing" && url && (
        <button type="button" className="rounded-full bg-beige-tertiary px-4 py-2" onClick={openPayment}>Открыть страницу оплаты</button>
      )}
      {status === "pending" && <button type="button" className="rounded-full bg-beige-primary text-white px-4 py-2"
        onClick={() => setAttempt((value) => value + 1)}>Проверить статус</button>}
      <button type="button" className="text-sm underline" onClick={() => navigate(ROUTES.PRACTICE)}>Вернуться к практикам</button>
    </section>
  );
};
