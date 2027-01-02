import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sparkles, Target, Lock, Menu, X, Send, Bot, CalendarCheck, ClipboardList,
  MapPin, Phone, Clock, Trophy, Megaphone, BookOpen, IndianRupee,
  ArrowRight, CheckCircle2, Users, BarChart3, ChevronRight,
  ChevronLeft, Quote, Mic, MicOff, Volume2, VolumeX, Home as HomeIcon,
  LayoutGrid, GraduationCap, FolderOpen, Images, Eye, Play, CalendarDays,
  User, RotateCcw, Sprout, Rocket, Crown, type LucideIcon
} from "lucide-react";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api } from "./api";
import { ASSISTANT_AUDIO, CAT_THEMES, CATEGORIES, FACULTY_AUDIO, SUGGESTION_QA, catMeta, catName, catShort, IMAGES, HERO_VIDEO, SOURCES, t, type CategorySlug, type Lang } from "./data";
import { listenOnce, recognitionSupported, speakText, stopSpeech, unlockSpeech, playRecorded, stopRecorded, isRecordedPlaying, recordedFailed, onRecordedEvent } from "./voice";
import {
  Reveal, Counter, SectionTitle, CourseCard, FacultyCard, FacultyIntroPlayer,
  Chip, DemoBadge, useParallax, Icon3D, LangContext, type Site, type Faculty, type Institute,
} from "./ui";
import { BatchFinder, CAT_ICONS } from "./finder";
import { localizeSite, localizeText, localizeError } from "./i18n";
import { OwnerPanel } from "./owner";

const FIELDS = actionFields<typeof Actions>();

type View =
  | { type: "home" }
  | { type: "category"; slug: CategorySlug }
  | { type: "packages" }
  | { type: "finder" }
  | { type: "owner" };

interface FormState {
  kind: "enquiry" | "demo";
  category: CategorySlug;
  courseTitle: string;
  source: string;
}

/* हर श्रेणी का अपना अलग पेज पता — #/board, #/jee-neet, #/govt, #/skill */
function viewFromHash(): View {
  const h = window.location.hash.replace(/^#\/?/, "");
  if (h === "board" || h === "jee-neet" || h === "govt" || h === "skill") return { type: "category", slug: h };
  if (h === "packages") return { type: "packages" };
  if (h === "finder") return { type: "finder" };
  if (h === "owner") return { type: "owner" };
  return { type: "home" };
}

export function App() {
  const [lang, setLangState] = useState<Lang>(() => {
    try { return localStorage.getItem("edurise-lang") === "en" ? "en" : "hi"; } catch { return "hi"; }
  });
  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("edurise-lang", l); } catch { /* ignore */ }
    stopSpeech();
  };
  const [view, setView] = useState<View>(() => viewFromHash());
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState<FormState | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [playingFaculty, setPlayingFaculty] = useState<Faculty | null>(null);
  const L = t[lang];

  const site = useQuery({ queryKey: ["site"], queryFn: () => api.getSite({}) });
  // दोनों भाषाओं का डेटा अलग-अलग — भाषा चुनते ही तुरंत उसी भाषा में, कोई देर नहीं
  const displaySite = site.data
    ? localizeSite(site.data, lang)
    : { institutes: [], courses: [], faculty: [], batches: [], results: [], notices: [], materials: [], gallery: [] };
  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
    document.title = lang === "hi" ? "EDURISE स्मार्ट कोचिंग प्लेटफ़ॉर्म" : "EDURISE Smart Coaching Platform";
  }, [lang]);

  const go = (v: View) => {
    setView(v);
    setMenuOpen(false);
    const path = v.type === "home" ? "" : v.type === "category" ? v.slug : v.type;
    const target = path ? `#/${path}` : "#/";
    if (window.location.hash !== target) window.location.hash = target;
  };
  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  // हर पेज ऊपर से खुले — scroll container window भी हो सकता है और shell का inner div भी
  useEffect(() => {
    const reset = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      document.querySelectorAll(".hatch-space-root, [data-generated-space-root]").forEach((el) => {
        (el as HTMLElement).scrollTop = 0;
      });
    };
    reset();
    const raf = requestAnimationFrame(reset);
    return () => cancelAnimationFrame(raf);
  }, [view]);
  const openCategory = (slug: CategorySlug) => go({ type: "category", slug });
  /* AI सहायक: नमस्ते की आवाज़ खोलने वाले tap के अंदर ही शुरू — फ़ोन autoplay
   * रोकता है, इसलिए dialog खुलने के बाद play करने से आवाज़ नहीं आती थी। */
  const openAssistant = () => {
    unlockSpeech();
    playRecorded(lang === "hi" ? ASSISTANT_AUDIO.hi : ASSISTANT_AUDIO.en);
    setAssistantOpen(true);
  };
  /* शिक्षक परिचय: recorded आवाज़ भी tap के अंदर ही शुरू */
  const openFaculty = (f: Faculty) => {
    unlockSpeech();
    const rec = FACULTY_AUDIO[f.photoKey];
    if (rec && f.introScript.trim() === (lang === "hi" ? rec.scriptHi : rec.scriptEn)) {
      playRecorded(lang === "hi" ? rec.hi : rec.en);
    }
    setPlayingFaculty(f);
  };
  const openForm = (kind: "enquiry" | "demo", category: CategorySlug, courseTitle = "", source = "Website") =>
    setForm({ kind, category, courseTitle, source });

  return (
    <LangContext.Provider value={lang}>
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[#06122e]/90 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-3 py-2 sm:gap-2 sm:px-4">
          <button type="button" onClick={() => go({ type: "home" })} aria-label={lang === "hi" ? "EDURISE होम" : "EDURISE Home"}
            className="flex items-center gap-2.5 text-left">
            <span className="icon-3d font-display shrink-0 text-lg font-extrabold sm:text-xl" style={{ width: 32, height: 32, ["--icon-bg" as string]: "#1746b8" }}>E</span>
            <span className="hidden leading-tight min-[480px]:block">
              <span className="font-display block whitespace-nowrap text-lg font-extrabold tracking-wide">EDU<span className="gold-text">RISE</span></span>
                          </span>
          </button>
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label={lang === "hi" ? "मुख्य नेविगेशन" : "Main navigation"}>
            <NavBtn icon={HomeIcon} active={view.type === "home"} onClick={() => go({ type: "home" })}>{L.home}</NavBtn>
            {CATEGORIES.map((c) => (
              <NavBtn key={c.slug} icon={CAT_ICONS[c.slug]} active={view.type === "category" && view.slug === c.slug}
                onClick={() => openCategory(c.slug)}>
                {lang === "hi"
                  ? (c.slug === "board" ? "बोर्ड" : c.slug === "jee-neet" ? "JEE–NEET" : c.slug === "govt" ? "सरकारी नौकरी" : "कौशल")
                  : (c.slug === "board" ? "Board" : c.slug === "jee-neet" ? "JEE–NEET" : c.slug === "govt" ? "Govt Job" : "Skill")}
              </NavBtn>
            ))}
            <NavBtn icon={IndianRupee} active={view.type === "packages"} onClick={() => go({ type: "packages" })}>{L.packages}</NavBtn>
            <NavBtn icon={Target} active={view.type === "finder"} onClick={() => go({ type: "finder" })}>{L.finder}</NavBtn>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-3">
            <div className="flex overflow-hidden rounded-full border border-[var(--border)]" role="group" aria-label={lang === "hi" ? "भाषा चुनें" : "Choose language"}>
              <button type="button" onClick={() => setLang("hi")} aria-pressed={lang === "hi"}
                className={`flex h-8 items-center whitespace-nowrap px-2 text-sm font-bold sm:px-3 sm:text-base ${lang === "hi" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)] hover:text-white"}`}>
                हिंदी
              </button>
              <button type="button" onClick={() => setLang("en")} aria-pressed={lang === "en"}
                className={`flex h-8 items-center whitespace-nowrap px-2 text-sm font-bold sm:px-3 sm:text-base ${lang === "en" ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)] hover:text-white"}`}>
                English
              </button>
            </div>
            <button type="button" onClick={() => go({ type: "owner" })} aria-label={lang === "hi" ? "एडमिन पैनल खोलें" : "Open Admin Panel"}
              className="btn-3d flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent)] px-2.5 text-sm font-extrabold text-[var(--on-accent)] sm:px-3.5 sm:text-base">
              <Lock size={17} /> <span className="sm:hidden">{lang === "hi" ? "एडमिन" : "Admin"}</span><span className="hidden sm:inline">{lang === "hi" ? "एडमिन पैनल" : "Admin Panel"}</span>
            </button>
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={lang === "hi" ? "मेनू खोलें/बंद करें" : "Open/close menu"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] lg:hidden">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="page-in border-t border-[var(--border)] px-4 py-3 lg:hidden" aria-label={lang === "hi" ? "मोबाइल मेनू" : "Mobile menu"}>
            <div className="grid gap-1">
              <MenuBtn onClick={() => go({ type: "home" })}><HomeIcon size={19} className="mr-2.5" />{L.home}</MenuBtn>
              {CATEGORIES.map((c) => (
                <MenuBtn key={c.slug} onClick={() => openCategory(c.slug)}>
                  {(() => { const I = CAT_ICONS[c.slug]; return <I size={19} className="mr-2.5" style={{ color: c.accent }} />; })()}
                  {lang === "hi" ? (c.slug === "board" ? "बोर्ड" : c.slug === "jee-neet" ? "JEE–NEET" : c.slug === "govt" ? "सरकारी नौकरी" : "कौशल") : (c.slug === "board" ? "Board" : c.slug === "jee-neet" ? "JEE–NEET" : c.slug === "govt" ? "Govt Job" : "Skill")}
                </MenuBtn>
              ))}
              <MenuBtn onClick={() => go({ type: "packages" })}><IndianRupee size={19} className="mr-2.5" />{L.packages}</MenuBtn>
              <MenuBtn onClick={() => go({ type: "finder" })}><Target size={19} className="mr-2.5" />{L.finder}</MenuBtn>
              <MenuBtn onClick={() => go({ type: "owner" })}>
                <Lock size={19} className="mr-2.5" />{lang === "hi" ? "एडमिन" : "Admin"}
              </MenuBtn>
            </div>
          </nav>
        )}
      </header>

      <main key={JSON.stringify(view)}>
        {site.isPending && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
            <Sparkles className="floaty text-[var(--accent)]" size={40} />
            <p className="font-display text-xl font-bold">{lang === "hi" ? "लोड हो रहा है…" : "Loading…"}</p>
          </div>
        )}
        {site.isError && (
          <div className="mx-auto max-w-md px-4 py-20 text-center">
            <p className="font-display text-xl font-bold">{lang === "hi" ? "कुछ गड़बड़ हो गई" : "Something went wrong"}</p>
            <p className="mt-2 text-[var(--dim)]">{lang === "hi" ? "जानकारी लोड नहीं हो पाई।" : "Could not load information."}</p>
            <button type="button" onClick={() => void site.refetch()}
              className="mt-4 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-bold text-[var(--on-accent)]">
              {lang === "hi" ? "फिर प्रयास करें" : "Try again"}
            </button>
          </div>
        )}
        {site.data && view.type === "home" && (
          <Home site={displaySite} lang={lang} openCategory={openCategory}
            openForm={openForm} goPackages={() => go({ type: "packages" })}
            goFinder={() => go({ type: "finder" })}
            openAssistant={openAssistant} />
        )}
        {site.data && view.type === "category" && (
          <CategoryPage site={displaySite} lang={lang} slug={view.slug}
            openCategory={openCategory} openForm={openForm}
            onPlayFaculty={openFaculty} openAssistant={openAssistant} />
        )}
        {site.data && view.type === "packages" && (
          <Packages lang={lang} openForm={openForm} />
        )}
        {site.data && view.type === "finder" && (
          <BatchFinder site={displaySite} lang={lang} openForm={openForm} openCategory={openCategory} />
        )}
        {site.data && view.type === "owner" && (
          <OwnerPanel site={displaySite} lang={lang} onPreview={openCategory} />
        )}
      </main>

      <footer className="border-t border-[var(--border)] bg-[#040c22]">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl font-extrabold">EDU<span className="gold-text">RISE</span></p>
            <p className="mt-2"><DemoBadge lang={lang} /></p>
          </div>
          <nav aria-label={lang === "hi" ? "श्रेणियाँ" : "Categories"}>
            <h3 className="font-display font-bold">{L.categories}</h3>
            <ul className="mt-3 grid gap-1 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.slug}>
                  <button type="button" onClick={() => openCategory(c.slug)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[var(--dim)] hover:bg-white/5 hover:text-white">
                    {(() => { const I = CAT_ICONS[c.slug]; return <I size={16} style={{ color: c.accent }} />; })()}
                    {catName(c, lang)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={lang === "hi" ? "अन्य" : "More"}>
            <h3 className="font-display font-bold">EDURISE</h3>
            <ul className="mt-3 grid gap-1 text-sm text-[var(--dim)]">
              <li><button type="button" className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-left hover:bg-white/5 hover:text-white" onClick={() => go({ type: "packages" })}><IndianRupee size={12} /> {L.packages}</button></li>
              <li><button type="button" className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-left hover:bg-white/5 hover:text-white" onClick={() => go({ type: "finder" })}><Target size={12} /> {L.finder}</button></li>
              <li><button type="button" className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-left hover:bg-white/5 hover:text-white" onClick={openAssistant}><Bot size={12} /> {L.askAi}</button></li>
              <li>
                <button type="button" className="flex w-full items-center gap-1.5 rounded-lg px-2 py-2 text-left hover:bg-white/5 hover:text-white" onClick={() => go({ type: "owner" })}>
                  <Lock size={12} /> {L.owner}
                </button>
              </li>
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-sm text-[var(--dim)]">
          EDURISE • {lang === "hi" ? "डेमो" : "Demo"}
        </div>
      </footer>

      {/* AI Assistant floating button */}
      <button type="button" onClick={openAssistant} aria-label={L.askAi}
        className="glow-pulse fixed bottom-safe-offset-4 right-3 z-[60] flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1746b8] to-[#7c3aed] px-3 py-2.5 text-sm font-bold text-white shadow-2xl transition hover:scale-105">
        <Bot size={19} />
        <span>{lang === "hi" ? "AI सहायक" : "AI Assistant"}</span>
      </button>

      {assistantOpen && displaySite && (
        <Assistant lang={lang} onClose={() => setAssistantOpen(false)}
          openCategory={(slug) => { setAssistantOpen(false); openCategory(slug); }}
          openForm={(cat, course) => { setAssistantOpen(false); openForm("demo", cat, course, "AI Assistant"); }} />
      )}
      {form && displaySite && (
        <EnquiryForm site={displaySite} lang={lang} initial={form} onClose={() => setForm(null)} />
      )}
      {playingFaculty && (
        <FacultyIntroPlayer faculty={playingFaculty} lang={lang} onClose={() => setPlayingFaculty(null)} />
      )}
    </div>
    </LangContext.Provider>
  );
}

