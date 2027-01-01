import { S, E, save } from "./shared";
export const siteURL = "https://hanyyoussef22.github.io/athar-abi/";
let offer;
if (navigator.serviceWorker?.controller)
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (
        !document.querySelector(".immersive,dialog[open],html[data-saving]") &&
        Array.from(document.querySelectorAll("audio")).every((a) => a.paused)
      )
        location.reload();
      else window.dispatchEvent(new Event("newversion"));
    },
    { once: true },
  );
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  offer = e;
  window.dispatchEvent(new Event("installready"));
});
if ("serviceWorker" in navigator && location.protocol !== "file:")
  window.addEventListener("load", () =>
    navigator.serviceWorker
      .register(import.meta.env.BASE_URL + "sw.js", { updateViaCache: "none" })
      .then((reg) => {
        let checked = Date.now();
        function check() {
          if (
            document.hidden ||
            !navigator.onLine ||
            Date.now() - checked < 60000
          )
            return;
          checked = Date.now();
          reg.update().catch(() => {
            checked = 0;
          });
        }
        document.addEventListener("visibilitychange", check);
        window.addEventListener("online", check);
        if (reg.waiting) reg.waiting.postMessage("activate");
        if (reg.installing)
          reg.installing.addEventListener("statechange", (e) => {
            if (
              e.target.state === "installed" &&
              navigator.serviceWorker.controller
            )
              e.target.postMessage("activate");
          });
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w?.addEventListener("statechange", () => {
            if (w.state === "installed" && navigator.serviceWorker.controller)
              w.postMessage("activate");
          });
        });
      })
      .catch(() => window.dispatchEvent(new Event("offlinefailed"))),
  );
