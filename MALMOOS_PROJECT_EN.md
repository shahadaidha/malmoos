# ملموس | Malmoos — Complete Project File

> **From an idea in a child's imagination to a real project they are proud of — away from the screen.**
> An Arabic-first, RTL, four-role web application that turns children's ideas into guided hands-on projects, then into stories, and finally into a published school newspaper.

- **Live demo:** https://malmoos-odkzxczfmz0.qoder.website
- **App type:** Single-page web application (SPA), fully client-side, no backend or external services required
- **Language / direction:** Arabic (`ar`), full RTL layout
- **Roles:** Child · Parent/Family · Teacher · School Admin

---

## 1. Overview & Vision

"ملموس" (Malmoos, meaning "tangible") is an educational product for children aged 9–14. It takes a child's raw idea — typed, spoken, or photographed — and turns it into a tangible, screen-free project: a guided plan with steps, tools, safety notes, and time estimates. Parents and teachers participate in a controlled, privacy-conscious way: they encourage, approve, and review, but they never see the child's raw workspace unless the child chooses to share.

Core principles baked into the product:

1. **From idea to something tangible** — every flow ends in a real-world making activity, not more screen time.
2. **Child privacy is a red line** — child workspaces are separated by role; family encouragement and school publishing are explicit, opt-in steps.
3. **Encouragement over grading** — stars, badges, and an achievement tree rather than marks.
4. **A school publishing pipeline** — story → parent approval → teacher review → newspaper.
5. **Warm, playful, bold** — a distinctive neo-brutalist visual language in warm green, soft mauve, blush, and plum.

---

## 2. What Was Built — Feature by Feature

### 2.1 Landing / Login Page (first page)
- Split-screen layout: an illustrated gradient visual panel (warm lime → cream → blush → light mauve) with the magic-pen logo, the headline **"من الفكرة… إلى شيء ملموس!"**, one short supporting line, a floating hero illustration, two floating highlight notes ("فكرة الطفل أولًا" and "العائلة والمدرسة معًا"), and a single privacy statement in the footer.
- The page was intentionally lightened: secondary clutter (tagline chips, a third floating note, extra footer badges) was removed so the message is clear at a glance.
- Right-hand card: email/password fields and **four one-click demo role buttons** (Child, Parent, Teacher, School Admin) for instant exploration.
- Links to sign-up and school registration.
- Dark/light theme toggle pinned to the top corner.

### 2.2 Sign-up & Onboarding
- **Sign-up page** for Parent, Teacher, School, and Child, with illustrated role picker cards and a quote card.
- **Child onboarding** page: illustrated art card with floating badge notes, age/grade/interests capture, and family-member selection.
- **School registration** page: school name, stage, admin contact details, and illustrated feature tiles with a privacy lock pill.

### 2.3 Child Experience
- **Child Home dashboard** — greeting hero, stats (projects, stars, badges), current project card with progress, quick actions, and a themed hero for projects.
- **New Project wizard** (`/child/new`):
  - Idea capture by **text**, **voice** (browser speech recognition with graceful fallback), or **image** upload (stored locally as a data URL).
  - **Idea analysis**: a local rule-based analyzer (`src/lib/ideas.ts`) that classifies the idea, suggests a project category, a title, a summary, an estimated duration, safety notes, a tool list (owned / missing), and step-by-step instructions — also kept as the offline/rate-limited fallback.
  - **Malmoos Smart Assistant (AI)**: the idea is sent from the browser (keyless) to an OpenAI-compatible endpoint (`https://text.pollinations.ai/openai`, model `openai-fast`, `response_format: json_object`) which returns a kid-safe JSON plan: title, category, summary, 3–4 steps with checklists and hints, possibly missing tools, skills, badge, and a safety note. Responses are validated and sanitized (Latin text stripped, structure enforced); on network failure or rate limit the app falls back to the local engine with a friendly toast.
  - **"Suggest ideas" button**: the AI proposes 3 safe hands-on project ideas based on the child's age and interest, selectable with one tap.
  - **Mode choice**: *Family project* (invite family members from the family list, each with accept/pending status) or *Solo project*.
  - **Tools check**: owned / missing tools, plus **alternative suggestions** (e.g., "بديل متاح في البيت") that a parent must approve before the project starts.