function NavBtn({ children, active, onClick, icon: Icon }: { children: string; active: boolean; onClick: () => void; icon?: LucideIcon }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition ${active ? "bg-white/15 text-white" : "text-[var(--dim)] hover:text-white"}`}>
      {Icon && <Icon size={16} />}{children}
    </button>
  );
}
function MenuBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick}
      className="flex items-center rounded-xl px-3 py-3 text-left font-semibold hover:bg-white/10">
      {children}
    </button>
  );
}

function Ticker({ items, accent, lang }: { items: string[]; accent: string; lang: Lang }) {
  const localized = items.map((i) => localizeText(i, lang));
  const doubled = [...localized, ...localized];
  return (
    <div className="overflow-hidden border-y py-2" style={{ borderColor: accent, background: "rgba(6,18,46,0.75)" }} aria-hidden="true">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-2 font-semibold">
            <Sparkles size={13} style={{ color: accent }} /> {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ================= HOME ================= */
function Home({ site, lang, openCategory, openForm, goPackages, goFinder, openAssistant }: {
  site: Site; lang: Lang;
  openCategory: (s: CategorySlug) => void;
  openForm: (k: "enquiry" | "demo", c: CategorySlug, course?: string, source?: string) => void;
  goPackages: () => void; goFinder: () => void; openAssistant: () => void;
}) {
  const L = t[lang];
  const parallaxRef = useParallax(0.18);
    const tickerItems = site.notices.slice(0, 6).map((n) => n.title);

  return (
    <div className="page-in">
      {/* Animated hero — कोई सफ़ेद बॉक्स नहीं, text सीधे तस्वीर पर */}
      <section className="relative flex min-h-[84svh] items-center overflow-hidden">
        <div ref={parallaxRef} className="absolute inset-0">
          <img src={IMAGES["hero-home"]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />
          <video className="hero-video" src={HERO_VIDEO} poster={IMAGES["hero-home"]}
            autoPlay muted loop playsInline preload="metadata" aria-hidden="true"
            onError={(e) => { (e.target as HTMLVideoElement).style.display = "none"; }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 via-[#06122e]/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#06122e] to-transparent" />
        <div className="relative w-[70%] max-w-[270px] px-4 py-14 sm:ml-8 sm:w-full sm:max-w-md sm:py-16 lg:ml-16">
          <Reveal>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/70 bg-black/35 px-3 py-1 text-xs font-bold text-[var(--accent)] backdrop-blur">
              <Sparkles size={13} />
              {lang === "hi" ? "स्मार्ट वेबसाइट" : "Smart Website"}
            </p>
          </Reveal>
          <Reveal delay={120}>
            <h1 className="font-display mt-4 text-3xl font-extrabold leading-[1.15] drop-shadow-[0_2px_18px_rgba(0,0,0,0.8)] sm:text-5xl">
              {lang === "hi" ? (
                <>कोचिंग वेबसाइट,<br /><span className="gold-text">छात्र लाने वाली मशीन</span></>
              ) : (
                <>Coaching website,<br /><span className="gold-text">built to bring students</span></>
              )}
            </h1>
          </Reveal>
          <Reveal delay={240}>
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { icon: LayoutGrid, label: lang === "hi" ? "4 श्रेणी पेज" : "4 Category Pages" },
                { icon: Bot, label: lang === "hi" ? "आवाज़ AI" : "Voice AI" },
                { icon: Target, label: lang === "hi" ? "बैच खोजें" : "Batch Finder" },
                { icon: Lock, label: lang === "hi" ? "एडमिन पिन 1234" : "Admin PIN 1234" },
              ].map((c) => (
                <span key={c.label} className="flex items-center gap-1.5 rounded-full border border-white/35 bg-black/45 px-2.5 py-1 text-xs font-bold text-white backdrop-blur sm:text-sm">
                  <c.icon size={13} className="text-[var(--accent)]" /> {c.label}
                </span>
              ))}
            </div>
          </Reveal>
          <Reveal delay={360}>
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:max-w-xl sm:grid-cols-2 sm:gap-3">
              <button type="button" onClick={() => openForm("demo", "board")}
                className="glow-pulse flex h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-3 text-center font-display text-sm font-bold leading-tight text-[var(--on-accent)] transition hover:scale-[1.03] sm:text-base">
                <CalendarCheck size={16} className="shrink-0" /> {L.bookDemo}
              </button>
              <button type="button" onClick={openAssistant}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/50 bg-black/35 px-3 text-center font-display text-sm font-bold leading-tight text-white backdrop-blur transition hover:bg-black/55 sm:text-base">
                <Bot size={16} className="shrink-0" /> {L.askAi}
              </button>
            </div>
          </Reveal>
          <Reveal delay={480}>
            <dl className="mt-9 grid grid-cols-2 gap-1.5 text-center sm:grid-cols-4">
              {[
                { icon: LayoutGrid, n: 4, label: lang === "hi" ? "श्रेणी" : "Categories" },
                { icon: BookOpen, n: site.courses.length, label: lang === "hi" ? "कोर्स" : "Courses" },
                { icon: GraduationCap, n: site.faculty.length, label: lang === "hi" ? "शिक्षक" : "Faculty" },
                { icon: CalendarDays, n: site.batches.length, label: lang === "hi" ? "बैच" : "Batches" },
              ].map((s) => (
                <div key={s.label} className="flex flex-col items-center justify-center gap-0.5 rounded-2xl border border-white/20 bg-black/35 px-1 py-2.5 backdrop-blur">
                  <s.icon size={14} className="text-[var(--accent)]" />
                  <dd className="font-display text-lg font-extrabold text-white sm:text-xl">
                    <Counter to={s.n} suffix="+" />
                  </dd>
                  <dt className="text-[11px] leading-tight text-[#dbe4ff] sm:text-sm">{s.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <Ticker items={tickerItems.length ? tickerItems : ["EDURISE"]} accent="#d9a521" lang={lang} />

      {/* चार श्रेणियों के प्रवेश द्वार */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <SectionTitle icon={LayoutGrid}
          title={lang === "hi" ? "श्रेणी चुनें" : "Choose Category"} />
        <div className="grid gap-5 sm:grid-cols-2">
          {CATEGORIES.map((c, i) => {
            const inst = site.institutes.find((x) => x.category === c.slug);
            const courseCount = site.courses.filter((x) => x.category === c.slug).length;
            return (
              <Reveal key={c.slug} className="h-full" variant={i % 2 ? "reveal" : "reveal-left"} delay={i * 90}>
                <article className="card-lift group relative min-h-[300px] overflow-hidden rounded-[28px] border-2"
                  style={{ borderColor: c.accent, boxShadow: `0 24px 60px -18px ${CAT_THEMES[c.slug].glow}` }}>
                  <img src={IMAGES[c.hero]} alt={catName(c, lang)}
                    className="absolute inset-0 h-full w-full object-cover transition duration-[1400ms] group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/55 to-transparent" />
                  <div className="relative flex min-h-[300px] w-[78%] max-w-[340px] flex-col justify-end p-5 pt-20">
                    <div className="mb-3 flex items-center gap-3">
                      <Icon3D icon={CAT_ICONS[c.slug]} accent={c.accent} size={48} float />
                      <span className="w-fit rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: c.accent }}>
                        {catShort(c, lang)}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">{catName(c, lang)}</h3>
                    <p className="mt-1 truncate font-semibold text-[#e8edff]">{inst?.name} <DemoBadge lang={lang} /></p>
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {[
                        { icon: BookOpen, label: `${courseCount} ${lang === "hi" ? "कोर्स" : "Courses"}` },
                        { icon: Play, label: lang === "hi" ? "शिक्षक वीडियो" : "Faculty Videos" },
                        { icon: Lock, label: lang === "hi" ? "एडमिन पैनल" : "Admin Panel" },
                      ].map((x) => (
                        <span key={x.label} className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                          <x.icon size={11} style={{ color: c.accent }} /> {x.label}
                        </span>
                      ))}
                    </div>
                    <button type="button" onClick={() => openCategory(c.slug)}
                      aria-label={lang === "hi" ? `${catName(c, lang)} का पूरा पेज देखें` : `View full ${catName(c, lang)} page`}
                      className="btn-3d mt-5 flex h-10 w-fit items-center justify-center gap-2 self-start rounded-xl px-5 font-display text-base font-bold text-white"
                      style={{ background: c.accent }}>
                      {L.viewPage} <ArrowRight size={15} />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Platform features */}
      <section className="relative overflow-hidden py-10">
        <img src={IMAGES["gallery-library"]} alt="" aria-hidden="true"
          className="kenburns absolute inset-0 h-full w-full object-cover opacity-25" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06122e] via-transparent to-[#06122e]" />
        <div className="relative mx-auto max-w-6xl px-4">
          <SectionTitle icon={Sparkles}
            title={lang === "hi" ? "प्रवेश सिस्टम" : "Admission System"} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[
              { icon: Bot, title: lang === "hi" ? "AI सहायक" : "AI Assistant", action: openAssistant, cta: lang === "hi" ? "पूछें" : "Ask" },
              { icon: Lock, title: lang === "hi" ? "एडमिन पिन 1234" : "Admin PIN 1234", action: undefined, cta: "" },
              { icon: Users, title: lang === "hi" ? "प्रवेश CRM" : "Admission CRM", action: undefined, cta: "" },
              { icon: Target, title: lang === "hi" ? "बैच खोजें" : "Batch Finder", action: goFinder, cta: lang === "hi" ? "खोजें" : "Find" },
              { icon: CalendarCheck, title: lang === "hi" ? "डेमो बुकिंग" : "Demo Booking", action: () => openForm("demo", "jee-neet"), cta: lang === "hi" ? "बुक करें" : "Book" },
              { icon: BarChart3, title: lang === "hi" ? "रिपोर्ट" : "Reports", action: undefined, cta: "" },
            ].map((f, i) => (
              <Reveal key={f.title} className="h-full" variant="reveal-zoom" delay={i * 80}>
                <article className="card-lift premium-card group flex h-full flex-col items-center rounded-3xl border border-[var(--border)] bg-[#06122e]/75 p-4 pt-7 text-center backdrop-blur">
                  <Icon3D icon={f.icon} accent={["#7c3aed", "#d9a521", "#0e9f6e", "#f59e0b", "#3b82f6", "#ec4899"][i] ?? "#1746b8"} size={44} float />
                  <h3 className="font-display mt-2.5 text-base font-extrabold leading-snug sm:text-lg">{f.title}</h3>
                  {f.action && (
                    <button type="button" onClick={f.action} aria-label={`${f.title} — ${f.cta}`}
                      className="mt-auto flex items-center gap-1 pt-3 font-bold text-[var(--accent)] hover:underline">
                      {f.cta} <ChevronRight size={16} />
                    </button>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* डेमो मूल्य — final बातचीत के बाद */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <Reveal>
          <div className="relative overflow-hidden rounded-[28px] border border-[var(--accent)]/60">
            <img src={IMAGES["gallery-coding"]} alt="" aria-hidden="true"
              className="kenburns absolute inset-0 h-full w-full object-cover opacity-40" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 via-[#06122e]/70 to-transparent" />
            <div className="relative p-6 sm:p-8">
              <h2 className="font-display max-w-xl text-2xl font-extrabold leading-tight">
                {lang === "hi" ? <>डेमो मूल्य <span className="gold-text">₹5,000</span> से शुरू</> : <>Demo Price starting <span className="gold-text">₹5,000</span></>}
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  lang === "hi" ? "स्टार्टर ₹5,000" : "Starter ₹5,000",
                  lang === "hi" ? "ग्रोथ ₹9,999" : "Growth ₹9,999",
                  lang === "hi" ? "प्रीमियम ₹14,999" : "Premium ₹14,999",
                ].map((x) => (
                  <span key={x} className="flex items-center gap-1.5 rounded-full border border-white/35 bg-black/45 px-3 py-1.5 text-sm font-bold text-white backdrop-blur">
                    <IndianRupee size={12} className="text-[var(--accent)]" /> {x}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-sm text-[#dbe4ff]">
                {lang === "hi" ? "डेमो मूल्य • अंतिम मूल्य बातचीत से" : "Demo Price • Final price on discussion"}
              </p>
              <div className="mt-6 grid max-w-md grid-cols-2 gap-3">
                <button type="button" onClick={goPackages}
                  className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-3 text-center font-display text-sm font-bold leading-tight text-[var(--on-accent)] hover:brightness-110">
                  <IndianRupee size={15} /> {lang === "hi" ? "पैकेज देखें" : "See Packages"}
                </button>
                <button type="button" onClick={() => openForm("demo", "board")}
                  className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/50 bg-black/35 px-3 text-center font-display text-sm font-bold leading-tight text-white backdrop-blur hover:bg-black/55">
                  <CalendarCheck size={13} /> {L.bookDemo}
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

/* ================= CATEGORY PAGE ================= */
function CategoryPage({ site, lang, slug, openCategory, openForm, onPlayFaculty, openAssistant }: {
  site: Site; lang: Lang; slug: CategorySlug;
  openCategory: (s: CategorySlug) => void;
  openForm: (k: "enquiry" | "demo", c: CategorySlug, course?: string, source?: string) => void;
  onPlayFaculty: (f: Faculty) => void; openAssistant: () => void;
}) {
  const L = t[lang];
  const meta = catMeta(slug);
  const inst = site.institutes.find((i) => i.category === slug) as Institute;
  const accent = inst?.accent || meta.accent;
  const courses = site.courses.filter((c) => c.category === slug);
  const faculty = site.faculty.filter((f) => f.category === slug);
  const batches = site.batches.filter((b) => b.category === slug);
  const results = site.results.filter((r) => r.category === slug);
  const notices = site.notices.filter((n) => n.category === slug);
  const materials = site.materials.filter((m) => m.category === slug);
  const gallery = site.gallery.filter((g) => g.category === slug);
  const facilities = (inst?.facilities || localizeText(meta.facilitiesDefault, lang)).split(",").map((s) => s.trim()).filter(Boolean);
  const parallaxRef = useParallax(0.22);

  // इस श्रेणी की अपनी slide — hero + gallery तस्वीरें, motion के साथ बदलती हुई
  const slideKeys = [...new Set([meta.hero, ...gallery.map((g) => g.imageKey), ...meta.focusAreas.map((f) => f.image)])].slice(0, 4);
  const [slide, setSlide] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);
  useEffect(() => {
    if (slidePaused || slideKeys.length < 2) return;
    const timer = setInterval(() => setSlide((s) => (s + 1) % slideKeys.length), 4500);
    return () => clearInterval(timer);
  }, [slidePaused, slideKeys.length]);
  const captions = lang === "hi" ? meta.slideCaptions : meta.slideCaptionsEn;
  const slideCaption = captions[slide % captions.length] ?? catName(meta, lang);

  // Material filter — श्रेणी के अपने material प्रकार
  const materialKinds = [...new Set(materials.map((m) => m.kind).filter(Boolean))];
  const [materialKind, setMaterialKind] = useState("");
  const shownMaterials = materialKind ? materials.filter((m) => m.kind === materialKind) : materials;

  const theme = CAT_THEMES[slug];
  const jumpTo = (id: string) => {
    document.getElementById(`${slug}-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="page-in cat-theme" style={{
      ["--bg" as string]: theme.bg, ["--bg2" as string]: theme.bg2,
      ["--surface" as string]: theme.surface, ["--border" as string]: theme.border,
      background: `radial-gradient(1100px 520px at 85% -5%, ${theme.glow}, transparent 60%), radial-gradient(900px 480px at -10% 30%, ${theme.glow}, transparent 55%), linear-gradient(180deg, ${theme.bg}, ${theme.bg2} 70%)`,
    }}>
      {/* Category hero — असली माहौल, text सीधे तस्वीर पर */}
      <section className="cat-open relative flex min-h-[84svh] items-center overflow-hidden"
        onMouseEnter={() => setSlidePaused(true)} onMouseLeave={() => setSlidePaused(false)}>
        <div ref={parallaxRef} className="absolute inset-0">
          {slideKeys.map((key, i) => (
            <img key={key} src={IMAGES[key]} alt={i === slide ? slideCaption : ""} aria-hidden={i !== slide}
              className={`slide-img absolute inset-0 h-full w-full object-cover ${i === slide ? "is-active" : ""}`} />
          ))}
        </div>
        <div className="absolute inset-0" style={{ background: `linear-gradient(to right, ${theme.bg}f5 0%, rgba(0,0,0,0.55) 42%, transparent 75%)` }} />
        <div className="relative w-[80%] max-w-[320px] px-4 py-12 sm:ml-8 sm:w-full sm:max-w-lg sm:py-14 lg:ml-16">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full px-3 py-1 text-xs font-bold text-white sm:text-sm" style={{ background: accent }}>
                {catName(meta, lang)}
              </span>
              <DemoBadge lang={lang} />
              <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur sm:text-sm">
                {inst?.bannerText}
              </span>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-5 flex items-start gap-4">
              <span className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl font-extrabold text-white shadow-2xl sm:h-14 sm:w-14"
                style={{ background: accent }}>
                {inst?.logoText || "E"}
              </span>
              <div>
                <h1 className="font-display text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.85)] sm:text-5xl">
                  {inst?.heroTitle || inst?.name}
                </h1>
                <p className="mt-2 text-lg font-semibold text-[#e8edff] drop-shadow-[0_1px_10px_rgba(0,0,0,0.9)]">
                  {inst?.heroTitle ? `${inst?.name} • ` : ""}{inst?.tagline}
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <p className="thought-float mt-6 flex items-start gap-2.5 rounded-2xl border-l-4 bg-black/60 px-4 py-3 text-sm italic leading-relaxed text-[#fff3d6] backdrop-blur"
              style={{ borderColor: accent }}>
              <Quote size={15} className="mt-0.5 shrink-0" style={{ color: accent }} />
              <span className="line-clamp-2">{inst?.thought}</span>
            </p>
          </Reveal>
          <Reveal delay={360}>
            <div className="mt-10 grid grid-cols-3 gap-2.5">
              <button type="button" onClick={() => openForm("demo", slug)}
                className="glow-pulse flex h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 text-center font-display text-sm font-bold leading-tight text-white transition hover:scale-[1.03] sm:h-12 sm:flex-row sm:gap-2 sm:text-lg"
                style={{ background: accent }}>
                <CalendarCheck size={16} className="shrink-0" /> {L.bookDemo}
              </button>
              <button type="button" onClick={() => openForm("enquiry", slug)}
                className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-white/50 bg-black/35 px-2 text-center font-display text-sm font-bold leading-tight text-white backdrop-blur hover:bg-black/55 sm:h-12 sm:flex-row sm:gap-2 sm:text-lg">
                <ClipboardList size={16} className="shrink-0" /> {L.enquire}
              </button>
              <button type="button" onClick={openAssistant}
                className="flex h-14 flex-col items-center justify-center gap-1 rounded-2xl border border-white/50 bg-black/35 px-2 text-center font-display text-sm font-bold leading-tight text-white backdrop-blur hover:bg-black/55 sm:h-12 sm:flex-row sm:gap-2 sm:text-lg">
                <Bot size={16} className="shrink-0" /> {L.askAi}
              </button>
            </div>
          </Reveal>
          {/* Slide caption + controls */}
          <div className="mt-10 flex items-center justify-between gap-3">
            <p key={slide} className="slide-caption rounded-full bg-black/45 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">
              {slideCaption}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={lang === "hi" ? "पिछली स्लाइड" : "Previous slide"}
                onClick={() => setSlide((slide - 1 + slideKeys.length) % slideKeys.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur hover:bg-black/60">
                <ChevronLeft size={15} />
              </button>
              {slideKeys.map((key, i) => (
                <button key={key} type="button" aria-label={`${lang === "hi" ? "स्लाइड" : "Slide"} ${i + 1}`}
                  aria-pressed={i === slide} onClick={() => setSlide(i)}
                  className="rounded-full transition-all"
                  style={{ width: i === slide ? 26 : 10, height: 10, minHeight: 0, background: i === slide ? accent : "rgba(255,255,255,0.45)" }} />
              ))}
              <button type="button" aria-label={lang === "hi" ? "अगली स्लाइड" : "Next slide"}
                onClick={() => setSlide((slide + 1) % slideKeys.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur hover:bg-black/60">
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <Ticker items={meta.ticker} accent={accent} lang={lang} />

      {/* इस श्रेणी के पेज का अपना menu — जैसे अलग website हो */}
      <nav aria-label={`${catName(meta, lang)} — ${lang === "hi" ? "पेज के हिस्से" : "Page sections"}`}
        className="sticky top-[53px] z-40 border-b backdrop-blur lg:top-[57px]" style={{ borderColor: accent, background: `${theme.bg}f2` }}>
        <div className="mx-auto grid max-w-6xl grid-cols-4 items-center gap-1 px-3 py-1.5 lg:flex lg:px-4">
          <span className="mr-1 hidden items-center gap-2 font-display font-bold lg:flex">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-extrabold text-white" style={{ background: accent }}>
              {inst?.logoText || "E"}
            </span>
            {inst?.name}
          </span>
          {[
            { id: "focus", icon: Eye, label: lang === "hi" ? "झलक" : "Overview" },
            { id: "courses", icon: BookOpen, label: L.courses },
            { id: "faculty", icon: GraduationCap, label: L.faculty },
            { id: "material", icon: FolderOpen, label: L.material },
            { id: "batches", icon: CalendarDays, label: L.batches },
            { id: "results", icon: Trophy, label: L.results },
            { id: "notices", icon: Megaphone, label: L.notices },
            { id: "contact", icon: Phone, label: L.contact },
          ].map((s) => (
            <button key={s.id} type="button" onClick={() => jumpTo(s.id)}
              className="flex h-10 flex-col items-center justify-center gap-0.5 rounded-2xl border px-0.5 text-center text-[11px] font-semibold leading-none text-[var(--dim)] transition hover:text-white lg:h-9 lg:flex-row lg:gap-1.5 lg:rounded-full lg:px-3 lg:text-[12px]"
              style={{ borderColor: accent }}>
              <s.icon size={13} style={{ color: accent }} />{s.label}
            </button>
          ))}
          <button type="button" onClick={() => openForm("demo", slug)}
            className="ml-auto hidden h-8 items-center justify-center rounded-full px-4 text-[12px] font-bold text-white hover:brightness-110 lg:flex"
            style={{ background: accent }}>
            {L.bookDemo}
          </button>
        </div>
      </nav>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
        {/* श्रेणी-विशेष content hub */}
        <section id={`${slug}-focus`} className="anchor-section">
          <SectionTitle icon={Target} title={lang === "hi" ? meta.focusTitleHi : meta.focusTitleEn} accent={accent} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {meta.focusAreas.map((f, i) => (
              <Reveal key={f.title} className="h-full" variant={i % 2 ? "reveal" : "reveal-left"} delay={i * 90}>
                <article className="card-lift group relative min-h-[280px] overflow-hidden rounded-3xl border" style={{ borderColor: accent }}>
                  <img src={IMAGES[f.image]} alt={lang === "hi" ? f.title : f.titleEn} loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-[1400ms] group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/55 to-transparent" />
                  <div className="relative flex min-h-[280px] w-[82%] flex-col justify-end p-5 pt-20">
                    <Icon3D icon={[Target, BookOpen, ClipboardList, Trophy][i] ?? Target} accent={accent} size={40} float />
                    <h3 className="font-display mt-2.5 text-xl font-bold leading-snug text-white">{lang === "hi" ? f.title : f.titleEn}</h3>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* तैयारी का रास्ता — motion वाले चरण */}
          <Reveal delay={120}>
            <div className="mt-8 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/70 p-6">
              <h3 className="font-display text-xl font-bold">{lang === "hi" ? meta.pathTitleHi : meta.pathTitleEn}</h3>
              <ol className="mt-7 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
                {(lang === "hi" ? meta.pathSteps : meta.pathStepsEn).map((step, i) => (
                  <li key={step} className="relative text-center">
                    {i < 5 && (
                      <span aria-hidden="true" className="absolute left-[calc(50%+18px)] top-4 hidden h-0.5 w-[calc(100%-36px)] lg:block"
                        style={{ background: `linear-gradient(90deg, ${accent}, transparent)` }} />
                    )}
                    <span className="path-dot font-display relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold text-white"
                      style={{ background: accent, animationDelay: `${i * 0.35}s` }}>
                      {i + 1}
                    </span>
                    <p className="mt-2 text-sm font-semibold leading-snug">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </section>

        {/* About + facilities */}
        <section id={`${slug}-about`} className="anchor-section">
          <SectionTitle icon={Eye} title={L.about} accent={accent} />
          <div className="grid items-start gap-6 md:grid-cols-2">
            <Reveal variant="reveal-left">
              <p className="line-clamp-3 text-base leading-relaxed text-[#e8edff]">{inst?.about}</p>
              <div className="mt-5 space-y-2 text-base">
                <p className="flex items-center gap-2"><Phone size={14} style={{ color: accent }} /> {inst?.phone}</p>
                <p className="flex items-center gap-2"><MapPin size={14} style={{ color: accent }} /> {inst?.address}</p>
                <p className="flex items-center gap-2"><Clock size={14} style={{ color: accent }} /> {inst?.timings}</p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <h3 className="font-display mb-3 text-lg font-bold">{L.facilities}</h3>
              <div className="grid grid-cols-2 gap-2">
                {facilities.map((f) => <Chip key={f} accent={accent}>{f}</Chip>)}
              </div>
              <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[
                  { n: courses.length, label: L.courses },
                  { n: faculty.length, label: L.faculty },
                  { n: batches.length, label: L.batches },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 px-2 py-3">
                    <dd className="font-display text-2xl font-extrabold" style={{ color: accent }}><Counter to={s.n} /></dd>
                    <dt className="text-sm text-[var(--dim)]">{s.label}</dt>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* Courses */}
        <section id={`${slug}-courses`} className="anchor-section">
          <SectionTitle icon={BookOpen} title={L.courses} accent={accent}
            sub={lang === "hi" ? "डेमो शुल्क" : "Demo fees"} />
          <div className="grid gap-4 sm:grid-cols-2">
            {courses.map((c, i) => (
              <Reveal key={c.id} className="h-full" delay={i * 80}>
                <CourseCard course={c} lang={lang} accent={accent}
                  onDemo={(course) => openForm("demo", slug, course.title)}
                  onEnquire={(course) => openForm("enquiry", slug, course.title)} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Faculty */}
        <section id={`${slug}-faculty`} className="anchor-section">
          <SectionTitle icon={GraduationCap} title={L.faculty} accent={accent} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {faculty.map((f, i) => (
              <Reveal key={f.id} className="h-full" variant="reveal-zoom" delay={i * 90}>
                <FacultyCard faculty={f} lang={lang} accent={accent} onPlay={onPlayFaculty} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* Material */}
        <section id={`${slug}-material`} className="anchor-section">
          <SectionTitle icon={FolderOpen} title={lang === "hi" ? meta.materialTitleHi : meta.materialTitleEn} accent={accent} />
          {materialKinds.length > 1 && (
            <div className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label={lang === "hi" ? "सामग्री का प्रकार चुनें" : "Filter material by type"}>
              <button type="button" onClick={() => setMaterialKind("")} aria-pressed={materialKind === ""}
                className="flex h-10 items-center justify-center rounded-full px-3 text-center text-sm font-bold leading-tight transition"
                style={materialKind === "" ? { background: accent, color: "#fff" } : { border: `1px solid ${accent}`, color: "var(--dim)" }}>
                {lang === "hi" ? "सब" : "All"}
              </button>
              {materialKinds.map((k) => (
                <button key={k} type="button" onClick={() => setMaterialKind(k)} aria-pressed={materialKind === k}
                  className="flex h-10 items-center justify-center rounded-full px-3 text-center text-sm font-bold leading-tight transition"
                  style={materialKind === k ? { background: accent, color: "#fff" } : { border: `1px solid ${accent}`, color: "var(--dim)" }}>
                  {k}
                </button>
              ))}
            </div>
          )}
          {shownMaterials.length === 0 ? (
            <p className="rounded-3xl border border-dashed border-[var(--border)] p-6 text-center text-[var(--dim)]">
              {lang === "hi" ? "सामग्री जल्द आएगी" : "Material coming soon"}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-3">
              {shownMaterials.map((m, i) => (
                <Reveal key={m.id} className="h-full" delay={i * 80}>
                  <article className="card-lift flex h-full flex-col rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 pt-6">
                    <div>
                      <BookOpen size={20} style={{ color: accent }} />
                      <span className="ml-2 rounded-full px-2.5 py-0.5 text-sm font-bold text-white" style={{ background: accent }}>{m.kind}</span>
                    </div>
                    <h3 className="font-display mt-3 text-lg font-bold leading-snug">{m.title}</h3>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-[var(--dim)]">{m.detail}</p>
                    <button type="button" onClick={() => openForm("demo", slug)}
                      className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-bold transition hover:text-white"
                      style={{ borderColor: accent, color: accent }}>
                      <Play size={13} /> {lang === "hi" ? "डेमो में देखें" : "See in Demo"}
                    </button>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </section>

        {/* Batches */}
        <section id={`${slug}-batches`} className="anchor-section">
          <SectionTitle icon={CalendarDays} title={L.batches} accent={accent} />
          <div className="grid gap-4 sm:grid-cols-3">
            {batches.map((b, i) => (
              <Reveal key={b.id} className="h-full" delay={i * 80}>
                <article className="card-lift flex h-full flex-col rounded-3xl border p-5" style={{ borderColor: accent, background: "rgba(13,33,80,0.65)" }}>
                  <h3 className="font-display text-lg font-bold">{b.name}</h3>
                  <p className="mt-1 text-sm font-semibold" style={{ color: accent }}>{b.courseTitle}</p>
                  <ul className="mb-4 mt-3 space-y-1.5 text-sm text-[var(--dim)]">
                    <li className="flex gap-2"><Clock size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{b.timing}</li>
                    <li className="flex gap-2"><CalendarDays size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{b.days} • {b.mode}</li>
                    {b.note && <li className="flex gap-2"><Sparkles size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{b.note}</li>}
                  </ul>
                  <button type="button" onClick={() => openForm("demo", slug, b.courseTitle)}
                    className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold text-white hover:brightness-110"
                    style={{ background: accent }}>
                    <CalendarCheck size={13} /> {L.bookDemo}
                  </button>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Results */}
        <section id={`${slug}-results`} className="anchor-section">
          <SectionTitle icon={Trophy} title={L.results} accent={accent}
            sub={lang === "hi" ? "डेमो" : "Demo"} />
          <div className="grid gap-4 sm:grid-cols-3">
            {results.map((r, i) => (
              <Reveal key={r.id} className="h-full" variant="reveal-zoom" delay={i * 90}>
                <article className="card-lift relative flex h-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 text-center">
                  <Trophy className="floaty mx-auto mt-2" size={26} style={{ color: accent, animationDelay: `${i * 0.5}s` }} />
                  <h3 className="font-display mt-2 text-lg font-bold">{r.student}</h3>
                  <p className="mt-1 font-semibold" style={{ color: accent }}>{r.achievement}</p>
                  <p className="mt-1 text-sm text-[var(--dim)]">{r.exam} • {r.yearLabel}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Gallery */}
        <section id={`${slug}-gallery`} className="anchor-section">
          <SectionTitle icon={Images} title={L.gallery} accent={accent} />
          <div className="grid gap-4 sm:grid-cols-2">
            {gallery.map((g, i) => (
              <Reveal key={g.id} className="h-full" delay={i * 80}>
                <figure className="img-zoom group relative h-full overflow-hidden rounded-3xl border border-[var(--border)]">
                  <img src={IMAGES[g.imageKey] ?? IMAGES["hero-home"]} alt={g.caption}
                    className="aspect-[16/10] w-full object-cover object-[50%_30%]" loading="lazy" />
                  <figcaption className="absolute bottom-3 left-3 max-w-[70%] rounded-full bg-black/60 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur">
                    {g.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Notices */}
        <section id={`${slug}-notices`} className="anchor-section">
          <SectionTitle icon={Megaphone} title={L.notices} accent={accent} />
          <div className="grid gap-4 sm:grid-cols-2">
            {notices.map((n, i) => (
              <Reveal key={n.id} className="h-full" delay={i * 80}>
                <article className="card-lift flex h-full gap-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: accent }}>
                    <Megaphone size={16} />
                  </span>
                  <div>
                    <span className="rounded-full border px-2 py-0.5 text-sm font-bold" style={{ borderColor: accent }}>{n.kind}</span>
                    <h3 className="font-display mt-1.5 text-lg font-bold leading-snug">{n.title}</h3>
                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[var(--dim)]">{n.body}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Unique Batch Finder — इसी श्रेणी के अनुसार */}
        <BatchFinder site={site} lang={lang} initialCategory={slug} compact
          openForm={openForm} openCategory={openCategory} />

        {/* Contact CTA */}
        <section id={`${slug}-contact`} className="anchor-section relative overflow-hidden rounded-[28px] border" style={{ borderColor: accent }}>
          <img src={IMAGES["gallery-campus"]} alt="" aria-hidden="true"
            className="kenburns absolute inset-0 h-full w-full object-cover opacity-40" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 via-[#06122e]/70 to-transparent" />
          <div className="relative p-7 sm:p-10">
            <h2 className="font-display text-3xl font-extrabold">{L.contact}</h2>
            <div className="mt-3 space-y-1.5 text-base text-[#e8edff]">
              <p className="flex items-center gap-2"><MapPin size={13} style={{ color: accent }} /> {inst?.address}</p>
              <p className="flex items-center gap-2"><Phone size={13} style={{ color: accent }} /> {inst?.phone}</p>
              <p className="flex items-center gap-2"><Clock size={13} style={{ color: accent }} /> {inst?.timings}</p>
            </div>
            <div className="mt-7 grid max-w-md grid-cols-2 gap-3">
              <button type="button" onClick={() => openForm("demo", slug)}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl px-3 text-center font-display font-bold leading-tight text-white hover:brightness-110" style={{ background: accent }}>
                <CalendarCheck size={15} /> {L.bookDemo}
              </button>
              <button type="button" onClick={() => openForm("enquiry", slug)}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl border border-white/50 bg-black/35 px-3 text-center font-display font-bold leading-tight text-white backdrop-blur hover:bg-black/55">
                <ClipboardList size={15} /> {L.enquire}
              </button>
            </div>
          </div>
        </section>

        {/* Other categories */}
        <nav aria-label={lang === "hi" ? "अन्य श्रेणियाँ" : "Other categories"}>
          <h2 className="font-display mb-4 flex items-center gap-2 text-xl font-bold"><LayoutGrid size={16} style={{ color: accent }} />{lang === "hi" ? "अन्य श्रेणियाँ" : "Other Categories"}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {CATEGORIES.filter((c) => c.slug !== slug).map((c) => (
              <button key={c.slug} type="button" onClick={() => openCategory(c.slug)}
                className="card-lift group relative h-full min-h-[96px] overflow-hidden rounded-3xl border text-left" style={{ borderColor: c.accent }}>
                <img src={IMAGES[c.hero]} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-700 group-hover:scale-110" loading="lazy" />
                <span className="absolute inset-0 bg-gradient-to-r from-black/85 to-transparent" />
                <span className="relative flex items-center gap-3 p-5 pt-7">
                  {(() => { const I = CAT_ICONS[c.slug]; return <Icon3D icon={I} accent={c.accent} size={38} />; })()}
                  <span>
                    <span className="font-display block text-lg font-bold text-white">{catName(c, lang)}</span>
                    <span className="text-sm text-[#c9d5f5]">{catShort(c, lang)}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

/* ================= PACKAGES — डेमो मूल्य ================= */
function Packages({ lang, openForm }: {
  lang: Lang;
  openForm: (k: "enquiry" | "demo", c: CategorySlug, course?: string, source?: string) => void;
}) {
  const hi = lang === "hi";
  const plans = [
    {
      name: hi ? "स्टार्टर" : "Starter", price: "₹5,000", accent: "#0e9f6e", icon: Sprout,
      features: hi
        ? ["वेबसाइट", "सपोर्ट+अपडेट monthly charge", "1 श्रेणी वेबसाइट", "कोर्स • शिक्षक • बैच", "पूछताछ फ़ॉर्म", "डेमो बुकिंग", "एडमिन पिन 1234"]
        : ["Website", "Support+updates: monthly charge", "1 category website", "Courses • Faculty • Batches", "Enquiry form", "Demo booking", "Admin PIN 1234"],
    },
    {
      name: hi ? "ग्रोथ" : "Growth", price: "₹9,999", accent: "#d9a521", popular: true, icon: Rocket,
      features: hi
        ? ["वेबसाइट + AI सहायक", "स्टार्टर सब कुछ", "प्रवेश CRM", "आवाज़ AI", "बैच खोजें + डेमो पास", "रिपोर्ट + एक्सेल", "हिंदी + English"]
        : ["Website + AI Assistant", "Everything in Starter", "Admission CRM", "Voice AI", "Batch Finder + Demo Pass", "Reports + Excel", "Hindi + English"],
    },
    {
      name: hi ? "प्रीमियम" : "Premium", price: "₹14,999", accent: "#a78bfa", icon: Crown,
      features: hi
        ? ["वेबसाइट + ऐप", "Google Sheet बैकअप", "सपोर्ट + अपडेट बिल्कुल free", "ग्रोथ सब कुछ", "4 श्रेणी पेज + पैनल", "कस्टम डिज़ाइन"]
        : ["Website + App", "Google Sheet backup", "Support + updates fully free", "Everything in Growth", "4 category pages + panels", "Custom design"],
    },
  ];
  return (
    <div className="page-in mx-auto max-w-6xl px-4 py-10">
      <SectionTitle icon={IndianRupee} title={hi ? "डेमो मूल्य" : "Demo Prices"}
        sub={hi ? "अंतिम मूल्य बातचीत से" : "Final price on discussion"} />
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => (
          <Reveal key={p.name} className="h-full" variant="reveal-zoom" delay={i * 100}>
            <article className="card-lift premium-card relative flex h-full flex-col rounded-[28px] border bg-[var(--surface)]/85 p-5"
              style={{ borderColor: p.accent, boxShadow: `0 22px 50px -20px ${p.accent}88` }}>
              {p.popular && (
                <span className="absolute -top-3 left-5 rounded-full bg-[var(--accent)] px-3 py-0.5 text-sm font-extrabold text-[var(--on-accent)]">
                  {hi ? "लोकप्रिय" : "Popular"}
                </span>
              )}
              <div className="flex items-center gap-3"><Icon3D icon={p.icon} accent={p.accent} size={40} float /><h3 className="font-display text-xl font-extrabold" style={{ color: p.accent }}>{p.name}</h3></div>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                <span className="font-display text-3xl font-extrabold">{p.price}</span>
                <span className="rounded-full border px-2 py-0.5 text-xs font-bold" style={{ borderColor: p.accent, color: p.accent }}>
                  {hi ? "डेमो मूल्य" : "Demo Price"}
                </span>
              </p>
              <ul className="mb-6 mt-4 space-y-2">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-sm">
                    <CheckCircle2 size={13} className="mt-0.5 shrink-0" style={{ color: p.accent }} />{f}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => openForm("enquiry", "board", hi ? `${p.name} डेमो मूल्य` : `${p.name} Demo Price`, "Website")}
                className="mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-2xl px-3 text-center font-display text-sm font-bold leading-tight text-white hover:brightness-110"
                style={{ background: p.accent }}>
                <ClipboardList size={13} /> {hi ? "पूछताछ करें" : "Enquire"}
              </button>
            </article>
          </Reveal>
        ))}
      </div>
      <p className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 px-4 py-3 text-center text-sm text-[var(--dim)]">
        {hi ? "सभी मूल्य डेमो मूल्य • अंतिम मूल्य बातचीत से" : "All are Demo Prices • Final price on discussion"}
      </p>
    </div>
  );
}

/* ================= ENQUIRY / DEMO FORM ================= */
function EnquiryForm({ site, lang, initial, onClose }: {
  site: Site; lang: Lang; initial: FormState; onClose: () => void;
}) {
  const hi = lang === "hi";
  const L = t[lang];
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<CategorySlug>(initial.category);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [courseTitle, setCourseTitle] = useState(initial.courseTitle);
  const [source, setSource] = useState(initial.source);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const meta = catMeta(category);
  const courses = site.courses.filter((c) => c.category === category);

  const submit = useMutation({
    mutationFn: async () => {
      if (initial.kind === "demo") {
        return api.bookDemo({ category, name, phone, courseTitle, preferredDate: date, preferredTime: time, source });
      }
      return api.submitEnquiry({ category, name, phone, courseTitle, source });
    },
    onSuccess: (r) => {
      void queryClient.invalidateQueries({ queryKey: ["crm"] });
      const dup = "duplicate" in r && r.duplicate;
      setDone(initial.kind === "demo"
        ? (hi ? `धन्यवाद ${name}! डेमो बुक हो गया।` : `Thank you ${name}! Demo booked (#${r.id}).`)
        : (hi ? `धन्यवाद ${name}! पूछताछ दर्ज हो गई${dup ? " — नंबर पहले भी आया था" : ""}।`
              : `Thank you ${name}! Enquiry recorded (#${r.id}).`));
    },
    onError: (e) => setError(e instanceof Error ? localizeError(e.message, lang) : (hi ? "सेव नहीं हुआ, फिर प्रयास करें।" : "Could not save, please retry.")),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError(hi ? "कृपया अपना नाम लिखें।" : "Please enter your name."); return; }
    if (phone.replace(/\D/g, "").length < 10) { setError(hi ? "सही 10 अंकों का मोबाइल नंबर लिखें।" : "Please enter a valid 10-digit mobile number."); return; }
    setError("");
    submit.mutate();
  };

  /* Escape दबाने पर भी फॉर्म बंद हो */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog" aria-modal="true" aria-label={initial.kind === "demo" ? L.bookDemo : L.enquire}
      onClick={onClose}>
      {/* Cross बटन scroll होने वाले हिस्से के बाहर है — फॉर्म कितना भी scroll हो,
          cross हमेशा ऊपर दाएँ कोने में दिखेगा और दबेगा। बाहर tap करने से भी बंद होगा। */}
      <div className="page-in relative flex max-h-[94dvh] w-full max-w-lg flex-col rounded-t-3xl bg-[var(--bg2)] sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label={hi ? "बंद करें" : "Close"}
          className="absolute right-3 top-3 z-30 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/70 text-white shadow-lg transition hover:bg-black/90 active:scale-95">
          <X size={22} strokeWidth={2.5} />
        </button>
        <div className="overflow-y-auto rounded-t-3xl sm:rounded-3xl">
        <div className="relative overflow-hidden">
          <img src={IMAGES[meta.hero]} alt="" aria-hidden="true" className="kenburns pointer-events-none absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg2)] to-transparent" />
          <div className="relative p-6 pb-4 pr-16">
            <h2 className="font-display text-2xl font-extrabold text-white drop-shadow">
              {initial.kind === "demo" ? L.bookDemo : L.enquire}
            </h2>
            <p className="mt-1 font-semibold text-[#e8edff]">{catName(meta, lang)}</p>
          </div>
        </div>
        {done ? (
          <div className="p-6 pt-2 text-center">
            <CheckCircle2 className="mx-auto text-emerald-400" size={40} />
            <p className="mt-3 text-[15px] leading-relaxed">{done}</p>
            <button type="button" onClick={onClose}
              className="mt-5 rounded-2xl px-6 py-3 font-display font-bold text-white hover:brightness-110"
              style={{ background: meta.accent }}>
              {hi ? "ठीक है" : "Done"}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3.5 p-6 pt-2">
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><LayoutGrid size={13} />{hi ? "श्रेणी" : "Category"}</span>
              <select className="field" value={category} aria-label={hi ? "श्रेणी चुनें" : "Select category"}
                onChange={(e) => { setCategory(e.target.value as CategorySlug); setCourseTitle(""); }}>
                {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{catName(c, lang)}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><User size={13} />{L.name} *</span>
              <input {...FIELDS.submitEnquiry.name} className="field" value={name} onChange={(e) => setName(e.target.value)}
                placeholder={hi ? "अपना नाम लिखें" : "Your name"} aria-label={L.name} autoComplete="name" />
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Phone size={13} />{L.phone} *</span>
              <input {...FIELDS.submitEnquiry.phone} className="field" value={phone} onChange={(e) => setPhone(e.target.value)}
                placeholder="98XXXXXXXX" aria-label={L.phone} inputMode="tel" autoComplete="tel" />
            </label>
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><BookOpen size={13} />{L.selectCourse}</span>
              <select className="field" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)}
                aria-label={L.selectCourse}>
                <option value="">{hi ? "— चुनें —" : "— Select —"}</option>
                {courses.map((c) => <option key={c.id} value={c.title}>{c.title} ({c.fee})</option>)}
              </select>
            </label>
            {initial.kind === "demo" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><CalendarDays size={13} />{L.date}</span>
                  <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} aria-label={L.date} />
                </label>
                <label className="block">
                  <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Clock size={13} />{L.time}</span>
                  <select className="field" value={time} onChange={(e) => setTime(e.target.value)} aria-label={L.time}>
                    <option value="">{hi ? "समय चुनें" : "Select time"}</option>
                    {(hi ? ["सुबह 7–9", "सुबह 9–11", "दोपहर 12–2", "शाम 4–6", "शाम 6–8"] : ["Morning 7–9", "Morning 9–11", "Afternoon 12–2", "Evening 4–6", "Evening 6–8"]).map((x) => (
                      <option key={x} value={x}>{x}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            <label className="block">
              <span className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><Target size={13} />{L.source}</span>
              <select className="field" value={source} onChange={(e) => setSource(e.target.value)} aria-label={L.source}>
                {SOURCES.map((s) => <option key={s} value={s}>{localizeText(s, lang)}</option>)}
              </select>
            </label>
            {error && <p role="alert" className="rounded-xl bg-red-900/50 px-4 py-2.5 text-sm font-semibold text-red-200">{error}</p>}
            <button type="submit" disabled={submit.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-display text-lg font-bold text-white transition hover:brightness-110 disabled:opacity-50"
              style={{ background: meta.accent }}>
              <Send size={15} /> {submit.isPending ? (hi ? "भेजा जा रहा है…" : "Sending…") : L.send}
            </button>
            <button type="button" onClick={onClose}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-[var(--border)] px-4 py-3 font-display text-base font-bold text-[var(--dim)] transition hover:bg-white/5 hover:text-white active:scale-[0.99]">
              <X size={15} /> {hi ? "बंद करें" : "Close"}
            </button>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}

/* ================= AI ASSISTANT ================= */
interface ChatMsg {
  role: "user" | "ai";
  text: string;
  audio?: string;
  category?: string | null;
  courseTitle?: string | null;
}

function Assistant({ lang, onClose, openCategory, openForm }: {
  lang: Lang; onClose: () => void;
  openCategory: (s: CategorySlug) => void;
  openForm: (c: CategorySlug, course: string) => void;
}) {
  const hi = lang === "hi";
  const greeting = hi
    ? "नमस्ते! कोर्स, शुल्क, बैच, डेमो — बोलकर या लिखकर पूछिए।"
    : "Hello! Courses, fees, batches, demo — ask by voice or text.";
  const [messages, setMessages] = useState<ChatMsg[]>([{ role: "ai", text: greeting }]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceNote, setVoiceNote] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recogRef = useRef<{ stop: () => void } | null>(null);
  const voiceOnRef = useRef(true);
  voiceOnRef.current = voiceOn;
  const lastSpokenRef = useRef<{ kind: "audio"; src: string } | { kind: "text"; text: string } | null>(null);

  const noteFail = () => setVoiceNote(hi
    ? "आवाज़ नहीं चली — \"आवाज़ सुनें\" दबाएँ।"
    : "Voice did not play — tap Listen.");
  const playAudio = (src: string) => {
    lastSpokenRef.current = { kind: "audio", src };
    setVoiceNote("");
    playRecorded(src);
  };
  const playGreeting = () => playAudio(hi ? ASSISTANT_AUDIO.hi : ASSISTANT_AUDIO.en);
  const speak = (text: string) => {
    if (!voiceOnRef.current) return;
    lastSpokenRef.current = { kind: "text", text };
    const ok = speakText(text, lang, {
      onStart: () => { setSpeaking(true); setVoiceNote(""); },
      onEnd: () => setSpeaking(false),
      onError: () => { setSpeaking(false); noteFail(); },
    });
    if (!ok) { setSpeaking(false); noteFail(); }
  };
  const retryVoice = () => {
    unlockSpeech();
    voiceOnRef.current = true;
    setVoiceOn(true);
    const last = lastSpokenRef.current;
    if (last?.kind === "audio") playAudio(last.src);
    else if (last?.kind === "text") speak(last.text);
    else playGreeting();
  };

  /* नमस्ते खोलने वाले tap में ही शुरू हो चुकी है — यहाँ केवल स्थिति देखें */
  useEffect(() => {
    lastSpokenRef.current = { kind: "audio", src: hi ? ASSISTANT_AUDIO.hi : ASSISTANT_AUDIO.en };
    if (isRecordedPlaying()) setSpeaking(true);
    else if (recordedFailed()) noteFail();
    const off = onRecordedEvent((e) => {
      if (e === "start") { setSpeaking(true); setVoiceNote(""); }
      else if (e === "end" || e === "pause") setSpeaking(false);
      else if (e === "error") { setSpeaking(false); noteFail(); }
    });
    return () => { off(); stopSpeech(); stopRecorded(); recogRef.current?.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const ask = useMutation({
    mutationFn: (question: string) => api.askAssistant({ question, lang, category: "" }),
    onSuccess: (r) => {
      const answer = localizeText(r.answer, lang);
      setMessages((m) => [...m, { role: "ai", text: answer, category: r.category, courseTitle: r.courseTitle ? localizeText(r.courseTitle, lang) : r.courseTitle }]);
      speak(answer);
    },
    onError: () => setMessages((m) => [...m, {
      role: "ai",
      text: hi ? "उत्तर नहीं मिला — फिर प्रयास करें।" : "No answer — please retry.",
    }]),
  });

  const send = (q: string) => {
    const question = q.trim();
    if (!question || ask.isPending) return;
    unlockSpeech();
    stopRecorded();
    stopSpeech();
    setSpeaking(false);
    setVoiceNote("");
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    // तैयार सवाल — recorded जवाब, tap के अंदर ही आवाज़ शुरू
    const qaIndex = suggestions.indexOf(question);
    const qa = qaIndex >= 0 ? SUGGESTION_QA[qaIndex] : undefined;
    if (qa) {
      const answer = hi ? qa.answerHi : qa.answerEn;
      const audio = hi ? qa.audioHi : qa.audioEn;
      setMessages((m) => [...m, {
        role: "ai", text: answer, audio,
        category: qa.category,
        courseTitle: qa.courseTitle ? localizeText(qa.courseTitle, lang) : "",
      }]);
      if (voiceOnRef.current) playAudio(audio);
      return;
    }
    ask.mutate(question);
  };

  const startListening = () => {
    unlockSpeech();
    if (listening) { recogRef.current?.stop(); setListening(false); return; }
    if (!recognitionSupported()) {
      setVoiceNote(hi ? "माइक उपलब्ध नहीं — लिखकर पूछें।" : "Mic unavailable — type your question.");
      return;
    }
    stopRecorded();
    stopSpeech();
    setSpeaking(false);
    setVoiceNote("");
    const session = listenOnce(lang, {
      onInterim: (text) => setInput(text),
      onFinal: (text) => { setListening(false); send(text); },
      onError: (code) => {
        setListening(false);
        setVoiceNote(
          code === "not-allowed" || code === "service-not-allowed"
            ? (hi ? "माइक अनुमति नहीं मिली — सेटिंग में चालू करें या लिखें।" : "Mic permission denied — allow it in settings, or type.")
            : code === "no-speech"
              ? (hi ? "आवाज़ नहीं सुनाई दी — साफ़ बोलिए।" : "No voice heard — speak clearly.")
              : (hi ? "साफ़ नहीं सुनाई दिया — फिर बोलें या लिखें।" : "Could not hear — speak again or type."),
        );
      },
      onEnd: () => setListening(false),
    });
    if (!session) {
      setVoiceNote(hi ? "माइक शुरू नहीं हुआ — लिखकर पूछें।" : "Mic could not start — type your question.");
      return;
    }
    recogRef.current = session;
    setListening(true);
  };

  const toggleVoice = () => {
    const next = !voiceOn;
    setVoiceOn(next);
    voiceOnRef.current = next;
    if (!next) { stopSpeech(); stopRecorded(); setSpeaking(false); }
    else { unlockSpeech(); playGreeting(); }
  };
  const close = () => { stopSpeech(); stopRecorded(); recogRef.current?.stop(); onClose(); };

  const suggestions = hi
    ? ["कक्षा 10 बोर्ड का शुल्क कितना है?", "NEET बैच का समय क्या है?", "SSC की तैयारी के लिए कौन-सा कोर्स है?", "कंप्यूटर कोर्स में क्या सिखाया जाता है?", "डेमो क्लास कैसे बुक करूँ?"]
    : ["What is the Class 10 board fee?", "What are NEET batch timings?", "Which course is for SSC?", "What is taught in the computer course?", "How do I book a demo class?"];

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog" aria-label={hi ? "AI सहायक" : "AI Assistant"}>
      <div className="page-in flex h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[var(--bg2)] sm:h-[80vh] sm:rounded-3xl">
        <div className="relative overflow-hidden">
          <img src={IMAGES["hero-home"]} alt="" aria-hidden="true" className="kenburns absolute inset-0 h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06122e]/95 to-[#06122e]/55" />
          <div className="relative flex items-center gap-3 p-4">
            <Icon3D icon={Bot} accent="#7c3aed" size={40} float />
            <div className="min-w-0 flex-1">
              <h2 className="font-display truncate text-xl font-extrabold text-white">{hi ? "AI सहायक" : "AI Assistant"}</h2>
              <p className="flex items-center gap-1.5 truncate text-sm text-[#c9d5f5]">
                {speaking
                  ? <><Volume2 size={15} className="shrink-0 text-emerald-300" />{hi ? "बोल रहा हूँ…" : "Speaking…"}</>
                  : listening
                    ? <><Mic size={15} className="shrink-0 text-red-300" />{hi ? "सुन रहा हूँ… बोलिए" : "Listening… speak"}</>
                    : (hi ? "बोलिए या लिखिए" : "Speak or type")}
              </p>
            </div>
            <button type="button" aria-pressed={voiceOn} onClick={toggleVoice}
              aria-label={voiceOn ? (hi ? "आवाज़ बंद करें" : "Mute voice") : (hi ? "आवाज़ चालू करें" : "Unmute voice")}
              className="btn-3d flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-black/55 px-3.5 font-bold text-white">
              {voiceOn ? <Volume2 size={20} className="text-emerald-300" /> : <VolumeX size={20} className="text-red-300" />}
              <span className="text-sm">{hi ? (voiceOn ? "आवाज़ चालू" : "आवाज़ बंद") : (voiceOn ? "Voice On" : "Voice Off")}</span>
            </button>
            <button type="button" onClick={close} aria-label={hi ? "बंद करें" : "Close"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-black/55 text-white">
              <X size={21} />
            </button>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[88%] rounded-3xl px-4 py-3 text-base leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-md bg-gradient-to-r from-[#1746b8] to-[#2563eb] text-white"
                  : "rounded-bl-md border border-[var(--border)] bg-[var(--surface)]"}`}>
                <p>{m.text}</p>
                {m.role === "ai" && (
                  <div className={`mt-3 grid gap-2 ${i > 0 ? "grid-cols-3" : "grid-cols-1"}`}>
                    <button type="button"
                      onClick={() => { unlockSpeech(); voiceOnRef.current = true; setVoiceOn(true); if (m.audio) playAudio(m.audio); else if (i === 0) playGreeting(); else speak(m.text); }}
                      aria-label={hi ? "आवाज़ सुनें" : "Listen"}
                      className={`flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#4c1d95] px-2 text-center font-bold leading-tight text-white hover:brightness-110 ${i === 0 ? "h-12 text-base" : "h-10 text-sm"}`}>
                      <Volume2 size={i === 0 ? 18 : 14} className="shrink-0" /> {hi ? "आवाज़ सुनें" : "Listen"}
                    </button>
                    {i > 0 && (
                      <>
                        <button type="button"
                          onClick={() => openCategory((m.category as CategorySlug) ?? "board")}
                          className="flex h-10 items-center justify-center gap-1 rounded-full px-2 text-center text-sm font-bold leading-tight text-white hover:brightness-110"
                          style={{ background: catMeta(m.category ?? "board").accent }}>
                          <Eye size={13} className="shrink-0" /> {hi ? "पेज" : "Page"}
                        </button>
                        <button type="button"
                          onClick={() => openForm((m.category as CategorySlug) ?? "board", m.courseTitle ?? "")}
                          className="flex h-10 items-center justify-center gap-1 rounded-full border border-[var(--accent)] px-2 text-center text-sm font-bold leading-tight text-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">
                          <CalendarCheck size={13} className="shrink-0" /> {hi ? "डेमो" : "Demo"}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
          {ask.isPending && (
            <div className="flex justify-start" aria-label={hi ? "AI सोच रहा है" : "AI is thinking"}>
              <div className="flex gap-1.5 rounded-3xl rounded-bl-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="typing-dot h-2 w-2 rounded-full bg-[var(--accent)]" style={{ animationDelay: `${d * 0.18}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-[var(--border)] p-3 pb-safe">
          <div className="mb-2.5 mt-2 grid grid-cols-2 gap-1.5">
            {suggestions.map((s, i) => (
              <button key={s} type="button" onClick={() => send(s)} disabled={ask.isPending}
                className={`flex min-h-10 items-center justify-center gap-1.5 rounded-2xl border border-[var(--border)] px-2.5 py-1.5 text-center text-[12px] font-medium leading-tight text-[var(--dim)] transition hover:border-[var(--accent)] hover:text-white disabled:opacity-50 ${i === suggestions.length - 1 ? "col-span-2" : ""}`}>
                <Volume2 size={11} className="shrink-0 text-[#a78bfa]" />{s}
              </button>
            ))}
          </div>
          {listening && (
            <div className="mb-3 flex items-center justify-center gap-3 rounded-2xl bg-red-500/15 px-4 py-3" role="status">
              <span className="flex h-8 items-center gap-1" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                  <span key={i} className="wave-bar w-1.5 rounded-full bg-red-400"
                    style={{ height: 28, animationDelay: `${i * 0.12}s` }} />
                ))}
              </span>
              <span className="font-display text-lg font-bold text-red-200">
                {hi ? "सुन रहा हूँ… बोलिए" : "Listening… speak"}
              </span>
            </div>
          )}
          {voiceNote && (
            <div role="alert" className="mb-3 flex items-center gap-2 rounded-2xl bg-amber-500/15 px-4 py-3">
              <p className="flex-1 text-sm font-semibold text-amber-200">{voiceNote}</p>
              <button type="button" onClick={retryVoice}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-3 py-2 text-sm font-extrabold text-black hover:brightness-110">
                <RotateCcw size={15} /> {hi ? "फिर सुनें" : "Retry"}
              </button>
            </div>
          )}
          <form className="grid grid-cols-[48px_1fr_auto] items-stretch gap-2.5" onSubmit={(e: FormEvent) => { e.preventDefault(); send(input); }}>
            <button type="button" onClick={startListening} aria-pressed={listening}
              aria-label={listening ? (hi ? "सुनना बंद करें" : "Stop listening") : (hi ? "बोलकर पूछें (माइक)" : "Ask by voice (mic)")}
              className={`btn-3d flex h-12 w-12 items-center justify-center rounded-full text-white ${listening ? "mic-listening bg-red-500" : ""}`}
              style={listening ? undefined : { background: "linear-gradient(145deg,#a78bfa,#6d28d9 55%,#4c1d95)" }}>
              {listening ? <MicOff size={22} /> : <Mic size={22} />}
            </button>
            <input {...FIELDS.askAssistant.question} className="field h-12 min-w-0 text-lg" value={input} onChange={(e) => setInput(e.target.value)}
              placeholder={hi ? "बोलिए या लिखिए…" : "Speak or type…"}
              aria-label={hi ? "AI सहायक से सवाल" : "Question for AI assistant"} />
            <button type="submit" disabled={ask.isPending || !input.trim()} aria-label={hi ? "सवाल भेजें" : "Send question"}
              className="btn-3d flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[var(--accent)] px-5 font-display text-lg font-bold text-[var(--on-accent)] disabled:opacity-50">
              <Send size={16} /> {hi ? "पूछें" : "Ask"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
