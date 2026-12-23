import { Typography } from "../../components/Typography";
import { BreathCard } from "../../modules/Breath";

export const Breath = () => {
  return (
    <div className="grid gap-4 w-full">
      <div className="grid gap-1">
        <p className="text-xs font-medium text-brown-secondary">Практики внимания</p>
        <h1 className="text-xl font-semibold text-brown-primary">Выбери ритм дыхания</h1>
      </div>
      <Typography type="body-s" className="text-brown-primary">
        Выбери удобный ритм и следуй за кругом. Начни с короткой практики и
        делай паузы только если тебе комфортно.
      </Typography>
      <BreathCard />
    </div>
  );
};
