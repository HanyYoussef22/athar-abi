import { S, E, R, useSaved, names, get, save } from "./shared";
import { clean, swipe } from "./reading";
import verses from "./verses.json";
import simple from "./simple.json";
const num = (n) => n.toLocaleString("ar-EG"),
  pad = (n) => String(n).padStart(3, "0");
const pages = Array.from({ length: 605 }, () => []),
  starts = [[], [], [], [], []];
verses.forEach((v, i) => {
  pages[v[2]].push(v);
  for (let k of [0, 3, 4]) starts[k][v[k]] ??= v;
});
const index = simple.map((x, i) =>
  clean(
    verses[i][1] === 1 && ![1, 9].includes(verses[i][0])
      ? x.split(" ").slice(4).join(" ")
      : x,
  ),
);
const ref = (v) => names[v[0] - 1] + " " + num(v[1]);
const modes = ["السور", "الأجزاء", "الأحزاب", "العلامات"];
function lookup(q) {
  let pair = q.match(/^(\d+)\s*[:/\-]\s*(\d+)$/);
  if (pair) return verses.filter((v) => v[0] == pair[1] && v[1] == pair[2]);
  let named = q.match(/^(.+?)\s+(?:الايه |ايه )?(\d+)$/);
  if (named && names.some((n) => clean(n) === named[1]))
    return verses.filter(
      (v) => clean(names[v[0] - 1]) === named[1] && v[1] == named[2],
    );
  if (/^\d+$/.test(q)) return verses.filter((v) => v[1] == q);
  return verses.filter(
    (v, i) =>
      index[i].includes(q) ||
      (v[1] === 1 && clean(names[v[0] - 1]).includes(q)),
  );
}
export default function Quran({ pause, copy }) {
  const [p, P] = S(() => {
      let a = get("openAt", 0);
      return pages[a]?.length ? a : get("mushaf", 1);
    }),
    [marks, M] = useSaved("marks", []),
    [mode, F] = S(-1),
    [term, T] = S(""),
    [limit, L] = S(15),
    [sel, A] = S(null),
    [playing, B] = S(false),
    [err, X] = S(false),
    [reader, D] = useSaved("reciter", "Alafasy_64kbps"),
    [repeat, H] = S(false);
  const audio = R(),
    dir = R(1),
    rows = pages[p],
    first = rows[0],
    q = clean(term)
      .replace(/^الصفحه |^الايه |^ايه /, "")
      .replace(/^سوره /, "")
      .replace(/^صفحه /, "");
  const matches = q ? lookup(q) : [];
  E(() => {
    save("openAt", 0);
    save("mushaf", p);
  }, [p]);
  function stop() {
    audio.current.pause();
    audio.current.removeAttribute("src");
    audio.current.load();
    B(false);
    X(false);
  }
  function go(n, v = null) {
    if (n < 1 || n > 604) return;
    stop();
    dir.current = n >= p ? 1 : -1;
    P(n);
    A(v);
    F(-1);
    T("");
    window.scrollTo(0, 0);
    if (v)
      requestAnimationFrame(() =>
        document
          .getElementById("v" + v[0] + "-" + v[1])
          ?.scrollIntoView({ block: "center" }),
      );
  }
  function play(v) {
    let a = audio.current;
    pause();
    X(false);
    A(v);
    a.src =
      "https://everyayah.com/data/" +
      reader +
      "/" +
      pad(v[0]) +
      pad(v[1]) +
      ".mp3";
    a.play().catch((e) => {
      if (e.name !== "AbortError") X(true);
    });
  }
  E(() => {
    if (playing && sel) {
      const el = document.getElementById("v" + sel[0] + "-" + sel[1]);
      if (
        el &&
        (el.getBoundingClientRect().bottom > innerHeight - 180 ||
          el.getBoundingClientRect().top < 110)
      )
        el.scrollIntoView({ block: "center" });
    }
  }, [sel, playing]);
  E(() => {
    function key(e) {
      if (mode >= 0 || /INPUT|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") go(p + 1);
      if (e.key === "ArrowRight") go(p - 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, mode]);
  const pager = (
    <div className="line pager">
      <button disabled={p === 1} onClick={() => go(p - 1)}>
        → السابقة
      </button>
      <button
        onClick={() => {
          F(mode < 0 ? 0 : -1);
          T("");
          window.scrollTo(0, 0);
        }}
      >
        صفحة {num(p)} / ٦٠٤
      </button>
      <button disabled={p === 604} onClick={() => go(p + 1)}>
        التالية ←
      </button>
    </div>
  );
  return (
    <section className="mushaf">
      <div className="line qhead">
        <button
          className="solid"
          onClick={() => {
            F(mode < 0 ? 0 : -1);
            T("");
          }}
        >
          {mode < 0 ? "الفهرس والبحث" : "العودة للمصحف"}
        </button>
        <button
          aria-pressed={marks.includes(p)}
          onClick={() =>
            M(marks.includes(p) ? marks.filter((m) => m !== p) : [p, ...marks])
          }
        >
          {marks.includes(p) ? "✓ محفوظة" : "حفظ الصفحة"}
        </button>
      </div>
      {mode >= 0 && (
        <article className="finder">
          <input
            autoFocus
            type="search"
            value={term}
            onChange={(e) => {
              T(e.target.value);
              L(15);
            }}
            aria-label="بحث في المصحف"
            placeholder="آية، سورة، صفحة، أو ٢:٢٥٥"
          />
          {q ? (
            <>
              {pages[+q]?.length > 0 && (
                <button onClick={() => go(+q)}>فتح صفحة {num(+q)}</button>
              )}
              {starts[0][+q] && (
                <button onClick={() => go(starts[0][+q][2], starts[0][+q])}>
                  سورة {names[+q - 1]}
                </button>
              )}
              <small>{num(matches.length)} نتيجة في الآيات</small>
              {matches.slice(0, limit).map((v) => (
                <button key={ref(v)} onClick={() => go(v[2], v)}>
                  <b>
                    {ref(v)} · ص {num(v[2])}
                  </b>
                  <span>{v[5]}</span>
                </button>
              ))}
              {limit < matches.length && (
                <button onClick={() => L(limit + 25)}>عرض المزيد</button>
              )}
            </>
          ) : (
            <>
              <div className="indexes">
                {modes.map((s, i) => (
                  <button
                    key={s}
                    aria-pressed={mode === i}
                    onClick={() => F(i)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="entries">
                {(mode === 3
                  ? marks.map((m) => pages[m][0])
                  : starts[[0, 3, 4][mode]].filter(
                      (v, k) => mode !== 2 || k % 4 === 1,
                    )
                ).map((v) => (
                  <button key={ref(v)} onClick={() => go(v[2], v)}>
                    <b>
                      {mode === 0
                        ? num(v[0]) + " · " + names[v[0] - 1]
                        : mode === 1
                          ? "الجزء " + num(v[3])
                          : mode === 2
                            ? "الحزب " + num(Math.ceil(v[4] / 4))
                            : ref(v)}
                    </b>
                    <small>ص {num(v[2])}</small>
                  </button>
                ))}
                {mode === 3 && !marks.length && (
                  <p>احفظ صفحة للرجوع إليها هنا.</p>
                )}
              </div>
            </>
          )}
        </article>
      )}
      <audio
        id="quranAudio"
        ref={audio}
        onPlay={() => {
          pause();
          B(true);
        }}
        onPause={() => B(false)}
        onEnded={() => {
          let next = rows[rows.indexOf(sel) + 1];
          if (repeat || next) play(repeat ? sel : next);
          else {
            B(false);
            A(null);
          }
        }}
      />
      <div className="listen">
        <button
          className="solid"
          onClick={() =>
            playing
              ? audio.current.pause()
              : sel && audio.current.getAttribute("src") && !err
                ? audio.current.play().catch(() => X(true))
                : play(sel || first)
          }
        >
          {playing ? "إيقاف مؤقت" : sel ? "استمع من الآية" : "استمع للصفحة"}
        </button>
        <select
          aria-label="القارئ"
          value={reader}
          onChange={(e) => {
            stop();
            D(e.target.value);
          }}
        >
          <option value="Alafasy_64kbps">العفاسي</option>
          <option value="Husary_64kbps">الحصري</option>
          <option value="Minshawy_Murattal_128kbps">المنشاوي</option>
        </select>
        {sel && (
          <div className="verseTools">
            <b>{ref(sel)}</b>
            <button aria-pressed={repeat} onClick={() => H(!repeat)}>
              تكرار
            </button>
            <button onClick={() => copy(sel[5])}>نسخ</button>
            <button
              onClick={() => {
                stop();
                A(null);
              }}
            >
              إلغاء
            </button>
          </div>
        )}
        {err && (
          <small role="alert">
            تعذّر تشغيل الصوت. تحقّق من الإنترنت أو غيّر القارئ.
          </small>
        )}
      </div>
      {pager}
      <div
        key={p}
        className={"paper " + (dir.current > 0 ? "forward" : "backward")}
        {...swipe((d) => go(p + d))}
      >
        <div className="line">
          <b>سورة {names[first[0] - 1]}</b>
          <small>
            الجزء {num(first[3])} · الحزب {num(Math.ceil(first[4] / 4))}
          </small>
        </div>
        <div className="ayat">
          {rows.map((v) => {
            const [s, n, , , , text] = v,
              bas = n === 1 && s !== 1 && s !== 9,
              parts = text.split(" ");
            return (
              <span key={ref(v)}>
                {n === 1 && <strong>سورة {names[s - 1]}</strong>}
                {bas && <em>{parts.slice(0, 4).join(" ")}</em>}
                <span
                  role="button"
                  tabIndex={0}
                  id={"v" + s + "-" + n}
                  aria-pressed={sel === v}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.currentTarget.click();
                    }
                  }}
                  onClick={() => {
                    stop();
                    A(v);
                  }}
                >
                  {bas ? parts.slice(4).join(" ") : text} <i>{num(n)}</i>
                </span>{" "}
              </span>
            );
          })}
        </div>
        <center>﴿ {num(p)} ﴾</center>
      </div>
      {pager}
      <small>
        اضغط على آية لتسمع منها أو تنسخها. اسحب يمينًا للصفحة التالية.
      </small>
      <small>
        النص من{" "}
        <a href="https://alquran.cloud" target="_blank" rel="noreferrer">
          Al Quran Cloud
        </a>{" "}
        · التلاوات من EveryAyah وتتطلب الإنترنت.
      </small>
    </section>
  );
}

