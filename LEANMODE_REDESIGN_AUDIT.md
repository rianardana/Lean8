# LEAN MODE — BEHAVIOR-FIRST REDESIGN AUDIT (PHASE 0)

**Repository:** `D:\Code\Lean8` (frontend lives in `frontend/`)
**Audit scope:** Existing application only. No source code was modified. No Firebase/Prisma data was touched. No new dependencies installed.

---

## 1. Executive Summary

Lean Mode ("Lean8") is an existing Next.js 16 / React 19 / Tailwind CSS 4 fitness & habit companion. Its stated philosophy ("Consistency Over Perfection", per `LEAN8.md` and the page header) already aligns with the new Behavior-First direction, but the **current implementation contradicts that philosophy in several concrete ways**:

- **Theme mismatch:** The app ships a light theme (`bg-slate-50` on `page.tsx:186`, `globals.css:5`), not the required "Premium dark interface" with subtle green accent.
- **Weight is the primary judgment:** The dashboard (`DashboardView.tsx`) leads with current/target/starting weight, a progress percentage bar, and an ETA date. Weight is the hero metric, with habits relegated to secondary cards. This violates "Physical measurements are supporting indicators, not daily judgments."
- **Calorie tracking dominates navigation:** "nutrition" (CalorieTracker, flame icon) is a **primary** bottom-nav tab (`Navbar.tsx:17`), and CalorieTracker shows IN/OUT/NET kcal with a "safe floor" warning (`CalorieTracker.tsx:180-236`). This contradicts "Calorie tracking remains available but must not dominate."
- **Guilt-adjacent messaging:** Incomplete habits render as `❌` in AI context blocks (`api/ai/review/route.ts:66-71`, `api/ai/chat/route.ts:69-74`); ConsistencyCard uses a flame streak with "Rajin/Kurang" color scale (`ConsistencyCard.tsx:12-68`); quests tie XP claims to habit completion. This risks guilt-based messaging the product principles forbid.
- **Navigation does not match the target model:** The app is a single page (`/`) with a client-side tab switcher (`page.tsx:213-237`) and a "More" sheet hiding Progress/Workout/MealPrep/Settings. There are no route-based sections for Home / Growth / Activity / Progress, and no optional daily reflection.
- **AI Coach is a floating bubble overlay** (`AiReviewView`, opened from a draggable FAB on `page.tsx:251-271`), not persistently accessible throughout the app.
- **No reflection journal exists** anywhere in the codebase.
- **Data-store discrepancy:** The task brief references "Firebase / Firestore," but the app actually uses **Firebase Authentication only** (`firebase.ts`) backed by **PostgreSQL via Prisma** (`schema.prisma`, `lib/prisma.ts`). All user data lives in Prisma models; Firebase is used solely for auth (email/password + Google) and ID-token issuance. The audit below treats PostgreSQL/Prisma as the source of truth and Firebase as the auth layer.

**Recommendation:** This is a strong foundation to evolve incrementally. The data model already supports habits, weight, measurements, photos, workouts, fasting, quests, and XP. Sprint 1 should re-theme to dark, re-organize navigation into the four target sections, elevate habits over weight on Home, add an optional reflection entry point, and keep all existing API routes intact.

---

## 2. Existing Architecture

### 2.1 Stack
| Layer | Technology | Source |
|-------|-----------|--------|
| Framework | Next.js 16.3.0, React 19.2.8, React Compiler enabled | `next.config.ts:5`, `package.json` |
| Styling | Tailwind CSS 4, Geist sans/mono fonts | `globals.css`, `layout.tsx:2-13` |
| UI primitives | `clsx`, `tailwind-merge`, `lucide-react`, `sweetalert2` | `package.json` |
| Auth | Firebase Auth (email/password + Google) | `src/lib/firebase.ts` |
| Database | PostgreSQL via Prisma ORM (provider = postgresql) | `prisma/schema.prisma:6`, `src/lib/prisma.ts` |
| AI | Gemini API (generateContent, v1beta), multiple model fallbacks | `src/lib/gemini.ts:1-28` |
| File storage | Vercel Blob (`@vercel/blob`) for progress photos | `api/progress-photos/route.ts:29` |
| Push | Web Push (web-push VAPID) + service worker (`sw.js`) + cron | `src/lib/server-push.ts`, `public/sw.js`, `vercel.json` |
| Deployment | Vercel (cron `/api/cron/notifications` at `59 16 * * *`) | `vercel.json:6-11` |

### 2.2 Auth & Session model
- `firebase.ts:4-16` — Firebase app initialized from `NEXT_PUBLIC_FIREBASE_*` env vars with demo fallbacks. Exports `firebaseAuth` and `googleProvider`.
- `session.ts:8-49` — `getSessionUserId()` verifies the Firebase ID token using `jose` (`jwtVerify`) against Google's securetoken JWKS, issuer `https://securetoken.google.com/<projectId>`, audience = projectId. It then looks up/creates a `prisma.user` by `firebaseUid` or `email`, auto-creating users on first sign-in (`session.ts:25-43`). Returns the Prisma `user.id` (integer).
- All API routes gate on `getSessionUserId()` and return 401 when unauthenticated.
- Client obtains the ID token via `firebaseAuth.currentUser?.getIdToken()` and sends it as `Authorization: Bearer <token>` (`api.ts:5-13`).