- **Projects list** (`/child/projects`) — all projects with status, mode, and a light-mauve hero header.
- **Project execution page** (`/child/project/:projectId`):
  - 4-step guided flow with per-step checklists, durations, safety hints, and encouraging hints revealed on demand. The "Let's think together" panel includes ready-made hints, a field to describe the problem, and a **personalized AI hint** (Socratic style: one small experiment or question, never the full solution, with immediate safety guidance if anything dangerous is mentioned).
  - Progress bar, step completion, celebration state, and **project completion capture** (final title, what I learned, total time, optional photo).
  - Shows family encouragements received (stars, badges, messages).
- **Achievement Tree** (`/child/tree`) — a visual growing tree scene (soft purple → sky → meadow gradient) where each completed project becomes a leaf/fruit; tapping a node opens **Project Detail** (`/child/tree/:projectId`) with the child's reflection, skills, and story.
- **Badges Cabinet** (`/child/badges`) — all badges with earned/locked state and descriptions.
- **Story Writer** (`/child/project/:projectId/story`) — guided story builder (title, excerpt, body, what I learned, skills) that submits an article into the publishing pipeline.
- **Story Status** (`/child/published/:articleId`) — tracks the article through *draft → pending parent → pending review → published / changes requested* with feedback shown to the child.
- **Notifications** — role-scoped notification bell with unread counts and deep links.

### 2.4 Parent / Family Experience
- **Family Home** (`/family`) — children switcher (محمد and سعود in demo data), per-child summary cards, pending items, and a light-mauve stat strip.
- **Child Dashboard** (`/family/child/:childId`) — the child's projects, progress, badges, and published stories from the parent's view (no private raw drafts).
- **Encourage Page** (`/family/encourage/:projectId`) — send encouragement: choose stars, attach badges, and write a message; it appears instantly in the child's workspace.
- **Parent Approval** (`/family/approval/:articleId`) — review a story submitted by the child and approve it or return it with a note.
- **Link School** (`/family/link-school`) — link a child to a school/class using an invite code (demo code **MLM-4826**); validates active codes, tracks uses, and updates the link state.
- **Add child** — add another child with name, age, grade, and family members.

### 2.5 Teacher Experience
- **Review List** (`/school/review`) — articles waiting for review, with filters and status chips.
- **Review Detail** (`/school/review/:articleId`) — read the child's story and learning reflection, publish it to the newspaper, or request changes with a note.
- **Newspaper** (`/school/newspaper`) and **Article Page** (`/school/newspaper/:articleId`) — the school's published paper with featured articles, likes, and comments counters; children can like articles.
- **Dashboard & homeroom view** — published stories by class, review queue, and the publishing pipeline.

### 2.6 School Admin Experience
- **Admin Dashboard** (`/school`) — stat cards (teachers, classes, published articles, pending review — mauve accent), codes overview, and quick actions.
- **Faculty** (`/school/faculty`) — teacher list with subject, status (active/pending), avatar colors including soft mauve; **add teacher** form.
- **Invite Codes** (`/school/codes`) — generate codes per class (e.g., `MLM-4826`, `MLM-7391`), copy, revoke, and track usage counts and status.
- **Add class** — name, grade, assigned teacher, student count.

### 2.7 Cross-cutting
- **Demo role switching** — one click on the landing page for each role; **Reset demo** restores the seeded state at any time.
- **Notifications per role** with unread badges and mark-as-read.
- **Toasts** for success/error feedback.
- **Dark mode** — full token-level dark theme; toggle persists.
- **Responsive layout** — desktop, tablet, and mobile breakpoints; the landing page collapses to a single column with a resized blob so nothing overlaps.
- **Empty states**, modals, and accessible labels across the app.

---

## 3. Demo Access

| Role | How to enter | Demo identity |
| --- | --- | --- |
| Child | "دخول كطفل" on landing | محمد (child `c1`) |
| Parent | "دخول كوالد" on landing | ولدان: محمد (`c1`) وسعود (`c2`) |
| Teacher | "دخول كمعلم" on landing | أ. سارة |
| School Admin | "دخول كإدارة مدرسة" on landing | أ. عبدالعزيز الدوسري |

