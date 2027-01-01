import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Play, Pause, X, Clock, IndianRupee, BookOpen, MonitorSmartphone, Layers, GraduationCap, Volume2, VolumeX, RotateCcw, CalendarCheck, ClipboardList, type LucideIcon } from "lucide-react";

/* Premium 3D icon — गहराई, highlight और उठा हुआ प्रभाव */
export function Icon3D({ icon: Icon, accent = "#1746b8", size = 44, float = false }: {
  icon: LucideIcon; accent?: string; size?: number; float?: boolean;
}) {
  return (
    <span aria-hidden="true" className={`icon-3d ${float ? "icon-3d-float" : ""}`}
      style={{ width: size, height: size, ["--icon-bg" as string]: accent }}>
      <Icon size={Math.round(size * 0.52)} strokeWidth={2.2} />
    </span>
  );
}
import { FACULTY_AUDIO, IMAGES, t, type Lang } from "./data";
import { speakText, stopSpeech, unlockSpeech, playRecorded, stopRecorded, pauseRecorded, resumeRecorded, setRecordedMuted, isRecordedPlaying, recordedFailed, recordedTime, onRecordedEvent } from "./voice";
import type { ApiResponse } from "./api";
import type { api } from "./api";

export const LangContext = createContext<Lang>("hi");
export const useLang = () => useContext(LangContext);

export type Site = ApiResponse<typeof api, "getSite">;
export type Course = Site["courses"][number];
export type Faculty = Site["faculty"][number];
export type Institute = Site["institutes"][number];

/* Scroll पर motion — IntersectionObserver से reveal */
export function Reveal({ children, variant = "reveal", delay = 0, className = "" }: {
  children: ReactNode; variant?: "reveal" | "reveal-left" | "reveal-zoom"; delay?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add("is-visible"); obs.disconnect(); } }),
      { threshold: 0.05, rootMargin: "0px 0px 35% 0px" },
    );
    obs.observe(el);
    const fallback = setTimeout(() => el.classList.add("is-visible"), 3500);
    return () => { obs.disconnect(); clearTimeout(fallback); };
  }, []);
  return <div ref={ref} className={`${variant} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/* Parallax — scroll के साथ धीमी गति */
export function useParallax(speed = 0.25) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.parentElement?.getBoundingClientRect();
        if (!rect) return;
        const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * speed;
        el.style.transform = `translateY(${offset}px) scale(1.18)`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [speed]);
  return ref;
}

/* Animated counter */
export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return;
      obs.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1600);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el);
    const fallback = setTimeout(() => el.classList.add("is-visible"), 3500);
    return () => { obs.disconnect(); clearTimeout(fallback); };
  }, [to]);
  return <span ref={ref}>{val.toLocaleString("en-IN")}{suffix}</span>;
}

export function SectionTitle({ title, sub, accent = "#d9a521", icon }: { title: string; sub?: string; accent?: string; icon?: LucideIcon }) {
  return (
    <Reveal className="mb-6">
      <div className="flex max-w-md items-center gap-3">
        {icon
          ? <Icon3D icon={icon} accent={accent} size={36} />
          : <span className="h-9 w-1.5 rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.5)]" style={{ background: `linear-gradient(180deg,#fff8,${accent} 45%,#0007)` }} />}
        <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h2>
      </div>
      {sub && <p className="mt-1.5 max-w-md pl-[48px] text-sm font-semibold text-[var(--dim)]">{sub}</p>}
    </Reveal>
  );
}

export function DemoBadge({ lang }: { lang: Lang }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-[var(--on-accent)]">
      {t[lang].demoLabel}
    </span>
  );
}

export function CourseCard({ course, lang, accent, onEnquire, onDemo }: {
  course: Course; lang: Lang; accent: string;
  onEnquire: (c: Course) => void; onDemo: (c: Course) => void;
}) {
  const L = t[lang];
  return (
    <article className="card-lift premium-card flex h-full flex-col rounded-3xl border border-[var(--border)] p-5 pt-6 backdrop-blur">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: accent }}>
          {course.groupLabel}
        </span>
        <DemoBadge lang={lang} />
      </div>
      <h3 className="font-display mt-3 text-xl font-bold leading-snug">{course.title}</h3>
            <ul className="mt-3 flex-1 space-y-1.5 text-sm">
        <li className="flex gap-2"><BookOpen size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{course.subjects}</li>
        <li className="flex gap-2"><Clock size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{L.duration}: {course.duration}</li>
        <li className="flex gap-2"><IndianRupee size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{L.fee}: {course.fee} • {L.instalment}: {course.instalment}</li>
        <li className="flex gap-2"><MonitorSmartphone size={13} className="mt-0.5 shrink-0" style={{ color: accent }} />{course.mode}</li>
      </ul>
      {course.highlights && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {course.highlights.split(",").map((h) => (
            <span key={h} className="rounded-full border border-[var(--border)] px-2 py-0.5 text-sm text-[var(--dim)]">{h.trim()}</span>
          ))}
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onDemo(course)}
          className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-white transition hover:brightness-110" style={{ background: accent }}>
          <CalendarCheck size={13} /> {L.bookDemo}
        </button>
        <button type="button" onClick={() => onEnquire(course)}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-[var(--accent)] px-3 py-2 text-sm font-bold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">
          <ClipboardList size={13} /> {L.enquire}
        </button>
      </div>
    </article>
  );
}

