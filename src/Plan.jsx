import { Calendar } from "./Tools";
import { portion } from "./portion";
import { S, useSaved, save } from "./shared";
const num = (n) => n.toLocaleString("ar-EG");
export default function Plan({ open }) {
  const [plan, set] = useSaved("readingPlan", null),
    [days, D] = S(30);
  const day = plan?.day || 0,
    total = plan?.days || days,
    { start, end } = portion(plan) || {};
  const title = !plan
    ? "ابدأ ختمتك"
    : day === total
      ? "أتممت الختمة"
      : "ورد " + num(day + 1) + " من " + num(total);
  if (open)
    return (
      <button className="planLink" onClick={open}>
        <span>
          <b>{title}</b>
          <small>
            {!plan
              ? "حدّد مدّة الختمة وتابع وردك"
              : day === total
                ? "تقبّل الله منك"
                : "من صفحة " + num(start) + " إلى " + num(end)}
          </small>
        </span>
        <strong>وردي ←</strong>
      </button>
    );
  return (
    <article className="plan">
      <h2>{title}</h2>
      {!plan ? (
        <>
          <label>
            مدة الختمة{" "}
            <select value={days} onChange={(e) => D(+e.target.value)}>
              {[7, 10, 15, 20, 30, 60, 90].map((n) => (
                <option key={n} value={n}>
                  {num(n)} {n <= 10 ? "أيام" : "يومًا"}
                </option>
              ))}
            </select>
          </label>
          <p>حوالي {num(Math.ceil(604 / days))} صفحة يوميًا</p>
          <button
            className="solid"
            onClick={() =>
              set({
                days,
                day: 0,
                start: [
                  new Date().getFullYear(),
                  new Date().getMonth(),
                  new Date().getDate(),
                ],
              })
            }
          >
            ابدأ الختمة
          </button>
        </>
      ) : (
        <>
          <progress max={total} value={day} />
          <Calendar plan={plan} />
          {day < total ? (
            <>
              <p>
                من صفحة {num(start)} إلى صفحة {num(end)}
              </p>
              <div className="group">
                <a
                  className="solid"
                  href="#quran/read"
                  onClick={() => save("openAt", start)}
                >
                  {plan.next ? "تابع الورد" : "اقرأ الورد"}
                </a>
                <button
                  onClick={() => set({ ...plan, next: null, day: day + 1 })}
                >
                  أتممت الورد
                </button>
              </div>
            </>
          ) : (
            <p>تقبّل الله منك صالح الأعمال.</p>
          )}
          <div className="line">
            {day > 0 && (
              <button
                onClick={() => set({ ...plan, next: null, day: day - 1 })}
              >
                تراجع
              </button>
            )}
            <button
              onClick={() =>
                confirm("بدء خطة جديدة ومسح تقدّم الختمة الحالية؟") && set(null)
              }
            >
              خطة جديدة
            </button>
          </div>
        </>
      )}
      <small>حسب مصحف المدينة، ٦٠٤ صفحات. يُحفظ التقدّم على جهازك.</small>
    </article>
  );
}
