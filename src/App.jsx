import Listen from "./Listen";
import { Downloads, StoragePanel } from "./downloads";
import { swipe } from "./reading";
import { notes } from "./data.json";
import { Clock, Settings, Wave } from "./Tools";
import { Memory, Install, AppEntry, siteURL, card } from "./Memory";

import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import {
  S,
  E,
  R,
  useSaved,
  save,
  get,
  tracks,
  names,
  prayers,
  captions,
} from "./shared";

import "@fontsource/tajawal/arabic-400.css";
import "@fontsource/tajawal/arabic-700.css";
import "./style.css";
const Sections = lazy(() => import("./Sections"));
const surahs = names.filter((name) => tracks.some((t) => t[1] === name));
const orderedTracks = surahs.flatMap((s) => tracks.filter((t) => t[1] === s));
const dates = [...new Set(tracks.map((t) => t[0].slice(0, 8)))].reverse();
import { normalize } from "./shared";
const sections = [
  "الرئيسية",
  "تلاوات أبي",
  "القرآن الكريم",
  "أدعية لأبي",
  "الأذكار",
  "السبحة",
  "وردي اليومي",
  "ذكرى أبي والصدقة",
];
const hints = [
  "",
  "فهرس التلاوات",
  "قراءة واستماع",
  "للرحمة ورفعة الدرجة",
  "الصباح والمساء والنوم",
  "ذكر واستغفار",
  "تابع أعمالك اليوم",
  "أفكار للخير",
];
const icons = [
  "M3 10 12 3 21 10V21H15V14H9V21H3Z",
  "M3 11V13M7 6V18M12 2V22M17 6V18M21 10V14",
  "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  "M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1q0 6-10 13Z",
  "M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15ZM18 3V9M15 6H21",
  "M12 17a7 7 0 1 1 .01 0M12 17V22M9 22L12 19L15 22",
  "M5 4H19V21H5ZM9 3H15V6H9ZM8 13L11 16L16 10",
  "M12 2Q4 12 5 16A7 7 0 0 0 19 16Q20 12 12 2ZM8 15Q8 18 12 19",
  "M7 4L20 12L7 20Z",
  "M8 5V19M16 5V19",
  "M4 4L16 12L4 20ZM20 4V20",
  "M20 4L8 12L20 20ZM4 4V20",
  "M4 6H19L16 3M20 6V10M20 18H5L8 21M4 18V14",
  "M12 3V16L7 11M12 16L17 11M4 16V21H20V16",
];
function I({ n, fill = false }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={icons[n]}
        fill={fill ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
const num = (x) => x.toLocaleString("ar-EG"),
  time = (x) =>
    Math.floor(x / 60) + ":" + String(Math.floor(x % 60)).padStart(2, "0");
const date = (id) =>
  new Date(
    +id.slice(0, 4),
    +id.slice(4, 6) - 1,
    +id.slice(6, 8),
  ).toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const label = (id) =>
  (id.startsWith("20261231") ? "ملف ٣١ ديسمبر ٢٠٢٦" : date(id)) +
  " · " +
  (notes[id] || "مقطع " + num(+id.split("-")[1]));
const recitationTitle = (name, key) =>
  ["الفاتحة", "الإخلاص", "العصر"].includes(name)
      ? "سورة " + name
      : "آيات من سورة " + name;
const filename = ([id, title]) =>
  "أثر - " +
  recitationTitle(title, id) +
  " - " +
  id.slice(0, 8) +
  " - " +
  id.slice(9, 15) +
  " - مقطع " +
  id.split("-")[1] +
  ".mp3";
const src = (id) =>
  import.meta.env.BASE_URL +
  "audio/" +
  id +
  (id.startsWith("20251003_202628-") ? ".mp3?v=6" : ".mp3?v=4");
function Garden() {
  return (
    <svg
      preserveAspectRatio="xMinYMax meet"
      className="garden"
      viewBox="0 0 340 275"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="stone" x1="0" x2=".8" y2="1">
          <stop stopColor="#f3d79d" />
          <stop offset="1" stopColor="#b38d50" />
        </linearGradient>
        <pattern id="tile" width="34" height="34" patternUnits="userSpaceOnUse">
          <path
            d="M17 0L34 17 17 34 0 17Z M5 5H29V29H5Z"
            fill="none"
            stroke="#e1cb99"
            strokeWidth=".65"
          />
        </pattern>
        <g id="tower">
          <path d="M-7 0L-5-115H5L7 0M-9-114H9L6-108H-6ZM-4-115V-138L0-157 4-138V-115Z" />
          <path
            d="M-8-116H8M-6-100H6M0-160V-167"
            stroke="#eed194"
            strokeWidth="1.5"
          />
        </g>
      </defs>
      <path fill="url(#tile)" opacity=".13" d="M0 0H340V275H0Z" />
      <path
        d="M37 275V134C37 74 112 55 151 13C190 55 265 74 265 134V275"
        fill="#103e38"
        stroke="#ae975e"
        strokeWidth="1.5"
      />
      <path
        d="M44 275V134C44 78 114 61 151 23C188 61 258 78 258 134V275"
        fill="#1d5149"
        stroke="#e3cb94"
        strokeWidth=".7"
      />
      <circle cx="151" cy="89" r="43" fill="#f6d496" opacity=".065" />
      <path fill="#f4db9a" d="M149 59A25 25 0 1 0 174 94A24 24 0 0 1 149 59" />
      {[
        [178, 70],
        [100, 133],
        [204, 113],
        [125, 58],
        [184, 126],
        [72, 157],
        [226, 151],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={"translate(" + x + " " + y + ")"}
          d="M0-5L1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"
          fill="#e4cb90"
        />
      ))}
      <path d="M0 222Q82 171 156 219T340 195V275H0Z" fill="#31685b" />
      <g fill="url(#stone)">
        <use href="#tower" transform="translate(82 260) scale(.96)" />
        <use href="#tower" transform="translate(217 260) scale(.81)" />
        <path d="M107 206C89 171 133 165 151 139C169 165 213 171 195 206Z M102 211H200V275H102Z" />
        <path d="M151 140V127M103 207H199" stroke="#ebce90" strokeWidth="2" />
      </g>
      <path
        d="M151 139Q111 181 126 206M151 139Q191 181 176 206"
        stroke="#815724"
        opacity=".4"
        fill="none"
      />
      {[114, 132, 151, 170, 188].map((x) => (
        <path
          key={x}
          transform={"translate(" + x + " 219)"}
          d="M-6 45V9Q-6 4 0 0Q6 4 6 9V45Z"
          fill="#19413b"
        />
      ))}
      <path
        fill="#103d36"
        d="M0 225Q54 216 97 238T223 235Q280 215 340 255V275H0Z"
      />
    </svg>
  );
}
const routes = [
  "home",
  "audio",
  "quran",
  "dua",
  "azkar",
  "counter",
  "daily",
  "giving",
  "more",
  "listen",
  "prayer-audio",
];
const readPage = () =>
  Math.max(0, routes.indexOf(location.hash.slice(1).split("/")[0]));
const linked = () => tracks.find((t) => location.hash === "#audio/" + t[0]);
function FeaturedAudio({ display }) {
  const [selected, choose] = S("duaa");
  const panel = R(null),
    requested = R(false);
  const [speaking, speak] = S(false);
  E(() => {
    if (requested.current) {
      requested.current = false;
      panel.current
        .querySelector("audio")
        ?.play()
        .catch(() => display("اضغط تشغيل في مشغل الصوت"));
    }
  }, [selected]);
  E(() => {
    const players = panel.current.querySelectorAll("audio");
    const remember = () =>
      players.forEach((a) => {
        if (a.currentTime > 0 && !a.ended)
          save("position." + a.dataset.file, a.currentTime);
      });
    window.addEventListener("pagehide", remember);
    return () => {
      window.removeEventListener("pagehide", remember);
      remember();
    };
  }, [selected]);
  const items = [
    ["ibrahim", "سورة إبراهيم · الآيتان ٤٠ و٤١", "0:27"],
    ["imran", "سورة آل عمران · جزء من الآية ١٥٢", "0:12"],
    ["fajr", "مقطع من أذان الفجر", "1:09"],
    ["duaa", "دعاء بعد الركوع", "4:46"],
    ["qunut", "دعاء القنوت", "3:25"],
    ["prayer-long", "دعاء جماعي", "7:33"],
  ];
  return (
    <>
      <div className="recordPicker">
        {[...items.slice(3), ...items.slice(0, 3)].map(
          ([id, name, duration]) => (
            <button
              key={id}
              aria-pressed={selected === id}
              onClick={() => {
                if (selected !== id) {
                  requested.current = true;
                  speak(false);
                  choose(id);
                  return;
                }
                const a = panel.current.querySelector("audio");
                if (a.paused) a.play().catch(() => display("تعذّر التشغيل"));
                else a.pause();
              }}
            >
              <I n={selected === id && speaking ? 9 : 8} />
              <span>{name}</span>
              <bdi>{duration}</bdi>
            </button>
          ),
        )}
      </div>
      <article className="spokenPrayer" ref={panel}>
        {items
          .filter(([id]) => id === selected)
          .map(([file, title, time]) => {
            const src = import.meta.env.BASE_URL + "audio/" + file + ".m4a";
            return (
              <div key={file}>
                <div className="line">
                  <b>
                    {title} · <bdi>{time}</bdi>
                  </b>
                  <a
                    href={src}
                    download={title + ".m4a"}
                    aria-label={"تحميل " + title}
                  >
                    <I n={13} /> تحميل
                  </a>
                </div>
                <audio
                  aria-label={title}
                  data-file={file}
                  onPlaying={() => speak(true)}
                  onPauseCapture={() => speak(false)}
                  onLoadedMetadata={(e) => {
                    const a = e.currentTarget,
                      at = get("position." + file, 0);
                    if (at > 4 && at < a.duration - 4) a.currentTime = at;
                  }}
                  onTimeUpdate={(e) => {
                    const a = e.currentTarget,
                      sec = Math.floor(a.currentTime);
                    if (
                      sec > 0 &&
                      sec % 5 === 0 &&
                      a.dataset.last !== String(sec)
                    ) {
                      a.dataset.last = String(sec);
                      save("position." + file, sec);
                    }
                  }}
                  onPause={(e) =>
                    save("position." + file, e.currentTarget.currentTime)
                  }
                  onEnded={() => save("position." + file, 0)}
                  controls
                  preload="none"
                  src={src}
                  onPlay={(e) =>
                    document.querySelectorAll("audio").forEach((el) => {
                      if (el !== e.currentTarget) el.pause();
                    })
                  }
                  onError={() =>
                    display(
                      "تعذّر تشغيل " + title + "، تحقّق من الاتصال بالإنترنت.",
                    )
                  }
                />
                <Downloads urls={[src]} single />
              </div>
            );
          })}
      </article>
    </>
  );
}
function Home({ go, toggle, playing, share, track, resume }) {
  const plan = get("readingPlan", null),
    spot = get("readSpot", null),
    p = get("mushaf", 1);
  const surah =
    spot?.page === p
      ? names[Number(spot.id?.split("-")[0].slice(1)) - 1]
      : null;
  const [now, tick] = S(() => new Date());
  E(() => {
    const refresh = () => tick(new Date());
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const [quick, pick] = useSaved("homeQuick", [4, 5, 3]);
  const prayer =
    prayers[
      Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000) %
        prayers.length
    ];
  return (
    <section className="homePage">
      <div className="hero">
        <Garden />

        <h1>صدقة جارية على روح أبي</h1>
        <p>اللهم تقبّل هذا العمل خالصًا لوجهك، وارحم أبي كما ربّاني صغيرًا.</p>
        <div className="group">
          <button className="gold" onClick={toggle}>
            <I n={playing ? 9 : 8} />
            {playing ? "إيقاف مؤقت" : resume ? "تابع · " + track : "استمع لأبي"}
          </button>
          <button onClick={() => go(1)}>التلاوات ←</button>
        </div>
      </div>
      <div className="listenLinks"><button onClick={()=>go(10)}>أدعية أبي الصوتية</button><button onClick={()=>go(9)}>استمع للقرآن</button></div>
      <div className="dayTitle">
        <h2>
          <button className="myDayLink" onClick={() => go(6)}>
            يومي · {num(get("day" + now.toDateString(), []).length)} من ٦ ←
          </button>
        </h2>
        <small>
          {now.toLocaleDateString("ar-EG-u-ca-islamic-umalqura", {
            weekday: "short",
            day: "numeric",
            month: "long",
          })}
        </small>
      </div>
      <div className="continueGrid">
        <button
          onClick={() => {
            if (spot || p > 1) location.hash = "quran/read";
            else go(2);
          }}
        >
          <span>
            <I n={2} /> <i>←</i>
          </span>
          <b>{spot || p > 1 ? "تابع القراءة" : "المصحف"}</b>
          <small>
            {spot || p > 1
              ? (surah ? surah + " · " : "") + "صفحة " + num(p)
              : "فهرس السور والأجزاء"}
          </small>
        </button>
        <button onClick={() => go(6)}>
          <span>
            <I n={6} />
            <i>←</i>
          </span>
          <b>{plan ? "ختمتي" : "ابدأ ختمتك"}</b>
          <small>
            {plan
              ? plan.day === plan.days
                ? "أتممت الختمة"
                : "الورد " + num(plan.day + 1) + " من " + num(plan.days)
              : "حدّد مدّة القراءة"}
          </small>
          {plan && <progress value={plan.day} max={plan.days} />}
        </button>
      </div>
      <div className="homeShortcuts">
        {quick
          .map((i) => [
            i,
            i === 4
              ? now.getHours() < 12
                ? "أذكار الصباح"
                : now.getHours() < 20
                  ? "أذكار المساء"
                  : "أذكار النوم"
              : sections[i],
          ])
          .map(([i, name]) => (
            <button
              key={i}
              onClick={() => {
                if (i === 4)
                  save(
                    "jumpPeriod",
                    now.getHours() < 12 ? 0 : now.getHours() < 20 ? 1 : 2,
                  );
                go(i);
              }}
            >
              <I n={i} />
              {name}
            </button>
          ))}
      </div>
      <aside>
        <div className="line">
          <b>✧ دعاء اليوم</b>
          <div className="prayerActions">
            <button onClick={() => share(prayer)}>مشاركة</button>
            <button onClick={() => card(prayer)}>بطاقة</button>
          </div>
        </div>
        <p>{prayer}</p>
      </aside>
      <div className="homeEnd">
        <button onClick={() => go(7)}>في ذكرى أبي ←</button>
        <button
          onClick={() => document.getElementById("quickPrefs").showModal()}
        >
          تخصيص الاختصارات
        </button>
        <dialog id="quickPrefs" className="prefs">
          <div className="line">
            <h2>اختصاراتي</h2>
            <button onClick={(e) => e.currentTarget.closest("dialog").close()}>
              تم
            </button>
          </div>
          {quick.map((id, k) => (
            <label key={k} className="line">
              الاختصار {num(k + 1)}
              <select
                value={id}
                onChange={(e) => {
                  const copy = [...quick],
                    v = +e.target.value,
                    j = copy.indexOf(v);
                  if (j !== -1) copy[j] = id;
                  copy[k] = v;
                  pick(copy);
                }}
              >
                {[1, 2, 3, 4, 5, 6, 7].map((v) => (
                  <option key={v} value={v}>
                    {sections[v]}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button onClick={() => pick([4, 5, 3])}>
            استعادة الترتيب الأصلي
          </button>
        </dialog>
      </div>
    </section>
  );
}
const topics = [
  ["المغفرة والرحمة", [0, 4, 7]],
  ["القبر ورفعة الدرجة", [1, 3, 8]],
  ["القرآن والإحسان", [2, 5, 9, 11]],
  ["الوفاء واللقاء", [6, 10]],
];
function PrayerPage({ display, copy, share, dua, Udua }) {
  const audio = location.hash === "#prayer-audio",
    [pos, move] = S(0);
  const ids = dua === -1 ? prayers.map((_, i) => i) : topics[dua][1];
  const i = ids[pos],
    x = prayers[i];
  function step(d) {
    move((v) => (v + d + ids.length) % ids.length);
  }
  return (
    <section className="prayerPage">
      <div className="switcher">
        {["أدعية مكتوبة", "تسجيلات صوتية"].map((name, k) => (
          <button
            key={name}
            aria-pressed={audio === !!k}
            onClick={() => {location.hash=k?"prayer-audio":"dua"}}
          >
            {name}
          </button>
        ))}
      </div>
      {audio ? (
        <FeaturedAudio display={display} />
      ) : (
        <>
          <select
            className="dualist"
            value={dua}
            aria-label="موضوع الدعاء"
            onChange={(e) => {
              Udua(+e.target.value);
              move(0);
            }}
          >
            <option value={-1}>كل الأدعية</option>
            {topics.map(([name], k) => (
              <option key={name} value={k}>
                {name}
              </option>
            ))}
          </select>
          <article key={i} className="prayerLeaf" {...swipe(step)}>
            <div className="line">
              <b>{captions[i]}</b>
              <small>
                {num(pos + 1)} من {num(ids.length)}
              </small>
            </div>
            <p>{x}</p>
            <div className="line">
              <button onClick={() => step(-1)}>→ السابق</button>
              <button
                className="solid"
                onClick={() =>
                  document.getElementById("prayerMenu").showModal()
                }
              >
                مشاركة ونسخ
              </button>
              <button onClick={() => step(1)}>التالي ←</button>
            </div>
          </article>
          <dialog
            className="prefs miniSheet"
            id="prayerMenu"
            aria-label="خيارات الدعاء"
          >
            <form method="dialog">
              <div className="line">
                <b>خيارات الدعاء</b>
                <button>إغلاق</button>
              </div>
              <button onClick={() => share(x)}>مشاركة الدعاء</button>
              <button onClick={() => copy(x)}>نسخ الدعاء</button>
              <small>بطاقة مصوّرة</small>
              <div className="group">
                {["زمردي", "كحلي", "ورقي"].map((label, k) => (
                  <button key={label} onClick={() => card(x, k)}>
                    {label}
                  </button>
                ))}
              </div>
            </form>
          </dialog>
        </>
      )}
    </section>
  );
}
function App() {
  const [settings, Prefs] = S(false),
    [senior, Senior] = useSaved("large", false),
    [minutes, Sleep] = S(0),
    [lists, Lists] = useSaved("playlists", []),
    [chosen, Choose] = S(""),
    [panel, Panel] = S(false);
  E(() => {
    if (!minutes) return;
    let id = setTimeout(() => {
      document.querySelectorAll("audio").forEach((a) => a.pause());
      Sleep(0);
      display("انتهى مؤقت النوم");
    }, minutes * 60000);
    return () => clearTimeout(id);
  }, [minutes]);

  E(() => {
    const back = () => {
      P(readPage());
      if (linked()) {
        Choose("");
        searchFor("");
        K(false);
        Q("");
        Y("");
        load(linked(), false, 0);
      }
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", back);
    return () => window.removeEventListener("hashchange", back);
  }, []);
  const [search, searchFor] = S(""),
    [page, P] = S(() => readPage()),
    [night, N] = useSaved(
      "dark",
      matchMedia("(prefers-color-scheme: dark)").matches,
    ),
    [font, F] = useSaved("font", 17),
    [fav, V] = useSaved("fav", []),
    [msg, M] = S(""),
    [active, A] = S(
      () =>
        linked() ||
        tracks.find((t) => t[0] === get("last", "20260524_213622-1")) ||
        tracks[0],
    ),
    [playing, B] = S(false),
    [dua, Udua] = S(-1),
    [autoNext, Next] = useSaved("autoNext", true),
    [pos, T] = S(0),
    [loop, L] = S(false),
    [dur, D] = S(0),
    [query, Q] = S(""),
    [day, Y] = S(""),
    [liked, K] = S(false),
    [error, X] = S(false);
  const lastWrite = R(-1),
    voice = R(),
    timer = R(),
    queue = R(tracks),
    [id, title, l, r] = active;
  const go = (i) => {
    if (i === 1 && get("openFav", false)) {
      save("openFav", false);
      K(true);
      Y("");
      Q("");
      Choose("");
      searchFor("");
    }
    if (readPage() !== i) location.hash = routes[i];
    P(i);
    window.scrollTo(0, 0);
  };
  E(() => {
    if (page > 0 && innerWidth > 760)
      document
        .querySelector("nav [aria-current]")
        ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [page]);
  const display = (x) => {
    M(x);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => M(""), 2900);
  };
  const share = async (text) => {
    try {
      if (location.protocol === "https:") text += "\n" + location.href;
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        display("تم نسخ الدعاء");
      }
    } catch (e) {
      if (e.name !== "AbortError") prompt("انسخ الدعاء", text);
    }
  };
  const play = () =>
    voice.current.play().catch((e) => {
      if (e.name !== "AbortError") X(true);
    });
  function load(t, auto = true, at = get("at" + t[0], 0)) {
    if (at >= t[3] - t[2] - 1) at = 0;
    const v = voice.current,
      path = src(t[0]);
    X(false);
    A(t);
    T(at);
    D(t[3] - t[2]);
    v.src = path;
    v.load();
    if (at) v.currentTime = at;
    if (auto) play();
  }
  E(() => {
    let at = linked() ? 0 : get("at" + id, 0);
    T(at < r - l - 1 ? at : 0);
    D(r - l);
  }, []);
  E(() => {
    document.body.className = night ? "dark" : "";
    document.documentElement.style.fontSize = (senior ? 22 : font) + "px";
    document.body.classList.toggle("large", senior);
  }, [night, font, senior]);
  const jump = (delta) => {
    let at = Math.max(0, Math.min(Math.max(0, dur - 0.1), pos + delta));
    if (!voice.current.src) load(active, false, at);
    else voice.current.currentTime = at;
    T(at);
  };
  const toggle = () => {
    if (!voice.current.src) load(active, true, pos);
    else if (error) load(active);
    else if (voice.current.paused) play();
    else voice.current.pause();
  };
  function skip(step, end = false) {
    let q = queue.current,
      i = q.indexOf(active);
    if (end && i === q.length - 1) return;
    load(q[(i + step + q.length) % q.length]);
  }
  E(() => {
    if (!playing || !navigator.mediaSession || !window.MediaMetadata) return;
    const media = navigator.mediaSession;
    media.metadata = new MediaMetadata({
      title: recitationTitle(title, id),
      artist: "تلاوات أبي",
      album: "أثر",
      artwork: [
        {
          src: new URL(import.meta.env.BASE_URL + "icon-512.png", location.href)
            .href,
          sizes: "512x512",
          type: "image/png",
        },
      ],
    });
    const handlers = {
      nexttrack: () => skip(1),
      previoustrack: () => skip(-1),
    };
    for (const [key, fn] of Object.entries(handlers))
      try {
        media.setActionHandler(key, fn);
      } catch {}
    return () => {
      for (const key of Object.keys(handlers))
        try {
          media.setActionHandler(key, null);
        } catch {}
      media.metadata = null;
    };
  }, [playing, id]);
  const like = (x) =>
    V(fav.includes(x) ? fav.filter((i) => i !== x) : [...fav, x]);
  const copy = async (x) => {
    try {
      await navigator.clipboard.writeText(x);
      display("تم النسخ");
    } catch {
      prompt("انسخ النص", x);
    }
  };
  const rows = React.useMemo(
    () =>
      orderedTracks.filter(
        ([x, name]) =>
          normalize(name).includes(normalize(search)) &&
          (!query || query === name) &&
          (!day || x.startsWith(day)) &&
          (!liked || fav.includes(x)) &&
          (!chosen || lists.find((l) => l.name === chosen)?.ids.includes(x)),
      ),
    [search, query, day, liked, fav, chosen, lists],
  );
  const heart = (x) => (
    <button
      aria-label={fav.includes(x) ? "إزالة من المفضلة" : "إضافة للمفضلة"}
      aria-pressed={fav.includes(x)}
      onClick={() => like(x)}
    >
      <I n={3} fill={fav.includes(x)} />
    </button>
  );
  return (
    <>
      <Clock notify={display} />
      {settings && (
        <Settings
          remindersOnly={settings === "reminders"}
          {...{ night, N, font, F, senior, Senior }}
          close={() => Prefs(false)}
        />
      )}

      <header>
        <div className="wrap line">
          <button className="brand" onClick={() => go(0)}>
            ۞ أثر
          </button>
          <button
            className="gear"
            onClick={() => Prefs(true)}
            aria-label="الإعدادات"
          >
            ⚙
          </button>
        </div>
      </header>
      <div className="wrap layout">
        <nav className={page === 0 ? "homeNav" : ""}>
          {sections.map((s, i) => (
            <button
              key={s}
              aria-current={page === i ? "page" : undefined}
              onClick={() => go(i)}
            >
              <I n={i} />
              {s}
            </button>
          ))}
        </nav>
        <main key={page}>
          {page !== 0 && (
            <div className="line heading">
              <h1>{page === 9 ? "استمع للقرآن" : page === 10 ? "أدعية أبي" : page === 8 ? "المزيد" : sections[page]}</h1>
              <button onClick={() => go(0)}>الرئيسية ←</button>
            </div>
          )}
          {page === 8 && (
            <>
              <Install /><small>إصدار أثر 2.1.2</small>
              <StoragePanel urls={tracks.map(([id]) => src(id))} />
              <div className="extras">
                <button onClick={() => Prefs("reminders")}>
                  تذكير يومي بذكر أو ورد ←
                </button>
                <button onClick={() => Prefs(true)}>
                  مواقيت الصلاة والقبلة والإعدادات ←
                </button>
                {[6, 3, 5, 7].map((i) => (
                  <button key={i} onClick={() => go(i)}>
                    <I n={i} />
                    <span>
                      {sections[i]}
                      <small>{hints[i]}</small>
                    </span>
                    ←
                  </button>
                ))}
                <a
                  className="supportChat"
                  href="https://wa.me/201033893153"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    width="25"
                    height="25"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5Z" />
                    <path d="M8 10h8m-8 4h5" />
                  </svg>
                  <span>
                    <b>تواصل مع الدعم</b>
                    <small>للإبلاغ عن خطأ أو اقتراح تحسين عبر واتساب</small>
                  </span>
                  <i aria-hidden="true">↗</i>
                </a>
              </div>
            </>
          )}
          {page === 0 && (
            <Home
              track={title}
              resume={pos > 2 && pos < dur - 1}
              go={go}
              toggle={toggle}
              playing={playing}
              share={share}
            />
          )}
          {page === 1 && (
            <>
              <button className="listenJump" onClick={()=>go(10)}>أدعية أبي الصوتية ←</button><small className="clipNote">
                تلاوات مختارة، بعضها يبدأ أو ينتهي أثناء الآية.
              </small>
              <div className="libraryBar">
                <input
                  type="search"
                  placeholder="ابحث باسم السورة"
                  aria-label="بحث باسم السورة"
                  value={search}
                  onChange={(e) => {
                    Q("");
                    searchFor(e.target.value);
                  }}
                />
                <button
                  aria-label="المفضلة"
                  aria-pressed={liked}
                  onClick={() => K(!liked)}
                >
                  <I n={3} fill={liked} />
                </button>
              </div>
              <details
                className="audioOptions"
                onToggle={(e) => Panel(e.currentTarget.open)}
              >
                <summary>
                  خيارات التشغيل {chosen && " · " + chosen}{" "}
                  {minutes > 0 && " · مؤقت"}
                </summary>
                {panel && <Wave url={src(id)} {...{ pos, dur, voice }} />}
                <div className="pickers">
                  <select
                    aria-label="مؤقت النوم"
                    value={minutes}
                    onChange={(e) => Sleep(+e.target.value)}
                  >
                    {[0, 5, 15, 30, 60].map((m) => (
                      <option key={m} value={m}>
                        {m ? num(m) + " دقيقة" : "مؤقت النوم"}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="قوائم التشغيل"
                    value={chosen}
                    onChange={(e) => {
                      Choose(e.target.value);
                      K(false);
                      Q("");
                      Y("");
                      searchFor("");
                    }}
                  >
                    <option value="">كل التلاوات</option>
                    {lists.map((l) => (
                      <option key={l.name}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <details>
                  <summary>القوائم والحفظ دون إنترنت</summary>
                  <div className="indexes">
                    <button
                      disabled={!rows.length}
                      onClick={() => {
                        let name = prompt(
                          "اسم قائمة التلاوات المعروضة",
                        )?.trim();
                        if (!name) return;
                        if (lists.some((x) => x.name === name))
                          return display("اسم القائمة موجود");
                        Lists([...lists, { name, ids: rows.map((t) => t[0]) }]);
                        Choose(name);
                      }}
                    >
                      حفظ النتائج كقائمة
                    </button>
                    {chosen && (
                      <button
                        onClick={() => {
                          if (confirm("حذف القائمة فقط؟")) {
                            Lists(lists.filter((l) => l.name !== chosen));
                            Choose("");
                          }
                        }}
                      >
                        حذف القائمة
                      </button>
                    )}
                    <Downloads urls={rows.map(([id]) => src(id))} />
                  </div>
                </details>
                <details>
                  <summary>تصفية بالسورة والتاريخ</summary>
                  <div className="pickers">
                    <select
                      aria-label="السورة"
                      value={query}
                      onChange={(e) => {
                        searchFor("");
                        Q(e.target.value);
                      }}
                    >
                      <option value="">كل السور</option>
                      {surahs.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                    <select
                      aria-label="التاريخ"
                      value={day}
                      onChange={(e) => Y(e.target.value)}
                    >
                      <option value="">كل التواريخ</option>
                      {dates.map((x) => (
                        <option key={x} value={x}>
                          {date(x)}
                        </option>
                      ))}
                    </select>
                  </div>
                </details>
                <div className="indexes">
                  <button
                    disabled={!rows.length}
                    onClick={() => {
                      queue.current = rows;
                      load(rows[0], true, 0);
                    }}
                  >
                    تشغيل الكل
                  </button>
                  <button
                    aria-pressed={autoNext}
                    onClick={() => Next(!autoNext)}
                  >
                    التتابع {autoNext ? "✓" : "—"}
                  </button>
                </div>
                <div className="indexes">
                  <button onClick={() => jump(-10)}>رجوع ١٠ ث</button>
                  <button onClick={() => jump(10)}>تقديم ١٠ ث</button>
                </div>
              </details>
              {(query || day || liked || search || chosen) && (
                <div className="line">
                  <small>
                    {[
                      chosen,
                      query,
                      day && date(day),
                      liked && "المفضلة",
                      num(rows.length) + " نتيجة",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                  <button
                    onClick={() => {
                      searchFor("");
                      Y("");
                      Q("");
                      K(false);
                      Choose("");
                    }}
                  >
                    عرض الكل
                  </button>
                </div>
              )}
              <div className="trackList">
                {rows.length === 0 && (
                  <p>
                    لا توجد تلاوات بهذا الاختيار. اضغط على القلب لحفظ مقطع في
                    المفضلة.
                  </p>
                )}
                {surahs.map((name) => {
                  const group = rows.filter((t) => t[1] === name);
                  if (!group.length) return null;
                  return (
                    <details
                      className="album"
                      key={name}
                      open={
                        name === title || !!query || !!search || !!day || liked
                      }
                    >
                      <summary>
                        {recitationTitle(name)}{" "}
                        <small>
                          {num(group.length)} ·{" "}
                          {time(group.reduce((n, t) => n + t[3] - t[2], 0))}
                        </small>
                      </summary>
                      {group.map((t) => (
                        <div
                          key={t[0]}
                          className={"row " + (id === t[0] ? "selected" : "")}
                        >
                          <button
                            className="song"
                            onClick={() => {
                              queue.current = rows;
                              t === active ? toggle() : load(t);
                            }}
                          >
                            <I n={t === active && playing ? 9 : 8} />
                            <span>
                              <b>{recitationTitle(t[1], t[0])}</b>
                              <small>{label(t[0])}</small>
                            </span>
                            <time dir="ltr">{time(t[3] - t[2])}</time>
                          </button>
                          {heart(t[0])}
                          <button
                            className="dots"
                            aria-label={"خيارات " + label(t[0])}
                            onClick={(e) =>
                              e.currentTarget.nextElementSibling.showModal()
                            }
                          >
                            ⋮
                          </button>
                          <dialog
                            className="prefs miniSheet"
                            aria-label="خيارات المقطع"
                          >
                            <div className="line">
                              <b>{recitationTitle(t[1], t[0])}</b>
                              <button
                                onClick={(e) =>
                                  e.currentTarget.closest("dialog").close()
                                }
                              >
                                إغلاق
                              </button>
                            </div>
                            <small>{label(t[0])}</small>
                            <Downloads single urls={[src(t[0])]} />
                            <button
                              className="linkTrack"
                              aria-label="مشاركة رابط التلاوة"
                              onClick={async () => {
                                let url = siteURL + "#audio/" + t[0];
                                try {
                                  if (navigator.share)
                                    await navigator.share({
                                      title:
                                        "تلاوات أبي · " +
                                        recitationTitle(t[1], t[0]),
                                      url,
                                    });
                                  else await copy(url);
                                } catch (e) {
                                  if (e.name !== "AbortError")
                                    prompt("رابط التلاوة", url);
                                }
                              }}
                            >
                              مشاركة الرابط
                            </button>
                            <a
                              className="saveAudio"
                              href={src(t[0])}
                              download={filename(t)}
                              aria-label={
                                "تحميل " +
                                recitationTitle(t[1], t[0]) +
                                " " +
                                label(t[0])
                              }
                            >
                              <I n={13} /> تحميل المقطع
                            </a>
                          </dialog>
                        </div>
                      ))}
                    </details>
                  );
                })}
              </div>
            </>
          )}
          {page===2 && <button className="listenJump" onClick={()=>go(9)}>استمع للقرآن · اختر القارئ والسورة ←</button>}
          {[2, 4, 5, 6].includes(page) && (
            <Suspense fallback={<p>جارٍ التحميل…</p>}>
              <Sections
                page={page}
                copy={copy}
                pause={() => voice.current.pause()}
              />
            </Suspense>
          )}
          {page === 9 && <Listen/>}
          {(page === 3 || page === 10) && (
            <PrayerPage {...{ display, copy, share, dua, Udua }} />
          )}
          {page === 7 && (
            <>
              <Memory go={go} />
              {[
                ["نشر المصاحف", "وفّر نسخًا من المصحف لمسجد يحتاج إليها."],
                [
                  "نشر العلم النافع",
                  "أهدِ كتابًا نافعًا لمكتبة يستفيد منها الطلاب.",
                ],
                [
                  "الدعاء المستمر",
                  "خصّص وقتًا كل يوم للدعاء لأبيك بالمغفرة والرحمة.",
                ],
                [
                  "سقيا الماء",
                  "ساهم في تركيب مبرد مياه أو صيانته في مكان يحتاجه الناس.",
                ],
                [
                  "تعليم القرآن",
                  "اسأل دارًا لتحفيظ القرآن عن تكلفة توفير مصاحف للطلاب أو كفالة طالب.",
                ],
                [
                  "الصدقة على المحتاجين",
                  "جهّز وجبة أو اتفق مع مطعم قريب على وجبات لمن يحتاجها.",
                ],
              ].map(([a, b]) => (
                <article key={a}>
                  <b>{a}</b>
                  <div>{b}</div>
                </article>
              ))}
              <small>
                الموقع لا يجمع تبرعات. يمكنك تنفيذ الفكرة بنفسك أو مع جهة تثق
                بها.
              </small>
            </>
          )}
        </main>
      </div>
      <nav className="tabs" aria-label="التنقل الرئيسي">
        {[0, 1, 2, 4, 8].map((i, j) => (
          <button
            key={i}
            aria-current={page === i ? "page" : undefined}
            className={i === 8 && [3, 5, 6, 7].includes(page) ? "inMore" : ""}
            onClick={() => go(i)}
          >
            {i === 8 ? (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {[4, 12, 20].map((x) => (
                  <circle key={x} cx={x} cy="12" r="2" fill="currentColor" />
                ))}
              </svg>
            ) : (
              <I n={i} />
            )}{" "}
            {["الرئيسية", "تلاوات أبي", "المصحف", "الأذكار", "المزيد"][j]}
          </button>
        ))}
      </nav>
      <div
        className={
          "dock " +
          (page !== 1 ? "mini " : "") +
          (page === 1 || playing || error ? "visible" : "")
        }
      >
        <audio
          ref={voice}
          loop={loop}
          preload="none"
          onPlay={(e) => {
            B(!e.currentTarget.paused);
            X(false);
            document
              .querySelectorAll("#quranAudio, .spokenPrayer audio, .listenBook audio")
              .forEach((el) => el.pause());
            save("last", id);
          }}
          onPause={(e) => {
            const a = e.currentTarget;
            B(!a.paused);
            if (a.paused && a.currentTime && !a.ended)
              save("at" + id, a.currentTime);
          }}
          onTimeUpdate={(e) => {
            let t = e.target.currentTime;
            T(t);
            if (t > 0 && lastWrite.current !== Math.floor(t)) {
              lastWrite.current = Math.floor(t);
              save("at" + id, t);
            }
          }}
          onLoadedMetadata={(e) => D(e.target.duration)}
          onError={() => X(true)}
          onEnded={() => {
            save("at" + id, 0);
            if (autoNext) skip(1, true);
          }}
        />
        <div className="wrap controls">
          <button className="info" onClick={() => go(1)}>
            <b>{recitationTitle(title, id)}</b>
            <small>{label(id)}</small>
          </button>
          <div className="group">
            <button aria-label="السابق" onClick={() => skip(-1)}>
              <I n={10} />
            </button>
            <button
              className="gold"
              aria-label={playing ? "إيقاف مؤقت" : "تشغيل"}
              onClick={toggle}
            >
              <I n={playing ? 9 : 8} fill />
            </button>
            <button aria-label="التالي" onClick={() => skip(1)}>
              <I n={11} />
            </button>
          </div>
          <div className="seek" dir="ltr">
            <time>{time(pos)}</time>
            <input
              type="range"
              min="0"
              max={dur || 1}
              step=".1"
              value={pos}
              aria-label="موضع التلاوة"
              onChange={(e) => {
                const t = +e.target.value;
                T(t);
                save("at" + id, t);
                if (voice.current.src) voice.current.currentTime = t;
              }}
            />
            <time>{time(dur)}</time>
          </div>
          <div className="group tools">
            <button
              aria-label="تكرار"
              aria-pressed={loop}
              onClick={() => L(!loop)}
            >
              <I n={12} />
            </button>
            {heart(id)}
            <a
              href={src(id)}
              download={filename(active)}
              aria-label="تحميل المقطع"
            >
              <I n={13} />
            </a>
          </div>
        </div>
        {error && (
          <div role="alert">
            تعذّر التشغيل. اضغط تشغيل للمحاولة مجددًا أو افتح الملف في Chrome بعد
            تنزيله.
          </div>
        )}
      </div>
      {msg && <output>{msg}</output>}
    </>
  );
}
class StartupGuard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="center">
        <article role="alert">
          <h1>تعذّر فتح الصفحة</h1>
          <p>تحقّق من الاتصال، ثم أعد المحاولة. لن تُمسح بياناتك المحفوظة.</p>
          <button className="solid" onClick={() => location.reload()}>
            إعادة المحاولة
          </button>{" "}
          <a href={import.meta.env.BASE_URL + "?home=1#home"}>الرئيسية</a>
        </article>
      </main>
    ) : (
      this.props.children
    );
  }
}
ReactDOM.createRoot(document.getElementById("root")).render(
  <StartupGuard>
    <AppEntry>
      <App />
    </AppEntry>
  </StartupGuard>,
);