/* Faculty परिचय video — recorded आवाज़ default चालू; script बदल जाए तो device voice */
export function FacultyIntroPlayer({ faculty, lang, onClose }: { faculty: Faculty; lang: Lang; onClose: () => void }) {
  const sentences = useMemo(() => faculty.introScript.split(/(?<=[।.!?])\s+/).filter(Boolean), [faculty.introScript]);
  const recorded = FACULTY_AUDIO[faculty.photoKey];
  const useRecorded = Boolean(recorded) &&
    faculty.introScript.trim() === (lang === "hi" ? recorded?.scriptHi : recorded?.scriptEn);
  const audioSrc = useRecorded ? (lang === "hi" ? recorded?.hi : recorded?.en) : undefined;
  /* Recorded आवाज़ खोलने वाले tap में ही शुरू हो चुकी होती है */
  const [playing, setPlaying] = useState(() => (audioSrc ? isRecordedPlaying() : true));
  const [voice, setVoice] = useState(true);
  const [audioError, setAudioError] = useState(() => Boolean(audioSrc && recordedFailed()));
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const totalMs = Math.max(6000, sentences.length * 3200);
  const weights = useMemo(() => {
    const lens = sentences.map((x) => Math.max(8, x.length));
    const total = lens.reduce((a, b) => a + b, 0) || 1;
    let acc = 0;
    return lens.map((l) => { acc += l / total; return acc; });
  }, [sentences]);

  const syncFromProgress = (p: number) => {
    setProgress(p);
    const i = weights.findIndex((w) => p < w);
    setIdx(i === -1 ? sentences.length - 1 : i);
  };

  useEffect(() => {
    if (!audioSrc) return;
    if (isRecordedPlaying()) { setPlaying(true); setAudioError(false); }
    const off = onRecordedEvent((e) => {
      if (e === "start") { setPlaying(true); setAudioError(false); }
      else if (e === "error") { setPlaying(false); setAudioError(true); }
      else if (e === "end") { setPlaying(false); syncFromProgress(1); }
    });
    return () => { off(); stopRecorded(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioSrc]);

  // बदला हुआ script: device voice से पूरा परिचय
  useEffect(() => {
    if (audioSrc || !voice) return;
    unlockSpeech();
    speakText(faculty.introScript, lang, {
      onEnd: () => setPlaying(false),
      onError: () => { setPlaying(false); setAudioError(true); },
    });
    return () => stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioSrc]);

  // Caption timer — recorded में audio समय से, वरना अंदाज़ से
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (audioSrc) {
        const t = recordedTime();
        if (t.duration > 0) syncFromProgress(Math.min(1, t.currentTime / t.duration));
        if (t.ended) setPlaying(false);
      } else {
        setProgress((prev) => {
          const p = Math.min(1, prev + 100 / totalMs);
          const i = weights.findIndex((w) => p < w);
          setIdx(i === -1 ? sentences.length - 1 : i);
          if (p >= 1) setPlaying(false);
          return p;
        });
      }
    }, 120);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, audioSrc]);

  const restart = () => {
    unlockSpeech();
    syncFromProgress(0);
    setAudioError(false);
    if (audioSrc) {
      setRecordedMuted(!voice);
      playRecorded(audioSrc);
      setPlaying(true);
    } else {
      setPlaying(true);
      if (voice) speakText(faculty.introScript, lang, { onEnd: () => setPlaying(false) });
    }
  };
  const togglePlay = () => {
    unlockSpeech();
    if (progress >= 1) { restart(); return; }
    if (playing) {
      if (audioSrc) pauseRecorded(); else stopSpeech();
      setPlaying(false);
    } else if (audioSrc) {
      setAudioError(false);
      setRecordedMuted(!voice);
      if (recordedTime().currentTime > 0) resumeRecorded();
      else playRecorded(audioSrc);
      setPlaying(true);
    } else {
      setPlaying(true);
      if (voice) speakText(sentences.slice(idx).join(" "), lang, { onEnd: () => setPlaying(false) });
    }
  };
  const toggleVoice = () => {
    const next = !voice;
    setVoice(next);
    if (audioSrc) setRecordedMuted(!next);
    else if (!next) stopSpeech();
    else if (playing) speakText(sentences.slice(idx).join(" "), lang, { onEnd: () => setPlaying(false) });
  };
  const close = () => { stopRecorded(); stopSpeech(); onClose(); };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-label={lang === "hi" ? `${faculty.name} परिचय वीडियो` : `${faculty.name} intro video`}>
      <div className="page-in max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[var(--bg2)] sm:rounded-3xl">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img src={IMAGES[faculty.photoKey] ?? IMAGES["hero-home"]} alt={faculty.name}
            className={`h-full w-full object-cover object-[50%_15%] ${playing ? "kenburns-fast" : ""}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
          <button type="button" onClick={close} aria-label={lang === "hi" ? "बंद करें" : "Close"}
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white">
            <X size={20} />
          </button>
          <div className="absolute left-4 top-4"><DemoBadge lang={lang} /></div>
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p key={idx} className="caption-in font-display line-clamp-2 text-lg font-semibold leading-snug text-white">
              {sentences[idx] ?? faculty.introScript}
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/25">
              <div className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          {!playing && (
            <button type="button" aria-label={lang === "hi" ? "आवाज़ के साथ चलाएँ" : "Play with voice"}
              onClick={togglePlay}
              className="glow-pulse absolute left-1/2 top-[42%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)]">
              <Play size={24} className="ml-1" />
            </button>
          )}
        </div>
        <div className="p-5">
          {audioError && (
            <div role="alert" className="mb-3 flex items-center gap-2 rounded-2xl bg-amber-500/15 px-4 py-3">
              <p className="flex-1 text-sm font-semibold text-amber-200">
                {lang === "hi" ? "आवाज़ नहीं चली — चलाएँ दबाएँ।" : "Voice did not play — tap Play."}
              </p>
              <button type="button" onClick={restart}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-3 py-2 text-sm font-extrabold text-black hover:brightness-110">
                <Play size={15} /> {lang === "hi" ? "चलाएँ" : "Play"}
              </button>
            </div>
          )}
          {/* Controls — एक row, बराबर आकार */}
          <div className="grid grid-cols-3 gap-2.5">
            <button type="button" onClick={togglePlay} aria-pressed={playing}
              className="btn-3d flex h-11 items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] font-display font-bold text-[var(--on-accent)]">
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? (lang === "hi" ? "रोकें" : "Pause") : (lang === "hi" ? "चलाएँ" : "Play")}
            </button>
            <button type="button" onClick={toggleVoice} aria-pressed={voice}
              aria-label={voice ? (lang === "hi" ? "आवाज़ बंद करें" : "Mute voice") : (lang === "hi" ? "आवाज़ चालू करें" : "Unmute voice")}
              className="btn-3d flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--accent)] font-display font-bold text-[var(--accent)]">
              {voice ? <Volume2 size={16} /> : <VolumeX size={16} />}
              {lang === "hi" ? (voice ? "आवाज़ चालू" : "आवाज़ बंद") : (voice ? "Voice On" : "Voice Off")}
            </button>
            <button type="button" onClick={restart}
              className="btn-3d flex h-11 items-center justify-center gap-2 rounded-2xl border border-[var(--border)] font-display font-bold">
              <RotateCcw size={15} /> {lang === "hi" ? "फिर से" : "Replay"}
            </button>
          </div>
          <h3 className="font-display mt-6 text-xl font-bold">{faculty.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-[var(--dim)]">
            <GraduationCap size={14} className="shrink-0 text-[var(--accent)]" />
            {faculty.subject} • {faculty.qualification} • {faculty.experience}
          </p>
        </div>
      </div>
    </div>
  );
}

export function FacultyCard({ faculty, lang, accent, onPlay }: {
  faculty: Faculty; lang: Lang; accent: string; onPlay: (f: Faculty) => void;
}) {
  return (
    <article className="card-lift premium-card img-zoom relative h-full min-h-[300px] overflow-hidden rounded-3xl border border-[var(--border)]">
      <div className="absolute inset-0 overflow-hidden">
        <img src={IMAGES[faculty.photoKey] ?? IMAGES["hero-home"]} alt={faculty.name} className="h-full w-full object-cover object-[50%_15%]" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" />
        <div className="absolute left-3 top-3"><DemoBadge lang={lang} /></div>
        <button type="button" onClick={() => onPlay(faculty)} aria-label={`${faculty.name} — ${t[lang].introVideo}`}
          className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-bold text-white shadow-lg transition hover:brightness-110"
          style={{ background: accent }}>
          <Play size={13} /> {lang === "hi" ? "परिचय वीडियो" : "Intro Video"}
        </button>
        <h3 className="font-display absolute bottom-16 left-3 max-w-[62%] text-base font-bold leading-tight text-white">{faculty.name}</h3>
      </div>
      <div className="absolute bottom-2.5 left-3 max-w-[62%]">
        <p className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: accent }}>
          <GraduationCap size={14} /> {faculty.subject}
        </p>
        <p className="mt-0.5 text-xs text-[#dbe4ff]">{faculty.qualification} • {faculty.experience}</p>
      </div>
    </article>
  );
}

export function Chip({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <span className="flex h-full items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-center text-sm font-medium leading-tight"
      style={{ borderColor: accent, color: "var(--text)", background: "rgba(6,18,46,0.45)" }}>
      <Layers size={12} style={{ color: accent }} />{children}
    </span>
  );
}
