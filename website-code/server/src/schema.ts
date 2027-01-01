import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const institutes = sqliteTable("institutes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  about: text("about").notNull().default(""),
  bannerText: text("banner_text").notNull().default(""),
  thought: text("thought").notNull().default(""),
  logoText: text("logo_text").notNull().default(""),
  accent: text("accent").notNull().default(""),
  phone: text("phone").notNull().default(""),
  address: text("address").notNull().default(""),
  timings: text("timings").notNull().default(""),
  heroTitle: text("hero_title").notNull().default(""),
  facilities: text("facilities").notNull().default(""),
});

export const courses = sqliteTable("courses", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  groupLabel: text("group_label").notNull().default(""),
  subjects: text("subjects").notNull().default(""),
  duration: text("duration").notNull().default(""),
  fee: text("fee").notNull().default(""),
  instalment: text("instalment").notNull().default(""),
  mode: text("mode").notNull().default(""),
  description: text("description").notNull().default(""),
  highlights: text("highlights").notNull().default(""),
  sort: integer("sort").notNull().default(0),
});

export const faculty = sqliteTable("faculty", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  name: text("name").notNull(),
  subject: text("subject").notNull().default(""),
  qualification: text("qualification").notNull().default(""),
  experience: text("experience").notNull().default(""),
  photoKey: text("photo_key").notNull().default(""),
  introScript: text("intro_script").notNull().default(""),
  sort: integer("sort").notNull().default(0),
});

export const batches = sqliteTable("batches", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  name: text("name").notNull(),
  courseTitle: text("course_title").notNull().default(""),
  timing: text("timing").notNull().default(""),
  days: text("days").notNull().default(""),
  mode: text("mode").notNull().default(""),
  note: text("note").notNull().default(""),
});

export const results = sqliteTable("results", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  student: text("student").notNull(),
  achievement: text("achievement").notNull().default(""),
  exam: text("exam").notNull().default(""),
  yearLabel: text("year_label").notNull().default(""),
});

export const notices = sqliteTable("notices", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  dateLabel: text("date_label").notNull().default(""),
  kind: text("kind").notNull().default("Notice"),
});

export const materials = sqliteTable("materials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  title: text("title").notNull(),
  kind: text("kind").notNull().default(""),
  detail: text("detail").notNull().default(""),
});

export const enquiries = sqliteTable("enquiries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  courseTitle: text("course_title").notNull().default(""),
  source: text("source").notNull().default("Website"),
  status: text("status").notNull().default("New Enquiry"),
  notes: text("notes").notNull().default(""),
  followUp: text("follow_up").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const demoBookings = sqliteTable("demo_bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  courseTitle: text("course_title").notNull().default(""),
  preferredDate: text("preferred_date").notNull().default(""),
  preferredTime: text("preferred_time").notNull().default(""),
  source: text("source").notNull().default("Website"),
  status: text("status").notNull().default("Booked"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const galleryItems = sqliteTable("gallery_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  category: text("category").notNull(),
  imageKey: text("image_key").notNull().default(""),
  caption: text("caption").notNull().default(""),
});

export const ownerAuth = sqliteTable("owner_auth", {
  category: text("category").primaryKey(),
  passwordHash: text("password_hash").notNull(),
  ownerSet: integer("owner_set").notNull().default(0),
});

export const ownerSessions = sqliteTable("owner_sessions", {
  token: text("token").primaryKey(),
  category: text("category").notNull(),
  createdAt: integer("created_at").notNull(),
});