### 2.3 Routing & layout
- `src/app/layout.tsx:28-39` — Root layout: `<html>`, `<body min-h-full flex flex-col>`, metadata title "Lean Mode — Consistency Over Perfection", themeColor `#f8fafc` (light).
- `src/app/page.tsx:39-318` — The **entire app is a single client component** `Home()`. It holds auth state, tab state, coach overlay state, PWA exit-toast, and renders all tabs inline (`page.tsx:213-237`). There are no route segments per feature except `/login`, `/register`, `/onboarding`.
- Auth pages: `src/app/login/page.tsx`, `src/app/register/page.tsx`, `src/app/onboarding/page.tsx`.
- `Navbar.tsx:30-70` — Bottom nav: `PRIMARY_TABS` (dashboard, daily, fast, nutrition) always visible; `SECONDARY_TABS` (progress, prestasi, workout, mealprep, fastReport, settings) inside a "More" sheet.

### 2.4 Styling & design conventions
- Light slate background (`bg-slate-50`, `bg-slate-900` text), white cards with `border-slate-200`, emerald/teal accents (`from-emerald-500 to-teal-500` gradients).
- Component pattern: `bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-lg animate-fade-in`.
- Animations: `animate-fade-in`, `animate-float`, `animate-slide-up`, `animate-spin`, `animate-pulse` defined in `globals.css:11-71`.
- Mascot: `/mascot.webp` used in coach bubble, chat, login, onboarding, tour. Logo: `/Logo_LeanMode.png`.
- Locale: Indonesian (WIB, Asia/Jakarta). `time.ts` provides `wibNow()`, `wibDate()`, `wibWeekStart()`, `addDaysYmd()`.

---

## 3. Current Feature Inventory

Each feature below lists its implementation files and a KEEP / IMPROVE / REDESIGN / DEPRECATE classification against the Behavior-First direction.

### 3.1 Daily Habit Checklist (core behavior feature)
**Files:** `src/components/DailyCheckView.tsx`, `src/components/QuickDailyLogCard.tsx`, `src/app/api/daily/route.ts`, `src/lib/stats.ts`
**Classification: IMPROVE**
- Six boolean habits per date: `workout`, `ifCompleted` (fasting/surplus), `proteinCompleted`, `waterCompleted`, `sleepCompleted`, `noSnack`. Stored in `DailyLog` (unique per userId+date).
- `DailyCheckView` renders 6 habit cards with images; `QuickDailyLogCard` renders 6 one-tap chips on the dashboard.
- `api/daily/route.ts` POST awards XP: `completedCount * 10 + (all 6 ? 20 : 0)` (`api/daily/route.ts:48`).
- **Limitation:** Fasting (`ifCompleted`) and Workout are auto-checked when logging a fast (`api/fast/route.ts:10-26`) or workout (`api/workouts/route.ts:44-48`), which reduces conscious behavior tracking. Habit UI uses ❌/✅ framing in AI contexts.

### 3.2 Weight Tracking (supporting indicator)
**Files:** `src/components/ProgressView.tsx`, `src/components/WeightNudge.tsx`, `src/app/api/weight/route.ts`, `src/components/DashboardView.tsx`, `src/components/BmiVisual.tsx`
**Classification: IMPROVE (demote from hero to supporting)**
- `WeightLog` { userId, date, weight }, unique per userId+date.
- `ProgressView` leads with a weight input form, trend SVG chart, history table, plus body measurements and progress photos. `DashboardView` shows current/target/Δ weight with a progress % bar and ETA date (`api/dashboard/route.ts:10-27` calcEta).
- `WeightNudge` prompts "Timbang hari ini?" only when no weight logged today (`WeightNudge.tsx:21-23`).
- **Limitation:** Weight is the dominant visual on Home; the ETA prediction ties self-worth to a calendar date.

### 3.3 Calorie / Food Tracking
**Files:** `src/components/CalorieTracker.tsx`, `src/app/api/meals/route.ts`, `src/app/api/foods/route.ts`, `src/lib/tdde.ts`, `src/lib/mealprep.ts`, `src/components/MealPrepView.tsx`
**Classification: IMPROVE (demote from primary tab to supporting)**
- `MealLog` { userId, date, mealType, foodName, quantity, calories, protein, carbs, fat }.
- `CalorieTracker` shows IN/OUT/NET kcal (workout kcal subtracted from food kcal), a target progress bar, BMR/TDEE/floor, AI food photo analysis (100 photos/day cap), AI food estimate search, and meal logging by type (breakfast/lunch/dinner/snack).
- `MealPrepView` builds a 7-day protein/c calorie rotation plan and AI recipe variations.
- `tdde.ts` Mifflin-St Jeor BMR/TDEE with cut/bulk targets and a "safe floor" (1200/1500 kcal).
- **Limitation:** Calorie is a **primary** nav tab (`Navbar.tsx:17`, icon Flame), and the IN/OUT/NET framing encourages compensatory thinking ("exercise to eat more"), which the product principles forbid ("No compensatory exercise recommendations").

### 3.4 Workout Tracking
**Files:** `src/components/WorkoutView.tsx`, `src/app/api/workouts/route.ts`, `src/data/workouts.ts`, `src/data/programs.ts`, `src/app/api/programs/route.ts`
**Classification: KEEP / IMPROVE**
- `WorkoutLog` { userId, date, name, type, minutes, kcal }. kcal computed via MET constants (`api/workouts/route.ts:8-15`).
- `WorkoutView` contains an exercise library (gym/calisthenics/home, muscle groups, GIF/WebM demos), a workout timer, manual cardio activities, and 5 program packages × 2 variants (gym/calisthenics) with 7-day templates and day-by-day progression.
- Program enrollment tracked in `ProgramEnrollment` { userId, programId, variant, currentDay, done }.
- **Limitation:** Workout auto-completes the `workout` habit (`api/workouts/route.ts:44-48`), and kcal burn is displayed prominently (compensatory framing).

