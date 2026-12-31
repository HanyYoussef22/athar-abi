import { S, E, R, get, save } from "./shared";
export const siteURL = "https://hanyyoussef22.github.io/athar-abi/";
let offer;
if (navigator.serviceWorker?.controller)
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => {
      if (
        !document.querySelector(".immersive,dialog[open]") &&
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
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w?.addEventListener("statechange", () => {
            if (w.state === "installed" && navigator.serviceWorker.controller)
              w.postMessage("activate");
          });
        });
      })
      .catch(() => {}),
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
  g.fillText("أثر أبي", 540, 305);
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
  g.fillText("صدقة جارية على روح أبي", 540, 1140);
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
export function InstallInvite() {
  const dialog = R(null);
  const [ready, setReady] = S(!!offer);
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  E(() => {
    const box = dialog.current;
    const installed = () =>
      navigator.standalone || matchMedia("(display-mode: standalone)").matches;
    const done = () => {
      save("installedHere", true);
      offer = null;
      box.close();
    };
    const promptReady = () => {
      setReady(true);
      save("installedHere", false);
    };
    window.addEventListener("installready", promptReady);
    window.addEventListener("appinstalled", done);
    if (installed()) save("installedHere", true);
    const timer = setTimeout(() => {
      if (
        !ios &&
        !/Android|Mobile/i.test(navigator.userAgent) &&
        !matchMedia("(pointer: coarse) and (max-width: 850px)").matches
      )
        return;
      if (
        installed() ||
        get("installedHere", false) ||
        get("inviteAfter", 0) > Date.now() ||
        document.querySelector("dialog[open],.immersive") ||
        [...document.querySelectorAll("audio")].some((a) => !a.paused) ||
        document.hidden ||
        document.activeElement?.matches("input,textarea,select")
      )
        return;
      box.showModal?.();
    }, 1300);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("installready", promptReady);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  async function install() {
    if (!offer) return;
    const event = offer;
    offer = null;
    setReady(false);
    try {
      await event.prompt();
      if ((await event.userChoice).outcome === "accepted")
        save("installedHere", true);
      dialog.current?.close();
    } catch {}
  }
  return (
    <dialog
      className="invite"
      ref={dialog}
      aria-labelledby="inviteTitle"
      onClose={() => save("inviteAfter", Date.now() + 7 * 86400000)}
    >
      <img
        width="64"
        height="64"
        alt=""
        src={import.meta.env.BASE_URL + "icon-192.png"}
      />
      <h2 id="inviteTitle">نزّل أثر أبي على هاتفك الآن</h2>
      <p>افتح المصحف والأذكار وتلاوات أبي من شاشتك الرئيسية.</p>
      {ready ? (
        <button className="solid" onClick={install}>
          تثبيت الآن
        </button>
      ) : (
        <p className="steps">
          {ios
            ? "افتح الرابط في Safari، واضغط على مشاركة، ثم «إضافة إلى الشاشة الرئيسية» ثم «إضافة»."
            : "افتح الرابط في Chrome، ومن قائمة ⋮ اختر «إضافة إلى الشاشة الرئيسية» ثم «تثبيت»."}
        </p>
      )}
      <button onClick={() => dialog.current.close()}>لاحقًا</button>
    </dialog>
  );
}
export function Install() {
  const [installed, Done] = S(
      matchMedia("(display-mode: standalone)").matches || navigator.standalone,
    ),
    [show, Show] = S(false),
    [install, I] = S(!!offer),
    [offline, O] = S(false);
  E(() => {
    const ready = () => I(true);
    window.addEventListener("installready", ready);
    if (location.protocol !== "file:")
      navigator.serviceWorker?.ready.then(() => O(true));
    return () => window.removeEventListener("installready", ready);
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
          ↓ تثبيت أثر أبي على الهاتف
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
        <h3>شارك أثر أبي</h3>
        {qr && (
          <img
            width="190"
            height="190"
            src={qr}
            alt="رمز مشاركة موقع أثر أبي"
          />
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
