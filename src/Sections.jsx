import { normalize, S, useSaved, names, phrases } from "./shared";
const num = (x) => x.toLocaleString("ar-EG");
function Quran({ pause }) {
  const [term, search] = S(""),
    [n, set] = useSaved("surah", 1),
    [err, X] = S(false);
  return (
    <article>
      <h2>سورة {names[n - 1]}</h2>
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
      <div className="catalog">
        <input
          type="search"
          aria-label="بحث في المصحف"
          placeholder="ابحث باسم السورة أو رقمها"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
        <div className="choices book">
          {names.map((name, i) =>
            normalize(name).includes(normalize(term)) ||
            [String(i + 1), num(i + 1)].includes(term.trim()) ? (
              <button
                key={name}
                aria-pressed={n === i + 1}
                onClick={() => {
                  set(i + 1);
                  X(false);
                  window.scrollTo(0, 0);
                }}
              >
                <span>{num(i + 1)}</span>
                {name}
              </button>
            ) : null,
          )}
          <small>لا توجد سورة بهذا الاسم أو الرقم</small>
        </div>
      </div>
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
      <div className="choices phrases">
        {phrases.map((s, i) => (
          <button key={s} aria-pressed={i === n} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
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