### 3.5 Intermittent Fasting
**Files:** `src/components/FastView.tsx`, `src/components/FastReport.tsx`, `src/app/api/fast/route.ts`
**Classification: KEEP / IMPROVE**
- `Fast` { userId, startedAt, endedAt, planHours }. Active timer with ring progress, body-stage annotations (anabolic → autophagy), history list, manual logging of past fasts.
- `FastReport` provides day/week/month/year range charts of fasting hours.
- Ending a fast auto-completes `ifCompleted` habit only in cut mode (`api/fast/route.ts:86,98`).

### 3.6 XP & Leveling
**Files:** `src/lib/xp.ts`, `src/components/XpCard.tsx`, `src/app/api/daily/route.ts`, `api/weight`, `api/meals`, `api/workouts`, `api/fast`, `api/quests`
**Classification: KEEP / IMPROVE**
- `User.xp` (Int, default 0), `User.level` (Int, default 1), `level = floor(xp/100) + 1` (`xp.ts:12`).
- `XpEvent` { userId, kind, refKey, amount }, unique (userId, kind, refKey) for idempotency.
- Awards: daily habit (10/pt + 20 bonus), weight (10), meal (5), workout (15), fast (20), quest (rewardXp).
- **Limitation:** XP is front-and-center on the dashboard (`XpCard`), which can feel like pressure; levels are used for badge gating.

### 3.7 Quests & Achievements
**Files:** `src/components/QuestBoard.tsx`, `src/components/AchievementsView.tsx`, `src/components/MilestoneToast.tsx`, `src/app/api/quests/route.ts`, `src/lib/milestones.ts`, `src/lib/share.ts`
**Classification: KEEP / IMPROVE**
- Quests: daily quest ("complete 3 habits" or weakest-habit focus) + weekly quests derived from `WeeklyTarget` progress. Claiming awards XP via `XpEvent` kind `quest`.
- AchievementsView: level badges (Lv 3/5/8/12/16/20 with images) + computed milestones (streak 3/7/14/30/60, active days 7/30/60/90, weight every 5kg).
- `MilestoneToast` shows ephemeral toasts for new milestones (deduped via localStorage `lean8_milestones_seen`).
- `share.ts` renders a 9:16 canvas share card for WhatsApp/etc.
- **Limitation:** Badge images are grayscale when locked; milestone computation is based on streak/weight which can reinforce weight focus.

### 3.8 AI Coach
**Files:** `src/components/AiReviewView.tsx`, `src/components/ProactiveCoachCard.tsx`, `src/app/api/ai/chat/route.ts`, `src/app/api/ai/review/route.ts`, `src/app/api/ai/weekly/route.ts`, `src/app/api/ai/eta/route.ts`, `src/app/api/ai/motivation/route.ts`, `src/lib/gemini.ts`
**Classification: IMPROVE / REDESIGN (context & prompts)**
- `callGemini()` tries 4 model fallbacks (`gemini.ts:2-6`). No API key → graceful 502.
- `api/ai/chat/route.ts` — conversational coach. Builds a context block from user, today's log, meals, weights (8), 7 daily logs; system prompt in Indonesian, casual, max 3-4 sentences, no markdown. Stateless: messages passed client→server each request, **no conversation persistence**.
- `api/ai/review/route.ts` — "Review Coach" daily review, grounded in today's data, 3-4 actionable points, paragraph form.
- `api/ai/weekly/route.ts` — weekly recap with stats (consistency %, active days, workout count/minutes, fast count, avg hours, weight delta).
- `api/ai/eta/route.ts` — ETA prediction from weight trend (deterministic dates + AI paragraph), requires ≥3 weight logs.
- `api/ai/motivation/route.ts` — daily motivation message (2 sentences max).
- `AiReviewView` — floating chat overlay with suggestion chips keyed to uncompleted habits.
- `ProactiveCoachCard` — dashboard tip card (protein low, no workout, etc.).
- **Limitation:** No conversation history stored; context is rebuilt per request. System prompts use ❌/✅ and "streak tanpa workout" language that borders on guilt. Coaching is nutrition/weight-centric rather than behavior-centric.

### 3.9 User Profile, Goals & Settings
**Files:** `src/components/SettingsView.tsx`, `src/app/api/user/route.ts`, `src/app/app/onboarding/page.tsx`, `src/lib/tdde.ts`
**Classification: KEEP / IMPROVE**
- `User` model holds name, email, firebaseUid, heightCm, currentWeight, targetWeight, sex, birthdate, activityLevel, workoutTime, sleepTime, proteinTargetGrams, calorieTarget, goal (cut|bulk), onboardingCompleted, fitnessExperience, workoutFrequency, and 5 reminder booleans + times.
- Onboarding: 12-step flow (name, sex, birthdate, height, current weight, target weight, goal, activity, workout time, sleep time, protein target, workout frequency, experience). Sets `onboardingCompleted = true`.
- Settings: goal toggle, body data, BMR/TDEE display, reminder toggles (fast/workout/sleep/daily check), weekly target config, password change (Firebase `updatePassword`), push subscription management.

### 3.10 Progress Photos & Body Measurements
**Files:** `src/components/ProgressView.tsx` (measurements + photos sections), `src/app/api/progress-photos/route.ts`, `src/app/api/measurements/route.ts`
**Classification: KEEP / IMPROVE**
- `ProgressPhoto` { userId, date, url } stored in Vercel Blob; `BodyMeasurement` { userId, date, waist, chest, arm, thigh }.
- ProgressView has camera/gallery upload, compare 2 photos, lightbox, measurement table with deltas from baseline.