- **Invite code for linking a child to a school:** `MLM-4826` (also `MLM-7391` active, `MLM-2150` used).
- Seeded demo content includes multiple projects (e.g., **صاروخي الأول**, **حديقتي الصغيرة**, **بيتي الذكي**), seeded articles, notifications, teachers, classes, and invite codes.

---

## 4. Design System

### 4.1 Brand & Logo
- **Magic pen logo**: a tilted pen with a pink body (`#f78fb3`), lime-green cap and nib (`#b7dc3a`), dark plum outline (`#2a1e22`), and two sparkles (green top-left, pink bottom-right).
- Displayed inside a **milky-white rounded badge** (`#fdfbf5`) with a hard dark border and offset shadow, containing the name **ملموس** and the sub-line **MALMOOS** (letter-spaced, muted mauve `#8a6f74`).
- The same pen artwork is used for the **favicon** (`public/favicon.svg`) on a matching tile.

### 4.2 Color Palette
| Token | Light | Purpose |
| --- | --- | --- |
| `--lime` | `#b7dc3a` | Primary warm green |
| `--lime-bright` | `#cbe55a` | Highlights |
| `--lime-soft` | `#e4ecb6` | Soft washes |
| `--lime-pale` | `#f5f7dc` | Section tint |
| `--mauve` | `#ddc4e8` | Soft mauve accent |
| `--mauve-soft` | `#efe2f5` | Mauve washes |
| `--mauve-pale` | `#f7f1fa` | Background tint |
| `--blush` / `--clay` | soft pink / clay | Warm secondary accents |
| `--plum` / ink | `#2a1e22` | Outlines, text, shadows |
| paper / surface | `#fcfaf6` / milky white | Cards and logo tile |

- The green family is a **warm lime** (not cold green), paired with **light mauve** accents for hero headers, stat cards, avatars, and the page's background radial glow.
- Dark theme redefines all tokens (`--lime-pale: #2b2f14`, `--mauve-pale: #2c2133`, `--mauve-soft: #3f2e47`, etc.).
- The page background carries a subtle dotted grid plus a pale-mauve radial glow at the top edge.

### 4.3 Typography
- **Display / headings:** *Baloo Bhaijaan 2 Variable* — rounded, friendly, high weight.
- **Body / UI / accent:** *Cairo Variable* — clean, legible Arabic UI font.
- Loaded as self-hosted variable fonts through Fontsource (`@fontsource-variable/baloo-bhaijaan-2`, `@fontsource-variable/cairo`), so no external font requests at runtime.
- Type scale uses `clamp()` for headings; body text 13–15px with generous 1.7–1.85 line-height for Arabic readability.

### 4.4 Visual Language & Components
- Neo-brutalist cards: 2px dark borders, 14–28px radii, hard offset shadows, slight rotations on playful stickers.
- Components in `src/components/ui.tsx`: `Logo`, `Sparkles`, `StarBurst`, `Stars`, `Avatar`, `SectionTitle`, `EmptyState`, `Modal`, `PageHero` (tones: lime, blush, plum, cream, **mauve**), `ToastProvider` / `useToast`.
- App shell in `src/components/Shell.tsx`: role-based sidebar/topbar, notifications bell, theme toggle, role switcher, logout.
- Illustrations in `public/assets/` (`hero.png`, `rocket.png`, `robot.png`, `smarthome.png`, `garden.png`) were recolored to the warm-green palette with a Node.js PNG pipeline (zlib inflate/deflate + CRC32) so all artwork matches the brand.

---

## 5. Screens & Routes

| Route | Screen |
| --- | --- |
| `/` | Landing / login with demo role buttons |
| `/signup` | Sign-up (parent, teacher, school, child) |
| `/onboarding/child` | Child onboarding |
| `/school/register` | School registration |
| `/child` | Child home |
| `/child/new` | New project wizard (idea → analysis → mode → tools) |
| `/child/projects` | Child projects list |
| `/child/project/:projectId` | Project execution (steps, hints, capture, completion) |
| `/child/project/:projectId/story` | Story writer |
| `/child/published/:articleId` | Story status tracker |
| `/child/tree` | Achievement tree |
| `/child/tree/:projectId` | Tree project detail |
| `/child/badges` | Badges cabinet |
| `/family` | Family home (children switcher) |
| `/family/child/:childId` | Child dashboard (parent view) |
| `/family/encourage/:projectId` | Send encouragement |
| `/family/link-school` | Link child with invite code |
| `/family/approval/:articleId` | Parent story approval |
| `/school` | School admin dashboard |
| `/school/faculty` | Faculty / teachers |
| `/school/codes` | Invite codes |
| `/school/review` | Teacher review list |
| `/school/review/:articleId` | Teacher review detail |
| `/school/newspaper` | School newspaper |
| `/school/newspaper/:articleId` | Article page |

