import Plan from "./Plan";
import { S, useSaved, phrases, get } from "./shared";
const num = (x) => x.toLocaleString("ar-EG");
import { lazy } from "react";
const Quran = lazy(() => import("./Quran"));
import Dhikr from "./Reader";
function Counter() {
  const [n, set] = useSaved("phrase", 0),
    [c, C] = useSaved("counts", {});
  const [log, Log] = useSaved("tasbihLog", {}),
    today = new Date().toDateString(),
    week = Array.from({ length: 7 }, (_, i) => {
      let d = new Date();
      d.setDate(d.getDate() - i);
      return log[d.toDateString()] || 0;
    }).reduce((a, b) => a + b, 0);
  let x = c[n] || 0;
  const [goal, G] = useSaved("goal", 33);
  return (
    <article className="center">
      <h2>تسبيح ودعاء لأبي</h2>
      <p>اللهم اغفر لأبي وارحمه، وارفع درجته في المهديين.</p>
      <div className="choices phrases">
        {phrases.map((s, i) => (
          <button key={s} aria-pressed={i === n} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="indexes">
        {[33, 100, 0].map((i) => (
          <button key={i} aria-pressed={goal === i} onClick={() => G(i)}>
            {i ? num(i) : "بلا حد"}
          </button>
        ))}
      </div>
      {goal > 0 && (
        <>
          <progress max={goal} value={x && x % goal === 0 ? goal : x % goal} />
          <small>
            {x && x % goal === 0
              ? "أتممت الجولة"
              : "المتبقي " + num(goal - (x % goal))}
          </small>
        </>
      )}
      <button
        className="tap"
        onClick={() => {
          C({ ...c, [n]: x + 1 });
          Log({ ...log, [today]: (log[today] || 0) + 1 });
          if (goal && (x + 1) % goal === 0 && get("buzz", true))
            navigator.vibrate?.(25);
        }}
      >
        <svg className="circleMeter" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            cx="50"
            cy="50"
            r="47"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={
              goal
                ? 100 - (x && x % goal === 0 ? 100 : (100 * (x % goal)) / goal)
                : 0
            }
          />
        </svg>
        {num(x)}
        <small>{phrases[n]}</small>
      </button>
      <button
        onClick={() => {
          if (x) {
            C({ ...c, [n]: x - 1 });
            Log({ ...log, [today]: Math.max(0, (log[today] || 0) - 1) });
          }
        }}
      >
        تراجع
      </button>{" "}
      <button
        onClick={() => confirm("تصفير عدّاد هذا الذكر؟") && C({ ...c, [n]: 0 })}
      >
        تصفير
      </button>
      <small className="tip">
        اليوم {num(log[today] || 0)} · آخر سبعة أيام {num(week)}
      </small>
    </article>
  );
}
function Daily() {
  const [done, set] = useSaved("day" + new Date().toDateString(), []);
  return (
    <article>
      <Plan />
      <h2>أعمال اليوم</h2>
      <b>أنجزت {num(done.length)} من ٦</b>
      <progress value={done.length} max="6" />
      {[
        "دعوت لأبي",
        "قرأت ما تيسّر من القرآن",
        "قرأت أذكار الصباح",
        "استغفرت وصلّيت على النبي ﷺ",
        "قرأت أذكار المساء",
        "قرأت أذكار النوم",
      ].map((x, i) => (
        <label className="task" key={x}>
          <input
            type="checkbox"
            checked={done.includes(i)}
            onChange={() =>
              set(done.includes(i) ? done.filter((v) => v !== i) : [...done, i])
            }
          />
          {x}
        </label>
      ))}
      <small>يُحفظ تقدمك على هذا الجهاز لكل يوم.</small>
    </article>
  );
}
export default function Sections({ page, ...props }) {
  const Panel = { 2: Quran, 4: Dhikr, 5: Counter, 6: Daily }[page];
  return <Panel {...props} />;
}
