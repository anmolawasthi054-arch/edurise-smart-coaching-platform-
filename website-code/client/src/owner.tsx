import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard, Globe, BookOpen, GraduationCap, CalendarClock, Trophy, Megaphone,
  FolderOpen, Images, Users, CalendarCheck, Target, Settings, Lock, LockOpen,
  Eye, EyeOff, Download, Plus, Pencil, Trash2, Save, ArrowLeft, Search,
  BookOpenCheck, FlaskConical, Landmark, Laptop, KeyRound, ShieldCheck,
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";

const FIELDS = actionFields<typeof Actions>();
import {
  CATEGORIES, catMeta, catName, catShort, CRM_STATUSES, DEMO_STATUSES, IMAGES, FACULTY_PHOTO_KEYS, IMAGE_KEYS,
  type CategorySlug, type Lang,
} from "./data";
import { Icon3D, useLang, type Site } from "./ui";
import { localizeText, localizeError } from "./i18n";

const CAT_ICONS = { board: BookOpenCheck, "jee-neet": FlaskConical, govt: Landmark, skill: Laptop } as const;

/* Sandboxed iframe में localStorage कभी-कभी throw करता है — panel crash न हो इसलिए safe wrapper */
const safeStore = {
  get(k: string) { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* memory-only session */ } },
  remove(k: string) { try { localStorage.removeItem(k); } catch { /* ignore */ } },
};

type Tab = "overview" | "editor" | "courses" | "faculty" | "batches" | "results" |
  "notices" | "materials" | "gallery" | "crm" | "demos" | "source" | "settings";

const TABS: { id: Tab; hi: string; en: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", hi: "सारांश", en: "Overview", icon: LayoutDashboard },
  { id: "editor", hi: "संपादक", en: "Editor", icon: Globe },
  { id: "courses", hi: "कोर्स", en: "Courses", icon: BookOpen },
  { id: "faculty", hi: "शिक्षक", en: "Faculty", icon: GraduationCap },
  { id: "batches", hi: "बैच", en: "Batches", icon: CalendarClock },
  { id: "results", hi: "परिणाम", en: "Results", icon: Trophy },
  { id: "notices", hi: "सूचनाएँ", en: "Notices", icon: Megaphone },
  { id: "materials", hi: "सामग्री", en: "Material", icon: FolderOpen },
  { id: "gallery", hi: "गैलरी", en: "Gallery", icon: Images },
  { id: "crm", hi: "CRM", en: "CRM", icon: Users },
  { id: "demos", hi: "डेमो", en: "Demos", icon: CalendarCheck },
  { id: "source", hi: "स्रोत", en: "Sources", icon: Target },
  { id: "settings", hi: "सेटिंग्स", en: "Settings", icon: Settings },
];

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