### 3.11 Weekly Targets & Reminders
**Files:** `src/components/WeeklyTargetCard.tsx`, `src/lib/weekly-target.ts`, `src/app/api/weekly-target/route.ts`, `src/lib/schedule-notifications.ts`, `src/lib/weekly-reminder.ts`, `src/app/api/cron/notifications/route.ts`, `src/app/api/cron/weekly-reminder/route.ts`
**Classification: KEEP / IMPROVE**
- `WeeklyTarget` { userId, weekStart, workoutSessions, fastSessions, fastMinHours, activeDays }, unique (userId, weekStart).
- `schedule-notifications.ts` runs scheduled push: fast-end, workout (at workoutTime if no workout today), sleep (at sleepTime if not completed), daily check (at reminder time if <4 habits), weekly (19:00 window). Deduped via `NotificationLog` { userId, kind, refKey } unique.
- `weekly-reminder.ts` — in-app fallback showing a browser notification once/day when pending weekly targets exist.
- Cron on Vercel: `/api/cron/notifications` at `59 16 * * *` (`vercel.json:9`).

### 3.12 Consistency Stats & Calendar
**Files:** `src/app/api/stats/route.ts`, `src/app/api/progress-calendar/route.ts`, `src/components/ConsistencyCard.tsx`, `src/components/ProgressCalendar.tsx`
**Classification: KEEP / IMPROVE**
- `api/stats` returns 84-day daily habit counts + streak (consecutive days with count ≥ 4).
- `api/progress-calendar` returns 30-day per-day aggregation of habits, weight, workouts, meals, fasts, measurements, photos.
- `ConsistencyCard` renders a streak flame + 4-level color heatmap (0, <3, <5, ≥5 habits).

### 3.13 PWA & Install
**Files:** `src/components/InstallPrompt.tsx`, `public/sw.js`, `public/manifest.webmanifest`, `src/lib/push.ts`
**Classification: KEEP**
- `InstallPrompt` handles `beforeinstallprompt`; `sw.js` handles push notifications and notificationclick; manifest with `display: standalone`, theme_color `#10b981`.

---

## 4. Firebase Data Model

**Important clarification:** Firebase is used **only for Authentication**, not as the database. All application data resides in **PostgreSQL via Prisma**. The task brief's "Firebase / Firestore" description does not match the implementation; this audit documents the actual stack.

