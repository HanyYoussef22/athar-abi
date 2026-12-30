import { S, useSaved, names, phrases } from "./shared";
const num = (x) => x.toLocaleString("ar-EG");
function Quran({ pause }) {
  const [n, set] = useSaved("surah", 1),
    [err, X] = S(false);
  return (
    <article>
      <label>
        اختر السورة{" "}
        <select
          value={n}
          onChange={(e) => {
            set(+e.target.value);
            X(false);
          }}
        >
          {names.map((s, i) => (
            <option key={i} value={i + 1}>
              {num(i + 1)} · {s}
            </option>
          ))}
        </select>
      </label>
      <p>تلاوة مشاري راشد العفاسي</p>
      <audio
        id="quranAudio"
        controls
        preload="none"
        onPlay={pause}
        onError={() => X(true)}
        src={
          "https://server8.mp3quran.net/afs/" +
          String(n).padStart(3, "0") +
          ".mp3"
        }
      />
      {err && <div>تعذّر الاتصال. يمكنك الاستماع من رابط المصحف.</div>}
      <a
        className="solid"
        href={"https://quran.com/ar/" + n}
        target="_blank"
        rel="noopener"
      >
        قراءة سورة {names[n - 1]} ↗
      </a>
      <small>يحتاج المصحف إلى الإنترنت. تلاوات أبي محفوظة مع الموقع.</small>
    </article>
  );
}
function Dhikr({ copy }) {
  const [tab, set] = S(0);
  return (
    <>
      <div className="group">
        {["الصباح", "المساء", "النوم"].map((s, i) => (
          <button key={s} aria-pressed={tab === i} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      {(tab === 2
        ? [
            "باسمك اللهم أموت وأحيا.",
            "اللهم قني عذابك يوم تبعث عبادك.",
            "سبحان الله ٣٣ مرة، والحمد لله ٣٣ مرة، والله أكبر ٣٤ مرة.",
          ]
        : [
            tab
              ? "اللهم بك أمسينا، وبك أصبحنا، وبك نحيا، وبك نموت، وإليك المصير."
              : "اللهم بك أصبحنا، وبك أمسينا، وبك نحيا، وبك نموت، وإليك النشور.",
            "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم. (٣ مرات)",
            "سبحان الله وبحمده. (١٠٠ مرة)",
          ]
      ).map((x) => (
        <article key={x}>
          <p>{x}</p>
          <button onClick={() => copy(x)}>نسخ الذكر</button>
        </article>
      ))}
    </>
  );
}
function Counter() {
  const [n, set] = useSaved("phrase", 0),
    [c, C] = useSaved("counts", {});
  let x = c[n] || 0;
  return (
    <article className="center">
      <select
        aria-label="اختر الذكر"
        value={n}
        onChange={(e) => set(+e.target.value)}
      >
        {phrases.map((s, i) => (
          <option key={s} value={i}>
            {s}
          </option>
        ))}
      </select>
      <button className="tap" onClick={() => C({ ...c, [n]: x + 1 })}>
        {num(x)}
        <small>اضغط للعدّ</small>
      </button>
      <button onClick={() => C({ ...c, [n]: Math.max(0, x - 1) })}>
        تراجع
      </button>{" "}
      <button
        onClick={() => confirm("تصفير عدّاد هذا الذكر؟") && C({ ...c, [n]: 0 })}
      >
        تصفير
      </button>
    </article>
  );
}
function Daily() {
  const [done, set] = useSaved("day" + new Date().toDateString(), []);
  return (
    <article>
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