All authenticated routes share `RequireAuth` → `AppShell`; unknown paths redirect to the signed-in role's home.

---

## 6. Architecture & Tech Stack

| Layer | Technology |
| --- | --- |
| UI library | **React 19** (function components + hooks) |
| Language | **TypeScript 5.7** (strict project build via `tsc -b`) |
| Build tool | **Vite 6** + `@vitejs/plugin-react` |
| Routing | **React Router v7** (`BrowserRouter`, nested routes, role guard) |
| Icons | **lucide-react** |
| Fonts | **Fontsource** variable packages (Baloo Bhaijaan 2, Cairo) |
| Styling | Plain CSS with custom properties, logical properties (`inset-inline-*`, `padding-inline`, `margin-inline`) for RTL; 12 focused stylesheets imported from `src/index.css` |
| AI assistant | **Pollinations.ai** OpenAI-compatible text API (`POST https://text.pollinations.ai/openai`, model `openai-fast`, `response_format: json_object`), called keyless from the browser in `src/lib/ai.ts`: project plan generation, idea suggestions, and Socratic hints. Includes a kid-safe Arabic system prompt, JSON validation/sanitization, free-tier limit handling (1 reply / 45 s per network) via a `localStorage` cooldown with countdown, auto-wait and retry, and graceful fallback to the local rule-based engine |
| State | React Context store (`src/store.tsx`) with a single reducer-style `setState` API |
| Persistence | `localStorage` under key **`malmoos-app-v3`** (versioned; seed re-hydrates on reset) |
| Media | Local data-URL image uploads; bundled PNG assets; optional Web Speech API for voice idea input with typing fallback |
| Installable app (PWA) | **vite-plugin-pwa** (Workbox `generateSW`): web app manifest (`manifest.webmanifest`), standalone launch, offline precache of the app shell and fonts, runtime cache for images, auto-updating service worker (`autoUpdate` + `registerSW`), PNG icons (192/512/maskable/apple-touch), and an in-app install button (`src/lib/pwa.ts`, `InstallAppButton`) |
| Hosting | **Qoder Sites** static hosting with SPA fallback, published at https://malmoos-odkzxczfmz0.qoder.website |

### 6.1 Project Structure
```
malmoos/
├── index.html                  # lang="ar" dir="rtl", theme-color, favicon, apple-touch-icon, PWA meta
├── vite.config.ts              # React plugin + VitePWA manifest & Workbox config
├── public/
│   ├── favicon.svg             # magic-pen tile favicon
│   ├── apple-touch-icon.png    # 180×180 iOS home-screen icon
│   ├── icons/                  # icon-192.png, icon-512.png, maskable-512.png
│   └── assets/                 # recolored illustrations
├── src/
│   ├── main.tsx                # font imports, service-worker registration, entry
│   ├── vite-env.d.ts           # Vite + vite-plugin-pwa client types
│   ├── App.tsx                 # routes + role guard
│   ├── index.css               # imports all stylesheets
│   ├── types.ts                # AppState, Project, Article, Child, Teacher, ...
│   ├── data.ts                 # badges, tools, seed projects/articles/codes
│   ├── store.tsx               # StoreProvider + useStore (all actions)
│   ├── lib/ideas.ts            # local idea analyzer, upload helper, code generator
│   ├── lib/pwa.ts              # usePwaInstall hook (beforeinstallprompt, iOS hint, standalone detection)
│   ├── components/
│   │   ├── ui.tsx              # Logo, PageHero, Modal, Toast, Avatar, ...
│   │   └── Shell.tsx           # role-based app shell
│   ├── pages/
│   │   ├── Auth.tsx            # landing, signup, onboarding, school register
│   │   ├── child/ChildHome.tsx # child home + projects
│   │   ├── NewProject.tsx      # 5-phase idea wizard
│   │   ├── ProjectExecution.tsx
│   │   ├── TreePages.tsx       # tree, detail, badges
│   │   ├── StoryPages.tsx      # writer + status
│   │   ├── Family.tsx
│   │   ├── SchoolAdmin.tsx
│   │   ├── SchoolReview.tsx
│   │   ├── Newspaper.tsx
│   └── styles/
│       ├── base.css, shell.css, auth.css, child.css, wizard.css,
│       ├── execution.css, tree.css, story.css, family.css, school.css,
│       └── newspaper.css, responsive.css
```

