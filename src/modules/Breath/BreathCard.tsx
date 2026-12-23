import { useId } from "react";
import { useDrawerContext } from "../../components/Drawer";
import { BreathWidget } from "./BreathWidget";
import { BREATH_PRACTICES, type BreathPractice } from "./breathPractices";

const PracticeArt = ({ practice }: { practice: BreathPractice }) => {
  const gradient = useId().replace(/:/g, "");
  const [, ink, light] = practice.colors;
  return (
    <svg viewBox="0 0 180 110" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={gradient}>
          <stop offset="0%" stopColor={light} />
          <stop offset="100%" stopColor={ink} />
        </radialGradient>
      </defs>
      {practice.artwork === "square" && <g transform="translate(90 55)">
        {[68, 51, 35, 18].map((size, index) => (
          <rect key={size} x={-size / 2} y={-size / 2} width={size} height={size}
            rx="8" transform={"rotate(" + (index * 8 - 12) + ")"}
            fill={index === 3 ? "url(#" + gradient + ")" : "none"}
            stroke={ink} strokeWidth="1.7" opacity={0.45 + index * 0.17} />
        ))}
      </g>}
      {practice.artwork === "waves" && <g fill="none" strokeLinecap="round">
        {Array.from({ length: 6 }, (_, index) => (
          <path key={index} d={"M 7 " + (36 + index * 8) + " C 43 " + (4 + index * 8) + ", 60 " + (67 + index * 8) + ", 94 " + (36 + index * 8) + " S 143 " + (7 + index * 8) + ", 174 " + (36 + index * 8)}
            stroke={index % 2 ? light : ink} strokeWidth="3" opacity={0.55 + index * 0.07} />
        ))}
      </g>}
      {practice.artwork === "sun" && <g transform="translate(90 55)">
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="0" y1="-34" x2="0" y2="-45" stroke={ink}
            strokeWidth="2" strokeLinecap="round" transform={"rotate(" + index * 30 + ")"} />
        ))}
        <circle r="28" fill={"url(#" + gradient + ")"} />
        <circle r="21" fill="none" stroke={light} strokeWidth="1.5" />
      </g>}
      {practice.artwork === "moon" && <g transform="translate(90 55)">
        <path d="M 12 -36 A 37 37 0 1 0 31 24 A 30 30 0 0 1 12 -36" fill={"url(#" + gradient + ")"} />
        <path d="M 40 -31 l 2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 Z" fill={ink} />
        <circle cx="49" cy="2" r="2" fill={ink} />
      </g>}
      {practice.artwork === "petals" && <g transform="translate(90 55)">
        {Array.from({ length: 6 }, (_, index) => (
          <ellipse key={index} cx="0" cy="-19" rx="13" ry="25" transform={"rotate(" + index * 60 + ")"}
            fill={index % 2 ? light : ink} fillOpacity=".62" stroke={ink} strokeWidth="1" />
        ))}
        <circle r="8" fill={"url(#" + gradient + ")"} />
      </g>}
    </svg>
  );
};

export const BreathCard = () => {
  const { openDrawer } = useDrawerContext();
  const openPractice = (practice: BreathPractice) => {
    openDrawer({ title: practice.title, content: <BreathWidget practice={practice} /> });
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {BREATH_PRACTICES.map((practice, index) => (
        <button key={practice.id} type="button" onClick={() => openPractice(practice)}
          className={"group flex w-full overflow-hidden rounded-3xl text-left transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 " +
            (index === 0 ? "col-span-2 items-center" : "flex-col items-stretch")}
          style={{ backgroundColor: practice.colors[0], border: "1px solid " + practice.colors[2] }}>
          <div className={"grid flex-1 content-start gap-1 " + (index === 0 ? "p-4" : "p-3")}>
            <span className="text-xs font-medium text-brown-secondary">
              {index === 0 ? "Основная практика" : "Ритм"} · {practice.rhythm}
            </span>
            <span className={(index === 0 ? "text-lg" : "text-base") + " font-semibold text-brown-primary"}>{practice.title}</span>
            <span className="text-sm text-brown-primary">{practice.description}</span>
            <span className="mt-1 text-xs font-semibold text-brown-primary">
              {practice.id === "478" ? "4 цикла" : "От 1 минуты"} · Начать →
            </span>
          </div>
          <div className={index === 0 ? "h-28 w-[30%] shrink-0 sm:h-32" : "order-first h-24 w-full shrink-0"}>
            <PracticeArt practice={practice} />
          </div>
        </button>
      ))}
    </div>
  );
};
