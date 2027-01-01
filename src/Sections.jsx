import Plan from "./Plan";
import { Prayer } from "./Tools";
import { E, save, S, useSaved, phrases, get } from "./shared";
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
    <article className="center counterMain">
      <p>اللهم اغفر لأبي وارحمه، وارفع درجته في المهديين.</p>
      <button
        className="choosePhrase"
        onClick={() => document.getElementById("phrases").showModal()}
      >
        {phrases[n]} · تغيير ⌄
      </button>
      <dialog
        id="phrases"
        aria-label="اختر الذكر والهدف"
        className="prefs miniSheet"
      >
        <div className="line">
          <b>اختر الذكر</b>
          <button onClick={(e) => e.currentTarget.closest("dialog").close()}>
            تم
          </button>
        </div>
        <div className="choices phrases">
          {phrases.map((s, i) => (
            <button key={s} aria-pressed={i === n} onClick={() => set(i)}>
              {s}
            </button>
          ))}
        </div>
        <small>هدف الجولة</small>
        <div className="indexes">
          {[33, 100, 0].map((i) => (
            <button key={i} aria-pressed={goal === i} onClick={() => G(i)}>
              {i ? num(i) : "بلا حد"}
            </button>
          ))}
        </div>
      </dialog>
      <small>
        {!goal
          ? "بلا حد"
          : x && x % goal === 0
            ? "أتممت الجولة"
            : "المتبقي " + num(goal - (x % goal)) + " من " + num(goal)}
      </small>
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
const tasks = [
  ["دعوت لأبي", "dua"],
  ["قرأت ما تيسّر من القرآن", "quran"],
  ["قرأت أذكار الصباح", "azkar", 0],
  ["استغفرت وصلّيت على النبي ﷺ", "counter"],
  ["قرأت أذكار المساء", "azkar", 1],
  ["قرأت أذكار النوم", "azkar", 2],
];
function Daily() {
  const [date, setDate] = S(new Date().toDateString());
  E(() => {
    const refresh = () => setDate(new Date().toDateString());
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <>
      <Plan />
      <Day key={date} date={date} />
    </>
  );
}
function Day({ date }) {
  const [done, set] = useSaved("day" + date, []);
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(date);
    d.setDate(d.getDate() + i - 6);
    return [
      d.toLocaleDateString("ar-EG", { weekday: "short" }),
      i === 6 ? done.length : get("day" + d.toDateString(), []).length,
    ];
  });
  return (
    <article className="myDay">
      <div className="line">
        <h2>أعمال اليوم</h2>
        <b aria-live="polite">{num(done.length)} من ٦</b>
      </div>
      <progress aria-label="إنجاز اليوم" value={done.length} max="6" />
      <small>افتح العمل من اسمه، وعلّم عليه بعد الانتهاء.</small>
      {tasks.map(([title, path, period], i) => (
        <div className="dayRow" key={title}>
          <label>
            <input
              aria-label={"إتمام " + title}
              type="checkbox"
              checked={done.includes(i)}
              onChange={() =>
                set(
                  done.includes(i) ? done.filter((x) => x !== i) : [...done, i],
                )
              }
            />
          </label>
          <button
            onClick={() => {
              if (path === "azkar") save("jumpPeriod", period);
              location.hash = path;
            }}
          >
            {title}
            <span aria-hidden="true">←</span>
          </button>
        </div>
      ))}
      <details>
        <summary>آخر ٧ أيام</summary>
        {week.map(([label, n], i) => (
          <div key={label} className="dayStat">
            <span>{i === 6 ? "اليوم" : label}</span>
            <progress aria-label={label} max="6" value={n} />
            <b>{num(n)} من ٦</b>
          </div>
        ))}
        <small>يعرض ما سجّلته على هذا الجهاز فقط.</small>
      </details>
      <Prayer />
    </article>
  );
}
export default function Sections({ page, ...props }) {
  const Panel = { 2: Quran, 4: Dhikr, 5: Counter, 6: Daily }[page];
  return <Panel {...props} />;
}