export function OwnerPanel({ site, lang, onPreview }: {
  site: Site; lang: Lang; onPreview: (cat: CategorySlug) => void;
}) {
  const [category, setCategory] = useState<CategorySlug | null>(null);

  if (!category) {
    return (
      <div className="page-in mx-auto max-w-5xl px-4 py-10">
        <div className="text-center">
          <span className="flex justify-center"><Icon3D icon={ShieldCheck} accent="#d9a521" size={60} float /></span>
          <h2 className="font-display mt-4 text-3xl font-extrabold">{lang === "hi" ? "एडमिन पैनल" : "Admin Panel"}</h2>
          <p className="mx-auto mt-2 max-w-xl text-[var(--dim)]">
            {lang === "hi"
              ? "हर श्रेणी का अलग एडमिन पैनल। डेमो पिन: 1234 — श्रेणी चुनकर पिन डालें।"
              : "A separate Admin Panel per category. Demo PIN: 1234 — pick a category and enter the PIN."}
          </p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map((c) => {
            const inst = site.institutes.find((i) => i.category === c.slug);
            return (
              <button key={c.slug} type="button" onClick={() => setCategory(c.slug)}
                aria-label={lang === "hi" ? `${catName(c, lang)} एडमिन पैनल खोलें` : `Open ${catName(c, lang)} Admin Panel`}
                className="card-lift group relative overflow-hidden rounded-3xl border text-left"
                style={{ borderColor: c.accent }}>
                <img src={IMAGES[c.hero]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 transition duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 via-[#06122e]/70 to-transparent" />
                <div className="relative p-6">
                  <div className="flex items-center justify-between gap-3">
                    <Icon3D icon={CAT_ICONS[c.slug]} accent={c.accent} size={64} />
                    <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: c.accent }}>
                      <Lock size={15} /> {lang === "hi" ? "डेमो पिन: 1234" : "Demo PIN: 1234"}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-2xl font-extrabold">{catName(c, lang)}</h3>
                  <p className="text-sm text-[var(--dim)]">{inst?.name}</p>
                  <p className="mt-1.5 text-sm font-semibold" style={{ color: c.accent }}>{catShort(c, lang)}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <CategoryPanel
      key={category}
      category={category}
      site={site}
      lang={lang}
      onBack={() => setCategory(null)}
      onPreview={() => onPreview(category)}
    />
  );
}

function CategoryPanel({ category, site, lang, onBack, onPreview }: {
  category: CategorySlug; site: Site; lang: Lang; onBack: () => void; onPreview: () => void;
}) {
  const meta = catMeta(category);
  const hi = lang === "hi";
  const queryClient = useQueryClient();
  const storageKey = `edurise-owner-${category}`;
  const [token, setToken] = useState<string>(() => safeStore.get(storageKey));
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState("");

  const inst = site.institutes.find((i) => i.category === category);
  const accent = inst?.accent || meta.accent;

  const login = useMutation({
    mutationFn: () => api.ownerLogin({ category, password }),
    onSuccess: (r) => {
      safeStore.set(storageKey, r.token);
      setToken(r.token);
      setPassword("");
      setNotice(lang === "hi" ? "पैनल खुल गया।" : "Panel unlocked.");
    },
    onError: (e) => { setNotice(e instanceof Error ? localizeError(e.message, lang) : lang === "hi" ? "लॉगिन नहीं हुआ।" : "Login failed."); setShake(true); setTimeout(() => setShake(false), 500); },
  });

  const logout = useMutation({
    mutationFn: () => api.ownerLogout({ token }),
    onSettled: () => {
      safeStore.remove(storageKey);
      setToken("");
      setNotice(lang === "hi" ? "पैनल बंद हो गया — डेमो पिन: 1234" : "Panel closed — Demo PIN: 1234");
    },
  });

  const crm = useQuery({
    queryKey: ["crm", category, token],
    queryFn: () => api.ownerCrm({ category, token }),
    enabled: !!token,
    retry: false,
  });

  // पुराना/अमान्य session token हो तो panel अटके नहीं — lock screen पर वापस भेजें
  const crmFailed = crm.isError;
  if (crmFailed && token) {
    safeStore.remove(storageKey);
    setTimeout(() => { setToken(""); setNotice(lang === "hi" ? "सत्र समाप्त — डेमो पिन 1234 डालकर फिर खोलें।" : "Session expired — enter demo PIN 1234 again."); }, 0);
  }

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["site"] });
    void queryClient.invalidateQueries({ queryKey: ["crm", category] });
  };
  const saved = (msg: string) => { setNotice(msg); invalidate(); };

  /* ---------- Lock screen ---------- */
  if (!token) {
    return (
      <div className="page-in relative overflow-hidden">
        <img src={IMAGES[meta.hero]} alt="" className="kenburns absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06122e]/80 via-[#06122e]/60 to-[#06122e]" />
        <div className="relative mx-auto max-w-md px-4 py-14">
          <button type="button" onClick={onBack} className="mb-6 flex items-center gap-2 text-sm font-semibold text-[var(--dim)] hover:text-white">
            <ArrowLeft size={17} /> {lang === "hi" ? "श्रेणी बदलें" : "Change category"}
          </button>
          <div className={`premium-card rounded-[28px] border bg-[#06122e]/88 p-7 backdrop-blur ${shake ? "shake" : ""}`} style={{ borderColor: accent }}>
            <div className="flex items-center gap-4">
              <Icon3D icon={CAT_ICONS[category]} accent={accent} size={54} float />
              <div>
                <h2 className="font-display text-2xl font-extrabold leading-tight">{catName(meta, lang)}</h2>
                <p className="text-sm text-[var(--dim)]">{inst?.name}</p>
              </div>
            </div>
            <button type="button" onClick={() => setPassword("1234")}
              aria-label={lang === "hi" ? "डेमो पिन 1234 भरें" : "Fill demo PIN 1234"}
              className="mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed px-4 py-3 text-left transition hover:bg-white/5"
              style={{ borderColor: accent }}>
              <span className="flex items-center gap-2 text-base font-bold">
                <Lock size={18} style={{ color: accent }} />
                {lang === "hi" ? "डेमो पिन: 1234" : "Demo PIN: 1234"}
              </span>
              <span className="text-xs text-[var(--dim)]">{lang === "hi" ? "छूकर भरें" : "Tap to fill"}</span>
            </button>
            <p className="mt-2 text-sm text-[var(--dim)]">
              {lang === "hi"
                ? "यह डेमो है — अंतिम संस्करण में असली पासवर्ड लगेगा।"
                : "This is a demo — a real password will be set in the final version."}
            </p>
            <form className="mt-5 space-y-4" onSubmit={(e: FormEvent) => { e.preventDefault(); if (password.trim()) login.mutate(); }}>
              <div>
                <label className="mb-1.5 block text-sm font-bold" htmlFor="owner-password">{hi ? "डेमो पिन डालें" : "Enter Demo PIN"}</label>
                <div className="relative">
                  <KeyRound size={20} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--dim)]" />
                  <input {...FIELDS.ownerLogin.password} id="owner-password" type={showPassword ? "text" : "password"}
                    inputMode="numeric" className="field text-lg tracking-[0.3em]" style={{ paddingLeft: 48, paddingRight: 48 }} value={password}
                    onChange={(e) => setPassword(e.target.value)} placeholder="1234" autoComplete="off" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? (hi ? "पिन छिपाएँ" : "Hide PIN") : (hi ? "पिन दिखाएँ" : "Show PIN")}
                    className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--dim)] hover:bg-white/10 hover:text-white">
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={login.isPending || !password.trim()}
                className="btn-3d flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-display text-lg font-bold text-white disabled:opacity-50"
                style={{ background: accent }}>
                <LockOpen size={22} /> {login.isPending ? (hi ? "जाँच हो रही है…" : "Checking…") : (hi ? "एडमिन पैनल खोलें" : "Open Admin Panel")}
              </button>
            </form>
            {notice && <p role="alert" className="mt-4 rounded-xl bg-amber-500/15 px-4 py-3 text-sm font-bold text-amber-200">{notice}</p>}
          </div>
        </div>
      </div>
    );
  }

  const courses = site.courses.filter((c) => c.category === category);
  const faculty = site.faculty.filter((f) => f.category === category);
  const batches = site.batches.filter((b) => b.category === category);
  const results = site.results.filter((r) => r.category === category);
  const notices = site.notices.filter((n) => n.category === category);
  const materials = site.materials.filter((m) => m.category === category);
  const gallery = site.gallery.filter((g) => g.category === category);
  const enquiries = crm.data?.enquiries ?? [];
  const demos = crm.data?.demos ?? [];

  return (
    <div className="page-in">
      {/* Panel header — श्रेणी की अलग पहचान */}
      <div className="relative overflow-hidden border-b" style={{ borderColor: accent }}>
        <img src={IMAGES[meta.hero]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 to-[#06122e]/55" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-5">
          <span className="font-display flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold text-white" style={{ background: accent }}>
            {inst?.logoText || "E"}
          </span>
          <div className="min-w-[190px] flex-1">
            <h2 className="font-display truncate text-xl font-bold sm:text-2xl">{catName(meta, lang)} — {hi ? "एडमिन पैनल" : "Admin Panel"}</h2>
            <p className="truncate text-sm text-[var(--dim)]">{inst?.name} • {catShort(meta, lang)}</p>
          </div>
          <button type="button" onClick={onPreview}
            className="flex items-center gap-2 rounded-xl border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">
            <Eye size={16} /> {hi ? "झलक देखें" : "Preview"}
          </button>
          <button type="button" onClick={onBack}
            className="rounded-xl border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-white/10">
            {hi ? "श्रेणी बदलें" : "Change category"}
          </button>
          <button type="button" onClick={() => logout.mutate()}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-sm font-bold text-white hover:bg-red-500">
            <Lock size={16} /> {hi ? "बंद करें" : "Close"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-5">
        {/* Tabs */}
        <nav aria-label={hi ? "एडमिन पैनल के हिस्से" : "Admin panel sections"} className="grid grid-cols-4 gap-1.5 pb-2 sm:grid-cols-7">
          {TABS.map(({ id, hi: tabHi, en: tabEn, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id}
              className="btn-3d flex h-14 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[11px] font-bold leading-none transition"
              style={tab === id
                ? { background: accent, color: "#fff" }
                : { border: "1px solid var(--border)", color: "var(--dim)" }}>
              <Icon size={20} /> {lang === "hi" ? tabHi : tabEn}
              {id === "crm" && enquiries.filter((e) => e.status === "New Enquiry").length > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 text-sm text-white">
                  {enquiries.filter((e) => e.status === "New Enquiry").length}
                </span>
              )}
            </button>
          ))}
        </nav>

        {notice && (
          <p role="status" className="mt-3 rounded-xl border border-[var(--accent)]/50 bg-[var(--accent)]/10 px-4 py-2.5 text-sm font-semibold">
            {notice}
          </p>
        )}
        {crm.isPending && (
          <p role="status" className="mt-3 rounded-xl bg-white/5 px-4 py-2.5 text-base">{hi ? "लोड हो रहा है…" : "Loading…"}</p>
        )}

        <div className="mt-5">
          {tab === "overview" && (
            <Overview accent={accent} counts={{
              courses: courses.length, faculty: faculty.length, batches: batches.length,
              enquiries: enquiries.length, demos: demos.length,
              admitted: enquiries.filter((e) => e.status === "Admitted").length,
              followUp: enquiries.filter((e) => e.status === "Follow-up Pending").length,
              newEnq: enquiries.filter((e) => e.status === "New Enquiry").length,
            }} enquiries={enquiries} goTab={setTab} />
          )}
          {tab === "editor" && inst && (
            <InstituteEditor key={inst.id + inst.name} inst={inst} category={category} token={token}
              accent={accent} meta={meta} onSaved={() => saved(hi ? "वेबसाइट अपडेट हो गई।" : "Website updated.")} onError={setNotice} />
          )}
          {tab === "courses" && (
            <EntityEditor
              title={hi ? `${catName(meta, lang)} — कोर्स` : `${catName(meta, lang)} Courses`} accent={accent}
              hint={localizeText(meta.courseExtraHint, lang)}
              items={courses.map((c) => ({ id: c.id, heading: c.title, sub: `${c.groupLabel} • ${c.fee}` }))}
              fields={[
                { key: "title", label: hi ? "कोर्स का नाम" : "Course name", required: true },
                { key: "groupLabel", label: localizeText(meta.groupLabelName, lang), options: meta.groupOptions },
                { key: "subjects", label: hi ? "विषय" : "Subjects" },
                { key: "duration", label: hi ? "अवधि" : "Duration" },
                { key: "fee", label: hi ? "शुल्क" : "Fees" },
                { key: "instalment", label: hi ? "किस्त" : "Instalment" },
                { key: "mode", label: hi ? "तरीका" : "Mode", options: ["Offline", "Online", "Hybrid", "Lab practical", "Offline + Online"].map((o) => localizeText(o, lang)) },
                { key: "description", label: hi ? "विवरण" : "Description", textarea: true },
                { key: "highlights", label: hi ? "खास बातें (कॉमा से अलग करें)" : "Highlights (comma separated)" },
              ]}
              blank={{ title: "", groupLabel: localizeText(meta.groupOptions[0] ?? "", lang), subjects: "", duration: "", fee: "", instalment: "", mode: localizeText("Offline", lang), description: "", highlights: "" }}
              valuesOf={(id) => { const c = courses.find((x) => x.id === id); return c ? { title: c.title, groupLabel: c.groupLabel, subjects: c.subjects, duration: c.duration, fee: c.fee, instalment: c.instalment, mode: c.mode, description: c.description, highlights: c.highlights } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveCourse({ category, token, id, title: v.title ?? "", groupLabel: v.groupLabel ?? "", subjects: v.subjects ?? "", duration: v.duration ?? "", fee: v.fee ?? "", instalment: v.instalment ?? "", mode: v.mode ?? "", description: v.description ?? "", highlights: v.highlights ?? "" }); saved(hi ? "कोर्स सेव हो गया।" : "Course saved."); }}
              onDelete={async (id) => { await api.ownerDeleteCourse({ category, token, id }); saved(hi ? "कोर्स हटा दिया गया।" : "Course deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "faculty" && (
            <EntityEditor
              title={hi ? "शिक्षक (फोटो + परिचय वीडियो)" : "Faculty (Photo + Intro Video)"} accent={accent}
              hint={hi ? "फोटो चुनें, परिचय लिखें — वही वीडियो में चलेगा।" : "Choose a photo and write the intro — it plays in the video."}
              items={faculty.map((f) => ({ id: f.id, heading: f.name, sub: f.subject, image: IMAGES[f.photoKey] }))}
              fields={[
                { key: "name", label: hi ? "शिक्षक का नाम" : "Faculty name", required: true },
                { key: "subject", label: hi ? "विषय / पद" : "Subject / Role" },
                { key: "qualification", label: hi ? "योग्यता" : "Qualification" },
                { key: "experience", label: hi ? "अनुभव" : "Experience" },
                { key: "photoKey", label: hi ? "फोटो चुनें" : "Choose photo", imageOptions: FACULTY_PHOTO_KEYS },
                { key: "introScript", label: hi ? "परिचय वीडियो का पाठ" : "Intro video script", textarea: true },
              ]}
              blank={{ name: "", subject: "", qualification: "", experience: "", photoKey: FACULTY_PHOTO_KEYS[0] ?? "", introScript: "" }}
              valuesOf={(id) => { const f = faculty.find((x) => x.id === id); return f ? { name: f.name, subject: f.subject, qualification: f.qualification, experience: f.experience, photoKey: f.photoKey, introScript: f.introScript } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveFaculty({ category, token, id, name: v.name ?? "", subject: v.subject ?? "", qualification: v.qualification ?? "", experience: v.experience ?? "", photoKey: v.photoKey ?? "", introScript: v.introScript ?? "" }); saved(hi ? "शिक्षक सेव हो गया।" : "Faculty saved."); }}
              onDelete={async (id) => { await api.ownerDeleteFaculty({ category, token, id }); saved(hi ? "शिक्षक हटा दिया गया।" : "Faculty deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "batches" && (
            <EntityEditor
              title={hi ? "बैच व समय-सारणी" : "Batches & Timetable"} accent={accent} hint={hi ? "नया बैच तुरंत समय-सारणी में दिखेगा।" : "New batches appear in the timetable instantly."}
              items={batches.map((b) => ({ id: b.id, heading: b.name, sub: `${b.timing} • ${b.days}` }))}
              fields={[
                { key: "name", label: hi ? "बैच का नाम" : "Batch name", required: true },
                { key: "courseTitle", label: hi ? "कोर्स" : "Course", options: courses.map((c) => c.title) },
                { key: "timing", label: hi ? "समय" : "Timing" },
                { key: "days", label: hi ? "दिन" : "Days" },
                { key: "mode", label: hi ? "तरीका" : "Mode", options: ["Offline", "Online", "Hybrid", "Lab"].map((o) => localizeText(o, lang)) },
                { key: "note", label: hi ? "टिप्पणी" : "Note" },
              ]}
              blank={{ name: "", courseTitle: courses[0]?.title ?? "", timing: "", days: "", mode: localizeText("Offline", lang), note: "" }}
              valuesOf={(id) => { const b = batches.find((x) => x.id === id); return b ? { name: b.name, courseTitle: b.courseTitle, timing: b.timing, days: b.days, mode: b.mode, note: b.note } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveBatch({ category, token, id, name: v.name ?? "", courseTitle: v.courseTitle ?? "", timing: v.timing ?? "", days: v.days ?? "", mode: v.mode ?? "", note: v.note ?? "" }); saved(hi ? "बैच सेव हो गया।" : "Batch saved."); }}
              onDelete={async (id) => { await api.ownerDeleteBatch({ category, token, id }); saved(hi ? "बैच हटा दिया गया।" : "Batch deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "results" && (
            <EntityEditor
              title={hi ? "परिणाम" : "Results"} accent={accent}
              hint={hi ? "केवल सत्यापित परिणाम लिखें।" : "Write only verified results."}
              items={results.map((r) => ({ id: r.id, heading: r.student, sub: r.achievement }))}
              fields={[
                { key: "student", label: hi ? "छात्र का नाम" : "Student name", required: true },
                { key: "achievement", label: hi ? "उपलब्धि" : "Achievement" },
                { key: "exam", label: hi ? "परीक्षा / बोर्ड" : "Exam / Board" },
                { key: "yearLabel", label: hi ? "वर्ष" : "Year" },
              ]}
              blank={{ student: "", achievement: "", exam: "", yearLabel: "" }}
              valuesOf={(id) => { const r = results.find((x) => x.id === id); return r ? { student: r.student, achievement: r.achievement, exam: r.exam, yearLabel: r.yearLabel } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveResult({ category, token, id, student: v.student ?? "", achievement: v.achievement ?? "", exam: v.exam ?? "", yearLabel: v.yearLabel ?? "" }); saved(hi ? "परिणाम सेव हो गया।" : "Result saved."); }}
              onDelete={async (id) => { await api.ownerDeleteResult({ category, token, id }); saved(hi ? "परिणाम हटा दिया गया।" : "Result deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "notices" && (
            <EntityEditor
              title={hi ? "सूचनाएँ" : "Notices"} accent={accent} hint={hi ? "इस श्रेणी की सूचनाएँ।" : "Notices for this category."}
              items={notices.map((n) => ({ id: n.id, heading: n.title, sub: n.kind }))}
              fields={[
                { key: "title", label: hi ? "सूचना शीर्षक" : "Notice title", required: true },
                { key: "kind", label: hi ? "प्रकार" : "Type", options: meta.noticeKinds },
                { key: "dateLabel", label: hi ? "तारीख़" : "Date" },
                { key: "body", label: hi ? "विवरण" : "Detail", textarea: true },
              ]}
              blank={{ title: "", kind: localizeText(meta.noticeKinds[0] ?? "Notice", lang), dateLabel: "", body: "" }}
              valuesOf={(id) => { const n = notices.find((x) => x.id === id); return n ? { title: n.title, kind: n.kind, dateLabel: n.dateLabel, body: n.body } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveNotice({ category, token, id, title: v.title ?? "", kind: v.kind ?? "", dateLabel: v.dateLabel ?? "", body: v.body ?? "" }); saved(hi ? "सूचना सेव हो गई।" : "Notice saved."); }}
              onDelete={async (id) => { await api.ownerDeleteNotice({ category, token, id }); saved(hi ? "सूचना हटा दी गई।" : "Notice deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "materials" && (
            <EntityEditor
              title={hi ? "अध्ययन सामग्री" : "Study Material"} accent={accent} hint={hi ? "इस श्रेणी की सामग्री।" : "Material for this category."}
              items={materials.map((m) => ({ id: m.id, heading: m.title, sub: m.kind }))}
              fields={[
                { key: "title", label: hi ? "सामग्री शीर्षक" : "Material title", required: true },
                { key: "kind", label: hi ? "प्रकार" : "Type", options: meta.materialKinds },
                { key: "detail", label: hi ? "विवरण" : "Detail", textarea: true },
              ]}
              blank={{ title: "", kind: localizeText(meta.materialKinds[0] ?? "", lang), detail: "" }}
              valuesOf={(id) => { const m = materials.find((x) => x.id === id); return m ? { title: m.title, kind: m.kind, detail: m.detail } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveMaterial({ category, token, id, title: v.title ?? "", kind: v.kind ?? "", detail: v.detail ?? "" }); saved(hi ? "सामग्री सेव हो गई।" : "Material saved."); }}
              onDelete={async (id) => { await api.ownerDeleteMaterial({ category, token, id }); saved(hi ? "सामग्री हटा दी गई।" : "Material deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "gallery" && (
            <EntityEditor
              title={hi ? "गैलरी" : "Gallery"} accent={accent} hint={hi ? "तस्वीर चुनें, शीर्षक लिखें।" : "Choose a photo, write a caption."}
              items={gallery.map((g) => ({ id: g.id, heading: g.caption, sub: hi ? "तस्वीर" : "Photo", image: IMAGES[g.imageKey] }))}
              fields={[
                { key: "imageKey", label: hi ? "तस्वीर चुनें" : "Choose photo", imageOptions: IMAGE_KEYS },
                { key: "caption", label: hi ? "शीर्षक" : "Caption" },
              ]}
              blank={{ imageKey: IMAGE_KEYS[0] ?? "", caption: "" }}
              valuesOf={(id) => { const g = gallery.find((x) => x.id === id); return g ? { imageKey: g.imageKey, caption: g.caption } : {}; }}
              onSave={async (id, v) => { await api.ownerSaveGallery({ category, token, id, imageKey: v.imageKey ?? "", caption: v.caption ?? "" }); saved(hi ? "गैलरी अपडेट हो गई।" : "Gallery updated."); }}
              onDelete={async (id) => { await api.ownerDeleteGallery({ category, token, id }); saved(hi ? "तस्वीर हटा दी गई।" : "Photo deleted."); }}
              onError={setNotice}
            />
          )}
          {tab === "crm" && (
            <CrmTab category={category} token={token} accent={accent} enquiries={enquiries}
              courses={courses.map((c) => c.title)} loading={crm.isPending}
              onSaved={() => saved(hi ? "CRM अपडेट हो गया।" : "CRM updated.")} onError={setNotice} />
          )}
          {tab === "demos" && (
            <DemosTab category={category} token={token} accent={accent} demos={demos}
              loading={crm.isPending} onSaved={() => saved(hi ? "डेमो बुकिंग अपडेट हो गई।" : "Demo booking updated.")} onError={setNotice} />
          )}
          {tab === "source" && (
            <SourceTab category={category} accent={accent} enquiries={enquiries} demos={demos} />
          )}
          {tab === "settings" && (
            <SettingsTab category={category} token={token} accent={accent}
              onSaved={saved} onError={setNotice} onLock={() => logout.mutate()} />
          )}
        </div>
      </div>
    </div>
  );
}

function Overview({ accent, counts, enquiries, goTab }: {
  accent: string;
  counts: Record<string, number>;
  enquiries: { courseTitle: string; status: string; source: string }[];
  goTab: (t: Tab) => void;
}) {
  const hi = useLang() === "hi";
  const cards: { label: string; value: number; tab: Tab }[] = [
    { label: hi ? "कोर्स" : "Courses", value: counts.courses ?? 0, tab: "courses" },
    { label: hi ? "शिक्षक" : "Faculty", value: counts.faculty ?? 0, tab: "faculty" },
    { label: hi ? "बैच" : "Batches", value: counts.batches ?? 0, tab: "batches" },
    { label: hi ? "कुल पूछताछ" : "Total Enquiries", value: counts.enquiries ?? 0, tab: "crm" },
    { label: hi ? "नई पूछताछ" : "New Enquiries", value: counts.newEnq ?? 0, tab: "crm" },
    { label: hi ? "डेमो बुकिंग" : "Demo Bookings", value: counts.demos ?? 0, tab: "demos" },
    { label: hi ? "प्रवेश हुए" : "Admitted", value: counts.admitted ?? 0, tab: "crm" },
    { label: hi ? "फॉलो-अप बाकी" : "Follow-up Pending", value: counts.followUp ?? 0, tab: "crm" },
  ];
  const byCourse = useMemo(() => {
    const map = new Map<string, number>();
    enquiries.forEach((e) => {
      const key = e.courseTitle ? localizeText(e.courseTitle, hi ? "hi" : "en") : (hi ? "(कोर्स नहीं चुना)" : "(no course)");
      map.set(key, (map.get(key) ?? 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]);
  }, [enquiries, hi]);
  const conversion = enquiries.length ? Math.round(((counts.admitted ?? 0) / enquiries.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((c) => (
          <button key={c.label} type="button" onClick={() => goTab(c.tab)}
            className="card-lift rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-4 text-left">
            <p className="font-display text-3xl font-bold" style={{ color: accent }}>{c.value}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">{c.label}</p>
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
          <h3 className="font-display text-xl font-bold">{hi ? "प्रवेश प्रक्रिया" : "Admission Pipeline"}</h3>
          <ul className="mt-3 space-y-2">
            {CRM_STATUSES.map((s) => {
              const n = enquiries.filter((e) => e.status === s).length;
              const pct = enquiries.length ? (n / enquiries.length) * 100 : 0;
              return (
                <li key={s}>
                  <div className="flex justify-between text-sm"><span>{localizeText(s, hi ? "hi" : "en")}</span><strong>{n}</strong></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: accent }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-base">{hi ? "प्रवेश दर" : "Conversion rate"}: <strong style={{ color: accent }}>{conversion}%</strong></p>
        </section>
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
          <h3 className="font-display text-xl font-bold">{hi ? "कोर्स अनुसार पूछताछ" : "Course-wise Enquiries"}</h3>
          {byCourse.length === 0
            ? <p className="mt-3 text-base text-[var(--dim)]">{hi ? "अभी कोई पूछताछ नहीं आई है।" : "No enquiries yet."}</p>
            : (
              <ul className="mt-3 space-y-2">
                {byCourse.map(([course, n]) => (
                  <li key={course} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">{course}</span>
                    <span className="rounded-full px-2.5 py-0.5 font-bold text-white" style={{ background: accent }}>{n}</span>
                  </li>
                ))}
              </ul>
            )}
        </section>
      </div>
    </div>
  );
}

function InstituteEditor({ inst, category, token, accent, meta, onSaved, onError }: {
  inst: Site["institutes"][number]; category: CategorySlug; token: string; accent: string;
  meta: ReturnType<typeof catMeta>; onSaved: () => void; onError: (m: string) => void;
}) {
  const hi = useLang() === "hi";
  const [v, setV] = useState({
    name: inst.name, tagline: inst.tagline, about: inst.about, bannerText: inst.bannerText,
    thought: inst.thought, logoText: inst.logoText, accent: inst.accent || meta.accent,
    phone: inst.phone, address: inst.address, timings: inst.timings,
    heroTitle: inst.heroTitle, facilities: inst.facilities || localizeText(meta.facilitiesDefault, hi ? "hi" : "en"),
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.ownerSaveInstitute({ category, token, ...v });
      onSaved();
    } catch (err) {
      onError(err instanceof Error ? localizeError(err.message, hi ? "hi" : "en") : (hi ? "सेव नहीं हुआ।" : "Save failed."));
    } finally { setBusy(false); }
  };

  const F = ({ label, k, area = false }: { label: string; k: keyof typeof v; area?: boolean }) => (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {area
        ? <textarea className="field" rows={3} value={v[k]} onChange={set(k)} aria-label={label} />
        : <input className="field" value={v[k]} onChange={set(k)} aria-label={label} />}
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
      <h3 className="font-display text-2xl font-bold">{hi ? "संपादक" : "Editor"} — {catName(meta, hi ? "hi" : "en")}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label={hi ? "संस्थान का नाम" : "Institute name"} k="name" />
        <F label={hi ? "लोगो अक्षर (1–2)" : "Logo letters (1–2)"} k="logoText" />
        <label className="block">
          <span className="mb-1 block text-base font-semibold">{hi ? "थीम रंग" : "Theme colour"}</span>
          <span className="flex items-center gap-3">
            <input type="color" aria-label={hi ? "थीम रंग चुनें" : "Choose theme colour"} value={v.accent}
              onChange={set("accent")} className="h-11 w-16 cursor-pointer rounded-xl border border-[var(--border)] bg-transparent" />
            <span className="text-sm text-[var(--dim)]">{v.accent}</span>
            <span className="font-display flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold text-white" style={{ background: v.accent }}>
              {v.logoText || "E"}
            </span>
          </span>
        </label>
        <F label={hi ? "बैनर पाठ" : "Banner text"} k="bannerText" />
        <F label={hi ? "मुख्य शीर्षक" : "Hero title"} k="heroTitle" />
        <F label={hi ? "टैगलाइन" : "Tagline"} k="tagline" />
      </div>
      <F label={hi ? "आज का विचार" : "Thought of the day"} k="thought" area />
      <F label={hi ? "हमारे बारे में" : "About"} k="about" area />
      <F label={hi ? "सुविधाएँ (कॉमा से अलग करें)" : "Facilities (comma separated)"} k="facilities" area />
      <div className="grid gap-4 sm:grid-cols-3">
        <F label={hi ? "फ़ोन / WhatsApp" : "Phone / WhatsApp"} k="phone" />
        <F label={hi ? "पता" : "Address"} k="address" />
        <F label={hi ? "समय" : "Timings"} k="timings" />
      </div>
      <button type="submit" disabled={busy}
        className="flex items-center gap-2 rounded-xl px-5 py-3 font-bold text-white transition hover:brightness-110 disabled:opacity-50"
        style={{ background: accent }}>
        <Save size={18} /> {busy ? (hi ? "सेव हो रहा है…" : "Saving…") : (hi ? "वेबसाइट अपडेट करें" : "Update Website")}
      </button>
    </form>
  );
}

interface FieldDef {
  key: string; label: string; required?: boolean; textarea?: boolean;
  options?: string[]; imageOptions?: string[];
}

function EntityEditor({ title, hint, accent, items, fields, blank, valuesOf, onSave, onDelete, onError }: {
  title: string; hint: string; accent: string;
  items: { id: number; heading: string; sub: string; image?: string }[];
  fields: FieldDef[];
  blank: Record<string, string>;
  valuesOf: (id: number) => Record<string, string | undefined>;
  onSave: (id: number | null, v: Record<string, string>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onError: (m: string) => void;
}) {
  const hi = useLang() === "hi";
  const [editingId, setEditingId] = useState<number | null | "new">(null);
  const [v, setV] = useState<Record<string, string>>(blank);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const startNew = () => { setV(blank); setEditingId("new"); };
  const startEdit = (id: number) => { const vals = valuesOf(id); const merged: Record<string, string> = { ...blank }; Object.entries(vals).forEach(([k, val]) => { if (val !== undefined) merged[k] = val; }); setV(merged); setEditingId(id); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const missing = fields.find((f) => f.required && !(v[f.key] ?? "").trim());
    if (missing) { onError(hi ? `${missing.label} ज़रूर लिखें।` : `${missing.label} is required.`); return; }
    setBusy(true);
    try {
      await onSave(editingId === "new" ? null : editingId, v);
      setEditingId(null);
    } catch (err) {
      onError(err instanceof Error ? localizeError(err.message, hi ? "hi" : "en") : (hi ? "सेव नहीं हुआ।" : "Save failed."));
    } finally { setBusy(false); }
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold">{title}</h3>
          <p className="text-sm text-[var(--dim)]">{hint}</p>
        </div>
        <button type="button" onClick={startNew}
          className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white hover:brightness-110"
          style={{ background: accent }}>
          <Plus size={18} /> {hi ? "नया जोड़ें" : "Add new"}
        </button>
      </div>

      {editingId !== null && (
        <form onSubmit={submit} className="page-in mt-4 space-y-3 rounded-2xl border border-dashed p-4" style={{ borderColor: accent }}>
          <h4 className="font-display font-bold">{editingId === "new" ? (hi ? "नया जोड़ें" : "Add new") : (hi ? "बदलाव करें" : "Edit")}</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <label key={f.key} className={`block ${f.textarea || f.imageOptions ? "sm:col-span-2" : ""}`}>
                <span className="mb-1 block text-sm font-semibold">{f.label}{f.required ? " *" : ""}</span>
                {f.imageOptions ? (
                  <span className="flex flex-wrap gap-2">
                    {f.imageOptions.map((key) => (
                      <button key={key} type="button" aria-label={hi ? "तस्वीर चुनें" : "Choose photo"} aria-pressed={v[f.key] === key}
                        onClick={() => setV({ ...v, [f.key]: key })}
                        className="overflow-hidden rounded-xl border-2 transition"
                        style={{ borderColor: v[f.key] === key ? accent : "transparent" }}>
                        <img src={IMAGES[key]} alt="" className="h-16 w-16 object-cover" loading="lazy" />
                      </button>
                    ))}
                  </span>
                ) : f.options ? (
                  <span className="flex gap-2">
                    <select className="field" aria-label={f.label} value={f.options.includes(v[f.key] ?? "") ? v[f.key] : ""}
                      onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>
                      <option value="">{hi ? "— चुनें —" : "— Choose —"}</option>
                      {f.options.map((o) => { const v = localizeText(o, hi ? "hi" : "en"); return <option key={o} value={v}>{v}</option>; })}
                    </select>
                    <input className="field" aria-label={hi ? `${f.label} (अपना लिखें)` : `${f.label} (write your own)`} value={v[f.key] ?? ""}
                      onChange={(e) => setV({ ...v, [f.key]: e.target.value })} placeholder={hi ? "या अपना लिखें" : "or write your own"} />
                  </span>
                ) : f.textarea ? (
                  <textarea className="field" rows={3} aria-label={f.label} value={v[f.key] ?? ""}
                    onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
                ) : (
                  <input className="field" aria-label={f.label} value={v[f.key] ?? ""}
                    onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={busy}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 font-bold text-white hover:brightness-110 disabled:opacity-50"
              style={{ background: accent }}>
              <Save size={16} /> {busy ? (hi ? "सेव हो रहा है…" : "Saving…") : (hi ? "सेव करें" : "Save")}
            </button>
            <button type="button" onClick={() => setEditingId(null)}
              className="rounded-xl border border-[var(--border)] px-4 py-2.5 font-semibold hover:bg-white/10">
              {hi ? "रद्द करें" : "Cancel"}
            </button>
          </div>
        </form>
      )}

      <ul className="mt-4 divide-y divide-white/10">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            {item.image && <img src={item.image} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" loading="lazy" />}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{item.heading}</p>
              <p className="truncate text-sm text-[var(--dim)]">{item.sub}</p>
            </div>
            <button type="button" onClick={() => startEdit(item.id)} aria-label={hi ? `${item.heading} बदलें` : `Edit ${item.heading}`}
              className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold hover:bg-white/10">
              <Pencil size={16} /> {hi ? "बदलें" : "Edit"}
            </button>
            {confirmDelete === item.id ? (
              <button type="button" aria-label={hi ? `${item.heading} हटाना पक्का करें` : `Confirm delete ${item.heading}`}
                onClick={async () => {
                  try { await onDelete(item.id); setConfirmDelete(null); }
                  catch (err) { onError(err instanceof Error ? localizeError(err.message, hi ? "hi" : "en") : (hi ? "हटा नहीं पाए।" : "Delete failed.")); }
                }}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white">
                {hi ? "पक्का हटाएँ?" : "Delete?"}
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(item.id)} aria-label={hi ? `${item.heading} हटाएँ` : `Delete ${item.heading}`}
                className="rounded-lg border border-red-400/50 px-3 py-2 text-sm font-semibold text-red-300 hover:bg-red-900/40">
                <Trash2 size={14} />
              </button>
            )}
          </li>
        ))}
        {items.length === 0 && <li className="py-6 text-center text-base text-[var(--dim)]">{hi ? "अभी खाली है" : "Empty for now"}</li>}
      </ul>
    </section>
  );
}

type Enquiry = { id: number; name: string; phone: string; courseTitle: string; source: string; status: string; notes: string; followUp: string; createdAt: string };
type Demo = { id: number; name: string; phone: string; courseTitle: string; preferredDate: string; preferredTime: string; source: string; status: string; createdAt: string };

function CrmTab({ category, token, accent, enquiries, courses, loading, onSaved, onError }: {
  category: CategorySlug; token: string; accent: string; enquiries: Enquiry[];
  courses: string[]; loading: boolean; onSaved: () => void; onError: (m: string) => void;
}) {
  const hi = useLang() === "hi";
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [drafts, setDrafts] = useState<Record<number, { status: string; notes: string; followUp: string }>>({});

  const filtered = enquiries.filter((e) =>
    (!statusFilter || e.status === statusFilter) &&
    (!courseFilter || e.courseTitle === courseFilter) &&
    (!search || `${e.name} ${e.phone} ${e.courseTitle}`.toLowerCase().includes(search.toLowerCase())));
  const phoneCounts = useMemo(() => {
    const m = new Map<string, number>();
    enquiries.forEach((e) => m.set(e.phone, (m.get(e.phone) ?? 0) + 1));
    return m;
  }, [enquiries]);
  const today = new Date().toISOString().slice(0, 10);
  const dueFollowUps = enquiries.filter((e) => e.followUp && e.followUp <= today && e.status !== "Admitted" && e.status !== "Not Interested");

  const save = async (e: Enquiry) => {
    const d = drafts[e.id] ?? { status: e.status, notes: e.notes, followUp: e.followUp };
    try {
      await api.ownerUpdateEnquiry({ category, token, id: e.id, ...d });
      onSaved();
    } catch (err) { onError(err instanceof Error ? localizeError(err.message, hi ? "hi" : "en") : (hi ? "अपडेट नहीं हुआ।" : "Update failed.")); }
  };

  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-bold">{hi ? "पूछताछ CRM" : "Enquiry CRM"}</h3>
        <button type="button"
          onClick={() => downloadCsv(`edurise-${category}-enquiries.csv`, [
            hi ? ["नाम", "मोबाइल", "कोर्स", "स्रोत", "स्थिति", "फॉलो-अप", "नोट्स", "तारीख़"] : ["Name", "Mobile", "Course", "Source", "Status", "Follow-up", "Notes", "Date"],
            ...filtered.map((e) => [e.name, e.phone, localizeText(e.courseTitle, hi ? "hi" : "en"), localizeText(e.source, hi ? "hi" : "en"), localizeText(e.status, hi ? "hi" : "en"), e.followUp, e.notes, new Date(e.createdAt).toLocaleString(hi ? "hi-IN" : "en-IN")]),
          ])}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white hover:brightness-110" style={{ background: accent }}>
          <Download size={18} /> {hi ? "एक्सेल डाउनलोड" : "Excel Export"}
        </button>
      </div>

      {dueFollowUps.length > 0 && (
        <p className="mt-3 rounded-xl bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-200">
          {hi ? `फॉलो-अप याद दिलाना: ${dueFollowUps.length} पूछताछ का फॉलो-अप बाकी है — ` : `Follow-up reminder: ${dueFollowUps.length} enquiries due — `}{dueFollowUps.map((e) => e.name).join(", ")}
        </p>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <label className="relative block">
          <Search size={16} className="absolute left-3 top-3.5 text-[var(--dim)]" />
          <input className="field" style={{ paddingLeft: 38 }} aria-label={hi ? "पूछताछ खोजें" : "Search enquiries"} placeholder={hi ? "नाम / मोबाइल खोजें" : "Search name / mobile"}
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select className="field" aria-label={hi ? "स्थिति छाँटें" : "Status filter"} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">{hi ? "सभी स्थिति" : "All Status"}</option>
          {CRM_STATUSES.map((s) => <option key={s} value={s}>{localizeText(s, hi ? "hi" : "en")}</option>)}
        </select>
        <select className="field" aria-label={hi ? "कोर्स छाँटें" : "Course filter"} value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
          <option value="">{hi ? "सभी कोर्स" : "All Courses"}</option>
          {courses.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading && <p className="py-8 text-center text-[var(--dim)]">{hi ? "लोड हो रहा है…" : "Loading…"}</p>}
      {!loading && filtered.length === 0 && (
        <p className="py-8 text-center text-[var(--dim)]">
          {hi ? "अभी कोई पूछताछ नहीं है।" : "No enquiries yet."}
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {filtered.map((e) => {
          const d = drafts[e.id] ?? { status: e.status, notes: e.notes, followUp: e.followUp };
          const setD = (patch: Partial<typeof d>) => setDrafts({ ...drafts, [e.id]: { ...d, ...patch } });
          return (
            <li key={e.id} className="rounded-2xl border border-[var(--border)] bg-[#06122e]/50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="font-display text-lg">{e.name}</strong>
                <span className="text-sm text-[var(--dim)]">{e.phone}</span>
                {(phoneCounts.get(e.phone) ?? 0) > 1 && (
                  <span className="rounded-full bg-red-500/80 px-2 py-0.5 text-sm font-bold text-white">{hi ? "दोहरा नंबर" : "Duplicate number"}</span>
                )}
                <span className="ml-auto text-sm text-[var(--dim)]">{new Date(e.createdAt).toLocaleString(hi ? "hi-IN" : "en-IN")}</span>
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {hi ? "कोर्स" : "Course"}: <strong className="text-white">{e.courseTitle ? localizeText(e.courseTitle, hi ? "hi" : "en") : "—"}</strong> • {hi ? "स्रोत" : "Source"}: {localizeText(e.source, hi ? "hi" : "en")}
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                <select className="field" aria-label={hi ? `${e.name} की स्थिति` : `${e.name} status`} value={d.status}
                  onChange={(ev) => setD({ status: ev.target.value })}>
                  {CRM_STATUSES.map((s) => <option key={s} value={s}>{localizeText(s, hi ? "hi" : "en")}</option>)}
                </select>
                <input type="date" className="field" aria-label={hi ? `${e.name} फॉलो-अप तारीख़` : `${e.name} follow-up date`} value={d.followUp}
                  onChange={(ev) => setD({ followUp: ev.target.value })} />
                <button type="button" onClick={() => void save(e)}
                  className="rounded-xl px-4 py-2.5 text-sm font-bold text-white hover:brightness-110" style={{ background: accent }}>
                  {hi ? "अपडेट करें" : "Update"}
                </button>
              </div>
              <input className="field mt-2" aria-label={hi ? `${e.name} के नोट्स` : `${e.name} notes`} placeholder={hi ? "नोट्स लिखें…" : "Write notes…"}
                value={d.notes} onChange={(ev) => setD({ notes: ev.target.value })} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DemosTab({ category, token, accent, demos, loading, onSaved, onError }: {
  category: CategorySlug; token: string; accent: string; demos: Demo[];
  loading: boolean; onSaved: () => void; onError: (m: string) => void;
}) {
  const hi = useLang() === "hi";
  return (
    <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-bold">{hi ? "डेमो बुकिंग" : "Demo Bookings"}</h3>
        <button type="button"
          onClick={() => downloadCsv(`edurise-${category}-demo-bookings.csv`, [
            hi ? ["नाम", "मोबाइल", "कोर्स", "तारीख़", "समय", "स्रोत", "स्थिति"] : ["Name", "Mobile", "Course", "Date", "Time", "Source", "Status"],
            ...demos.map((d) => [d.name, d.phone, localizeText(d.courseTitle, hi ? "hi" : "en"), d.preferredDate, localizeText(d.preferredTime, hi ? "hi" : "en"), localizeText(d.source, hi ? "hi" : "en"), localizeText(d.status, hi ? "hi" : "en")]),
          ])}
          className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-white hover:brightness-110" style={{ background: accent }}>
          <Download size={18} /> {hi ? "एक्सेल डाउनलोड" : "Excel Export"}
        </button>
      </div>
      {loading && <p className="py-8 text-center text-[var(--dim)]">{hi ? "लोड हो रहा है…" : "Loading…"}</p>}
      {!loading && demos.length === 0 && (
        <p className="py-8 text-center text-[var(--dim)]">{hi ? "अभी कोई डेमो बुकिंग नहीं है।" : "No demo bookings yet."}</p>
      )}
      <ul className="mt-4 space-y-3">
        {demos.map((d) => (
          <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[#06122e]/50 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-bold">{d.name} <span className="text-sm font-normal text-[var(--dim)]">{d.phone}</span></p>
              <p className="text-sm text-[var(--dim)]">
                {localizeText(d.courseTitle, hi ? "hi" : "en")} • {d.preferredDate} {localizeText(d.preferredTime, hi ? "hi" : "en")} • {hi ? "स्रोत" : "Source"}: {localizeText(d.source, hi ? "hi" : "en")}
              </p>
            </div>
            <select className="field w-auto" aria-label={hi ? `${d.name} डेमो स्थिति` : `${d.name} demo status`} value={d.status}
              onChange={async (e) => {
                try {
                  await api.ownerUpdateDemo({ category, token, id: d.id, status: e.target.value });
                  onSaved();
                } catch (err) { onError(err instanceof Error ? localizeError(err.message, hi ? "hi" : "en") : (hi ? "अपडेट नहीं हुआ।" : "Update failed.")); }
              }}>
              {DEMO_STATUSES.map((s) => <option key={s} value={s}>{localizeText(s, hi ? "hi" : "en")}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SourceTab({ category, accent, enquiries, demos }: {
  category: CategorySlug; accent: string; enquiries: Enquiry[]; demos: Demo[];
}) {
  const hi = useLang() === "hi";
  const bySource = useMemo(() => {
    const m = new Map<string, number>();
    [...enquiries, ...demos].forEach((r) => m.set(r.source, (m.get(r.source) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [enquiries, demos]);
  const referral = `EDU-${category.toUpperCase().replace("-", "")}-2026`;
  const max = Math.max(1, ...bySource.map(([, n]) => n));
  return (
    <section className="premium-card rounded-3xl border border-[var(--border)] p-6">
      <h3 className="font-display flex items-center gap-3 text-2xl font-extrabold">
        <Icon3D icon={Target} accent={accent} size={52} /> {hi ? "स्रोत रिपोर्ट" : "Source Report"}
      </h3>
            {bySource.length === 0
        ? <p className="mt-4 text-lg text-[var(--dim)]">{hi ? "अभी कोई रिकॉर्ड नहीं है।" : "No records yet."}</p>
        : (
          <ul className="mt-5 space-y-3">
            {bySource.map(([source, n]) => (
              <li key={source}>
                <div className="flex justify-between gap-3 text-lg"><span>{localizeText(source, hi ? "hi" : "en")}</span><strong>{n}</strong></div>
                <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(n / max) * 100}%`, background: accent }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      <p className="mt-5 text-lg">{hi ? "रेफ़रल कोड:" : "Referral Code:"} <strong className="rounded-lg bg-black/40 px-3 py-1 font-mono">{referral}</strong></p>
    </section>
  );
}

function SettingsTab({ category, accent, onLock }: {
  category: CategorySlug; token: string; accent: string;
  onSaved: (m: string) => void; onError: (m: string) => void; onLock: () => void;
}) {
  const hi = useLang() === "hi";
  return (
    <section className="max-w-xl space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
      <h3 className="font-display text-xl font-bold">{hi ? "सेटिंग्स" : "Settings"} — {catName(catMeta(category), hi ? "hi" : "en")}</h3>
      <div className="rounded-2xl border border-dashed px-4 py-3" style={{ borderColor: accent }}>
        <p className="flex items-center gap-2 text-base font-bold">
          <Lock size={18} style={{ color: accent }} />
          {hi ? "डेमो पिन: 1234" : "Demo PIN: 1234"}
        </p>
        <p className="mt-1 text-sm text-[var(--dim)]">
          {hi
            ? "यह डेमो है — चारों पैनल इसी पिन से खुलते हैं। अंतिम संस्करण में हर श्रेणी का असली पासवर्ड लगेगा।"
            : "This is a demo — all four panels open with this PIN. In the final version each category will have its own real password."}
        </p>
      </div>
      <button type="button" onClick={onLock}
        className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-500">
        <Lock size={16} /> {hi ? "पैनल बंद करें" : "Close Panel / Logout"}
      </button>
    </section>
  );
}
