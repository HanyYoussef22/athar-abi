import { S, E, R, get, save, useSaved } from "./shared";
const num = (n) => n.toLocaleString("ar-EG");
export function Clock({ notify }) {
  E(() => {
    function check() {
      let d = new Date(),
        time = d.toTimeString().slice(0, 5),
        msg = get("remind", {})[time],
        key = d.toDateString() + time;
      if (msg && get("noticed", "") !== key) {
        save("noticed", key);
        notify(msg);
        if (window.Notification?.permission === "granted")
          navigator.serviceWorker
            ?.getRegistration()
            .then((r) =>
              r?.showNotification("أثر أبي", {
                body: msg,
                icon: "./icon-192.png",
              }),
            )
            .catch(() => {});
      }
    }
    const changed = () => notify("التحديث جاهز. أعد فتح التطبيق بعد الانتهاء.");
    window.addEventListener("newversion", changed);
    check();
    let id = setInterval(check, 15000);
    return () => {
      clearInterval(id);
      window.removeEventListener("newversion", changed);
    };
  }, []);
  return null;
}
function Prayer() {
  const [data, D] = S(null),
    [message, M] = S("");
  function locate() {
    if (!navigator.geolocation) return M("تحديد الموقع غير متاح.");
    M("جارٍ تحديد الموقع…");
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const { Coordinates, CalculationMethod, PrayerTimes, Qibla } =
            await import("./adhan");
          const point = new Coordinates(coords.latitude, coords.longitude),
            times = new PrayerTimes(
              point,
              new Date(),
              CalculationMethod.Egyptian(),
            );
          D({ times, angle: Math.round(Qibla(point)) % 360 });
          M("");
        } catch {
          M("تعذّر حساب المواقيت.");
        }
      },
      () => M("تعذّر تحديد الموقع. راجع إذن الموقع في المتصفح."),
      { timeout: 12000, maximumAge: 300000 },
    );
  }
  return (
    <details>
      <summary>مواقيت اليوم والقبلة</summary>
      <small>
        الحساب على جهازك بطريقة الهيئة المصرية للمساحة، وبتوقيت جهازك. لا نحفظ
        موقعك.
      </small>
      <button onClick={locate}>{data ? "تحديث الموقع" : "استخدم موقعي"}</button>
      <small role="status">{message}</small>
      {data && (
        <>
          <div className="times">
            {["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].map(
              (x, i) => (
                <div key={x}>
                  {["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"][i]}
                  <b>
                    {Number.isFinite(+data.times[x])
                      ? data.times[x].toLocaleTimeString("ar-EG", {
                          hour: "numeric",
                          minute: "2-digit",
                        })
                      : "غير متاح"}
                  </b>
                </div>
              ),
            )}
          </div>
          <p>القبلة {num(data.angle)}° مع عقارب الساعة من الشمال الحقيقي.</p>
        </>
      )}
    </details>
  );
}
export function Settings({ night, N, font, F, senior, Senior, close }) {
  const ref = R(),
    [alarms, Set] = useSaved("remind", {}),
    [update, U] = S(""),
    [time, T] = S("07:00"),
    [kind, K] = S("أذكار الصباح");
  E(() => {
    ref.current.showModal();
  }, []);
  async function refresh() {
    try {
      let reg = await navigator.serviceWorker?.getRegistration();
      if (!reg) return U("التحديث متاح على الموقع المنشور.");
      U("جارٍ التحقق…");
      await reg.update();
      let w = reg.waiting || reg.installing;
      if (!w) return U("أنت تستخدم آخر إصدار متاح.");
      const activate = () => {
        if (w.state === "installed") {
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => location.reload(),
            { once: true },
          );
          w.postMessage("activate");
        } else if (w.state === "redundant") U("لم يكتمل تنزيل التحديث.");
      };
      activate();
      w.addEventListener("statechange", activate);
    } catch {
      U("تعذّر الاتصال. حاول لاحقًا.");
    }
  }
  return (
    <dialog className="prefs" ref={ref} onClose={close}>
      <div className="line">
        <h2>الإعدادات</h2>
        <button onClick={() => ref.current.close()}>إغلاق</button>
      </div>
      <label className="line">
        الوضع الليلي
        <input type="checkbox" checked={night} onChange={() => N(!night)} />
      </label>
      <label className="line">
        خط وأزرار أكبر
        <input
          type="checkbox"
          checked={senior}
          onChange={() => Senior(!senior)}
        />
      </label>
      {!senior && (
        <label className="line">
          حجم الخط
          <select value={font} onChange={(e) => F(+e.target.value)}>
            {[17, 19, 21].map((x, i) => (
              <option value={x} key={x}>
                {["عادي", "كبير", "أكبر"][i]}
              </option>
            ))}
          </select>
        </label>
      )}
      <Prayer />
      <details>
        <summary>تذكير يومي</summary>
        <small>يعمل أثناء تشغيل الموقع فقط، وقد يتأخر في الخلفية.</small>
        <div className="pickers">
          <select
            aria-label="الورد"
            value={kind}
            onChange={(e) => K(e.target.value)}
          >
            {["أذكار الصباح", "أذكار المساء", "ورد القرآن", "الدعاء لأبي"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
          <input
            aria-label="الساعة"
            type="time"
            value={time}
            onChange={(e) => T(e.target.value)}
          />
        </div>
        <button
          disabled={!time}
          onClick={() => {
            Set({ ...alarms, [time]: kind });
            if (window.Notification?.permission === "default")
              Notification.requestPermission().catch(() => {});
          }}
        >
          حفظ التذكير
        </button>
        {Object.entries(alarms).map(([k, v]) => (
          <div key={k} className="line">
            {v} · {k}
            <button
              onClick={() =>
                Set(
                  Object.fromEntries(
                    Object.entries(alarms).filter(([t]) => t !== k),
                  ),
                )
              }
            >
              حذف
            </button>
          </div>
        ))}
      </details>
      <button onClick={refresh}>التحقق من تحديث التطبيق</button>
      <small role="status">{update}</small>
    </dialog>
  );
}
export function Wave({ url, pos, dur, voice }) {
  const [peaks, P] = S([]);
  E(() => {
    let abort = new AbortController();
    P([]);
    if (location.protocol !== "file:")
      fetch(url, { signal: abort.signal })
        .then((r) => r.arrayBuffer())
        .then((b) => new OfflineAudioContext(1, 1, 16000).decodeAudioData(b))
        .then((buffer) => {
          const a = buffer.getChannelData(0),
            n = Math.floor(a.length / 70);
          if (!abort.signal.aborted)
            P(
              Array.from({ length: 70 }, (_, i) => {
                let peak = 0;
                for (let k = i * n; k < (i + 1) * n; k += 5)
                  peak = Math.max(peak, Math.abs(a[k]));
                return Math.max(3, Math.sqrt(peak) * 100);
              }),
            );
        })
        .catch(() => {});
    return () => abort.abort();
  }, [url]);
  return peaks.length ? (
    <div className="wave" dir="ltr">
      {peaks.map((v, i) => (
        <i
          key={i}
          style={{ height: v + "%", opacity: i / 70 <= pos / dur ? 1 : 0.28 }}
        />
      ))}
      <input
        aria-label="انتقل داخل التلاوة"
        type="range"
        min={0}
        max={dur || 1}
        value={pos}
        onChange={(e) => {
          if (!voice.current.src) voice.current.src = url;
          voice.current.currentTime = +e.target.value;
        }}
      />
    </div>
  ) : null;
}
export function Calendar({ plan }) {
  const days = plan.days,
    now = new Date(),
    start = plan.start || [now.getFullYear(), now.getMonth(), now.getDate()],
    due = Math.min(
      days,
      Math.max(
        1,
        1 +
          Math.round(
            (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) -
              Date.UTC(...start)) /
              86400000,
          ),
      ),
    );
  return (
    <details className="calendar">
      <summary>
        تقويم الختمة · {num(Math.floor((plan.day * 100) / days))}٪
      </summary>
      {plan.start && due > plan.day + 1 && (
        <small>
          فاتك {num(due - plan.day - 1)} من الأوراد. للتعويض اقرأ حتى صفحة{" "}
          {num(Math.floor((604 * due) / days))}، وسجّل كل ورد بعد قراءته.
        </small>
      )}
      <div>
        {Array.from({ length: days }, (_, i) => {
          let d = new Date(...start);
          d.setDate(d.getDate() + i);
          return (
            <span
              key={i}
              className={i < plan.day ? "ok" : i === plan.day ? "due" : ""}
              title={"ورد " + num(i + 1)}
            >
              {plan.start
                ? d.toLocaleDateString("ar-EG", {
                    day: "numeric",
                    month: "numeric",
                  })
                : num(i + 1)}
              {i < plan.day ? " ✓" : ""}
            </span>
          );
        })}
      </div>
    </details>
  );
}
