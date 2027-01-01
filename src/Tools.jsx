import waves from "./peaks.json";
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
              r?.showNotification("أثر", {
                body: msg,
                icon: "./icon-192.png",
              }),
            )
            .catch(() => {});
      }
    }
    const changed = () => notify("التحديث جاهز. أعد فتح التطبيق بعد الانتهاء.");
    window.addEventListener("newversion", changed);
    document.addEventListener("visibilitychange", check);
    check();
    let id = setInterval(check, 15000);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("newversion", changed);
    };
  }, []);
  return null;
}
export function Prayer() {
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
export function Settings({
  remindersOnly,
  night,
  N,
  font,
  F,
  senior,
  Senior,
  close,
}) {
  const ref = R(),
    [update, U] = S("");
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
        <h2>{remindersOnly ? "تذكير يومي" : "الإعدادات"}</h2>
        <button onClick={() => ref.current.close()}>إغلاق</button>
      </div>
      {remindersOnly ? (
        <Reminders />
      ) : (
        <>
          {" "}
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
            <Reminders />
          </details>{" "}
          <button onClick={refresh}>التحقق من تحديث التطبيق</button>
          <small role="status">{update}</small>
        </>
      )}
    </dialog>
  );
}
export function Wave({ url, pos, dur, voice }) {
  const peaks = waves[url.split("/").pop().split(".")[0]] || [];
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
function calendar(alarms) {
  const now = new Date(),
    stamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Athar//Reminders//AR",
  ];
  for (const [time, msg] of Object.entries(alarms)) {
    const day = new Date(now);
    const [h, m] = time.split(":").map(Number);
    day.setHours(h, m, 0, 0);
    if (day <= now) day.setDate(day.getDate() + 1);
    const start =
      day.getFullYear() +
      String(day.getMonth() + 1).padStart(2, "0") +
      String(day.getDate()).padStart(2, "0") +
      "T" +
      time.replace(":", "") +
      "00";
    const safe = msg
      .replace(/[\r\n]/g, " ")
      .replace(/[\\;,]/g, (x) => "\\" + x);
    lines.push(
      "BEGIN:VEVENT",
      "UID:athar-" + time.replace(":", "") + "@hanyyoussef22.github.io",
      "DTSTAMP:" + stamp,
      "DTSTART:" + start,
      "DURATION:PT1M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:" + safe,
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:" + safe,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR", "");
  const data = lines
    .map((line) => line.match(/.{1,18}/gu)?.join("\r\n ") || "")
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([data], { type: "text/calendar;charset=utf-8" }),
  );
  link.download = "Athar.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function Reminders() {
  const [alarms, set] = useSaved("remind", {}),
    [time, T] = S("07:00"),
    [kind, K] = S("أذكار الصباح"),
    [text, W] = S(""),
    [info, I] = S("");
  const msg = kind === "خاص" ? text.trim() : kind;
  const suggested = {
    "07:00": "أذكار الصباح",
    "12:30": "أستغفر الله",
    "16:00": "ورد القرآن",
    "18:00": "أذكار المساء",
    "21:00": "الدعاء لأبي",
  };
  const entries = Object.entries(alarms).sort(([a], [b]) => a.localeCompare(b));
  function commit(next, notice) {
    save("remind", next);
    if (JSON.stringify(get("remind", null)) !== JSON.stringify(next))
      return I("تعذّر الحفظ على الجهاز");
    set(next);
    I(notice);
  }
  return (
    <div className="reminders">
      <details>
        <summary>خطة يومية مقترحة</summary>
        {Object.entries(suggested).map(([t, v]) => (
          <p key={t}>
            <bdi>{t}</bdi> · {v}
            {alarms[t] ? " · محجوز" : ""}
          </p>
        ))}
        <button
          disabled={Object.keys(suggested).every((t) => alarms[t])}
          onClick={() =>
            commit(
              { ...suggested, ...alarms },
              "أُضيفت المواعيد المتاحة دون تغيير تذكيراتك.",
            )
          }
        >
          إضافة المواعيد المتاحة
        </button>
      </details>
      <label>
        ذكّرني بـ
        <select value={kind} onChange={(e) => K(e.target.value)}>
          {[
            "أذكار الصباح",
            "أذكار المساء",
            "ورد القرآن",
            "الدعاء لأبي",
            "سبحان الله وبحمده",
            "أستغفر الله",
            "الصلاة على النبي ﷺ",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
          <option value="خاص">اكتب تذكيرًا خاصًا</option>
        </select>
      </label>
      {kind === "خاص" && (
        <input
          aria-label="نص التذكير"
          maxLength={140}
          value={text}
          placeholder="اكتب الذكر أو التذكير"
          onChange={(e) => W(e.target.value)}
        />
      )}
      <label>
        الوقت يوميًا
        <input type="time" value={time} onChange={(e) => T(e.target.value)} />
      </label>
      <button
        className="solid"
        disabled={!time || !msg}
        onClick={() =>
          commit(
            { ...alarms, [time]: msg },
            "تم الحفظ. اختَر وقتًا آخر لإضافة تذكير جديد.",
          )
        }
      >
        {alarms[time] ? "تعديل تذكير هذا الوقت" : "حفظ التذكير"}
      </button>
      <small role="status">{info}</small>
      {entries.length > 0 && <b>جدول اليوم</b>}
      {entries.map(([key, value]) => (
        <div className="line" key={key}>
          <button
            aria-label={"تعديل " + key}
            onClick={() => {
              T(key);
              K("خاص");
              W(value);
              I("");
            }}
          >
            <bdi>{key}</bdi> · {value}
          </button>
          <button
            aria-label={"حذف " + key}
            onClick={() =>
              commit(
                Object.fromEntries(entries.filter(([t]) => t !== key)),
                "تم حذف التذكير من التطبيق",
              )
            }
          >
            حذف
          </button>
        </div>
      ))}
      <small>
        التذكير داخل أثر يعمل أثناء فتح التطبيق وقد يتأخر في الخلفية.
      </small>
      {entries.length > 0 && (
        <>
          {window.Notification?.permission === "default" && (
            <button
              onClick={async () => {
                try {
                  I(
                    (await Notification.requestPermission()) === "granted"
                      ? "تم تفعيل الإشعارات"
                      : "لم تُفعّل الإشعارات",
                  );
                } catch {
                  I("الإشعارات غير متاحة");
                }
              }}
            >
              تفعيل الإشعارات
            </button>
          )}
          <button onClick={() => calendar(alarms)}>
            تنزيل المواعيد للتقويم
          </button>
          <small>
            للتنبيه والتطبيق مغلق، استورد الملف في تقويم الهاتف وفعّل تنبيهاته.
            عدّل المواعيد أو احذفها من التقويم بشكل منفصل.
          </small>
        </>
      )}
    </div>
  );
}