function download(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export async function card(text, theme = 0) {
  await document.fonts.load("54px Amiri");
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = 1080;
  c.height = 1350;
  g.fillStyle = ["#103e38", "#152843", "#f9f2df"][theme];
  g.fillRect(0, 0, 1080, 1350);
  g.strokeStyle = "#ceac71";
  g.lineWidth = 3;
  g.stroke(new Path2D("M64 1280V375Q64 200 540 68Q1016 200 1016 375V1280Z"));
  g.textAlign = "center";
  g.direction = "rtl";
  g.fillStyle = theme === 2 ? "#865719" : "#efd297";
  g.font = "bold 80px Amiri";
  g.fillText("أثر", 540, 305);
  let lines,
    size = 64;
  do {
    g.font = size + "px Amiri";
    lines = [""];
    for (const w of text.split(/\s+/)) {
      const x = lines.at(-1) + " " + w;
      if (g.measureText(x).width > 840) lines.push(w);
      else lines[lines.length - 1] = x;
    }
    if (lines.length * size * 1.7 <= 660) break;
    size -= 2;
  } while (size > 20);
  g.fillStyle = theme === 2 ? "#123e37" : "#fff9ee";
  lines.forEach((x, i) =>
    g.fillText(x.trim(), 540, 710 + (i - (lines.length - 1) / 2) * size * 1.7),
  );
  g.fillStyle = theme === 2 ? "#865719" : "#efd297";
  g.font = "43px Amiri";
  g.fillText("لله تعالى، صدقة جارية على روح أبي", 540, 1140);
  g.font = "28px sans-serif";
  g.direction = "ltr";
  g.fillText(siteURL, 540, 1210);
  const blob = await new Promise((r) => c.toBlob(r)),
    file = new File([blob], "athar-abi.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  download(blob, file.name);
}

const ios =
  /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const mobile =
  ios ||
  navigator.userAgentData?.mobile ||
  /Android|Mobile|Windows Phone/i.test(navigator.userAgent);
const embedded = /Instagram|FBAN|FBAV|TikTok|Bytedance|; wv\)/i.test(
  navigator.userAgent,
);
const standalone = matchMedia("(display-mode: standalone)");
export function AppEntry({ children }) {
  const [app, setApp] = S(() => standalone.matches || !!navigator.standalone);
  const [ready, Ready] = S(!!offer),
    [busy, Busy] = S(false),
    [status, Status] = S("");
  const [installed, Installed] = S(false);
  const [online, Online] = S(navigator.onLine);
  E(() => {
    const update = () => Online(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  E(() => {
    const mode = () => setApp(standalone.matches || !!navigator.standalone);
    const available = () => {
      Ready(true);
      Installed(false);
      Status("");
    };
    const done = () => {
      offer = null;
      Ready(false);
      Installed(true);
      Status("تم التثبيت. افتح أثر من أيقونته على الشاشة الرئيسية.");
    };
    standalone.addEventListener?.("change", mode);
    window.addEventListener("installready", available);
    window.addEventListener("appinstalled", done);
    return () => {
      standalone.removeEventListener?.("change", mode);
      window.removeEventListener("installready", available);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  if (!mobile || app) return children;
  async function install() {
    if (!offer || busy) return;
    const event = offer;
    offer = null;
    Busy(true);
    try {
      await event.prompt();
      if ((await event.userChoice).outcome === "accepted") {
        Installed(true);
        Status("بعد اكتمال التثبيت، افتح أثر من الشاشة الرئيسية.");
      } else Status("لم يكتمل التثبيت. يمكنك التثبيت من قائمة المتصفح.");
    } catch {
      Status("استخدم خطوات التثبيت من قائمة المتصفح.");
    } finally {
      Busy(false);
      Ready(!!offer);
    }
  }
  const steps = ios
    ? [
        "افتح الرابط في Safari واضغط على «مشاركة».",
        "اختر «إضافة إلى الشاشة الرئيسية».",
        "فعّل «فتح كتطبيق ويب» إن ظهر، ثم اضغط «إضافة».",
      ]
    : [
        "افتح الرابط في Chrome واضغط على القائمة ⋮.",
        "اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».",
        "اختر «تثبيت» ثم افتح أيقونة أثر.",
      ];
  return (
    <main className="installScreen">
      <section>
        <img
          alt=""
          width="84"
          height="84"
          src={import.meta.env.BASE_URL + "icon-192.png"}
        />
        <h1>أثر</h1>
        <p className="dedication">لله تعالى، صدقة جارية على روح أبي</p>
        <h2>{installed ? "التطبيق جاهز للفتح" : "ثبّت التطبيق للمتابعة"}</h2>
        {!installed && (
          <p>على الهاتف، افتح المصحف والتلاوات والأذكار من تطبيق أثر.</p>
        )}
        {!online && <p role="alert">اتصل بالإنترنت لإتمام التثبيت.</p>}
        {embedded && !installed && (
          <p role="status">
            أنت داخل متصفح تطبيق آخر. افتح القائمة واختر «فتح في المتصفح»، أو
            انسخ الرابط بالأسفل.
          </p>
        )}
        {ready && !installed && (
          <button
            className="solid"
            disabled={busy || !online}
            onClick={install}
          >
            {busy ? "جارٍ التثبيت…" : "تثبيت الآن"}
          </button>
        )}
        <div role="status">{status}</div>
        {!installed && !ready && (
          <ol>
            {steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
        )}
        {!installed && (
          <small>لو التطبيق عندك، افتح «أثر» من الشاشة الرئيسية.</small>
        )}
        {!installed && (
          <details>
            <summary>التثبيت لم يكتمل؟</summary>
            <p>
              استخدم نافذة عادية خارج التصفح الخاص، وتأكد من توفر مساحة واتصال
              مستقر. لو التطبيق مثبت، ابحث عن «أثر» في تطبيقات الهاتف.
            </p>
            <button disabled={!online} onClick={() => location.reload()}>
              إعادة المحاولة
            </button>
          </details>
        )}
        <button
          className="copyInstall"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              Status(
                "تم نسخ الرابط. افتحه في " +
                  (ios ? "Safari" : "Chrome") +
                  " للتثبيت.",
              );
            } catch {
              prompt("انسخ رابط التطبيق", location.href);
            }
          }}
        >
          نسخ الرابط لفتحه في المتصفح
        </button>
      </section>
    </main>
  );
}
export function Install() {
  const [installed, Done] = S(
      matchMedia("(display-mode: standalone)").matches || navigator.standalone,
    ),
    [show, Show] = S(false),
    [install, I] = S(!!offer),
    [offline, O] = S(false),
    [failed, Failed] = S(false);
  E(() => {
    const ready = () => I(true);
    window.addEventListener("installready", ready);
    const fail = () => Failed(true);
    window.addEventListener("offlinefailed", fail);
    const timeout = setTimeout(fail, 20000);
    if (!navigator.serviceWorker) fail();
    else
      navigator.serviceWorker.ready
        .then(() => {
          clearTimeout(timeout);
          O(true);
        })
        .catch(fail);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("offlinefailed", fail);
      window.removeEventListener("installready", ready);
    };
  }, []);

  E(() => {
    function done() {
      Done(true);
      offer = null;
      I(false);
    }
    window.addEventListener("appinstalled", done);
    return () => window.removeEventListener("appinstalled", done);
  }, []);
  return (
    <section className="installBox">
      {!installed && (
        <button
          className="installBtn"
          onClick={async () => {
            if (offer && install) {
              try {
                const e = offer;
                offer = null;
                I(false);
                await e.prompt();
                if ((await e.userChoice).outcome === "accepted") return;
              } catch {}
            }
            Show(!show);
          }}
        >
          ↓ تثبيت أثر على الهاتف
        </button>
      )}
      {(show || installed) && (
        <div>
          {!installed && (
            <>
              <p>
                <b>أندرويد</b> · افتح الموقع في Chrome، ثم ⋮ ← إضافة إلى الشاشة
                الرئيسية ← تثبيت.
              </p>
              <p>
                <b>آيفون</b> · افتح الموقع في Safari، ثم مشاركة ← إضافة إلى
                الشاشة الرئيسية ← فتح كتطبيق ويب ← إضافة.
              </p>
            </>
          )}
          <small role="status">
            {offline
              ? "تم حفظ نص المصحف والأذكار للقراءة بدون إنترنت."
              : location.protocol === "file:"
                ? "التثبيت متاح من النسخة المنشورة فقط."
                : failed
                  ? "لم نتأكد من حفظ النصوص. راجع المساحة والاتصال ثم أعد فتح التطبيق."
                  : "انتظر اكتمال حفظ النصوص قبل قطع الإنترنت."}{" "}
            صور الصفحات والصوت غير المحفوظ يحتاجان إلى الإنترنت.
          </small>
        </div>
      )}
    </section>
  );
}
export function Memory({ go }) {
  const [qr, Q] = S("");
  E(() => {
    import("./qr").then(({ default: create }) => {
      const code = create(0, "M");
      code.addData(siteURL);
      code.make();
      Q(code.createDataURL(9, 36));
    });
  }, []);
  return (
    <article className="memory">
      <h2>في ذكرى أبي</h2>
      <p>
        هذا التطبيق بكل ما فيه لله تعالى، صدقة جارية على روح أبي. اللهم تقبّله
        منّا واغفر لأبي وارفع درجته في المهديين.
      </p>
      <p>
        كان أبي يحفظ جزءًا من القرآن الكريم. جمعنا هنا ما بقي لنا من تلاواته،
        ونسأل الله أن يرحمه ويرفع درجته بكل آية تلاها.
      </p>
      <div className="indexes">
        <button onClick={() => go(1)}>تلاوات أبي</button>
        <button onClick={() => go(3)}>ادعُ لأبي</button>
      </div>
      <details>
        <summary>تلاوات أحبها</summary>
        <button
          onClick={() => {
            save("openFav", true);
            go(1);
          }}
        >
          تلاواتي المفضلة
        </button>
      </details>
      <div className="printQR">
        <h3>شارك أثر</h3>
        {qr && (
          <img width="190" height="190" src={qr} alt="رمز مشاركة موقع أثر" />
        )}
        <small dir="ltr">{siteURL}</small>
      </div>
      {qr && (
        <div className="indexes">
          <a className="solid" href={qr} download="athar-abi-qr.gif">
            حفظ الرمز
          </a>
          <button onClick={() => window.print()}>طباعة</button>
        </div>
      )}
      <Install />
    </article>
  );
}