### 6.2 State Model (`AppState`)
`version`, `theme`, `session` (role or null), `activeChildId`, `children`, `projects`, `articles`, `notifications`, `school`, `teachers`, `classes`, `inviteCodes`, `familyMembers`.

Store actions: `login`, `logout`, `toggleTheme`, `selectChild`, `addProjectFromAnalysis`, `updateProject`, `completeProject`, `sendEncouragement`, `submitStory`, `approveParent`, `rejectParent`, `approveArticle`, `requestChanges`, `toggleLike`, `addTeacher`, `addClass`, `generateInviteCode`, `revokeInviteCode`, `linkChildToSchool`, `addChild`, `markNotificationsRead`, `pushNotification`, `resetDemo`.

### 6.3 Key Workflows
1. **Idea → project**: `analyzeIdea()` (keyword scoring + templates) returns category, title, summary, duration, steps with checklists/hints, tools with ownership, and safety notes → wizard lets the child choose family/solo mode, confirm tools and alternatives → `addProjectFromAnalysis()`.
2. **Execution → completion**: step checks update via `updateProject()`; finishing opens capture → `completeProject()` records reflection, time, and photo, marks status completed, adds a tree node/badges, and notifies family.
3. **Family encouragement**: `sendEncouragement()` adds stars/badges/message and notifies the child.
4. **Publishing pipeline**: `submitStory()` → `pending_parent`; `approveParent()` → `pending_review` (or `rejectParent(note)` → `changes_requested`); `approveArticle()` → `published` (or `requestChanges(note)`); published articles appear in the newspaper with likes/comments.
5. **School linking**: admin generates invite codes per class → parent enters code → `linkChildToSchool()` validates status and increments uses.
6. **Privacy separation**: each role only receives its own notifications and views; parent/teacher see submitted work, not raw child drafts.

---

## 7. Quality Assurance Performed

- `npm run build` (`tsc -b && vite build`) passes cleanly; production bundle output verified in `dist/`.
- Browser-verified screens in the built-in browser across light and dark themes: landing page (desktop + narrow), child home, projects (mauve hero), badges, tree, family dashboards, newspaper — including computed-style checks confirming the new fonts and palette tokens are active.
- Responsive check on the landing page: single-column layout at ≤1080px resizes the blob so the headline, paragraph, hero image, and notes never overlap; ≤600px hides floating notes.
- Published site re-verified live at the demo URL (title, RTL layout, fonts, rendered hero).
- Demo state reset verified (`localStorage` cleared → fresh seed state).
- PWA verified on the production build (`npm run preview`): manifest linked and fetched, service worker registered/activated and controlling the page, icons served, install button shown on the landing page and in the app top bar (native prompt when available, step-by-step hint on iOS/unsupported browsers), no console errors.

---

## 8. Running Locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build to dist/
npm run preview   # serve the production build
```

Requirements: Node.js 20+ (developed on Node 24), npm. No environment variables, no API keys, no network calls at runtime.

---

## 9. Demo Link

**https://malmoos-odkzxczfmz0.qoder.website**

Open the link, pick any of the four demo roles on the landing page, and explore. Use **إعادة تعيين التجربة** (Reset demo) in the menu to restore the seeded data at any time. Use invite code **MLM-4826** when linking a child to a school as a parent.

### Install as an App

Malmoos is a Progressive Web App, so it installs like a native app with its own name and icon:

- **Android / Windows / Chrome / Edge:** tap the **ثبّت «ملموس» كتطبيق على جهازك** button on the landing page (or the download icon in the app top bar), or choose *Install app* from the browser menu.
- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**.
- **macOS (Safari 17+):** *File → Add to Dock*.

Once installed it runs in its own standalone window with the Malmoos icon, no browser bar, and opens offline for the app shell and previously loaded pages; data stays on the device in `localStorage`.
