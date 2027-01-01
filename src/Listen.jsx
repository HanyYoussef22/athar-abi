import { S, R, E, names, useSaved } from "./shared";
import { clean } from "./normalize";
const readers = [
  ["مشاري العفاسي", 8, "afs"],
  ["محمد صديق المنشاوي", 10, "minsh"],
  ["عبد الباسط عبد الصمد", 7, "basit"],
  ["محمود خليل الحصري", 13, "husr"],
  ["ماهر المعيقلي", 12, "maher"],
  ["عبد الرحمن السديس", 11, "sds"],
];
const number = (n) => n.toLocaleString("ar-EG");
export default function Listen() {
  const [reader, setReader] = useSaved("streamReader", 0),
    [n, setN] = useSaved("streamSurah", 1),
    [auto, setAuto] = useSaved("streamAuto", true);
  const [query, search] = S(""),
    [error, fail] = S(false),
    audio = R();
  const url = (i, r) =>
    "https://server" +
    readers[r][1] +
    ".mp3quran.net/" +
    readers[r][2] +
    "/" +
    String(i).padStart(3, "0") +
    ".mp3";
  const store = "athar-surahs-v1";
  const [files, setFiles] = S([]),
    [only, filter] = S(false),
    [busy, job] = S(""),
    [note, say] = S("");
  const task = R(),
    object = R(),
    seq = R(0);
  const current = url(n, reader);
  async function refresh() {
    const cache = await caches.open(store);
    setFiles((await cache.keys()).map((k) => k.url));
  }
  async function download() {
    if (task.current) {
      task.current.abort();
      return;
    }
    const controller = new AbortController();
    task.current = controller;
    job(names[n - 1]);
    say("");
    try {
      const cache = await caches.open(store);
      if (files.includes(current)) {
        await cache.delete(current);
      } else {
        const res = await fetch(current, { signal: controller.signal });
        if (
          res.status !== 200 ||
          !/^(audio\/|application\/octet-stream)/i.test(
            res.headers.get("Content-Type"),
          )
        )
          throw Error();
        const blob = await res.blob();
        if (!blob.size || controller.signal.aborted) throw Error();
        await cache.put(
          current,
          new Response(blob, { headers: { "Content-Type": "audio/mpeg" } }),
        );
      }
      await refresh();
    } catch (e) {
      say(
        controller.signal.aborted
          ? "أُلغي التنزيل"
          : e.name === "QuotaExceededError"
            ? "المساحة غير كافية"
            : "تعذّر الحفظ. تحقق من الاتصال والمساحة أو جرّب قارئًا آخر.",
      );
    } finally {
      task.current = null;
      job("");
    }
  }
  async function source(i, r, play) {
    const a = audio.current,
      key = url(i, r),
      id = ++seq.current;
    a.pause();
    let src = key;
    if (files.includes(key) || !play) {
      try {
        const res = await (await caches.open(store)).match(key);
        const blob = res && (await res.blob());
        if (id !== seq.current) return;
        if (blob) src = URL.createObjectURL(blob);
      } catch {}
    }
    if (id !== seq.current) return;
    if (object.current) URL.revokeObjectURL(object.current);
    object.current = src === key ? null : src;
    a.src = src;
    if (play)
      a.play().catch((e) => {
        if (id === seq.current && e.name !== "AbortError") fail(true);
      });
  }
  function start(i, r = reader, play = true) {
    const a = audio.current;
    fail(false);
    setReader(r);
    setN(i);
    source(i, r, play);
  }
  E(() => {
    const a = audio.current;
    refresh().catch(() => {});
    source(n, reader, false);
    return () => {
      a.pause();
      seq.current++;
      task.current?.abort();
      if (object.current) URL.revokeObjectURL(object.current);
      a.removeAttribute("src");
      a.load();
    };
  }, []);
  const q = clean(query).replace(/^سوره\s*/, "");
  const results = names
    .map((name, i) => [name, i + 1])
    .filter(([name, i]) => !q || clean(name).includes(q) || Number(q) === i);
  const shown = results.filter(
    ([, i]) => !only || files.includes(url(i, reader)),
  );
  return (
    <section className="listenBook">
      <div className="listenPanel">
        <label>
          القارئ
          <select
            value={reader}
            onChange={(e) => start(n, +e.target.value, !audio.current.paused)}
          >
            {readers.map(([label], i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="listenLine">
          <button disabled={n === 1} onClick={() => start(n - 1)}>
            السابقة
          </button>
          <strong aria-live="polite">سورة {names[n - 1]}</strong>
          <button disabled={n === 114} onClick={() => start(n + 1)}>
            التالية
          </button>
        </div>
        <audio
          aria-label="مشغل القرآن"
          controls
          preload="none"
          ref={audio}
          onPlay={(e) =>
            document.querySelectorAll("audio").forEach((a) => {
              if (a !== e.currentTarget) a.pause();
            })
          }
          onPlaying={() => fail(false)}
          onError={(e) => {
            if (e.currentTarget.hasAttribute("src")) fail(true);
          }}
          onEnded={() => {
            if (auto) {
              const next = names.findIndex(
                (_, j) =>
                  j + 1 > n &&
                  (!(only || !navigator.onLine) ||
                    files.includes(url(j + 1, reader))),
              );
              if (next >= 0) start(next + 1);
            }
          }}
        />
        {error && (
          <div role="alert">
            تعذّر التشغيل. تحقق من الإنترنت أو غيّر القارئ.{" "}
            <button onClick={() => start(n)}>حاول مجددًا</button>
          </div>
        )}
        <div className="listenLine">
          <label>
            <input
              type="checkbox"
              checked={auto}
              onChange={(e) => setAuto(e.target.checked)}
            />{" "}
            تشغيل متتابع
          </label>
          <button
            onClick={() => {
              setAuto(true);
              start(1);
            }}
          >
            ابدأ من الفاتحة
          </button>
        </div>
      </div>
      <div className="listenLine offlineLine">
        <button onClick={download}>
          {busy
            ? "إلغاء تنزيل " + busy
            : files.includes(current)
              ? "حذف التنزيل"
              : "تنزيل السورة"}
        </button>
        <label>
          <input
            type="checkbox"
            checked={only}
            onChange={(e) => filter(e.target.checked)}
          />
          المحفوظ فقط
        </label>
      </div>
      {note && <small role="status">{note}</small>}
      <small>MP3Quran · السور المحفوظة لهذا القارئ تعمل بدون إنترنت</small>
      <input
        type="search"
        aria-label="اسم السورة أو رقمها"
        placeholder="ابحث باسم السورة أو رقمها"
        value={query}
        onChange={(e) => search(e.target.value)}
      />
      <div className="listenGrid">
        {shown.map(([name, i]) => (
          <button
            key={i}
            aria-pressed={n === i}
            onClick={() => {
              start(i);
              audio.current.scrollIntoView({ block: "center" });
            }}
          >
            <small>{number(i)}</small> {name}{" "}
            {files.includes(url(i, reader)) && (
              <span aria-label="محفوظة">✓</span>
            )}
          </button>
        ))}
      </div>
      {!shown.length && (
        <p>
          {only
            ? "لا توجد سورة محفوظة مطابقة لهذا القارئ."
            : "لم نجد السورة. جرّب رقمًا من ١ إلى ١١٤."}
        </p>
      )}
    </section>
  );
}
