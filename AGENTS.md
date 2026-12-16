# Next Stop: Prod - handoff for the AI coding assistant

You are continuing work on **Next Stop: Prod** (French name: *Prochain arrêt : Prod*), a free, interactive, browser-only course that teaches CI/CD pipelines and DevSecOps, drawn as a **metro map**. You are working with the project owner inside Cursor. The project root is the folder that contains this file (the unzipped `next-stop-prod` folder).

## How to work with the owner

- Talk to the owner in **French**. Write all code, comments, commit messages and technical docs in **English**. Planning documents for the owner are in French.
- No emojis. No em dashes. Keep explanations short unless asked.
- Before a big change, state the plan in 2 to 4 steps and wait for the owner's edits.

## Vision

- Take a learner from "what is a pipeline?" to designing a secure software supply chain by **manipulating animated diagrams**, not reading walls of text.
- Audience: students, junior developers, ops people moving to DevOps. No prior CI/CD knowledge assumed. The course **starts from the basics**.
- Inspired by the step-through format of Dilum Sanjaya's primers (dilum.dev: System Design, Well-Kept Secrets, Protocol Explorer). **Never copy their interface, visual identity, texts or code.** Our identity is the metro map.
- Free hosting: static site on GitHub Pages (Vercel as an alternative). No backend, no tracking, no account.

## Visual identity: the metro map

- Each pipeline is a metro **line**, each stage a **station**, each commit a **train**, security checks are **gates** (portiques) that can stop the train. The final terminus is **PROD**.
- Flat 2D SVG, hand-drawn in React. Color always carries meaning: green passes, red blocks, amber warns.
- Line colors: L1 green, L2 orange, L3 crimson, L4 blue, L5 purple (tokens `--line-1` to `--line-5`).
- Five interaction patterns reused in every chapter:
  1. **Step**: previous / next through a short animated sequence, one idea per step (arrow keys work).
  2. **Toggle**: flip a setting and watch the diagram change.
  3. **Inject**: drop a defect or an attack into the flow and see what catches it.
  4. **Inspect**: click any element (station, job, log line, layer, dependency) to see its detail.
  5. **Challenge**: a short task at the end of each chapter with instant feedback.
- Tone: short sentences, concrete examples, real incidents cited with sources, no fearmongering.

## Hard requirements

- **Light and dark themes**, both designed explicitly. Default follows the OS (`prefers-color-scheme`), a header button forces it, the choice is remembered in `localStorage` (`nsp-theme`). Components and SVGs only use CSS variables from `src/index.css`, never hard-coded colors.
- **French and English** everywhere. FR / EN switch in the header. Default language from the browser. The language lives in the URL, and switching keeps the current chapter and step.
- Works on mobile, keyboard accessible, respects `prefers-reduced-motion`.

## Curriculum (5 lines, 23 stations)

