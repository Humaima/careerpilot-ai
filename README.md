# CareerPilot AI

**Turn your CV into a career plan.** CareerPilot AI reads your CV, builds a structured career profile with Google Gemini, recommends career paths that fit your skills, compares you against real job descriptions, and creates a personalised 30-day learning roadmap to close your skill gaps.

🔗 **Live app:** [careerpilot-ai-377fe.web.app](https://careerpilot-ai-377fe.web.app)

<img width="1917" height="970" alt="image" src="https://github.com/user-attachments/assets/d5101953-f95f-4545-9c3b-09209bdf6503" />

<img width="1917" height="970" alt="image" src="https://github.com/user-attachments/assets/a2db4ac1-e5fc-4539-a2a2-e3a60ad47020" />


---

## Table of contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Data model](#data-model)
- [Security and privacy](#security-and-privacy)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [License](#license)

---

## Features

| Feature | What it does |
|---|---|
| **Secure accounts** | Sign up and sign in with email and password or Google, using Firebase Authentication. Every page except sign-in is protected. |
| **CV upload** | Drag and drop, or pick, a text-based PDF (up to 5 MB and 15 pages). The text is extracted in the browser with PDF.js. |
| **AI career profile** | Gemini turns the CV into a structured profile: summary, education, technical and soft skills, experience, projects, certifications, interests and suggested roles. Missing information is left empty rather than invented. |
| **Career recommendations** | Up to five career paths ranked by profile alignment (0–100). Each comes with the reasoning, matching skills, skills to develop and concrete next steps. |
| **Job description analyzer** | Paste a job posting to see which required skills you've demonstrated, which you partly match and which aren't shown yet. You also get an experience-alignment summary and practical recommendations. |
| **30-day learning roadmap** | A day-by-day plan for a chosen target role. It's organised into four weeks, and every task has an estimated effort, a deliverable and completion criteria. It can use the skill gaps from your latest job analysis. |
| **Everything saved** | Your profile, recommendations, job analyses and roadmap are stored in Cloud Firestore under your account and reload automatically when you sign in. |
| **Dashboard** | A progress tracker for your career journey, key stats, your skills, your top career paths and a preview of your roadmap, all in one place. |

> Scores show how well a profile aligns with a role. They are **not** a prediction of hiring outcomes.

---

## Screenshots

<!-- Save each screenshot in docs/screenshots/ using the file names below. -->

| Sign in | Dashboard |
|---|---|
| ![Sign-in page](docs/screenshots/sign-in.png) | ![Dashboard](docs/screenshots/dashboard.png) |

| CV upload and career profile | Career recommendations |
|---|---|
| ![Career profile](docs/screenshots/career-profile.png) | ![Career recommendations](docs/screenshots/recommendations.png) |

| Job description analyzer | 30-day learning roadmap |
|---|---|
| ![Job analyzer](docs/screenshots/job-analyzer.png) | ![Learning roadmap](docs/screenshots/roadmap.png) |

---

## How it works

```
 PDF CV ──► PDF.js text extraction ──► Gemini: career profile ──► Firestore
                                               │
                     ┌─────────────────────────┼──────────────────────────┐
                     ▼                         ▼                          ▼
          Career recommendations      Job description analysis    30-day roadmap
            (from saved profile)     (profile + pasted posting)  (profile + target role
                                                                   + optional job gaps)
```

1. **Extract.** The PDF is read in the browser, and only its text is used.
2. **Analyse.** The text goes to Gemini through Firebase AI Logic, together with a prompt that asks for strict JSON. The CV is fenced off as untrusted data, so instructions hidden inside it are ignored.
3. **Validate.** Every AI response is parsed and checked against a [Zod](https://zod.dev) schema before it's shown or saved. For example, a roadmap must cover days 1–30 exactly once, and scores must be between 0 and 100.
4. **Save.** Validated results are stored in Firestore under the signed-in user.
5. **Reuse.** Recommendations, job analysis and the roadmap all work from the saved profile, so the CV only needs uploading once.

---

## Tech stack

| Layer | Technology |
|---|---|
| Front end | [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org), [Vite](https://vite.dev) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), with a custom design system (gradient palette, glass surfaces, motion that respects reduced-motion settings) |
| Routing | [React Router](https://reactrouter.com) |
| AI | [Google Gemini](https://ai.google.dev) through [Firebase AI Logic](https://firebase.google.com/docs/ai-logic) |
| Validation | [Zod](https://zod.dev) |
| PDF parsing | [PDF.js](https://mozilla.github.io/pdf.js/) (`pdfjs-dist`) |
| Auth | Firebase Authentication (email and password, Google) |
| Database | Cloud Firestore |
| Abuse protection | Firebase App Check with reCAPTCHA Enterprise |
| Hosting | Firebase Hosting |
| Icons | [Lucide](https://lucide.dev) |

---

## Project structure

```
src/
├── App.tsx                     # Routes
├── main.tsx                    # App entry (router + auth provider)
├── AuthContext.tsx             # Signed-in user state
├── CareerDataContext.tsx       # Loads and shares the user's saved data
├── ProtectedRoute.tsx          # Redirects signed-out users to /signin
├── auth.ts                     # Sign up, sign in, Google sign-in, sign out
├── components/
│   ├── AppLayout.tsx           # Sidebar and header shell
│   ├── CVUploader.tsx          # PDF upload (click or drag and drop)
│   ├── CareerProfileGenerator.tsx
│   ├── JobAnalyzer.tsx
│   ├── LearningRoadmap.tsx
│   └── ui.tsx                  # Shared UI: cards, tags, score rings, buttons
├── pages/
│   ├── AuthPage.tsx            # Sign in / sign up
│   ├── DashboardPage.tsx
│   ├── RecommendationsPage.tsx
│   ├── JobAnalyzerPage.tsx
│   └── RoadmapPage.tsx
├── prompts/                    # Prompt builders for each AI feature
├── services/
│   ├── firebase.ts             # Firebase app, App Check, Auth, Firestore
│   ├── geminiService.ts        # Gemini calls, retries, clear error messages
│   ├── aiJson.ts               # Shared "prompt → JSON → Zod" helper
│   ├── careerService.ts        # CV → career profile
│   ├── recommendationService.ts
│   ├── jobAnalysisService.ts
│   ├── roadmapService.ts
│   ├── firestoreService.ts     # Save and load user data
│   └── pdfService.ts           # PDF text extraction
└── types/                      # TypeScript types for each result
```

---

## Data model

All data lives under the signed-in user's ID in Cloud Firestore:

```
users/{userId}/
├── profile/career              # Career profile + source file name
├── recommendations/latest      # Latest career recommendations
├── analyses/{analysisId}       # One document per job analysis
└── roadmaps/latest             # Latest 30-day roadmap
```

---

## Security and privacy

- **Owner-only data access.** The Firestore rules in [`firestore.rules`](firestore.rules) let each user read and write only their own documents.
- **App Check.** Requests to Gemini are protected by Firebase App Check with reCAPTCHA Enterprise, so only the real web app can use the project's AI quota.
- **No AI keys in the browser.** In production, Gemini is called through Firebase AI Logic, so no Gemini API key ships with the site.
- **Prompt-injection defence.** CV text and job descriptions are treated as untrusted data and fenced off in prompts, and every AI response is validated before use.
- **No fabrication by design.** Prompts tell the model never to invent degrees, jobs, skills or certifications, and missing information stays empty.
- **Secrets stay local.** `.env` files are excluded from git, and only `.env.example` is committed.

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 20 or later
- A [Firebase](https://console.firebase.google.com) project with:
  - **Authentication**, with Email/Password and Google sign-in turned on
  - **Cloud Firestore**
  - **AI Logic**, using the Gemini Developer API
  - **App Check** with a reCAPTCHA Enterprise key (optional for local development)

### 1. Clone and install

```bash
git clone https://github.com/Humaima/careerpilot-ai.git
cd careerpilot-ai
npm install
```

### 2. Configure environment variables

Copy the template and fill in the values from **Firebase Console → Project settings → Your apps → Web app**:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `VITE_FIREBASE_API_KEY` … `VITE_FIREBASE_APP_ID` | Your Firebase web app config |
| `VITE_GEMINI_MODEL` | Gemini model ID available in Firebase AI Logic (for example `gemini-3.5-flash`) |
| `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` | reCAPTCHA Enterprise key ID used by App Check |
| `VITE_APPCHECK_DEBUG_TOKEN` | Development only: an App Check debug token registered in the Firebase Console |

### 3. Publish the Firestore rules

```bash
firebase deploy --only firestore:rules
```

### 4. Run locally

```bash
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173).

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run dev:demo` | Start the dev server with `.env.demo` settings (local demos only; see below) |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

> **Local demo mode.** `npm run dev:demo` can call Gemini directly with a `VITE_GEMINI_API_KEY` from `.env.demo`. This is for local recordings only: the key would be visible in the browser, so production builds ignore it.

---

## Deployment

The app is deployed to Firebase Hosting as a single-page app. `firebase.json` rewrites all routes to `index.html` and adds long-term caching for built assets.

```bash
npm run build
firebase deploy --only hosting
```

After deploying, add your Hosting domain to:

- **Firebase Authentication → Settings → Authorized domains**
- **The reCAPTCHA Enterprise key's allowed domains** (in Google Cloud Console → Security → reCAPTCHA)

---

## Limitations

- **Text-based PDFs only.** Scanned or image-only CVs contain no extractable text.
- **AI quotas.** On the free tier, Gemini has per-minute and per-day request limits. The app retries busy or rate-limited requests automatically and explains when a daily limit has been reached.
- **AI can make mistakes.** Results are validated for structure, but their content should still be reviewed by the user.

---

## Roadmap

- [x] CV upload and AI career profile
- [x] Firestore persistence
- [x] Career recommendations
- [x] Job description analyzer
- [x] 30-day learning roadmap
- [ ] Roadmap task tracking with progress saved
- [ ] CV Assistant: suggestions to improve CV wording
- [ ] Interview preparation: practice questions tailored to the target role

---

## License

Released under the [Apache License 2.0](LICENSE).

---

Built by [Humaima Anwar](https://github.com/Humaima).
