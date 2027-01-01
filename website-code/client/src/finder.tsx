import { useMemo, useState } from "react";
import {
  BookOpenCheck, FlaskConical, Landmark, Laptop, Target, Clock, MonitorSmartphone,
  Sparkles, Ticket, CalendarCheck, ClipboardList, RotateCcw, ArrowRight, CheckCircle2,
  GraduationCap, IndianRupee, IdCard, Trophy,
} from "lucide-react";
import { CATEGORIES, catMeta, catName, catShort, IMAGES, type CategorySlug, type Lang } from "./data";
import { Icon3D, SectionTitle, DemoBadge, type Site } from "./ui";

export const CAT_ICONS = { board: BookOpenCheck, "jee-neet": FlaskConical, govt: Landmark, skill: Laptop } as const;

type OpenForm = (k: "enquiry" | "demo", c: CategorySlug, course?: string, source?: string) => void;

const TIME_PREFS = [
  { id: "morning", hi: "सुबह", en: "Morning", match: ["सुबह", "morning", "am", "6", "7", "8"] },
  { id: "evening", hi: "शाम", en: "Evening", match: ["शाम", "evening", "pm", "4", "5", "6", "7"] },
  { id: "any", hi: "कोई भी समय", en: "Any time", match: [] },
] as const;

