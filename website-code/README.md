# EDURISE Smart Coaching Platform

EDURISE — coaching institutes ke liye smart website aur admission platform.
Chaaron categories ke alag-alag poore pages:

- **Board / School Foundation** (Class 6–12)
- **JEE–NEET Competitive**
- **Government Job** (SSC, Banking, Railway, Police, Defence)
- **Professional / Skill** (Computer, Tally, Spoken English, Digital Marketing)

## Features

- Har category ka alag page — courses, fees, batches, faculty (photo + voice introduction), results, notices, study material, gallery
- Hindi / English language toggle (poori website dono bhashaon mein, voice ke saath)
- AI Coaching Assistant — website ke apne course data se jawab deta hai
- Demo class booking aur Admission Enquiry (CRM mein save hota hai)
- Har category ka alag locked Owner/Admin Panel — website ka saara content panel se badla ja sakta hai
- Course Finder quiz, QR code, packages (Starter / Growth / Premium — demo prices)

## Tech Stack

- **Client:** React + TypeScript + Tailwind CSS v4 (`client/`)
- **Server:** TypeScript server actions (`server/src/actions.ts`)
- **Database:** SQLite via Drizzle ORM (`server/src/schema.ts`, migrations in `drizzle/`)
- **Assets:** Saari photos, audio (MP3) aur hero video local files hain — `client/src/assets/`
  (sirf Google Fonts remote se load hote hain)

## Structure

```
client/          React frontend (src/assets = photos, audio, video)
server/          Server actions + database schema + demo seed data
drizzle/         Database migrations (SQL)
space.json       App metadata
package.json     Dependencies
DATA-PLAN.md     Data sources aur design notes
```

> Note: Yeh ek Muse web artifact (Space) ka source code hai. Demo content
> `server/src/seed.ts` se seed hota hai; asli data database mein rehta hai
> jo is repository mein shamil nahi hai.