| # | Line | Chapter | What the learner manipulates |
| --- | --- | --- | --- |
| 1.1 | Basics | Why automate | Manual deploy vs automated deploy side by side, timer and error counter |
| 1.2 | Basics | What is a pipeline | Push a commit, follow it through trigger, build, tests, artifact, deploy (**BUILT**) |
| 1.3 | Basics | CI, continuous delivery, continuous deployment | A switch moves the human approval point |
| 1.4 | Basics | Reading a pipeline file | Hover a YAML line, the matching part of the diagram lights up |
| 1.5 | Basics | When it breaks | Fail a test, read the log, fix and re-run |
| 1.6 | Basics | Environments and promotion | Promote a build dev to staging to prod, with rollback |
| 2.1 | Security enters | Where security fits | Place a bug at each stage, compare fix cost (shift left) |
| 2.2 | Security enters | Threat model of a pipeline | Click each part to see what an attacker could do |
| 2.3 | Security enters | Secrets | Commit a password, delete it, find it again in Git history and in logs |
| 2.4 | Security enters | SAST | Inject an SQL injection, scanner flags the line |
| 2.5 | Security enters | Dependencies (SCA) | Explore a dependency tree, watch a CVE spread |
| 2.6 | Security enters | Containers | Open an image layer by layer, find what should not be there |
| 2.7 | Security enters | Infrastructure as code | Toggle a misconfiguration, IaC scanner reacts |
| 2.8 | Security enters | DAST | Attack a running test app, find what SAST missed |
| 3.1 | Supply chain attacks | Typosquatting | Install a typo package, watch its install script |
| 3.2 | Supply chain attacks | Dependency confusion | Fake public package with an internal name wins the build |
| 3.3 | Supply chain attacks | Compromised CI action | Swap a trusted action, secrets leave the runner |
| 3.4 | Supply chain attacks | Poisoned pipeline execution | Malicious PR edits the pipeline itself |
| 4.1 | Defending the chain | Least privilege | Shrink token permissions, replay line 3 attacks |
| 4.2 | Defending the chain | SBOM | Generate a bill of materials, query it when a CVE drops |
| 4.3 | Defending the chain | Signing and provenance | Tamper an artifact, signature check fails, climb SLSA levels |
| 4.4 | Defending the chain | Policy gates | Set severity thresholds, balance blocked threats vs blocked devs |
| 5.1 | Final challenge | Build your pipeline | Assemble a pipeline on a time and noise budget, face an attack wave, get a score |

## Roadmap

1. **Framing** (in progress): name, metaphor, chapter list, visual identity, light and dark mock-ups. Gate: owner approves.
2. **Prototype**: chapter engine (steps, deep links, theme and FR/EN switches, toggle / inject / inspect components), chapters 1.1 and 1.2 in both languages, live on GitHub Pages deployed by its own pipeline. Gate: 3 to 5 testers confirm the format works.
3. **Content**: rest of line 1, then lines 2, 3, 4, one chapter at a time, each with text, diagram, interactions, end challenge, both languages.
4. **Final challenge and polish**: sandbox, accessibility, mobile, translation review, contrast in both themes, performance, public launch.

## Current state of the code

- Stack: Vite 8, React 19, TypeScript 7, oxlint. No router or i18n library: small in-house versions.
- `src/data/network.ts`: lines and chapters, the single source of truth. Set `available: true` when a chapter ships.
- `src/components/MetroMap.tsx`: the home page network map (snake layout, dashed transfers between lines, PROD terminus).
- `src/chapters/WhatIsAPipeline.tsx`: chapter 1.2, 7 steps, animated train, clickable stations, "break a test" playground. Use it as the template for new chapters.
- `src/App.tsx`: home vs chapter page; any chapter other than 1.2 shows "under construction". Register new chapter components here.
- `src/i18n/strings.ts`: UI strings (`t(key, lang)`), chapter texts are `{ fr, en }` objects next to the content.
- `src/lib/router.ts`: hash routes `#/<lang>/<chapterId>/<step>` (e.g. `#/fr/1-2/3`), so deep links work on GitHub Pages.
- `src/lib/theme.ts` + inline script in `index.html` (no flash on load).
- `.github/workflows/deploy.yml`: lint, `npm audit --audit-level=high`, build, deploy to GitHub Pages. Actions are pinned to full commit SHAs; keep it that way.

Commands: `npm install`, `npm run dev` (http://localhost:5173), `npm run lint`, `npm run build`.

## Known gaps and next steps

1. The home map scrolls horizontally on phones (`min-width: 720px`). Design a vertical layout for narrow screens.
2. Extract the reusable pieces of chapter 1.2 (step navigation, train, station, gate, inspect panel) into `src/components/` before writing chapter 1.1.
3. Build chapter 1.1 "Why automate".
4. Add Vitest unit tests (router, i18n) and a Playwright smoke test (home, chapter, theme, language).
5. Push to a public GitHub repository named `next-stop-prod`, then Settings > Pages > Source: GitHub Actions.
6. Open questions for the owner: CI syntax in examples (GitHub Actions only, or GitLab CI too), license, target date.