/* Unique अनुभव: 1-मिनट में सही Batch चुनो + animated Digital Demo Pass (बिना QR) */
export function BatchFinder({ site, lang, initialCategory, openForm, openCategory, compact = false }: {
  site: Site; lang: Lang; initialCategory?: CategorySlug;
  openForm: OpenForm; openCategory: (s: CategorySlug) => void; compact?: boolean;
}) {
  const hi = lang === "hi";
  const [step, setStep] = useState(initialCategory ? 1 : 0);
  const [category, setCategory] = useState<CategorySlug>(initialCategory ?? "board");
  const [group, setGroup] = useState("");
  const [mode, setMode] = useState("");
  const [timePref, setTimePref] = useState<string>("any");
  const [studentName, setStudentName] = useState("");

  const meta = catMeta(category);
  const inst = site.institutes.find((i) => i.category === category);
  const accent = inst?.accent || meta.accent;
  const courses = useMemo(() => site.courses.filter((c) => c.category === category), [site, category]);
  const groups = useMemo(() => [...new Set(courses.map((c) => c.groupLabel).filter(Boolean))], [courses]);
  const modes = useMemo(() => [...new Set(courses.map((c) => c.mode).filter(Boolean))], [courses]);

  const recommendation = useMemo(() => {
    const scored = courses.map((c) => {
      let score = 0;
      if (group && c.groupLabel === group) score += 5;
      if (mode && c.mode === mode) score += 3;
      return { course: c, score };
    }).sort((a, b) => b.score - a.score);
    const best = scored[0]?.course ?? courses[0];
    if (!best) return null;
    const catBatches = site.batches.filter((b) => b.category === category);
    const pref = TIME_PREFS.find((p) => p.id === timePref);
    const batch =
      catBatches.find((b) => b.courseTitle === best.title && pref && pref.match.length > 0 &&
        pref.match.some((m) => `${b.timing} ${b.days}`.toLowerCase().includes(m))) ??
      catBatches.find((b) => b.courseTitle === best.title) ??
      catBatches[0];
    return { course: best, batch };
  }, [courses, group, mode, timePref, site, category]);

  const passCode = useMemo(() => {
    const seed = `${category}-${recommendation?.course.title ?? ""}-${studentName}`.split("")
      .reduce((a, ch) => a + ch.charCodeAt(0) * 7, 0);
    return `EDU-PASS-${category.toUpperCase().replace("-", "")}-${1000 + (seed % 9000)}`;
  }, [category, recommendation, studentName]);

  const restart = () => {
    setStep(initialCategory ? 1 : 0); setGroup(""); setMode(""); setTimePref("any"); setStudentName("");
  };

  const OptionBtn = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" onClick={onClick} aria-pressed={active}
      className="btn-3d flex min-h-12 w-full items-center justify-center rounded-2xl px-3 py-2.5 text-center font-display text-base font-bold leading-tight transition sm:text-lg"
      style={active
        ? { background: accent, color: "#fff" }
        : { border: `2px solid ${accent}66`, background: "rgba(6,18,46,0.55)", color: "var(--text)" }}>
      {children}
    </button>
  );

  return (
    <section className={compact ? "" : "mx-auto max-w-6xl px-4 py-12"}>
      <SectionTitle icon={Target} accent={accent}
        title={hi ? "बैच खोजें" : "Batch Finder"}
        sub={hi ? "4 सवाल • डेमो पास" : "4 questions • Demo Pass"} />

      {/* Progress */}
      <div className="mb-6 flex items-center gap-2" aria-label={hi ? `चरण ${step + 1} / 4` : `Step ${step + 1} of 4`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-2.5 flex-1 rounded-full transition-all duration-500"
            style={{ background: i <= step ? accent : "rgba(255,255,255,0.14)", boxShadow: i <= step ? `0 2px 10px ${accent}88` : undefined }} />
        ))}
        <span className="ml-2 font-display font-bold" style={{ color: accent }}>{step + 1}/4</span>
      </div>

      <div key={`${category}-${step}`} className="page-in premium-card relative overflow-hidden rounded-[28px] border p-6 sm:p-8" style={{ borderColor: accent }}>
        <img src={IMAGES[meta.hero]} alt="" aria-hidden="true"
          className="kenburns absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#06122e]/92 via-[#06122e]/78 to-[#06122e]/55" />
        <div className="relative">
          {step === 0 && (
            <>
              <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
                <Icon3D icon={Target} accent={accent} size={40} />
                {hi ? "लक्ष्य चुनें" : "Choose Goal"}
              </h3>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {CATEGORIES.map((c) => (
                  <button key={c.slug} type="button" aria-label={catName(c, lang)}
                    onClick={() => { setCategory(c.slug); setGroup(""); setMode(""); setStep(1); }}
                    className="card-lift group relative overflow-hidden rounded-3xl border text-left" style={{ borderColor: c.accent }}>
                    <img src={IMAGES[c.hero]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700 group-hover:scale-110" loading="lazy" />
                    <span className="absolute inset-0 bg-gradient-to-r from-black/88 to-transparent" />
                    <span className="relative flex items-center gap-4 p-5 pt-7">
                      <Icon3D icon={CAT_ICONS[c.slug]} accent={c.accent} size={46} />
                      <span>
                        <span className="font-display block text-xl font-extrabold text-white sm:text-2xl">{catName(c, lang)}</span>
                        <span className="text-base text-[#c9d5f5]">{catShort(c, lang)}</span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
                <Icon3D icon={CAT_ICONS[category]} accent={accent} size={40} />
                {hi ? "स्तर चुनें" : "Choose Level"}
              </h3>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {groups.map((g) => (
                  <OptionBtn key={g} active={group === g} onClick={() => { setGroup(g); setStep(2); }}>{g}</OptionBtn>
                ))}
                {groups.length === 0 && <p className="text-lg text-[var(--dim)]">{hi ? "कोर्स जल्द आएगा" : "Courses coming soon"}</p>}
              </div>
              {!initialCategory && (
                <button type="button" onClick={() => setStep(0)} className="mt-6 font-bold text-[var(--dim)] hover:text-white">
                  ← {hi ? "वापस" : "Back"}
                </button>
              )}
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
                <Icon3D icon={MonitorSmartphone} accent={accent} size={40} />
                {hi ? "पढ़ने का तरीका" : "Learning Mode"}
              </h3>
              <div className="mt-8 grid grid-cols-2 gap-3">
                {modes.map((m) => (
                  <OptionBtn key={m} active={mode === m} onClick={() => setMode(m)}>{m}</OptionBtn>
                ))}
              </div>
              <h3 className="font-display mt-8 flex items-center gap-3 text-2xl font-extrabold">
                <Icon3D icon={Clock} accent={accent} size={40} />
                {hi ? "बैच समय" : "Batch Time"}
              </h3>
              <div className="mt-7 grid grid-cols-3 gap-3">
                {TIME_PREFS.map((p) => (
                  <OptionBtn key={p.id} active={timePref === p.id} onClick={() => setTimePref(p.id)}>
                    {hi ? p.hi : p.en}
                  </OptionBtn>
                ))}
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setStep(3)}
                  className="btn-3d glow-pulse flex h-12 items-center justify-center gap-2 rounded-2xl px-3 text-center font-display text-lg font-bold leading-tight text-white sm:text-xl"
                  style={{ background: accent }}>
                  <Sparkles size={18} /> {hi ? "बैच दिखाओ" : "Show Batch"} <ArrowRight size={16} />
                </button>
                <button type="button" onClick={() => setStep(1)} className="flex h-12 items-center justify-center rounded-2xl border border-[var(--border)] px-3 font-bold hover:bg-white/10">
                  ← {hi ? "पीछे" : "Back"}
                </button>
              </div>
            </>
          )}

          {step === 3 && recommendation && (
            <>
              <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold sm:text-3xl">
                <Icon3D icon={CheckCircle2} accent={accent} size={40} float />
                {hi ? "सही बैच" : "Best Batch"}
              </h3>
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div className="rounded-3xl border border-[var(--border)] bg-black/35 p-6 backdrop-blur">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full px-3.5 py-1 font-bold text-white" style={{ background: accent }}>
                      {recommendation.course.groupLabel}
                    </span>
                    <DemoBadge lang={lang} />
                  </div>
                  <h4 className="font-display mt-3 text-3xl font-extrabold leading-tight">{recommendation.course.title}</h4>
                                    <ul className="mt-4 space-y-2 text-lg">
                    <li className="flex gap-2.5"><GraduationCap size={18} className="mt-0.5 shrink-0" style={{ color: accent }} /> {recommendation.course.subjects}</li>
                    <li className="flex gap-2.5"><Clock size={18} className="mt-0.5 shrink-0" style={{ color: accent }} /> {recommendation.course.duration} • {recommendation.course.mode}</li>
                    <li className="flex gap-2.5"><IndianRupee size={18} className="mt-0.5 shrink-0" style={{ color: accent }} /> {hi ? "डेमो शुल्क" : "Demo fee"}: {recommendation.course.fee} ({recommendation.course.instalment})</li>
                    {recommendation.batch && (
                      <li className="flex gap-2.5"><CalendarCheck size={18} className="mt-0.5 shrink-0" style={{ color: accent }} />
                        {recommendation.batch.name} — {recommendation.batch.timing}, {recommendation.batch.days}
                      </li>
                    )}
                  </ul>
                  <label className="mt-5 block">
                    <span className="mb-1.5 block font-bold">{hi ? "नाम" : "Name"}</span>
                    <input className="field text-lg" value={studentName} maxLength={60}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder={hi ? "अपना नाम लिखें" : "Enter your name"}
                      aria-label={hi ? "डेमो पास के लिए नाम" : "Name for Demo Pass"} />
                  </label>
                </div>

                {/* Animated Digital Demo Pass — बिना QR */}
                <div className="pass-shine relative overflow-hidden rounded-[28px] border-2 p-6"
                  style={{ borderColor: accent, background: `linear-gradient(140deg, ${accent}33, #06122e 55%, ${accent}22)` }}>
                  <img src={IMAGES[meta.hero]} alt="" aria-hidden="true"
                    className="kenburns absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
                  <div className="relative">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-3">
                        <Icon3D icon={Ticket} accent={accent} size={44} float />
                        <span className="font-display text-2xl font-extrabold">{hi ? "डिजिटल डेमो पास" : "Digital Demo Pass"}</span>
                      </span>
                      <DemoBadge lang={lang} />
                    </div>
                    <p className="font-display mt-6 truncate text-3xl font-extrabold">
                      {studentName.trim() || (hi ? "आपका नाम" : "Your Name")}
                    </p>
                    <p className="mt-1 text-lg text-[#dbe4ff]">{inst?.name}</p>
                    <p className="font-display mt-3 text-xl font-bold" style={{ color: accent }}>
                      {recommendation.course.title}
                    </p>
                    {recommendation.batch && (
                      <p className="text-lg text-[#dbe4ff]">
                        {recommendation.batch.name} • {recommendation.batch.timing} • {recommendation.batch.days}
                      </p>
                    )}
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-white/30 pt-4">
                      <span className="rounded-xl bg-black/50 px-3.5 py-2 font-mono text-lg font-bold tracking-wide">{passCode}</span>
                      <span className="flex items-center gap-2 font-bold"><Sparkles size={15} style={{ color: accent }} />
                        {hi ? "डेमो तैयार" : "Demo Ready"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <button type="button"
                  onClick={() => openForm("demo", category, recommendation.course.title, "Batch Finder — Digital Demo Pass")}
                  className="btn-3d glow-pulse flex h-12 items-center justify-center gap-2 rounded-2xl px-3 text-center font-display text-base font-bold leading-tight text-white sm:text-lg"
                  style={{ background: accent }}>
                  <CalendarCheck size={18} /> {hi ? "डेमो बुक करें" : "Book Demo"}
                </button>
                <button type="button"
                  onClick={() => openForm("enquiry", category, recommendation.course.title, "Batch Finder")}
                  className="btn-3d flex h-12 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-center font-display text-base font-bold leading-tight sm:text-lg"
                  style={{ borderColor: accent, color: "var(--text)" }}>
                  <ClipboardList size={16} /> {hi ? "पूछताछ" : "Enquiry"}
                </button>
                <button type="button" onClick={() => openCategory(category)}
                  className="flex h-12 items-center justify-center rounded-2xl border border-[var(--border)] px-3 text-center font-display text-base font-bold leading-tight hover:bg-white/10 sm:text-lg">
                  {catName(meta, lang)} {hi ? "पेज" : "page"}
                </button>
                <button type="button" onClick={restart}
                  className="flex h-12 items-center justify-center gap-2 rounded-2xl px-3 font-bold text-[var(--dim)] hover:text-white">
                  <RotateCcw size={16} /> {hi ? "फिर से" : "Restart"}
                </button>
              </div>

            </>
          )}
        </div>
      </div>

      {!compact && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <section className="premium-card rounded-3xl border border-[var(--border)] p-6">
            <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold">
              <Icon3D icon={IdCard} accent={accent} size={40} /> {hi ? "डिजिटल पहचान" : "Digital ID"}
            </h3>

            <div className="relative mt-5 overflow-hidden rounded-3xl border p-5" style={{ borderColor: accent }}>
              <img src={IMAGES[meta.hero]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 to-[#06122e]/60" />
              <div className="relative flex items-center gap-4">
                <Icon3D icon={CAT_ICONS[category]} accent={accent} size={48} />
                <div className="min-w-0">
                  <p className="font-bold uppercase tracking-wide" style={{ color: accent }}>{inst?.name}</p>
                  <p className="font-display truncate text-2xl font-extrabold">{studentName.trim() || (hi ? "छात्र का नाम" : "Student Name")}</p>
                  <p className="truncate text-base text-[var(--dim)]">{recommendation?.course.title ?? catName(meta, lang)}</p>
                  <p className="font-mono text-base text-[var(--dim)]">{passCode.replace("PASS", "ID")} ({hi ? "डेमो" : "Demo"})</p>
                </div>
              </div>
            </div>
          </section>
          <section className="premium-card rounded-3xl border border-[var(--border)] p-6">
            <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold">
              <Icon3D icon={Trophy} accent="#d9a521" size={40} float /> {hi ? "उपलब्धि कार्ड" : "Achievement Card"}
            </h3>
            <div className="relative mt-5 overflow-hidden rounded-3xl border border-[var(--accent)]/60 p-6 text-center">
              <img src={IMAGES["gallery-library"]} alt="" aria-hidden="true" className="kenburns absolute inset-0 h-full w-full object-cover opacity-30" loading="lazy" />
              <div className="absolute inset-0 bg-[#06122e]/70" />
              <div className="relative">
                <span className="flex justify-center"><Icon3D icon={Trophy} accent="#d9a521" size={52} float /></span>
                <p className="font-display mt-4 text-3xl font-extrabold">{studentName.trim() || (hi ? "छात्र का नाम" : "Student Name")}</p>
                <p className="text-lg text-[var(--dim)]">{hi ? "उत्कृष्ट प्रदर्शन (डेमो)" : "Outstanding (Demo)"}</p>
                <p className="mt-1 text-lg font-bold text-[var(--accent)]">{inst?.name}</p>
              </div>
            </div>
            <p className="mt-4 text-lg">
              {hi ? "रेफ़रल कोड:" : "Referral Code:"}{" "}
              <strong className="rounded-lg bg-black/40 px-3 py-1 font-mono">{`EDU-${category.toUpperCase().replace("-", "")}-2026`}</strong>
            </p>
            <button type="button" onClick={() => openForm("enquiry", category, "", "Referral")}
              className="btn-3d mt-3 flex h-12 w-full items-center justify-center rounded-xl px-4 font-display text-lg font-bold text-white sm:w-auto" style={{ background: accent }}>
              {hi ? "पूछताछ करें" : "Enquire"}
            </button>
          </section>
        </div>
      )}
    </section>
  );
}
