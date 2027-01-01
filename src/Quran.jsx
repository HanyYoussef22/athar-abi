import { reconstruct } from "./normalize";
import { S, E, R, useSaved, names, get, save } from "./shared";
import { clean, swipe, useReading } from "./reading";
import verses from "./verses.json";
import { useMemo } from "react";
import { portion } from "./portion";
const num = (n) => n.toLocaleString("ar-EG"),
  pad = (n) => String(n).padStart(3, "0");
const pages = Array.from({ length: 605 }, () => []),
  starts = [[], [], [], [], []];
verses.forEach((v, i) => {
  pages[v[2]].push(v);
  for (let k of [0, 3, 4]) starts[k][v[k]] ??= v;
});
let searchIndex;
async function loadSearch() {
  if (!searchIndex) {
    const { default: diff } = await import("./simple-index.json");
    searchIndex ??= reconstruct(verses, diff);
  }
  return searchIndex;
}
const ref = (v) => names[v[0] - 1] + " " + num(v[1]);
const modes = ["السور", "الأجزاء", "الأحزاب", "العلامات"];
function lookup(q, index) {
  if (q === "الكرسي" || q === "ايه الكرسي") q = "2:255";
  const group = q.match(/^(?:ال)?(جزء|حزب)\s*(\d+)$/);
  if (group) {
    const n = Number(group[2]);
    return [group[1] === "جزء" ? starts[3][n] : starts[4][4 * n - 3]].filter(
      Boolean,
    );
  }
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
      index?.[i].includes(q) ||
      (v[1] === 1 && clean(names[v[0] - 1]).includes(q)),
  );
}
function Tafsir({ v }) {
  const [text, Set] = S("");
  E(() => {
    const ctrl = new AbortController();
    fetch(
      "https://api.quran.com/api/v4/tafsirs/16/by_ayah/" + v[0] + ":" + v[1],
      { signal: ctrl.signal },
    )
      .then((r) => r.json())
      .then((d) => {
        if (!d.tafsir?.text) throw Error();
        Set(
          new DOMParser().parseFromString(d.tafsir.text, "text/html").body
            .textContent,
        );
      })
      .catch(() => {
        if (!ctrl.signal.aborted)
          Set("تعذّر تحميل التفسير. تأكد من الاتصال بالإنترنت.");
      });
    return () => ctrl.abort();
  }, [v]);
  return (
    <div className="explain">
      <b>التفسير الميسّر · {ref(v)}</b>
      <p>{text || "جارٍ التحميل…"}</p>
    </div>
  );
}
function ReaderSheet({ close, children }) {
  const sheet = R(null),
    drag = R(null),
    moved = R(false);
  E(() => {
    const node = sheet.current,
      previous = document.activeElement;
    node.focus({ preventScroll: true });
    const resize = new ResizeObserver(() => {
      const parent = node.parentElement;
      if (!parent) return;
      parent.style.setProperty("--sheet-size", node.offsetHeight + "px");
      const verse = parent.querySelector(
        '.ayat:not([hidden]) [aria-pressed="true"]',
      );
      if (!verse) return;
      const top =
        parent.querySelector(".readerBar").getBoundingClientRect().bottom + 10;
      const bottom = innerHeight - node.offsetHeight - 12;
      const rect = verse.getBoundingClientRect();
      if (rect.top < top || rect.bottom > bottom) {
        window.scrollBy({
          top: rect.top - top - Math.max(0, (bottom - top - rect.height) / 2),
          behavior: "instant",
        });
      }
    });
    resize.observe(node);
    return () => {
      resize.disconnect();
      previous?.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <section
      ref={sheet}
      className="overlay"
      role="dialog"
      aria-label="أدوات المصحف"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        e.stopPropagation();
      }}
    >
      <button
        className="sheetGrip"
        aria-label="إغلاق أدوات المصحف"
        onClick={(e) => {
          if (!e.detail || !moved.current) close();
        }}
        onPointerDown={(e) => {
          if (e.isPrimary) {
            moved.current = false;
            drag.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (drag.current != null && Math.abs(e.clientY - drag.current) > 6)
            moved.current = true;
          if (drag.current != null)
            sheet.current.style.translate =
              "0 " + Math.max(0, e.clientY - drag.current) + "px";
        }}
        onPointerCancel={() => {
          drag.current = null;
          sheet.current.style.translate = "";
        }}
        onPointerUp={(e) => {
          const distance = e.clientY - drag.current;
          drag.current = null;
          sheet.current.style.translate = "";
          if (distance > 60) close();
        }}
      >
        <span />
      </button>
      {children}
    </section>
  );
}
export default function Quran({ pause, copy }) {
  const [p, P] = S(() => {
      let a = get("openAt", 0);
      return pages[a]?.length ? a : get("mushaf", 1);
    }),
    [marks, M] = useSaved("marks", []),
    [mode, F] = S(0),
    [term, T] = S(""),
    [limit, L] = S(15),
    [sel, A] = S(null),
    [playing, B] = S(false),
    [err, X] = S(false),
    [reader, D] = useSaved("reciter", "Alafasy_64kbps"),
    [repeat, H] = S(1);
  const pass = R(1);
  const [practice, Practice] = S(false),
    [revealed, Reveal] = S([]);
  E(() => Reveal([]), [p, practice]);
  const [reading, enter, leave] = useReading("quran"),
    [tools, show] = S(false);
  const [keepAwake, keep] = useSaved("keepReaderAwake", false),
    [awakeFailed, failedWake] = S(false);
  E(() => {
    failedWake(false);
    if (!reading || !keepAwake || !navigator.wakeLock) return;
    let lock,
      closed = false,
      pending = false;
    async function acquire() {
      if (document.hidden || pending || (lock && !lock.released)) return;
      pending = true;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (closed) {
          await lock.release();
          return;
        }
        failedWake(false);
        lock.addEventListener(
          "release",
          () => {
            if (!closed && !document.hidden) failedWake(true);
          },
          { once: true },
        );
      } catch {
        if (!closed) failedWake(true);
      } finally {
        pending = false;
      }
    }
    acquire();
    document.addEventListener("visibilitychange", acquire);
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release().catch(() => {});
    };
  }, [keepAwake, reading]);
  const [plan, setPlan] = useSaved("readingPlan", null),
    daily = portion(plan),
    spot = get("readSpot", null);
  const initialRead = R(location.hash === "#quran/read" && !get("openAt", 0)),
    audio = R(),
    dir = R(1),
    rows = pages[p],
    first = rows[0],
    q = clean(term)
      .replace(/^الصفحه |^الايه |^ايه /, "")
      .replace(/^سوره /, "")
      .replace(/^صفحه /, "");
  const [theme, Theme] = useSaved("paperTheme", "normal"),
    [labels, Labels] = useSaved("bookmarkLabels", {}),
    [scan, Scan] = useSaved("facsimile", false),
    [loaded, Loaded] = S(0),
    [failed, Failed] = S(0),
    [continuous, Continuous] = useSaved("continuous", true);
  const stats = get("visitedPages", {}),
    day = new Date().toDateString(),
    picture = scan && !practice && failed !== p;
  const [explain, Explain] = S(false),
    [end, End] = S(0);
  E(() => Explain(false), [sel, tools]);
  E(() => End(0), [p]);
  const pageOnly = /^(?:ال)?صفحه\s+\d+$/.test(clean(term));

  const [index, setIndex] = S(() => searchIndex),
    [searchError, setSearchError] = S(false);
  const needsWords =
    !!q && !reading && !pageOnly && !/\d/.test(q) && q !== "الكرسي";
  E(() => {
    if (!needsWords || index) return;
    let active = true;
    setSearchError(false);
    loadSearch()
      .then((v) => {
        if (active) setIndex(v);
      })
      .catch(() => {
        if (active) setSearchError(true);
      });
    return () => {
      active = false;
    };
  }, [needsWords, index]);
  const matches = useMemo(
    () => (!reading && q && !pageOnly ? lookup(q, index) : []),
    [reading, q, pageOnly, index],
  );

  E(() => {
    if (!tools || err || explain) return;
    let touchY = null;
    const startTouch = (e) => {
      touchY = e.touches.length === 1 ? e.touches[0].clientY : null;
    };
    const hide = (e) => {
      if (
        e.type === "touchmove" &&
        (touchY == null ||
          e.touches.length !== 1 ||
          Math.abs(touchY - e.touches[0].clientY) < 20)
      )
        return;
      if (!e.target.closest(".paper") || window.visualViewport?.scale > 1)
        return;
      if (e.type === "wheel" && Math.abs(e.deltaY) < 5) return;
      show(false);
    };
    document.addEventListener("touchstart", startTouch, { passive: true });
    document.addEventListener("wheel", hide, { passive: true });
    document.addEventListener("touchmove", hide, { passive: true });
    return () => {
      document.removeEventListener("touchstart", startTouch);
      document.removeEventListener("wheel", hide);
      document.removeEventListener("touchmove", hide);
    };
  }, [tools, err, explain]);
  function restoreSpot() {
    const el = spot.id && document.getElementById(spot.id);
    if (el && spot.width && spot.width !== innerWidth)
      el.scrollIntoView({ block: "center" });
    else window.scrollTo(0, spot.offset);
  }

  E(() => {
    if (!reading) {
      Practice(false);
      X(false);
      H(1);
      show(false);
      B(false);
      A(null);
      return;
    }
    pause();
    if (initialRead.current && spot?.page === p) restoreSpot();
    initialRead.current = false;
    save("openAt", 0);
    save("mushaf", p);
    save("visitedPages", { ...get("visitedPages", {}), [p]: day });
    let timer;
    function remember() {
      const el = Array.from(
        document.querySelectorAll(".ayat [role=button]"),
      ).find((el) => el.getBoundingClientRect().bottom > 60);
      if (!el && picture) save("readSpot", { page: p, offset: 0 });
      else if (el)
        save("readSpot", {
          page: p,
          id: el.id,
          width: innerWidth,
          offset: window.scrollY,
        });
    }
    function update() {
      clearTimeout(timer);
      timer = setTimeout(remember, 120);
    }
    window.addEventListener("scroll", update);
    update();
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", update);
    };
  }, [reading, p]);
  const resume = () => {
    enter();
    if (spot?.page === p) requestAnimationFrame(restoreSpot);
  };
  const last =
    spot?.page === p
      ? rows.find((v) => "v" + v[0] + "-" + v[1] === spot.id) || first
      : first;
  function stop() {
    pass.current = 1;
    End(0);
    if (!audio.current) return;
    audio.current.pause();
    audio.current.removeAttribute("src");
    audio.current.load();
    B(false);
    X(false);
  }
  function go(n, v = null) {
    if (n < 1 || n > 604) return;
    if (v && q) Scan(false);
    stop();
    dir.current = n >= p ? 1 : -1;
    P(n);
    A(v);
    enter();
    show(false);
    H(1);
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
    a.defaultPlaybackRate = a.playbackRate = 1;
    a.play().catch((e) => {
      if (e.name !== "AbortError") X(true);
    });
  }
  E(() => {
    if (playing && sel && !picture) {
      const el = document.getElementById("v" + sel[0] + "-" + sel[1]);
      if (
        el &&
        (el.getBoundingClientRect().bottom >
          (document
            .querySelector(".scripture .overlay")
            ?.getBoundingClientRect().top ?? innerHeight - 90) ||
          el.getBoundingClientRect().top < 110)
      )
        el.scrollIntoView({ block: "center" });
    }
  }, [sel, playing, tools, picture]);
  E(() => {
    function key(e) {
      if (!reading || /INPUT|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") go(p + 1);
      if (e.key === "ArrowRight") go(p - 1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p, reading]);
  const pager = (
    <div className="line pager">
      <button disabled={p === 1} onClick={() => go(p - 1)}>
        → السابقة
      </button>
      <span>{num(p)} / ٦٠٤</span>{" "}
      <button disabled={p === 604} onClick={() => go(p + 1)}>
        التالية ←
      </button>
    </div>
  );

  if (!reading)
    return (
      <section className="mushaf shelf">
        <div className="bookmarks">
          <button className="resume" onClick={resume}>
            <small>{spot ? "متابعة القراءة" : "ابدأ القراءة"}</small>
            <b>سورة {names[last[0] - 1]}</b>
            <span>
              ص {num(p)} · الآية {num(last[1])} ←
            </span>
          </button>
          <button onClick={() => (location.hash = "daily")}>
            <small>ختمتي</small>
            <b>
              {!plan
                ? "ابدأ ختمة"
                : plan.day === plan.days
                  ? "أتممت الختمة"
                  : "الورد " + num(plan.day + 1)}
            </b>
            <span>
              {daily
                ? "المتبقي " + num(daily.remaining) + " ص"
                : plan
                  ? num(plan.day) + " من " + num(plan.days) + " يومًا"
                  : "اختر المدة"}{" "}
              ←
            </span>
          </button>
        </div>
        <details className="stats">
          <summary>نشاط القراءة وطريقة التصفّح</summary>
          <small className="tip">
            المس الصفحة لإظهار الأدوات، واسحب يمينًا للتالية.
          </small>
          <p>
            صفحات فتحتها اليوم:{" "}
            {num(Object.values(stats).filter((x) => x === day).length)} · إجمالي
            الصفحات المختلفة: {num(Object.keys(stats).length)} من ٦٠٤
          </p>
          {plan && (
            <>
              <progress max={plan.days} value={plan.day} />
              <small>
                أتممت {num(plan.day)} من {num(plan.days)} وردًا
              </small>
            </>
          )}
        </details>
        <article className="finder">
          <input
            type="search"
            value={term}
            onChange={(e) => {
              T(e.target.value);
              L(15);
            }}
            aria-label="بحث في المصحف"
            placeholder="سورة، آية، صفحة، جزء أو حزب"
          />
          {q ? (
            <>
              {pages[+q]?.length > 0 && (
                <button onClick={() => go(+q)}>فتح صفحة {num(+q)}</button>
              )}
              {!pageOnly && starts[0][+q] && (
                <button onClick={() => go(starts[0][+q][2], starts[0][+q])}>
                  سورة {names[+q - 1]}
                </button>
              )}
              {pageOnly ? (
                !pages[+q]?.length && <small>اختر صفحة من ١ إلى ٦٠٤</small>
              ) : (
                <small role="status">
                  {needsWords && !index
                    ? searchError
                      ? "تعذّر تحميل فهرس الآيات. جرّب البحث برقم السورة والآية."
                      : "جارٍ تجهيز البحث…"
                    : num(matches.length) + " نتيجة في الآيات"}
                </small>
              )}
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
                            : labels[v[2]] || ref(v)}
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
        <small className="tip">
          النص من Al Quran Cloud · التلاوات من EveryAyah
        </small>
      </section>
    );
  return (
    <section className={"mushaf immersive scripture " + theme}>
      <audio
        id="quranAudio"
        ref={audio}
        onPlay={() => {
          pause();
          B(true);
        }}
        onPause={() => B(false)}
        onError={(e) => {
          if (e.currentTarget.getAttribute("src")) {
            B(false);
            X(true);
          }
        }}
        onEnded={() => {
          if (!sel) return;
          if (!repeat || pass.current < repeat) {
            pass.current++;
            play(sel);
            return;
          }
          pass.current = 1;
          if (end && rows.indexOf(sel) + 1 >= end) {
            stop();
            End(0);
            A(null);
            return;
          }
          let next = rows[rows.indexOf(sel) + 1];
          if (next) play(next);
          else if (continuous && p < 604) {
            dir.current = 1;
            P(p + 1);
            window.scrollTo(0, 0);
            play(pages[p + 1][0]);
          } else {
            B(false);
            A(null);
          }
        }}
      />
      {!tools &&
        !err &&
        sel &&
        (playing || audio.current?.getAttribute("src")) && (
          <div className="nowVerse" role="group" aria-label="التلاوة الحالية">
            <button onClick={() => show(true)}>{ref(sel)} · الخيارات</button>
            <button
              className="solid"
              onClick={() =>
                playing
                  ? audio.current.pause()
                  : audio.current.play().catch(() => X(true))
              }
            >
              {playing ? "إيقاف مؤقت" : "متابعة"}
            </button>
          </div>
        )}
      {(tools || err) && (
        <>
          {" "}
          <div className="line readerBar">
            <button onClick={leave}>→ الفهرس</button>
            <button
              onClick={() => {
                show(false);
                X(false);
              }}
            >
              إغلاق
            </button>
            <button
              aria-pressed={marks.includes(p)}
              onClick={() =>
                M(
                  marks.includes(p)
                    ? marks.filter((m) => m !== p)
                    : [p, ...marks],
                )
              }
            >
              {marks.includes(p) ? "✓ محفوظة" : "حفظ الصفحة"}
            </button>
          </div>
          <ReaderSheet
            close={() => {
              show(false);
              X(false);
            }}
          >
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
                {playing
                  ? "إيقاف مؤقت"
                  : sel
                    ? "استمع من الآية"
                    : "استمع للصفحة"}
              </button>

              {sel && (
                <div className="verseTools">
                  <b>{ref(sel)}</b>
                  <button
                    aria-expanded={explain}
                    onClick={() => Explain(!explain)}
                  >
                    التفسير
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
            {explain && sel && <Tafsir key={ref(sel)} v={sel} />}
            {pager}
            <details
              className="readOptions"
              onToggle={(e) => {
                if (e.currentTarget.open)
                  e.currentTarget.scrollIntoView({ block: "nearest" });
              }}
            >
              <summary>خيارات القراءة والاستماع</summary>
              <div className="pickers">
                {" "}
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
                <select
                  aria-label="عدد مرات سماع كل آية"
                  value={repeat}
                  onChange={(e) => {
                    pass.current = 1;
                    H(Number(e.target.value));
                  }}
                >
                  <option value={1}>مرة واحدة</option>
                  {[3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {num(n)} مرات
                    </option>
                  ))}
                  <option value={0}>تكرار مستمر</option>
                </select>
                <select
                  aria-label="بداية التلاوة"
                  value={sel ? rows.indexOf(sel) : 0}
                  onChange={(e) => {
                    stop();
                    A(rows[+e.target.value]);
                    End(0);
                  }}
                >
                  {rows.map((v, i) => (
                    <option key={i} value={i}>
                      من {ref(v)}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="نهاية التلاوة"
                  value={end}
                  onChange={(e) => End(+e.target.value)}
                >
                  <option value={0}>بلا تحديد</option>
                  {rows.map(
                    (v, i) =>
                      i >= rows.indexOf(sel) && (
                        <option key={i} value={i + 1}>
                          حتى {ref(v)}
                        </option>
                      ),
                  )}
                </select>
              </div>
              <div className="indexes">
                <select
                  aria-label="لون الصفحة"
                  value={theme}
                  onChange={(e) => Theme(e.target.value)}
                >
                  <option value="normal">لون الموقع</option>
                  <option value="cream">ورق كريمي</option>
                  <option value="midnight">ليلي</option>
                </select>
                <button
                  aria-pressed={scan}
                  onClick={() => {
                    stop();
                    A(null);
                    Failed(0);
                    Practice(false);
                    Scan(!scan);
                    show(false);
                    window.scrollTo(0, 0);
                  }}
                >
                  {scan ? "النص التفاعلي" : "صفحة المصحف"}
                </button>
              </div>
              <div className="indexes">
                <button
                  aria-pressed={continuous}
                  onClick={() => Continuous(!continuous)}
                >
                  متابعة التلاوة {continuous ? "✓" : "—"}
                </button>
                {navigator.wakeLock && (
                  <button
                    aria-pressed={keepAwake}
                    onClick={() => keep(!keepAwake)}
                  >
                    إبقاء الشاشة مضيئة {keepAwake ? "✓" : ""}
                  </button>
                )}
                {awakeFailed && (
                  <small role="status">
                    تعذّر إبقاء الشاشة مضيئة. راجع إعدادات توفير الطاقة.
                  </small>
                )}
                <button
                  onClick={() => {
                    let name = prompt("اسم العلامة", labels[p] || "");
                    if (name !== null) {
                      Labels({ ...labels, [p]: name.trim().slice(0, 55) });
                      if (!marks.includes(p)) M([...marks, p]);
                    }
                  }}
                >
                  تسمية علامة
                </button>
              </div>
              <small>
                صور المصحف تحتاج إلى الإنترنت. أثناء الاستماع يظهر رقم الآية تحت
                الصورة.
              </small>
              <button
                aria-pressed={practice}
                onClick={() => {
                  Practice(!practice);
                  show(false);
                }}
              >
                {practice ? "إنهاء المراجعة" : "مراجعة الحفظ · إخفاء الآيات"}
              </button>
            </details>
            {daily && p === daily.start && (
              <button
                className="solid"
                onClick={() => {
                  const final = p === daily.end;
                  setPlan({
                    ...plan,
                    day: plan.day + Number(final),
                    next: final ? null : p + 1,
                  });
                  if (final) location.hash = "daily";
                  else go(p + 1);
                }}
              >
                {p === daily.end
                  ? "أتممت آخر صفحة في الورد"
                  : "قرأت صفحة " + num(p) + " · متابعة الورد"}
              </button>
            )}
          </ReaderSheet>
        </>
      )}
      <div
        onClick={() => {
          show(!tools);
          X(false);
        }}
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
        {picture && (
          <img
            className="madina"
            draggable="false"
            hidden={loaded !== p}
            alt={"صفحة " + num(p)}
            src={
              "https://android.quran.com/data/width_1024/page" + pad(p) + ".png"
            }
            onLoad={() => Loaded(p)}
            onError={() => Failed(p)}
          />
        )}
        {scan && failed === p && (
          <small>تعذّر تحميل الصورة، فُتحت الصفحة النصية.</small>
        )}
        {practice && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              Practice(false);
            }}
          >
            المس رقم الآية لكشفها · إنهاء المراجعة
          </button>
        )}
        <div className="ayat" hidden={picture && loaded === p}>
          {rows.map((v) => {
            const [s, n, , , , text] = v,
              bas = n === 1 && s !== 1 && s !== 9,
              parts = text.split(" "),
              hidden = practice && !revealed.includes(v);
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
                  onClick={(e) => {
                    e.stopPropagation();
                    if (practice && !tools) {
                      Reveal(
                        hidden
                          ? [...revealed, v]
                          : revealed.filter((item) => item !== v),
                      );
                      return;
                    }
                    X(false);
                    if (tools) {
                      show(false);
                      return;
                    }
                    show(true);
                    if (!playing) {
                      stop();
                      End(0);
                      A(v);
                    }
                  }}
                >
                  {hidden ? "•••" : bas ? parts.slice(4).join(" ") : text}{" "}
                  <i>{num(n)}</i>
                </span>{" "}
              </span>
            );
          })}
        </div>
        {picture && loaded === p && sel && (
          <button
            className="scanVerse"
            onClick={(e) => {
              e.stopPropagation();
              Scan(false);
              show(false);
              requestAnimationFrame(() =>
                document
                  .getElementById("v" + sel[0] + "-" + sel[1])
                  ?.scrollIntoView({ block: "center" }),
              );
            }}
          >
            {ref(sel)} · عرض الآية في النص
          </button>
        )}
        <center>﴿ {num(p)} ﴾</center>
      </div>
    </section>
  );
}
