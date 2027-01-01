import { S, E, R } from "./shared";
const sizes = __AUDIO_SIZES__,
  store = "athar-recordings-v1";
const size = (url) => sizes[url.split("?")[0].split("/").pop()] || 0;
const mb = (b) =>
  (b / 1048576).toLocaleString("ar-EG", { maximumFractionDigits: 2 }) + " م.ب";
const count = (n) => n.toLocaleString("ar-EG");
const key = (url) => new URL(url, location.href).href;
const changed = () => window.dispatchEvent(new Event("audiochange"));
let running = false;
const jobs = new Map();
async function fetchAudio(cache, url, signal) {
  const response = await fetch(url, { signal });
  if (
    response.status !== 200 ||
    !/^audio\/|^application\/octet-stream/i.test(
      response.headers.get("content-type") || "",
    )
  )
    throw Error("bad");
  const blob = await response.blob();
  if (signal.aborted) throw new DOMException("Stopped", "AbortError");
  if (!blob.size || blob.size !== size(url)) throw Error("bad");
  await cache.put(
    url,
    new Response(blob, {
      headers: {
        "Content-Type": blob.type,
        "Content-Length": String(blob.size),
      },
    }),
  );
}
async function saveOne(cache, url, signal) {
  if (jobs.has(url)) return jobs.get(url);
  const job = (async () => {
    if (await cache.match(url)) return;
    if (!navigator.onLine) throw Error("offline");
    const estimate = await navigator.storage?.estimate?.().catch(() => null);
    if (estimate?.quota && estimate.quota - estimate.usage < size(url))
      throw new DOMException("Full", "QuotaExceededError");
    const controller = new AbortController(),
      cancel = () => controller.abort();
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
    signal.addEventListener("abort", cancel);
    const timer = setTimeout(cancel, 90000);
    try {
      await fetchAudio(cache, url, controller.signal);
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
    }
  })();
  jobs.set(url, job);
  try {
    await job;
  } finally {
    jobs.delete(url);
  }
}
let snapshot;
function readFiles() {
  if (!snapshot)
    snapshot = caches
      .open(store)
      .then((c) => c.keys())
      .then((keys) => new Set(keys.map((k) => k.url)))
      .catch((e) => {
        snapshot = null;
        throw e;
      });
  return snapshot;
}
window.addEventListener("audiochange", () => {
  snapshot = null;
});
window.addEventListener("pageshow", () => {
  if (snapshot) changed();
});
function useFiles() {
  const [files, F] = S(null),
    [error, X] = S(false);
  E(() => {
    let alive = true,
      rev = 0;
    async function check() {
      const id = ++rev;
      try {
        if (!window.caches || !navigator.serviceWorker) throw Error();
        if (!navigator.serviceWorker.controller) return;
        const keys = await readFiles();
        if (alive && id === rev) {
          F(keys);
          X(false);
        }
      } catch {
        if (alive) X(true);
      }
    }
    check();
    window.addEventListener("audiochange", check);
    navigator.serviceWorker?.addEventListener("controllerchange", check);
    return () => {
      alive = false;
      window.removeEventListener("audiochange", check);
      navigator.serviceWorker?.removeEventListener("controllerchange", check);
    };
  }, []);
  return [files, error];
}
export function Downloads({ urls, single = false }) {
  const [files, error] = useFiles(),
    [message, M] = S(""),
    [progress, P] = S(null),
    stop = R(null);
  E(() => () => stop.current?.abort(), []);
  const missing = urls.filter((u) => !files?.has(key(u)));
  const bytes = missing.reduce((n, u) => n + size(u), 0);
  async function run() {
    if (running) return M("فيه تنزيل شغّال. انتظر اكتماله.");
    const c = new AbortController();
    stop.current = c;
    running = true;
    document.documentElement.dataset.saving = "true";
    M("");
    P([0, missing.length]);
    try {
      const cache = await caches.open(store);
      let i = 0;
      for (const u of missing) {
        if (c.signal.aborted) break;
        await saveOne(cache, u, c.signal);
        P([++i, missing.length]);
      }
      M(
        c.signal.aborted
          ? "تم الإيقاف. يمكنك استكمال الباقي."
          : "تم الحفظ للاستماع دون إنترنت.",
      );
    } catch (e) {
      M(
        c.signal.aborted
          ? "تم الإيقاف مع الاحتفاظ بالمكتمل."
          : e.name === "QuotaExceededError"
            ? "المساحة غير كافية. حرّر مساحة من «المزيد» وأعد المحاولة."
            : !navigator.onLine
              ? "انقطع الاتصال. استكمل عند عودة الإنترنت."
              : e.message === "bad"
                ? "الملف ناقص أو غير متاح. لم يتم حفظه. أعد المحاولة."
                : "تعذّر إكمال الحفظ. أعد المحاولة لتنزيل المتبقي.",
      );
    } finally {
      running = false;
      delete document.documentElement.dataset.saving;
      stop.current = null;
      P(null);
      changed();
    }
  }
  async function remove() {
    if (!confirm("إزالة النسخة المحفوظة من التطبيق على هذا الجهاز؟")) return;
    try {
      await (await caches.open(store)).delete(urls[0]);
      M("تمت الإزالة");
      changed();
    } catch {
      M("تعذّرت الإزالة");
    }
  }
  if (error)
    return <small>الحفظ داخل التطبيق غير متاح هنا. استخدم تحميل الملف.</small>;
  if (!files)
    return (
      <small>
        الحفظ متاح بعد تفعيل التطبيق. جرّب إعادة فتحه متصلًا بالإنترنت.
      </small>
    );
  if (!urls.length) return null;
  return (
    <div className="savePanel">
      {progress ? (
        <>
          <progress value={progress[0]} max={progress[1]} />
          <button onClick={() => stop.current?.abort()}>
            إيقاف · {count(progress[0])} من {count(progress[1])}
          </button>
        </>
      ) : missing.length ? (
        <button onClick={run}>
          {!single && missing.length < urls.length
            ? "استكمال الحفظ"
            : "حفظ بدون إنترنت"}{" "}
          · {mb(bytes)}
        </button>
      ) : single ? (
        <button onClick={remove}>محفوظ · إزالة من التطبيق</button>
      ) : (
        <small>كل المقاطع المختارة محفوظة</small>
      )}
      {message && <small role="status">{message}</small>}
    </div>
  );
}
export function StoragePanel({ urls }) {
  const [files, error] = useFiles(),
    [note, M] = S("");
  const current = new Set(urls.map(key));
  if (error || !files) return null;
  const scope = key(import.meta.env.BASE_URL + "audio/");
  const all = [...files].filter((u) => u.startsWith(scope));
  const old = all.filter(
    (u) =>
      (!current.has(u) && u.endsWith(".mp3?v=4")) ||
      (!current.has(u) && u.endsWith(".mp3?v=5")),
  );
  async function clear(list) {
    if (running) return M("أوقف التنزيل أولًا.");
    if (
      !confirm(
        "إزالة المقاطع المحددة من تخزين التطبيق على هذا الجهاز فقط؟ ستظل المفضلة وعلامات المصحف محفوظة.",
      )
    )
      return;
    try {
      const c = await caches.open(store);
      for (const url of list) await c.delete(url);
      M("تم تحديث التخزين");
    } catch {
      M("تعذّرت إزالة بعض الملفات");
    } finally {
      changed();
    }
  }
  return (
    <details className="savePanel">
      <summary>التخزين · {count(all.length)} ملف صوتي</summary>
      <small>
        حجم المقاطع الحالية المحفوظة في التطبيق{" "}
        {mb(
          all.filter((u) => !old.includes(u)).reduce((n, u) => n + size(u), 0),
        )}
        . الملفات المحمّلة إلى الهاتف منفصلة.
      </small>
      {old.length > 0 && (
        <button onClick={() => clear(old)}>
          إزالة النسخ القديمة فقط ({count(old.length)})
        </button>
      )}
      {all.length > 0 && (
        <button onClick={() => clear(all)}>
          إزالة كل الصوت المحفوظ في التطبيق
        </button>
      )}
      <small role="status">{note}</small>
    </details>
  );
}