### 4.1 Authentication (Firebase)
- Providers: Email/Password + Google (`firebase.ts:2-3`).
- Client: `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `signInWithPopup`, `sendPasswordResetEmail`, `updatePassword`, `reauthenticateWithCredential` (`login`, `register`, `SettingsView`).
- ID token issued by Firebase is verified server-side by `session.ts` using `jose` JWKS (no `firebase-admin` SDK).
- On successful login/register, `afterAuth` checks `user.onboardingCompleted` and routes to `/onboarding` or `/` (`login/page.tsx:44-52`, `register/page.tsx:40-49`).

### 4.2 Database model (Prisma / PostgreSQL)
Full schema in `prisma/schema.prisma` (218 lines). Key models:

| Model | Key fields | Relationships |
|-------|-----------|---------------|
| `User` | id, firebaseUid (@unique), email (@unique), name, emailVerified, image, heightCm (default 175), currentWeight (default 86), targetWeight (default 65), sex (default male), birthdate, activityLevel, workoutTime, sleepTime, proteinTargetGrams (default 120), calorieTarget (default 2000), goal (cut|bulk, default cut), onboardingCompleted (default true), fitnessExperience, workoutFrequency, reminder booleans + times, xp (default 0), level (default 1) | owns DailyLog, WeightLog, MealLog, WorkoutLog, Fast, WeeklyTarget, PushSubscription, NotificationLog, ProgramEnrollment, ProgressPhoto, BodyMeasurement, XpEvent |
| `DailyLog` | userId, date, workout, ifCompleted, proteinCompleted, waterCompleted, sleepCompleted, noSnack, notes | unique(userId, date) |
| `WeightLog` | userId, date, weight | unique(userId, date) |
| `MealLog` | userId, date, mealType, foodName, quantity, calories, protein, carbs, fat, createdAt | |
| `WorkoutLog` | userId, date, name, type, minutes, kcal, createdAt | |
| `Fast` | userId, startedAt, endedAt?, planHours | |
| `WeeklyTarget` | userId, weekStart, workoutSessions, fastSessions, fastMinHours, activeDays | unique(userId, weekStart) |
| `PushSubscription` | userId, endpoint (@unique), p256dh, auth, userAgent, createdAt | |
| `NotificationLog` | userId, kind, refKey, sentAt | unique(userId, kind, refKey) |
| `ProgressPhoto` | userId, date, url, createdAt | |
| `BodyMeasurement` | userId, date, waist?, chest?, arm?, thigh?, createdAt | unique(userId, date) |
| `XpEvent` | userId, kind, refKey, amount, createdAt | unique(userId, kind, refKey) |
| `ProgramEnrollment` | userId, programId, variant, currentDay, done, createdAt | unique(userId, programId, variant) |
| `FoodItem` | id, name (@unique), serving, calories, protein, carbs, fat | seeded (~200 Indonesian foods) |

### 4.3 Access patterns & ownership
- Every data query is scoped by `userId` derived from the Firebase ID token (`getSessionUserId`). No cross-user data access.
- `session.ts` auto-creates a `User` record on first authenticated request if none matches by `firebaseUid` or `email`.
- No row-level security in Prisma; ownership enforced in route handlers.

### 4.4 Security rules
- No Firestore/security rules exist (no Firestore). API route authorization is the sole access control: `getSessionUserId()` returns null → 401.
- Push subscription upsert binds endpoint to current user (`api/push/subscribe/route.ts:38-42`); endpoint is globally unique.
- Cron routes guarded by `CRON_SECRET` env var, or allow all in non-production (`api/cron/notifications/route.ts:6-13`).

### 4.5 Historical data compatibility
- All models use `date` (string YYYY-MM-DD) for day-scoped logs; `createdAt`/`startedAt`/`endedAt` are DateTime.
- `User.onboardingCompleted` defaults true in schema but is set false at creation in `session.ts:34` — minor inconsistency: schema default `true` vs creation `false`.
- Existing data is directly reusable by the redesign; no schema changes are strictly required for Sprint 1.

---

## 5. AI Coach Assessment

### 5.1 Integration
- `src/lib/gemini.ts:1-28` — `callGemini(body)` POSTs to `https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent?key=<API_KEY>`. Falls back across 4 models on failure. Returns `{ ok, status, detail, res }`.
- Required env: `GEMINI_API_KEY` (server-side only; never exposed to client).
- All AI API routes are server-side route handlers, so the key never reaches the browser.

### 5.2 Existing capabilities
| Endpoint | Purpose | Context supplied |
|----------|---------|------------------|
| `/api/ai/chat` | Conversational coach | user profile, today's log, meals, 8 weights, 7 daily logs, time of day |
| `/api/ai/review` | Daily "Review Coach" | same as chat + goal-based fasting/surplus label |
| `/api/ai/weekly` | Weekly recap (AI paragraph) | 7-day logs, weights, workouts, fasts |
| `/api/ai/eta` | ETA target prediction | weight trend (linear regression), habit consistency, lagging habits |
| `/api/ai/motivation` | Daily motivation | current/target weight, consistency, active days |
| `/api/ai/food-photo` | Photo → JSON macros | image only |
| `/api/ai/food-estimate` | Text → JSON macros | query |
| `/api/ai/food-macros` | Ingredient → per-100g macros | query |
| `/api/ai/meal-variations` | Recipe variations | ingredient names + goal |

### 5.3 System prompts & tone
- All prompts are in Indonesian, casual, short (max 2-6 sentences), no markdown (`stripMarkdown` in `lib/text.ts`, `stripEmoji` in weekly/motivation).
- Chat system prompt (`api/ai/chat/route.ts:82-95`): scope limited to nutrition/diet/exercise/sleep/habit; rejects politics/religion/medical diagnosis; respects cut vs bulk goal; warns against judging new users or partial-day calories.
- Review prompt (`api/ai/review/route.ts:78-91`): specific observations, 3-4 actionable points, supportive tone, no markdown, 1-2 emoji max.
- Weekly prompt (`api/ai/weekly/route.ts:53-66`): grounded in data, no emoji, bullet format.
- ETA prompt (`api/ai/eta/route.ts:109-120`): realistic prediction + backward scenario, respect goal, max 4 sentences.

### 5.4 What must change for behavior-based coaching
- **Context:** Currently weight/nutrition-centric (kcal, protein, weight delta prominent). Should add behavior signals: habit completion trend, reflection entries, consistency over perfection framing, recovery/rest days.
- **Prompts:** Remove ❌/✅ framing and "streak tanpa workout" (missed-workout streak) language (`api/ai/chat/route.ts:27-31`, `api/ai/review/route.ts:23-27`). Avoid guilt ("seminggu buruk", "bolong" habit language in `api/ai/eta/route.ts:73-81`). Shift from "what did you fail" to "what behavior reinforced your identity."
- **Persistence:** Chat is stateless — no conversation history stored. For a coaching relationship that helps users become independent, storing `AIConversation`/`AIMessage` records would be valuable (new model, migration required).
- **Access:** Coach is a floating FAB overlay (`page.tsx:251-271`), not consistently available across sections.

### 5.5 Guardrails already present (to preserve)
- `GEMINI_API_KEY` missing → graceful 502 with fallback messages.
- ETA returns deterministic fallback when AI fails (`api/ai/eta/route.ts:141-145`).
- Motivation/review return fallback text when AI fails.
- New-user guard: "jangan vonis" (don't condemn) in chat/review/eta prompts.
- Goal-respect: cut ≠ surplus, bulk ≠ deficit.

---

## 6. Current UX Problems (mapped to product principles)

| # | Problem | Location | Principle violated |
|---|---------|----------|-------------------|
| 1 | Light theme (`bg-slate-50`) throughout; not a premium dark interface | `page.tsx:186`, `globals.css:5` | Calm & Minimal / Premium dark |
| 2 | Weight is the hero metric on Home (current/target/Δ/progress%/ETA) | `DashboardView.tsx:17-65`, `page.tsx:217-227` | Physical measurements are supporting indicators |
| 3 | Calorie tracking is a primary nav tab with IN/OUT/NET kcal and "safe floor" warning | `Navbar.tsx:17`, `CalorieTracker.tsx:180-236` | Calorie tracking must not dominate / No compensatory exercise |
| 4 | Incomplete habits shown as ❌ in AI context; streak flame with Kurang/Rajin scale; "semua habit tercapai sempurna" message | `api/ai/review/route.ts:66-71`, `ConsistencyCard.tsx:12-68`, `api/daily/route.ts:320-326` | No guilt-based messaging / Users never punished for missing a day |
| 5 | Workout kcal subtracted from food kcal (NET kcal) | `CalorieTracker.tsx:158,193` | No compensatory exercise recommendations |
| 6 | Fasting & workout habits auto-checked when logging fast/workout | `api/fast/route.ts:10-26`, `api/workouts/route.ts:44-48` | Behavior awareness reduced |
| 7 | No route-based sections (Home/Growth/Activity/Progress); everything on `/` with "More" sheet | `page.tsx:213-237`, `Navbar.tsx:21-28` | Target navigation not matched |
| 8 | No optional daily reflection / reflection journal anywhere | codebase search: no "reflection" model/page/component | Reflection optional & effortless |
| 9 | AI Coach is a floating FAB overlay, not consistently accessible | `page.tsx:251-271`, `AiReviewView.tsx` | AI Coach easily accessible throughout |
| 10 | XP and levels prominent on Home; quests tie XP to habit completion | `page.tsx:217`, `QuestBoard.tsx`, `api/quests/route.ts` | Gamification must not create pressure |
| 11 | Mixed Indonesian/English labels ("Puasa", "Kalori", "Prestasi", "Setting", "Lainnya") | `Navbar.tsx:14-28` | Consistent branding |
| 12 | `User.onboardingCompleted` schema default `true` vs creation `false` | `schema.prisma:30`, `session.ts:34` | Data inconsistency (minor) |

---

## 7. Keep / Improve / Redesign Recommendations

### KEEP (no change needed for Sprint 1)
- Firebase Auth + Google provider (`src/lib/firebase.ts`)
- JWT verification via `jose` and Prisma user auto-provisioning (`src/lib/session.ts`)
- All Prisma models and the data model itself (habits, weight, meals, workouts, fasts, measurements, photos, weekly targets, quests/XP, push subs, notification logs)
- `api/dashboard`, `api/daily`, `api/weight`, `api/workouts`, `api/meals`, `api/fast`, `api/weekly-target`, `api/quests`, `api/stats`, `api/progress-calendar`, `api/measurements`, `api/progress-photos`, `api/user`, `api/programs`
- `WIB` time helpers (`src/lib/time.ts`)
- XP award logic (`src/lib/xp.ts`), milestone computation (`src/lib/milestones.ts`)
- Push notification scheduler (`src/lib/schedule-notifications.ts`), service worker (`public/sw.js`), VAPID routes
- Meal prep engine (`src/lib/mealprep.ts`), TDEE calculator (`src/lib/tdde.ts`)
- Workout exercise library & programs (`src/data/workouts.ts`, `src/data/programs.ts`)
- PWA install prompt & manifest

### IMPROVE (re-theme, re-balance, re-frame)
- **Theme:** Switch `page.tsx` and `globals.css` to a dark premium theme with emerald/teal accent; keep existing component structure.
- **Dashboard:** Demote weight to a supporting tile; elevate Today's Habits and Daily Focus; remove ETA date prominence from Home (keep in Progress section).
- **Calorie tracker:** Move out of primary nav; keep accessible via Activity/Progress or Settings; remove IN/OUT/NET compensatory framing and safe-floor warning.
- **AI Coach prompts:** Remove ❌/✅ and streak-failure language; reframe around behavior and consistency; add reflection data to context when available.
- **ConsistencyCard:** Replace "streak flame + Kurang/Rajin" with a non-judgmental behavior heatmap.
- **QuickDailyLogCard / DailyCheckView:** Stop auto-checking fasting/workout habits from external logs; keep manual one-tap.

### REDESIGN (new structure)
- **Navigation:** Route-based sections: Home (/), Growth (/growth), Activity (/activity), Progress (/progress). Keep bottom-nav or rework to match target 4 sections. AI Coach accessible from all sections.
- **Home:** Daily Focus, Today's Habits, Activity Snapshot, Optional Daily Reflection, Weekly Behavior Summary.
- **Reflection Journal:** New optional, effortless daily reflection entry (new model/table or notes field extension).
- **Weekly Behavior Summary:** Separate from the existing weekly recap (which is fast/weight focused); behavior-centric.

### DEPRECATE (only when justified)
- None strictly. All existing features can be retained in some form. The "safe floor" calorie warning and NET kcal compensatory framing should be removed (not the feature itself).

---

## 8. Old-to-New Feature Mapping

| Existing | Current implementation | Current limitations | Proposed changes (Behavior-First) | Reusable components/data | Migration |
|----------|----------------------|---------------------|-----------------------------------|-------------------------|-----------|
| Home/Dashboard | `page.tsx` single shell; `DashboardView` weight hero; XP, quests, quick log, BMI, ETA, weekly target, consistency, weekly recap, motivation, proactive coach | Weight-dominant; light theme; calorie-adjacent; no reflection | Dark theme; habits-first; reflection entry; weekly behavior summary; demote weight/ETA | `DashboardView`, `QuickDailyLogCard`, `ConsistencyCard`, `WeeklyTargetCard`, `WeeklyRecap`, `XpCard`, `QuestBoard`, `MotivationCard`, `ProactiveCoachCard` | None (same data) |
| Daily Habits | `DailyCheckView`, `QuickDailyLogCard`, `api/daily`; 6 booleans; auto-check on workout/fast log | Auto-check reduces awareness; ❌ framing | Manual-only habit toggles; non-judgmental states; optional notes | `DailyLog` model, `api/daily`, `DailyCheckView`, `QuickDailyLogCard` | None |
| Weight Tracking | `ProgressView` (form + chart + table + photos + measurements), `WeightNudge`, `api/weight`, `DashboardView` | Weight is hero on Home; ETA date pressure | Supporting tile on Home; full detail stays in Progress section | `WeightLog`, `api/weight`, `ProgressView`, `BmiVisual` | None |
| Calorie Tracking | `CalorieTracker` (primary tab), `api/meals`, `api/foods`, AI photo/estimate/macros, `MealPrepView`, `tdde.ts` | Dominates nav; IN/OUT/NET; safe-floor warning | Demote from primary tab; remove compensatory NET framing; keep AI food tools | `MealLog`, `FoodItem`, `api/meals`, `CalorieTracker`, `MealPrepView`, AI routes | None |
| Workout Tracking | `WorkoutView` (library, timer, programs), `api/workouts`, `api/programs`, `WorkoutLog`, `ProgramEnrollment` | Auto-completes habit; kcal prominent | Keep; move to Activity section; de-emphasize kcal | `WorkoutView`, `WorkoutLog`, `api/workouts`, `data/workouts.ts`, `data/programs.ts` | None |
| Fasting | `FastView` (timer, stages, history), `FastReport`, `api/fast`, `Fast` model | Auto-completes `ifCompleted` in cut mode | Keep in Activity/Progress; optional | `FastView`, `FastReport`, `api/fast`, `Fast` model | None |
| XP & Leveling | `User.xp/level`, `XpEvent`, `awardXp()`, `XpCard`, quest rewards | Prominent pressure on Home | Keep backend; de-emphasize on Home; tie to behavior streaks not perfection | `xp.ts`, `XpCard`, `XpEvent` | None |
| Quests | `QuestBoard`, `api/quests`, daily + weekly quests from `WeeklyTarget` | XP-claim pressure | Keep; reframe as behavior challenges | `api/quests`, `WeeklyTarget`, `QuestBoard` | None |
| Achievements | `AchievementsView` (level badges + milestones), `MilestoneToast`, `milestones.ts`, `share.ts` | Weight-based milestones (5kg steps) | Keep; add behavior-based milestones (consistency, reflection streaks) | `computeMilestones`, `AchievementsView`, `MilestoneToast` | None |
| AI Coach | `AiReviewView` (FAB overlay), `api/ai/chat/review/weekly/eta/motivation`, `gemini.ts` | Stateless; weight/nutrition-centric; ❌ language; not always accessible | Persistent conversation (new table), behavior-grounded prompts, accessible from all sections | `callGemini`, `api/ai/*`, `AiReviewView` | New `AIConversation`/`AIMessage` model (migration) |
| Reflection Journal | **Does not exist** | N/A | New optional daily reflection (1-3 questions, effortless) | New model `Reflection` { userId, date, ...answers }; new route + component | New model + migration |
| Weekly Behavior Summary | `api/ai/weekly` (fast/weight recap), `WeeklyRecap` | Weight/fast-centric | Behavior-centric weekly summary (habit trends, reflections, wins) | `api/weekly`, `WeeklyRecapData` | None |
| Settings/Profile | `SettingsView`, `api/user`, onboarding | None critical | Keep; add reflection preferences | `api/user`, `SettingsView` | None |
| Push/Cron | `schedule-notifications.ts`, `cron/notifications`, `cron/weekly-reminder`, `push.ts`, `sw.js` | None critical | Keep; align reminder copy with non-guilt tone | `schedule-notifications.ts`, `sw.js`, `vercel.json` | None |

---

## 9. Data Migration Considerations

- **No breaking schema changes are required for Sprint 1.** All existing `Prisma` models (`User`, `DailyLog`, `WeightLog`, `MealLog`, `WorkoutLog`, `Fast`, `WeeklyTarget`, `XpEvent`, etc.) remain valid.
- The redesign is primarily **frontend/presentation-layer** (theme, navigation, component layout, prompt text) plus prompt updates in existing API routes. No data migration needed for Sprint 1.
- If Sprint 3 adds persistent AI conversation history, add a new `AIConversation` / `AIMessage` model via `prisma schema` + migration; existing data is unaffected.
- If Sprint 3 adds a Reflection Journal, add a `Reflection` model (userId, date, answers JSON, createdAt) with `unique(userId, date)`; existing data unaffected.
- `User.onboardingCompleted` default inconsistency (`schema.prisma:30` = `true`, `session.ts:34` = `false`) should be reconciled in a future migration but is not blocking.
- Firebase Auth `firebaseUid` links to `User.firebaseUid`; no user data is stored in Firestore, so there is no Firestore data to migrate.
- Environment variables (`DATABASE_URL`, `GEMINI_API_KEY`, `NEXT_PUBLIC_FIREBASE_*`, `VAPID_*`, `CRON_SECRET`) remain unchanged.

---

## 10. Implementation Roadmap

### Sprint 1: UX Foundation (theme, navigation, Home, habits)
**Files to modify (exact):**
- `frontend/src/app/globals.css` — dark theme variables (bg, surface, text, emerald accent)
- `frontend/src/app/layout.tsx` — themeColor, dark document class
- `frontend/src/app/page.tsx` — re-theme shell; restructure tab layout; elevate habits over weight; add reflection entry; keep all existing tabs working underneath
- `frontend/src/components/Navbar.tsx` — rework to 4 target sections (Home/Growth/Activity/Progress) or re-label existing tabs; dark styling
- `frontend/src/components/DashboardView.tsx` — demote weight to supporting tile; add Activity Snapshot / Weekly Behavior Summary placeholders
- `frontend/src/components/DailyCheckView.tsx` — non-judgmental habit states; remove auto-check reliance
- `frontend/src/components/QuickDailyLogCard.tsx` — dark theme; habit-first
- `frontend/src/components/WeightNudge.tsx` — dark theme; soft nudge copy
- `frontend/src/components/CalorieTracker.tsx` — remove IN/OUT/NET compensatory framing and safe-floor warning; dark theme
- `frontend/src/lib/gemini.ts` — no change (keep)
- `frontend/src/app/api/ai/chat/route.ts` and `api/ai/review/route.ts` — update system prompts: remove ❌/✅, remove "streak tanpa workout" guilt language, behavior-first framing
- `frontend/src/components/ConsistencyCard.tsx` — replace flame/Kurang-Rajin with neutral behavior heatmap
- `frontend/src/components/ProactiveCoachCard.tsx` — supportive, non-guilt copy

**Outcome:** Dark premium theme; 4-section navigation; Home leads with habits + optional reflection; all existing API routes and data intact.

### Sprint 2: Growth Experience (reflection, habit history, weekly review)
- Add `Reflection` model + `api/reflection` route; optional daily reflection UI on Home/Growth.
- Habit history view (30/90-day) reusing `api/stats`, `api/progress-calendar`.
- Weekly behavior summary (behavior-centric, separate from fast/weight recap) reusing `api/ai/weekly` with updated prompt.

### Sprint 3: Adaptive AI Coach (user context, behavioral insights, recovery)
- Persistent AI conversation (`AIConversation`/`AIMessage` models + `api/ai/chat` persistence).
- Behavior-grounded system prompts incorporating habit trends + reflections.
- Recovery experience (rest-day messaging, no compensatory recommendations).

### Sprint 4: Gamification (XP, quests, achievements, UI polish)
- Behavior-based milestones (consistency streaks, reflection streaks) in `milestones.ts`.
- XP rebalancing toward consistency not perfection; UI polish; dark-theme finishing across all sections.

---

## 11. Risks and Dependencies

| Risk | Impact | Mitigation |
|------|--------|------------|
| Theme change may cause visual regressions across 30+ components | Medium | Reuse existing component structure; only change color classes; verify build |
| Removing calorie dominance may disappoint calorie-focused users | Low | Calorie tracking stays fully functional; just demoted from primary nav |
| AI prompt changes could reduce perceived usefulness | Low | Keep guardrails (goal-respect, new-user guard, fallbacks); test with real users |
| `onboardingCompleted` default inconsistency | Low | Non-blocking; reconcile later |
| Vercel cron (`59 16 * * *`) for push depends on `CRON_SECRET` + VAPID env | Low | Existing behavior; no change in Sprint 1 |
| No Firestore — data is PostgreSQL/Prisma (task brief mismatch) | Low | Documented; no migration needed |

**Dependencies:** `DATABASE_URL`, `GEMINI_API_KEY`, Firebase project config, `VAPID_*` keys, `CRON_SECRET` must remain configured. No new npm dependencies needed for Sprint 1.

---

## 12. Recommended First Implementation Step

**Modify `frontend/src/app/globals.css` and `frontend/src/app/page.tsx` first.**

Rationale: The theme and shell are the foundation everything else builds on. Switching `globals.css` to a dark premium palette with emerald/teal accent, and re-theming `page.tsx` (the single shell that renders all tabs), establishes the visual identity without touching any API route, Prisma model, or Firebase config. This validates the design direction before reworking navigation (Navbar) and individual cards.

Immediate next step after theme: rework `Navbar.tsx` into the four target sections (Home / Growth / Activity / Progress) with AI Coach accessible from all sections, then re-balance `DashboardView.tsx` to lead with Today's Habits over weight.

---

## Appendix: Key File Reference

**Routes & pages**
- `frontend/src/app/page.tsx` — app shell, all tabs, coach overlay
- `frontend/src/app/layout.tsx` — root layout, metadata
- `frontend/src/app/login/page.tsx`, `register/page.tsx`, `onboarding/page.tsx`

**API routes** (`frontend/src/app/api/`)
- `dashboard`, `daily`, `weight`, `workouts`, `meals`, `quests`, `stats`, `progress-calendar`, `measurements`, `progress-photos`, `fast`, `weekly-target`, `user`, `programs`, `foods`
- `ai/chat`, `ai/review`, `ai/weekly`, `ai/eta`, `ai/motivation`, `ai/food-photo`, `ai/food-estimate`, `ai/food-macros`, `ai/meal-variations`
- `cron/notifications`, `cron/weekly-reminder`, `push/vapid`, `push/subscribe`, `push/test`, `auth-debug`, `env-check`, `health`, `db-check`

**Components** (`frontend/src/components/`)
- `Navbar`, `DashboardView`, `DailyCheckView`, `QuickDailyLogCard`, `ProgressView`, `WeightNudge`, `CalorieTracker`, `MealPrepView`, `WorkoutView`, `FastView`, `FastReport`, `SettingsView`, `AchievementsView`, `QuestBoard`, `AiReviewView`, `ProactiveCoachCard`, `ConsistencyCard`, `WeeklyRecap`, `WeeklyTargetCard`, `EtaInsightCard`, `MotivationCard`, `BmiVisual`, `XpCard`, `MilestoneToast`, `InstallPrompt`, `OnboardingTour`, `ProgressCalendar`

**Lib** (`frontend/src/lib/`)
- `firebase`, `session`, `api`, `gemini`, `xp`, `stats`, `weekly-target`, `time`, `text`, `milestones`, `tdde`, `mealprep`, `push`, `server-push`, `schedule-notifications`, `weekly-reminder`, `share`, `image`, `prisma`

**Data & schema**
- `frontend/src/data/workouts.ts`, `frontend/src/data/programs.ts`
- `frontend/prisma/schema.prisma`, `frontend/prisma/seed.ts`, `frontend/prisma/seed-food.ts`

**Config**
- `frontend/package.json`, `frontend/next.config.ts`, `frontend/tsconfig.json`, `frontend/src/app/globals.css`, `frontend/vercel.json`, `frontend/public/sw.js`, `frontend/public/manifest.webmanifest`

**Docs**
- `LEAN8.md` (root), `plan.md` (root)
