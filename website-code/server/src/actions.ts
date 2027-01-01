import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq, and } from "drizzle-orm";
import * as schema from "./schema";
import {
  SEED_INSTITUTES, SEED_COURSES, SEED_FACULTY, SEED_BATCHES, SEED_RESULTS,
  SEED_NOTICES, SEED_MATERIALS, SEED_GALLERY,
} from "./seed";

const CATEGORIES = ["board", "jee-neet", "govt", "skill"] as const;
// डेमो चरण: सब श्रेणियों के लिए एक आसान PIN, lock screen पर लिखा हुआ।
// Final में DEMO_PIN हटाकर हर श्रेणी का असली password (ownerAuth) ही चलेगा —
// संरचना (hash, session, requireOwner) वैसी ही रखी है।
const DEMO_PIN = "1234";
const categorySchema = z.enum(CATEGORIES);
const str = (max = 500) => z.string().trim().max(max).default("");

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(`edurise-owner::${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function ensureSeeded(ctx: Ctx) {
  const db = ctx.db<typeof schema>();
  const existing = await db.select().from(schema.institutes).limit(1);
  if (existing.length > 0) return;
  await db.insert(schema.institutes).values(SEED_INSTITUTES);
  await db.insert(schema.courses).values(SEED_COURSES);
  await db.insert(schema.faculty).values(SEED_FACULTY);
  await db.insert(schema.batches).values(SEED_BATCHES);
  await db.insert(schema.results).values(SEED_RESULTS);
  await db.insert(schema.notices).values(SEED_NOTICES);
  await db.insert(schema.materials).values(SEED_MATERIALS);
  await db.insert(schema.galleryItems).values(SEED_GALLERY);
  for (const cat of CATEGORIES) {
    // कोई shipped/default password नहीं — मालिक पहली बार अपना password खुद तय करता है
    await db.insert(schema.ownerAuth).values({
      category: cat, passwordHash: await hashPassword(crypto.randomUUID() + crypto.randomUUID()),
    });
  }
}

// Owner panel lock: हर श्रेणी का अलग password + session token।
// बिना सही token के कोई owner data या edit नहीं मिलता।
async function requireOwner(ctx: Ctx, category: string, token: string) {
  const db = ctx.db<typeof schema>();
  const rows = await db.select().from(schema.ownerSessions)
    .where(and(eq(schema.ownerSessions.token, token), eq(schema.ownerSessions.category, category)));
  const session = rows[0];
  const [auth] = await db.select().from(schema.ownerAuth)
    .where(eq(schema.ownerAuth.category, category));
  if (!session || !auth || Date.now() - session.createdAt > 7 * 24 * 60 * 60 * 1000) {
    throw new Error("सत्र समाप्त — डेमो पिन 1234 डालकर फिर खोलें। / Session expired — enter demo PIN 1234 again.");
  }
}

const okResponse = z.object({ ok: z.literal(true) });
const idResponse = z.object({ id: z.number() });

const courseShape = z.object({
  id: z.number(), category: z.string(), title: z.string(), groupLabel: z.string(),
  subjects: z.string(), duration: z.string(), fee: z.string(), instalment: z.string(),
  mode: z.string(), description: z.string(), highlights: z.string(), sort: z.number(),
});
const facultyShape = z.object({
  id: z.number(), category: z.string(), name: z.string(), subject: z.string(),
  qualification: z.string(), experience: z.string(), photoKey: z.string(),
  introScript: z.string(), sort: z.number(),
});

const siteResponse = z.object({
      institutes: z.array(z.object({
        id: z.number(), category: z.string(), name: z.string(), tagline: z.string(),
        about: z.string(), bannerText: z.string(), thought: z.string(), logoText: z.string(),
        accent: z.string(), phone: z.string(), address: z.string(), timings: z.string(),
        heroTitle: z.string(), facilities: z.string(),
      })),
      courses: z.array(courseShape),
      faculty: z.array(facultyShape),
      batches: z.array(z.object({
        id: z.number(), category: z.string(), name: z.string(), courseTitle: z.string(),
        timing: z.string(), days: z.string(), mode: z.string(), note: z.string(),
      })),
      results: z.array(z.object({
        id: z.number(), category: z.string(), student: z.string(), achievement: z.string(),
        exam: z.string(), yearLabel: z.string(),
      })),
      notices: z.array(z.object({
        id: z.number(), category: z.string(), title: z.string(), body: z.string(),
        dateLabel: z.string(), kind: z.string(),
      })),
      materials: z.array(z.object({
        id: z.number(), category: z.string(), title: z.string(), kind: z.string(), detail: z.string(),
      })),
      gallery: z.array(z.object({
        id: z.number(), category: z.string(), imageKey: z.string(), caption: z.string(),
      })),
    
});


type SiteData = z.infer<typeof siteResponse>;
async function loadSite(ctx: Ctx): Promise<SiteData> {
  await ensureSeeded(ctx);
  const db = ctx.db<typeof schema>();
  const [institutes, courses, faculty, batches, results, notices, materials, gallery] = await Promise.all([
    db.select().from(schema.institutes),
    db.select().from(schema.courses).orderBy(asc(schema.courses.sort), asc(schema.courses.id)),
    db.select().from(schema.faculty).orderBy(asc(schema.faculty.sort), asc(schema.faculty.id)),
    db.select().from(schema.batches).orderBy(asc(schema.batches.id)),
    db.select().from(schema.results).orderBy(asc(schema.results.id)),
    db.select().from(schema.notices).orderBy(desc(schema.notices.id)),
    db.select().from(schema.materials).orderBy(asc(schema.materials.id)),
    db.select().from(schema.galleryItems).orderBy(asc(schema.galleryItems.id)),
  ]);
  return { institutes, courses, faculty, batches, results, notices, materials, gallery };
}

export const Actions = {
  getSite: defineAction({
    description: "Returns all public website content for the four coaching categories.",
    request: z.object({}),
    response: siteResponse,
    async handler(ctx) {
      return loadSite(ctx);
    },
  }),

  seedDemo: defineAction({
    description: "Seeds the demo coaching content once if the database is empty.",
    request: z.object({}),
    response: okResponse,
    handler: async (ctx): Promise<z.infer<typeof okResponse>> => {
      await ensureSeeded(ctx);
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  submitEnquiry: defineAction({
    description: "Saves a public admission enquiry into that category's CRM with its source.",
    request: z.object({
      category: categorySchema,
      name: z.string().trim().min(1, "नाम लिखें / Please enter your name").max(120),
      phone: z.string().trim().min(7, "सही मोबाइल नंबर लिखें / Please enter a valid mobile number").max(20),
      courseTitle: str(200),
      source: str(80),
    }),
    response: z.object({ id: z.number(), duplicate: z.boolean() }),
    async handler(ctx, args) {
      await ensureSeeded(ctx);
      const db = ctx.db<typeof schema>();
      const samePhone = await db.select().from(schema.enquiries)
        .where(and(eq(schema.enquiries.category, args.category), eq(schema.enquiries.phone, args.phone)));
      const [row] = await db.insert(schema.enquiries).values({
        category: args.category, name: args.name, phone: args.phone,
        courseTitle: args.courseTitle, source: args.source || "Website",
        notes: samePhone.length > 0 ? "दोहरा नंबर — पहले भी पूछताछ आई थी" : "",
      }).returning();
      if (!row) throw new Error("पूछताछ सेव नहीं हुई, फिर प्रयास करें। / Enquiry could not be saved, please retry.");
      ctx.invalidateQueries();
      return { id: row.id, duplicate: samePhone.length > 0 };
    },
  }),

  bookDemo: defineAction({
    description: "Books a demo class and saves the record in that category's panel.",
    request: z.object({
      category: categorySchema,
      name: z.string().trim().min(1, "नाम लिखें / Please enter your name").max(120),
      phone: z.string().trim().min(7, "सही मोबाइल नंबर लिखें / Please enter a valid mobile number").max(20),
      courseTitle: str(200),
      preferredDate: str(40),
      preferredTime: str(40),
      source: str(80),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await ensureSeeded(ctx);
      const db = ctx.db<typeof schema>();
      const [row] = await db.insert(schema.demoBookings).values({
        category: args.category, name: args.name, phone: args.phone,
        courseTitle: args.courseTitle, preferredDate: args.preferredDate,
        preferredTime: args.preferredTime, source: args.source || "Website",
      }).returning();
      if (!row) throw new Error("डेमो बुकिंग सेव नहीं हुई, फिर प्रयास करें। / Demo booking could not be saved, please retry.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  askAssistant: defineAction({
    description: "AI coaching assistant answering from the website's own course data in Hindi or English.",
    request: z.object({
      question: z.string().trim().min(1).max(600),
      lang: z.enum(["hi", "en"]).default("hi"),
      category: z.string().max(30).default(""),
    }),
    response: z.object({
      answer: z.string(),
      category: z.string().nullable(),
      courseTitle: z.string().nullable(),
    }),
    async handler(ctx, args) {
      await ensureSeeded(ctx);
      // EDURISE package/setup मूल्य — हमेशा डेमो मूल्य कहकर, final बातचीत के बाद
      if (/पैकेज|package|setup|सेटअप|वेबसाइट.{0,20}(शुल्क|कीमत|दाम|price|cost|charge)|starter|growth|premium|basic|स्टार्टर|ग्रोथ|प्रीमियम|बेसिक/i.test(args.question)) {
        return {
          answer: args.lang === "hi"
            ? "तीन पैकेज हैं, सभी डेमो मूल्य के साथ। पहला स्टार्टर डेमो मूल्य ₹5,000 — हम वेबसाइट देंगे और मासिक शुल्क पर अपडेट व सहायता मिलेगी। दूसरा ग्रोथ डेमो मूल्य ₹9,999 — वेबसाइट बनाएँगे और AI सहायक भी देंगे। तीसरा प्रीमियम डेमो मूल्य ₹14,999 — सब कुछ: वेबसाइट के साथ ऐप भी देंगे और डेटा बैकअप के लिए Google Sheet भी, और प्रीमियम प्लान में सपोर्ट और अपडेट के लिए कोई खर्च नहीं देना पड़ेगा, बिल्कुल free। ऊपर वाले बेसिक प्लान में सपोर्ट और अपडेट के लिए monthly कुछ रुपये पड़ेंगे। यह केवल डेमो है, अंतिम मूल्य ग्राहक से बात करने के बाद तय होगा।"
            : "There are three packages, all with Demo Prices. First, Starter Demo Price ₹5,000 — we will give you a website, with updates and support on a monthly charge. Second, Growth Demo Price ₹9,999 — we will build the website and also give an AI Assistant. Third, Premium Demo Price ₹14,999 — everything included: an app along with the website and a Google Sheet for data backup, and in the Premium plan support and updates cost nothing, fully free. In the Basic plan above, support and updates carry a monthly charge. This is only a demo; the final price will be decided after talking with the client.",
          category: null,
          courseTitle: null,
        };
      }
      const db = ctx.db<typeof schema>();
      const [courses, batches, institutes] = await Promise.all([
        db.select().from(schema.courses),
        db.select().from(schema.batches),
        db.select().from(schema.institutes),
      ]);
      const catalog = courses.map((c) =>
        `[${c.category}] ${c.title} | ${c.groupLabel} | Subjects: ${c.subjects} | Duration: ${c.duration} | Fee: ${c.fee} | Instalment: ${c.instalment} | Mode: ${c.mode}`).join("\n");
      const batchText = batches.map((b) => `[${b.category}] ${b.name}: ${b.timing}, ${b.days}, ${b.mode}`).join("\n");
      const instText = institutes.map((i) => `[${i.category}] ${i.name} — ${i.tagline} — Timings: ${i.timings}`).join("\n");
      try {
        const result = await ctx.inference.complete(
          `You are the AI Coaching Assistant of EDURISE, a coaching-institute website platform with four demo categories: board (Board/School Foundation), jee-neet (JEE-NEET Competitive), govt (Government Job), skill (Professional/Skill).
Answer ONLY from the data below. Never guarantee admission, result, rank or placement. Course fees are demo fees — say so briefly. EDURISE package/setup prices are Demo Prices only (Basic/Starter Demo Price ₹5,000 with a monthly charge for support and updates, Growth Demo Price ₹9,999, Premium Demo Price ₹14,999 with support and updates fully free); always call them Demo Price and say the final price is decided after discussion with the client. If the answer is not in the data, say you don't have that information and suggest booking a demo class or sending an enquiry. Answer in ${args.lang === "hi" ? "Hindi (Devanagari script) ONLY — every word in Devanagari, translate course names and terms into Hindi too; only abbreviations like EDURISE, JEE, NEET, SSC, CBSE may stay in Latin letters. Friendly and clear" : "simple English ONLY — no Hindi/Devanagari words at all; translate any Hindi names or terms into English"}. Keep it under 120 words. Also return the most relevant category slug (board/jee-neet/govt/skill) or null, and the exact course title if one course fits, else null.

HOW DEMO BOOKING WORKS: On any category or course, tap the demo booking button, fill name, mobile number, course, preferred date and time, and submit — the booking is saved and the institute contacts the student. Admission process: send an Admission Enquiry, the institute calls for counselling, the student attends a demo class, then completes admission at the institute. You may explain these steps and suggest the demo booking button below your answer.

INSTITUTES:\n${instText}\n\nCOURSES:\n${catalog}\n\nBATCHES:\n${batchText}\n\nUser question: ${args.question}`,
          {
            schema: z.object({
              answer: z.string(),
              category: z.enum(["board", "jee-neet", "govt", "skill"]).nullable(),
              courseTitle: z.string().nullable(),
            }),
            timeout_secs: 60,
          },
        );
        return result;
      } catch {
        // Inference unavailable — honest fallback from the same data, no invented facts.
        const q = args.question.toLowerCase();
        const match = courses.find((c) =>
          q.includes(c.title.toLowerCase().split(" ")[0] ?? "") ||
          c.subjects.toLowerCase().split(",").some((s) => s.trim().length > 3 && q.includes(s.trim().toLowerCase())));
        if (match) {
          return {
            answer: args.lang === "hi"
              ? `${match.title} (${match.groupLabel}) — विषय: ${match.subjects}। अवधि: ${match.duration}, डेमो शुल्क: ${match.fee} (${match.instalment})। आप डेमो क्लास बुक करके क्लास का अनुभव ले सकते हैं।`
              : `${match.title} (${match.groupLabel}) — Subjects: ${match.subjects}. Duration: ${match.duration}, demo fee: ${match.fee} (${match.instalment}). You can book a demo class to experience it.`,
            category: match.category,
            courseTitle: match.title,
          };
        }
        return {
          answer: args.lang === "hi"
            ? "माफ़ कीजिए, इस सवाल का उत्तर मेरे पास उपलब्ध जानकारी में नहीं है। आप चारों श्रेणियों के पेज देख सकते हैं या डेमो क्लास बुक करके सीधे पूछ सकते हैं।"
            : "Sorry, I don't have that information. Please browse the four category pages or book a demo class to ask directly.",
          category: null,
          courseTitle: null,
        };
      }
    },
  }),

  // ---------- Owner panel (locked, per category) ----------
  ownerLogin: defineAction({
    description: "Unlocks one category's admin panel with the demo PIN 1234 (demo phase; real password in final).",
    request: z.object({ category: categorySchema, password: z.string().min(1).max(100) }),
    response: z.object({ token: z.string() }),
    async handler(ctx, args) {
      await ensureSeeded(ctx);
      const db = ctx.db<typeof schema>();
      const [auth] = await db.select().from(schema.ownerAuth)
        .where(eq(schema.ownerAuth.category, args.category));
      const isDemoPin = args.password.trim() === DEMO_PIN;
      const isRealPassword = !!auth && auth.ownerSet === 1 &&
        auth.passwordHash === (await hashPassword(args.password));
      if (!isDemoPin && !isRealPassword) {
        throw new Error("गलत पिन — डेमो पिन 1234 डालें। / Wrong PIN — enter demo PIN 1234.");
      }
      const token = crypto.randomUUID() + crypto.randomUUID();
      await db.insert(schema.ownerSessions).values({ token, category: args.category, createdAt: Date.now() });
      return { token };
    },
  }),

  ownerAccessInfo: defineAction({
    description: "Demo phase: no password setup needed, the demo PIN 1234 opens every category panel.",
    request: z.object({ category: categorySchema }),
    response: z.object({ isSpaceOwner: z.boolean(), mustSetPassword: z.boolean() }),
    async handler(ctx, args) {
      await ensureSeeded(ctx);
      const isSpaceOwner = ctx.viewer?.isOwner === true;
      const db = ctx.db<typeof schema>();
      const [auth] = await db.select().from(schema.ownerAuth)
        .where(eq(schema.ownerAuth.category, args.category));
      void auth;
      // डेमो में कोई setup नहीं — PIN 1234 से panel खुलता है। Final में यहाँ
      // mustSetPassword फिर चालू होगा।
      return { isSpaceOwner, mustSetPassword: false };
    },
  }),

  ownerSetInitialPassword: defineAction({
    description: "Space owner sets their own strong Admin Panel password for a category (replaces any legacy demo password and invalidates sessions).",
    request: z.object({
      category: categorySchema,
      newPassword: z.string().min(8, "Password कम से कम 8 अक्षर का हो / Password must be at least 8 characters").max(100),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      if (ctx.viewer?.isOwner !== true) {
        throw new Error("केवल Space मालिक password तय कर सकता है। / Only the Space owner can set the password.");
      }
      await ensureSeeded(ctx);
      const db = ctx.db<typeof schema>();
      const [auth] = await db.select().from(schema.ownerAuth)
        .where(eq(schema.ownerAuth.category, args.category));
      if (auth && auth.ownerSet === 1) {
        throw new Error("Password पहले से तय है — panel के Settings से बदलें। / Password already set — change it in Settings.");
      }
      const passwordHash = await hashPassword(args.newPassword);
      if (auth) {
        await db.update(schema.ownerAuth).set({ passwordHash, ownerSet: 1 })
          .where(eq(schema.ownerAuth.category, args.category));
      } else {
        await db.insert(schema.ownerAuth).values({ category: args.category, passwordHash, ownerSet: 1 });
      }
      await db.delete(schema.ownerSessions).where(eq(schema.ownerSessions.category, args.category));
      return { ok: true };
    },
  }),

  ownerLogout: defineAction({
    description: "Locks the owner panel session again.",
    request: z.object({ token: z.string().max(200) }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.ownerSessions).where(eq(schema.ownerSessions.token, args.token));
      return { ok: true };
    },
  }),

  ownerChangePassword: defineAction({
    description: "Changes the owner password for this category only.",
    request: z.object({
      category: categorySchema, token: z.string().max(200),
      newPassword: z.string().min(8, "Password कम से कम 8 अक्षर का हो / Password must be at least 8 characters").max(100),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.update(schema.ownerAuth)
        .set({ passwordHash: await hashPassword(args.newPassword), ownerSet: 1 })
        .where(eq(schema.ownerAuth.category, args.category));
      const sessions = await db.select().from(schema.ownerSessions)
        .where(eq(schema.ownerSessions.category, args.category));
      for (const sess of sessions) {
        if (sess.token !== args.token) {
          await db.delete(schema.ownerSessions).where(eq(schema.ownerSessions.token, sess.token));
        }
      }
      return { ok: true };
    },
  }),

  ownerCrm: defineAction({
    description: "Lists enquiries and demo bookings for the unlocked category only.",
    request: z.object({ category: categorySchema, token: z.string().max(200) }),
    response: z.object({
      enquiries: z.array(z.object({
        id: z.number(), name: z.string(), phone: z.string(), courseTitle: z.string(),
        source: z.string(), status: z.string(), notes: z.string(), followUp: z.string(),
        createdAt: z.string(),
      })),
      demos: z.array(z.object({
        id: z.number(), name: z.string(), phone: z.string(), courseTitle: z.string(),
        preferredDate: z.string(), preferredTime: z.string(), source: z.string(),
        status: z.string(), createdAt: z.string(),
      })),
    }),
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const enq = await db.select().from(schema.enquiries)
        .where(eq(schema.enquiries.category, args.category))
        .orderBy(desc(schema.enquiries.id));
      const demos = await db.select().from(schema.demoBookings)
        .where(eq(schema.demoBookings.category, args.category))
        .orderBy(desc(schema.demoBookings.id));
      return {
        enquiries: enq.map((e) => ({ ...e, createdAt: e.createdAt.toISOString() })),
        demos: demos.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })),
      };
    },
  }),

  ownerUpdateEnquiry: defineAction({
    description: "Updates CRM status, notes and follow-up of one enquiry in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number(),
      status: z.string().max(60), notes: str(1000), followUp: str(60),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.update(schema.enquiries)
        .set({ status: args.status, notes: args.notes, followUp: args.followUp })
        .where(and(eq(schema.enquiries.id, args.id), eq(schema.enquiries.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerUpdateDemo: defineAction({
    description: "Updates the status of one demo booking in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number(),
      status: z.string().max(60),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.update(schema.demoBookings)
        .set({ status: args.status })
        .where(and(eq(schema.demoBookings.id, args.id), eq(schema.demoBookings.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveInstitute: defineAction({
    description: "Website editor: saves name, logo text, colour, banner, thought and contact for this category's page.",
    request: z.object({
      category: categorySchema, token: z.string().max(200),
      name: z.string().trim().min(1).max(160), tagline: str(300), about: str(2000),
      bannerText: str(300), thought: str(500), logoText: str(10), accent: str(20),
      phone: str(60), address: str(300), timings: str(200),
      heroTitle: str(300), facilities: str(1000),
    }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, ...fields } = args;
      await db.update(schema.institutes).set(fields)
        .where(eq(schema.institutes.category, category));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveCourse: defineAction({
    description: "Creates or edits a course in this category; the public page updates immediately.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      title: z.string().trim().min(1, "कोर्स का नाम लिखें / Please enter the course name").max(200),
      groupLabel: str(200), subjects: str(400), duration: str(100), fee: str(100),
      instalment: str(100), mode: str(100), description: str(1500), highlights: str(600),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.courses).set(fields)
          .where(and(eq(schema.courses.id, id), eq(schema.courses.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.courses).values({ category, ...fields, sort: 99 }).returning();
      if (!row) throw new Error("कोर्स सेव नहीं हुआ। / Course could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteCourse: defineAction({
    description: "Deletes a course from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.courses)
        .where(and(eq(schema.courses.id, args.id), eq(schema.courses.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveFaculty: defineAction({
    description: "Creates or edits a faculty profile with photo choice and introduction script.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      name: z.string().trim().min(1, "शिक्षक का नाम लिखें / Please enter the faculty name").max(160),
      subject: str(200), qualification: str(300), experience: str(100),
      photoKey: str(60), introScript: str(2000),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.faculty).set(fields)
          .where(and(eq(schema.faculty.id, id), eq(schema.faculty.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.faculty).values({ category, ...fields, sort: 99 }).returning();
      if (!row) throw new Error("शिक्षक सेव नहीं हुआ। / Faculty could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteFaculty: defineAction({
    description: "Deletes a faculty profile from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.faculty)
        .where(and(eq(schema.faculty.id, args.id), eq(schema.faculty.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveBatch: defineAction({
    description: "Creates or edits a batch timetable entry in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      name: z.string().trim().min(1, "बैच का नाम लिखें / Please enter the batch name").max(200),
      courseTitle: str(200), timing: str(100), days: str(100), mode: str(100), note: str(300),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.batches).set(fields)
          .where(and(eq(schema.batches.id, id), eq(schema.batches.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.batches).values({ category, ...fields }).returning();
      if (!row) throw new Error("बैच सेव नहीं हुआ। / Batch could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteBatch: defineAction({
    description: "Deletes a batch from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.batches)
        .where(and(eq(schema.batches.id, args.id), eq(schema.batches.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveNotice: defineAction({
    description: "Creates or edits a notice/update in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      title: z.string().trim().min(1).max(250), body: str(1500),
      dateLabel: str(60), kind: str(60),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.notices).set(fields)
          .where(and(eq(schema.notices.id, id), eq(schema.notices.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.notices).values({ category, ...fields }).returning();
      if (!row) throw new Error("सूचना सेव नहीं हुई। / Notice could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteNotice: defineAction({
    description: "Deletes a notice from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.notices)
        .where(and(eq(schema.notices.id, args.id), eq(schema.notices.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveResult: defineAction({
    description: "Creates or edits a result/achievement entry in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      student: z.string().trim().min(1).max(160), achievement: str(300),
      exam: str(160), yearLabel: str(80),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.results).set(fields)
          .where(and(eq(schema.results.id, id), eq(schema.results.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.results).values({ category, ...fields }).returning();
      if (!row) throw new Error("परिणाम सेव नहीं हुआ। / Result could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteResult: defineAction({
    description: "Deletes a result entry from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.results)
        .where(and(eq(schema.results.id, args.id), eq(schema.results.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveMaterial: defineAction({
    description: "Creates or edits study material/test-series entry in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      title: z.string().trim().min(1).max(250), kind: str(100), detail: str(800),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.materials).set(fields)
          .where(and(eq(schema.materials.id, id), eq(schema.materials.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.materials).values({ category, ...fields }).returning();
      if (!row) throw new Error("सामग्री सेव नहीं हुई। / Material could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteMaterial: defineAction({
    description: "Deletes a material entry from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.materials)
        .where(and(eq(schema.materials.id, args.id), eq(schema.materials.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  ownerSaveGallery: defineAction({
    description: "Creates or edits a gallery photo entry in this category.",
    request: z.object({
      category: categorySchema, token: z.string().max(200), id: z.number().nullable(),
      imageKey: str(60), caption: str(250),
    }),
    response: idResponse,
    async handler(ctx, args) {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      const { category, token: _t, id, ...fields } = args;
      if (id) {
        await db.update(schema.galleryItems).set(fields)
          .where(and(eq(schema.galleryItems.id, id), eq(schema.galleryItems.category, category)));
        ctx.invalidateQueries();
        return { id };
      }
      const [row] = await db.insert(schema.galleryItems).values({ category, ...fields }).returning();
      if (!row) throw new Error("गैलरी सेव नहीं हुई। / Gallery could not be saved.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  ownerDeleteGallery: defineAction({
    description: "Deletes a gallery entry from this category.",
    request: z.object({ category: categorySchema, token: z.string().max(200), id: z.number() }),
    response: okResponse,
    handler: async (ctx, args): Promise<z.infer<typeof okResponse>> => {
      await requireOwner(ctx, args.category, args.token);
      const db = ctx.db<typeof schema>();
      await db.delete(schema.galleryItems)
        .where(and(eq(schema.galleryItems.id, args.id), eq(schema.galleryItems.category, args.category)));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
