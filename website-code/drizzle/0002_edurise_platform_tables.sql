DROP TABLE IF EXISTS entries;
--> statement-breakpoint
DROP TABLE IF EXISTS entry_details;
--> statement-breakpoint
CREATE TABLE institutes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  about TEXT NOT NULL DEFAULT '',
  banner_text TEXT NOT NULL DEFAULT '',
  thought TEXT NOT NULL DEFAULT '',
  logo_text TEXT NOT NULL DEFAULT '',
  accent TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  timings TEXT NOT NULL DEFAULT '',
  hero_title TEXT NOT NULL DEFAULT '',
  facilities TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  group_label TEXT NOT NULL DEFAULT '',
  subjects TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  fee TEXT NOT NULL DEFAULT '',
  instalment TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  highlights TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE faculty (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  qualification TEXT NOT NULL DEFAULT '',
  experience TEXT NOT NULL DEFAULT '',
  photo_key TEXT NOT NULL DEFAULT '',
  intro_script TEXT NOT NULL DEFAULT '',
  sort INTEGER NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE batches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  course_title TEXT NOT NULL DEFAULT '',
  timing TEXT NOT NULL DEFAULT '',
  days TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  student TEXT NOT NULL,
  achievement TEXT NOT NULL DEFAULT '',
  exam TEXT NOT NULL DEFAULT '',
  year_label TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  date_label TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'Notice'
);
--> statement-breakpoint
CREATE TABLE materials (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  course_title TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'Website',
  status TEXT NOT NULL DEFAULT 'New Enquiry',
  notes TEXT NOT NULL DEFAULT '',
  follow_up TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE demo_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  course_title TEXT NOT NULL DEFAULT '',
  preferred_date TEXT NOT NULL DEFAULT '',
  preferred_time TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'Website',
  status TEXT NOT NULL DEFAULT 'Booked',
  created_at INTEGER NOT NULL
);

--> statement-breakpoint
CREATE TABLE gallery_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  image_key TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE owner_auth (
  category TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE owner_sessions (
  token TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
