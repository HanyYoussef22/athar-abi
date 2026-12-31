import { clean, swipe, useReading } from "./reading";
import { S, useSaved, get, save } from "./shared";
import { useEffect, useRef } from "react";
const num = (x) => x.toLocaleString("ar-EG");
const b = "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ\n";
const t =
  "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.";
function list(i) {
  if (i === 6)
    return [
      ["قبل الطعام", 1, "بسم الله.", null],
      [
        "بعد الطعام",
        1,
        "الحمد لله الذي أطعمني هذا ورزقنيه من غير حول مني ولا قوة.",
        null,
      ],
    ];
  if (i === 7)
    return [
      [
        "عند الخروج من المنزل",
        1,
        "بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله.",
        null,
      ],
      ["دخول المسجد", 1, "اللهم افتح لي أبواب رحمتك.", null],
      ["الخروج من المسجد", 1, "اللهم إني أسألك من فضلك.", null],
    ];

  if (i === 3)
    return [
      [
        "الاستغفار",
        1,
        "أستغفر الله، أستغفر الله، أستغفر الله. اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام.",
        66,
      ],
      [
        "التهليل",
        1,
        t +
          " اللهم لا مانع لما أعطيت، ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد.",
        67,
      ],
      ["التسبيح", 33, "سبحان الله، والحمد لله، والله أكبر.", 69],
      ["تمام المئة", 1, t, 69],
      ["آية الكرسي", 1, list(0)[0][2], 71],
    ];
  if (i === 4)
    return [
      [
        "عند الاستيقاظ",
        1,
        "الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور.",
        1,
      ],
      [
        "العافية",
        1,
        "الحمد لله الذي عافاني في جسدي وردّ عليّ روحي وأذن لي بذكره.",
        3,
      ],
    ];
  if (i === 5)
    return [
      [
        "دعاء السفر",
        1,
        "الله أكبر، الله أكبر، الله أكبر. سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ. اللهم إنا نسألك في سفرنا هذا البر والتقوى ومن العمل ما ترضى، اللهم هوّن علينا سفرنا هذا واطوِ عنا بُعده، اللهم أنت الصاحب في السفر والخليفة في الأهل، اللهم إني أعوذ بك من وعثاء السفر وكآبة المنظر وسوء المنقلب في المال والأهل.",
        207,
      ],
    ];

  if (i === 2)
    return [
      ["دعاء النوم", 1, "باسمك اللهم أموت وأحيا."],
      ["الوقاية", 3, "اللهم قني عذابك يوم تبعث عبادك."],
      ["التسبيح", 33, "سبحان الله"],
      ["التحميد", 33, "الحمد لله"],
      ["التكبير", 34, "الله أكبر"],
    ];
  const a = i ? "أمسينا" : "أصبحنا",
    v = i ? "أمسى" : "أصبح",
    d = i ? "هذه الليلة" : "هذا اليوم",
    p = i ? "ها" : "ه";
  return [
    [
      "آية الكرسي",
      1,
      "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَئُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    ],
    [
      "الإخلاص",
      3,
      b + "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ",
    ],
    [
      "الفلق",
      3,
      b +
        "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِنْ شَرِّ مَا خَلَقَ ۝ وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ",
    ],
    [
      "الناس",
      3,
      b +
        "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
    ],
    [
      "الملك لله",
      1,
      a +
        " و" +
        v +
        " الملك لله، والحمد لله، " +
        t +
        " رب أسألك خير ما في " +
        d +
        " وخير ما بعد" +
        p +
        "، وأعوذ بك من شر ما في " +
        d +
        " وشر ما بعد" +
        p +
        "، رب أعوذ بك من الكسل وسوء الكِبَر، رب أعوذ بك من عذاب في النار وعذاب في القبر.",
    ],
    [
      "الحياة والممات",
      1,
      "اللهم بك " +
        a +
        " وبك " +
        (i ? "أصبحنا" : "أمسينا") +
        " وبك نحيا وبك نموت وإليك " +
        (i ? "المصير" : "النشور") +
        ".",
    ],
    [
      "سيد الاستغفار",
      1,
      "اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك عليّ، وأبوء بذنبي، فاغفر لي فإنه لا يغفر الذنوب إلا أنت.",
    ],
    [
      "الشهادة",
      4,
      "اللهم إني " +
        (i ? "أمسيت" : "أصبحت") +
        " أُشهدك وأُشهد حملة عرشك وملائكتك وجميع خلقك أنك أنت الله لا إله إلا أنت وحدك لا شريك لك، وأن محمدًا عبدك ورسولك.",
    ],
    [
      "شكر النعمة",
      1,
      "اللهم ما " +
        v +
        " بي من نعمة أو بأحد من خلقك فمنك وحدك لا شريك لك، فلك الحمد ولك الشكر.",
    ],
    [
      "عافية البدن",
      3,
      "اللهم عافني في بدني، اللهم عافني في سمعي، اللهم عافني في بصري، لا إله إلا أنت. اللهم إني أعوذ بك من الكفر والفقر، وأعوذ بك من عذاب القبر، لا إله إلا أنت.",
    ],
    ["التوكل", 7, "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم."],
    [
      "العفو والعافية",
      1,
      "اللهم إني أسألك العفو والعافية في الدنيا والآخرة، اللهم إني أسألك العفو والعافية في ديني ودنياي وأهلي ومالي، اللهم استر عوراتي وآمن روعاتي، اللهم احفظني من بين يديّ ومن خلفي وعن يميني وعن شمالي ومن فوقي، وأعوذ بعظمتك أن أُغتال من تحتي.",
    ],
    [
      "الاستعاذة",
      1,
      "اللهم عالم الغيب والشهادة، فاطر السماوات والأرض، رب كل شيء ومليكه، أشهد أن لا إله إلا أنت، أعوذ بك من شر نفسي ومن شر الشيطان وشِرْكه، وأن أقترف على نفسي سوءًا أو أجرّه إلى مسلم.",
    ],
    [
      "الحفظ",
      3,
      "بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم.",
    ],
    [
      "الرضا",
      3,
      "رضيت بالله ربًّا وبالإسلام دينًا وبمحمد صلى الله عليه وسلم نبيًّا.",
    ],
    [
      "صلاح الشأن",
      1,
      "يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين.",
    ],
    [
      "الفتح والبركة",
      1,
      a +
        " و" +
        v +
        " الملك لله رب العالمين، اللهم إني أسألك خير " +
        d +
        "، فتح" +
        p +
        " ونصر" +
        p +
        " ونور" +
        p +
        " وبركت" +
        p +
        " وهدا" +
        (i ? "ها" : "ه") +
        "، وأعوذ بك من شر ما في" +
        p +
        " وشر ما بعد" +
        p +
        ".",
    ],
    [
      "الفطرة",
      1,
      a +
        " على فطرة الإسلام، وعلى كلمة الإخلاص، وعلى دين نبينا محمد صلى الله عليه وسلم، وعلى ملة أبينا إبراهيم حنيفًا مسلمًا وما كان من المشركين.",
    ],
    ["التسبيح", 100, "سبحان الله وبحمده."],
    ["التهليل", 10, t],
    ...(i
      ? [["التعوذ بكلمات الله", 3, "أعوذ بكلمات الله التامات من شر ما خلق."]]
      : [
          ["التهليل في اليوم", 100, t],
          [
            "بعد الصبح",
            3,
            "سبحان الله وبحمده عدد خلقه ورضا نفسه وزنة عرشه ومداد كلماته.",
          ],
          [
            "بعد الفجر",
            1,
            "اللهم إني أسألك علمًا نافعًا ورزقًا طيبًا وعملًا متقبلًا.",
          ],
          ["الاستغفار في اليوم", 100, "أستغفر الله وأتوب إليه."],
        ]),
    ["الصلاة على النبي", 10, "اللهم صلِّ وسلِّم على نبينا محمد."],
  ];
}
function Book({ tab, copy, pause, initial, leave }) {
  const rows = list(tab),
    [counts, set] = useSaved("azkar" + tab, {}),
    today = new Date().toDateString(),
    c = counts.date === today ? counts : {};
  const [j, J] = S(
    () =>
      initial ??
      Math.max(
        0,
        rows.findIndex(([, n], k) => c[k] !== n),
      ),
  );
  const [favs, V] = useSaved("savedDhikr", []),
    [more, Z] = S(false),
    [err, X] = S(false);
  const key = tab + "-" + j,
    clip =
      tab >= 3
        ? rows[j][3]
        : tab === 2
          ? [105, 104, 106, 106, 106][j]
          : j === 0
            ? 75
            : j < 4
              ? 76
              : j < 20
                ? j + 73
                : tab === 1
                  ? [97, 98][j - 20]
                  : [93, 94, 95, 96, 98][j - 20];
  const [auto, Auto] = useSaved("autoDhikr", true),
    [buzz, Buzz] = useSaved("buzz", true),
    [advance, Advance] = S(false);
  useEffect(() => {
    if (!advance) return;
    const id = setTimeout(() => {
      Advance(false);
      if (j + 1 < rows.length) move(j + 1);
    }, 650);
    return () => clearTimeout(id);
  }, [advance, j]);
  const [title, n, x] = rows[j],
    v = c[j] || 0,
    done = rows.filter(([, m], k) => c[k] === m).length;
  function move(k) {
    if (k < 0 || k >= rows.length) return;
    Advance(false);
    J(k);
    X(false);
    Z(false);
    save("dhPos" + tab, { today, j: k });
    window.scrollTo(0, 0);
  }
  const tap = useRef(null);
  function count() {
    if (v >= n) return;
    set({ ...c, date: today, [j]: v + 1 });
    if (v + 1 === n) {
      if (buzz) navigator.vibrate?.(25);
      if (auto) Advance(true);
    }
  }
  const screenTap =
    tab === 0
      ? {
          onPointerDown(e) {
            tap.current =
              e.isPrimary &&
              e.button === 0 &&
              !e.target.closest("button, .extraDhikr")
                ? { x: e.clientX, y: e.clientY, j, time: Date.now() }
                : null;
          },
          onPointerMove(e) {
            const t = tap.current;
            if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10)
              tap.current = null;
          },
          onPointerCancel() {
            tap.current = null;
          },
          onClick(e) {
            const t = tap.current;
            tap.current = null;
            if (
              !t ||
              t.j !== j ||
              Date.now() - t.time > 600 ||
              e.target.closest("button, .extraDhikr") ||
              window.getSelection()?.toString()
            )
              return;
            count();
          },
        }
      : {};
  return (
    <section className="reader immersive quiet" {...screenTap}>
      <div className="line">
        <button onClick={leave}>→ الأذكار</button>
        <small>
          {periods[tab]} · {num(j + 1)} / {num(rows.length)}
        </small>
        <button
          aria-expanded={more}
          aria-label="خيارات الذكر"
          onClick={() => Z(!more)}
        >
          •••
        </button>
      </div>
      <div className="meter">
        <div style={{ width: (100 * done) / rows.length + "%" }} />
      </div>
      {more && (
        <div className="extraDhikr">
          <div className="indexes">
            <button aria-pressed={auto} onClick={() => Auto(!auto)}>
              انتقال تلقائي {auto ? "✓" : "—"}
            </button>
            {"vibrate" in navigator && (
              <button aria-pressed={buzz} onClick={() => Buzz(!buzz)}>
                اهتزاز {buzz ? "✓" : "—"}
              </button>
            )}
          </div>
          <div className="line">
            <button onClick={() => copy(x)}>نسخ الذكر</button>
            <button
              aria-pressed={favs.includes(key)}
              onClick={() =>
                V(
                  favs.includes(key)
                    ? favs.filter((v) => v !== key)
                    : [...favs, key],
                )
              }
            >
              {favs.includes(key) ? "♥ محفوظ" : "♡ حفظ"}
            </button>
          </div>
          {clip != null && (
            <>
              <small>
                استمع من حصن المسلم{" "}
                {clip === 69
                  ? "· صيغة التسبيح كاملة"
                  : clip === 76
                    ? "· الإخلاص والمعوّذتان معًا"
                    : clip === 106
                      ? "· التسبيح والتحميد والتكبير معًا"
                      : tab === 1
                        ? "· قد يتضمن صيغة الصباح"
                        : ""}
              </small>
              <audio
                controls
                id="quranAudio"
                preload="none"
                onPlay={pause}
                onError={() => X(true)}
                src={"https://www.hisnmuslim.com/audio/ar/" + clip + ".mp3"}
              />
            </>
          )}
          {err && <small role="alert">تعذّر تحميل تسجيل الذكر.</small>}
        </div>
      )}
      <article key={j} {...swipe((d) => move(j + d))}>
        <small>{title}</small>
        <p>{x}</p>
        <button className="count" disabled={v === n} onClick={count}>
          <span key={v}>
            {v === n ? "✓ اكتمل" : tab === 0 ? "المس الشاشة للعدّ" : "قرأت"}　
            {num(v)} من {num(n)}
          </span>
        </button>
        <div className="line">
          <button disabled={!j} onClick={() => move(j - 1)}>
            السابق
          </button>
          <button
            disabled={!v}
            onClick={() => {
              Advance(false);
              set({ ...c, [j]: v - 1 });
            }}
          >
            تراجع
          </button>
          <button
            disabled={j === rows.length - 1 && done === rows.length}
            onClick={() =>
              move(
                j + 1 < rows.length
                  ? j + 1
                  : rows.findIndex(([, m], k) => c[k] !== m),
              )
            }
          >
            {j + 1 < rows.length ? "التالي" : "المتبقي"}
          </button>
        </div>
      </article>
      {done === rows.length && (
        <p role="status">أتممت الأذكار، تقبّل الله منك.</p>
      )}
    </section>
  );
}
const periods = [
  "الصباح",
  "المساء",
  "النوم",
  "بعد الصلاة",
  "الاستيقاظ",
  "السفر",
  "الطعام",
  "الخروج والمسجد",
];
export default function Dhikr({ copy, pause }) {
  const [all, All] = S(false);
  const [active, enter, leave] = useReading("azkar"),
    [tab, set] = useSaved("period", 0),
    [initial, I] = S(null),
    [query, Q] = S(""),
    [liked, L] = S(false),
    [date, D] = S(new Date().toDateString());
  useEffect(() => {
    let id = setInterval(() => D(new Date().toDateString()), 15000);
    return () => clearInterval(id);
  }, []);
  function open(t, i) {
    pause();
    set(t);
    I(i);
    save("dhPos" + t, { today: date, j: i });
    enter();
  }
  useEffect(() => {
    let t = get("jumpPeriod", null);
    if (t !== null) {
      save("jumpPeriod", null);
      const c = get("azkar" + t, {});
      open(
        t,
        c.date === date
          ? Math.max(
              0,
              list(t).findIndex(([, n], i) => c[i] !== n),
            )
          : 0,
      );
    }
  }, []);
  if (active)
    return (
      <Book
        key={date + tab}
        tab={tab}
        initial={
          initial ??
          (get("dhPos" + tab, {}).today === date
            ? get("dhPos" + tab, {}).j
            : null)
        }
        leave={leave}
        copy={copy}
        pause={pause}
      />
    );
  const fav = get("savedDhikr", []),
    results = periods
      .flatMap((period, t) =>
        list(t).map(([title, , x], j) => ({ period, t, title, x, j })),
      )
      .filter(
        ({ t, title, x, j }) =>
          (!liked || fav.includes(t + "-" + j)) &&
          (!query ||
            clean(title + " " + x).includes(clean(query)) ||
            clean(query) == String(j + 1)),
      );
  return (
    <section className="dhHome">
      <div className="azsearch">
        <input
          type="search"
          aria-label="بحث في الأذكار"
          placeholder="ابحث في الأذكار"
          value={query}
          onChange={(e) => Q(e.target.value)}
        />
        <button aria-pressed={liked} onClick={() => L(!liked)}>
          المفضلة
        </button>
      </div>
      {query || liked ? (
        <div className="entries">
          {results.map(({ period, t, title, j }) => (
            <button key={t + "-" + j} onClick={() => open(t, j)}>
              {title}
              <small>{period}</small>
            </button>
          ))}
          {!results.length && <p>لا توجد أذكار هنا حتى الآن.</p>}
        </div>
      ) : (
        periods.slice(0, all ? periods.length : 3).map((name, t) => {
          const rows = list(t),
            counts = get("azkar" + t, {}),
            c = counts.date === date ? counts : {},
            done = rows.filter(([, n], i) => c[i] === n).length,
            pos = get("dhPos" + t, {}),
            j =
              pos.today === date && rows[pos.j] && c[pos.j] !== rows[pos.j][1]
                ? pos.j
                : Math.max(
                    0,
                    rows.findIndex(([, n], i) => c[i] !== n),
                  );
          return (
            <button
              key={name}
              className="periodCard"
              onClick={() => open(t, j)}
            >
              <span className="orb">
                {["☀", "☾", "✧", "۞", "☼", "↗", "◇", "⌂"][t]}
              </span>
              <span>
                <b>أذكار {name}</b>
                <small>
                  {done === rows.length
                    ? "اكتملت اليوم"
                    : done
                      ? "أتممت " + num(done) + " من " + num(rows.length)
                      : t === 5
                        ? "دعاء السفر"
                        : t === 4 || t === 6
                          ? "ذكران"
                          : num(rows.length) + (t >= 2 ? " أذكار" : " ذكرًا")}
                </small>
              </span>
              ←
            </button>
          );
        })
      )}
      {!query && !liked && (
        <button
          className="showPeriods"
          aria-expanded={all}
          onClick={() => All(!all)}
        >
          {all ? "عرض أقل" : "باقي الأذكار · الصلاة والسفر وغيرها"}
        </button>
      )}
      <small className="tip">يُحفظ تقدّم اليوم على جهازك · حصن المسلم</small>
    </section>
  );
}
