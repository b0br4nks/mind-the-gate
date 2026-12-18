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
- Line colors show difficulty, light to dark: L1 yellow, L2 cyan, L3 blue, L4 violet, L5 black (drawn white on the dark theme). Tokens `--line-N`, plus `--line-N-ink` (text-safe variant) and `--on-line-N` (text on the color); components get them through `lineVars(line)` as `--c`, `--c-ink`, `--on-c`. Lines never use green or red: those are reserved for pass and block.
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
| 1.1 | Basics | Why automate | Manual deploy vs automated deploy side by side, timer and error counter (**BUILT**) |
| 1.2 | Basics | What is a pipeline | Push a commit, follow it through trigger, build, tests, artifact, deploy (**BUILT**) |
| 1.3 | Basics | CI, continuous delivery, continuous deployment | A switch moves the human approval point (**BUILT**) |
| 1.4 | Basics | Reading a pipeline file | Hover a YAML line, the matching part of the diagram lights up (**BUILT**) |
| 1.5 | Basics | When it breaks | Fail a test, read the log, fix and re-run (**BUILT**) |
| 1.6 | Basics | Environments and promotion | Promote a build dev to staging to prod, with rollback (**BUILT**) |
| 2.1 | Security enters | Where security fits | Place a bug at each stage, compare fix cost (shift left) (**BUILT**) |
| 2.2 | Security enters | Threat model of a pipeline | Click each part to see what an attacker could do (**BUILT**) |
| 2.3 | Security enters | Secrets | Commit a password, delete it, find it again in Git history and in logs (**BUILT**) |
| 2.4 | Security enters | SAST | Inject an SQL injection, scanner flags the line (**BUILT**) |
| 2.5 | Security enters | Dependencies (SCA) | Explore a dependency tree, watch a CVE spread (**BUILT**) |
| 2.6 | Security enters | Containers | Open an image layer by layer, find what should not be there (**BUILT**) |
| 2.7 | Security enters | Infrastructure as code | Toggle a misconfiguration, IaC scanner reacts (**BUILT**) |
| 2.8 | Security enters | DAST | Attack a running test app, find what SAST missed (**BUILT**) |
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

- Stack: Vite 8, React 19, TypeScript 7, oxlint. No router, i18n or animation library: small in-house versions.
- **Layout: one screen, no page scroll** (`100dvh`). Desktop has three zones: left line rail (chapter navigation drawn as the line diagram inside a metro car), center (chapter head, stage toolbar, animated stage, step timeline drawn as a small metro line), right panel (step card with key idea and previous / next, then Detail and Objectives tabs). Below 900px: stage and timeline on top, tabs Step / Detail / Objectives below, the rail becomes a drawer. Only inner panels may scroll. We borrow the zone organisation of step-through primers, never their look.
- `src/data/network.ts`: lines and chapters (title + one-line pitch), the single source of truth. Set `available: true` when a chapter ships.
- `src/chapters/types.ts`: the chapter contract (`ChapterDef`: steps with kind concept / practice / challenge, objectives, `Stage` and `Detail` components). `src/chapters/registry.ts`: register built chapters here.
- `src/chapters/why-automate/`: chapter 1.1, 8 steps. Two parallel tracks (by hand / pipeline) with two motion engines, servers at the terminus, a server-count race (1, 3, 8), the Knight Capital incident (SEC order 34-70694, verified), a "be the human" command game, and a challenge of three incident tickets where the learner clicks the manual gesture that failed before the pipeline replays the deploy.
- `src/chapters/what-is-a-pipeline/`: chapter 1.2, the template for new chapters. 8 steps (depot, 5 stations, "break a test" playground, 3-question challenge that marks the chapter done). `content.ts` holds all texts, `Stage.tsx` the diagram and runner console, `Detail.tsx` the inspect tab.
- `src/chapters/ci-cd/`: chapter 1.3, 5 steps (intro, CI, delivery, deployment, quiz). Six stations, an approval gate (with a human figure) that slides along the line per practice (CI stops after tests, delivery waits before prod with an Approve button, deployment has no gate), an automation band, and the approval written in YAML (GitHub required reviewers, GitLab `when: manual`).
- `src/chapters/read-pipeline-file/`: chapter 1.4, 5 steps. The real pipeline file as a keyboard listbox (hover, click, up and down arrows), each line explained in plain words by regex rules in `content.ts` for both syntaxes, a small vertical line whose station lights up, a "click the right line" challenge, and a GitHub / GitLab phrasebook in Detail.
- `src/chapters/when-it-breaks/`: chapter 1.5, 6 steps. Per-stack failing runs (vitest, pytest, go test) with every log line tagged by role (name, cause, location, summary, exit) in `stacks.ts`, a code pane with the bug (case-sensitive coupon check) and its test, a "click the cause" hunt, three reactions (fix the code, skip the test, re-run as is) with honest outcomes, and a challenge of three red runs (network timeout at build, real bug, outdated test) where the learner picks the reaction that fits.
- `src/chapters/environments/`: chapter 1.6, 6 steps. Build, dev, staging, prod with a card per environment (version, checksum, error meter or config), promotion of one artifact, a production incident and a timed rollback that counts failed requests. The challenge plays three cases on the cards: a rebuilt artifact (fingerprint mismatch), staging pointing at the prod database, and picking the right rollback target.
- `src/chapters/where-security-fits/`: chapter 2.1, 4 steps. Five stations (laptop, review, CI, staging, prod): send the SQL injection bug to a station and compare who fixes it and how long it takes (orders of magnitude, the "100 times more expensive" figure is flagged as unsourced in Detail), see which problems each station can detect, then place three checks (secret scan, SAST, DAST) on the right stations.
- `src/chapters/threat-model/`: chapter 2.2, 5 steps. The pipeline as a line (repo, runner, registry, prod) with branches (dependencies, third-party tools, secrets). Each part has a threat, a verified incident (PHP git server 2021, event-stream, Codecov, SolarWinds SUNSPOT, CircleCI 2023) and a defense pointer; attacks are drawn as red dashed paths, the challenge has the learner find the entry point of three scenarios.
- `src/chapters/sast/`: chapter 2.4, 5 steps. The search handler of 2.1 per stack: a rigged search (UNION) builds the query live and leaks users, a Semgrep-style scan marks source and sink and stops the train at the gate, a concatenation / parameterized switch, a false positive (ORDER BY from an allowlist: mark it with nosemgrep, not by turning the rule off), and a challenge that triages three findings (SQL injection, constant table name, shell command). Cites MOVEit (CISA AA23-158A).
- `src/chapters/dependencies/`: chapter 2.5, 5 steps. A dependency tree drawn as metro branches (4 direct, 7 transitive, dev ones dashed). Package names and vulnerability ids are made-up examples, Log4Shell (CISA) is the real reference. The flaw spreads up level by level, npm audit / pip-audit / govulncheck output per stack, forcing the fixed version (npm overrides, pinned requirement, go get), and a challenge of three alerts solved by clicking the direct dependencies that bring the vulnerable package.
- `src/chapters/containers/`: chapter 2.6, 5 steps. The image as a line of layers with their weight (real compressed sizes of the official base images, checked on Docker Hub), the .env left in a COPY layer that RUN rm does not erase (extraction with docker save), .dockerignore, a Trivy scan (counts are labeled as an example), a single-stage / multi-stage switch (slim, distroless for Go, non-root USER), and a Dockerfile review challenge (latest tag, secret in ENV, USER root). Cites the Codecov 2021 statement.
- `src/chapters/secrets/`: chapter 2.3, 5 steps. Git history drawn as a line with HEAD as the train: commit a password, "remove" it and find it again in the old commit, leak it through CI logs (masking misses base64 and URL-encoded values), stop it with a gitleaks gate, then a hunt for the 4 leaks across commits and log lines. Detail has the ordered response (revoke first) and secret scanning snippets.
- `src/chapters/iac/`: chapter 2.7, 5 steps. A cloud map (internet band, AWS account box, load balancer, app, database on the request line, buckets on a branch) with a door per resource drawn from the internet: line color when public by design (443, images bucket), red marching path when it should not be open. main.tf is folded around each setting after the first step. Toggle three values and see what an attacker gets (nmap, psql, curl), a Checkov gate that blocks apply until the flagged lines are fixed (rule ids and titles from the Checkov index, passed counts are examples), drift made in the console that only `terraform plan -detailed-exitcode` sees (exit 2), and a challenge where the learner closes the risky doors on the map without taking the site or its images down. Cites the Toyota notice of 2023-05-12.
- `src/chapters/dast/`: chapter 2.8, 5 steps. Build, Staging, a DAST gate, Prod. Three curl probes on staging per stack (missing headers, unprotected cookie, stack trace from debug mode), ZAP baseline (passive, WARN, exit 2, the train passes) against full scan (active, XSS 40012 set to FAIL in rules.tsv, exit 1, the gate blocks), scanning with a test account (more pages, anti-CSRF alert), three fixes per stack then a re-run that opens the gate, and a line 2 recap challenge: for five problems, click the check station (Secrets, SAST, SCA, Image, IaC, DAST) that catches it first. ZAP alert ids, names and exit codes checked against the ZAP docs; zaproxy/action-baseline pinned by SHA (v0.15.0); GitLab's own DAST needs Ultimate, so the GitLab snippet runs the ZAP image. Cites OWASP Top 10 2025 A02.
- `src/lib/useReached.ts`: index of the last station a train has reached, re-rendering only when it changes.
- `src/data/stacks.ts`: commands, log output and full pipeline files (GitHub Actions and GitLab CI) for the three example stacks **Node/TS, Python, Go**. Examples always show both CI syntaxes. Action versions in snippets live in one `ACTIONS` constant; majors were checked against the GitHub releases on 2026-12-18 (checkout v7, setup-node v7, setup-python v7, setup-go v7, upload-artifact v7, download-artifact v8; gitleaks v8.30.1, trivy-action v0.36.0 pinned by SHA in 2.6, hashicorp/setup-terraform v4 and the hashicorp/terraform:1.17 image in 2.7, zaproxy/action-baseline v0.15.0 pinned by SHA in 2.8). Check them again before launch.
- `src/lib/useTrackMotion.ts`: requestAnimationFrame engine. One distance along an SVG path drives both the train and the track fill (stroke-dashoffset), written straight to the DOM. Pause, replay, sequences (`goTo`, `wait`), instant jumps under `prefers-reduced-motion`. Use it for every moving element on a track. A finished run must read as a full line: when the last move reaches the terminus and the train stops short of the end of the path (pill, servers), pass `{ complete: true }` to `goTo` / `set`, the fill then reaches the end exactly as the train stops. A partial fill only ever means a block or a run in progress.
- `src/components/metro/`: `Track`, `Station`, `Train`, `Gate` (tones idle, pass, block, warn). `src/components/shell/`: `LineRail`, `StepTimeline`, `StepCard`, `ChapterScreen`, `HomeScreen`. `src/components/ui/`: accessible `Tabs`, `Icon`, `Code` (YAML file with highlighted lines, command blocks), no quiz component: the owner rejects multiple-choice quizzes, every end challenge is a short scenario played on the diagram (`.choice-row`, `.mini-log` and the `.console.challenge` layout help). Steps citing a real incident set `source` (label + URL), shown under the key idea.
- Expected actions follow one system (end of `src/index.css`): `Ask` / `Cue` in `src/components/ui/Ask.tsx` put the instruction for the next gesture behind a dot that pings while the scene waits (the only looping motion; numbered with `step` when a task takes two gestures). Pickers the learner must use are `.btn.token` buttons with `aria-pressed`, not Tabs (Tabs are for views). Everything clickable now uses the `--action` blue (never the line color, which reads as decoration): action buttons use `.choice-row` or `.is-cta` (tinted, filled when primary, lift on hover, spring on press, one entrance). Things to click during a task get `target` on `Station` or the `.is-target` class (dashed mark, solid on hover).
- `src/lib/prefs.ts` (`nsp-stack`, `nsp-ci`) and `src/lib/progress.ts` (`nsp-progress`): localStorage stores shared through `useSyncExternalStore`. `createShared` in `src/lib/store.ts` is the in-memory variant, for state shared by a stage and its Detail tab.
- Keyboard: arrows change step, R replays, Space pauses; ignored inside tabs and form fields. Code fonts have ligatures turned off so `!=` and `===` read as typed.
- `src/components/MetroMap.tsx`: home network map in metro-plan style on desktop (45 degree bends, lines converging on a central PROD terminus, line 3 ending where line 4 starts, correspondences drawn as walkways between related chapters: 2.5/3.1 and 3.4/4.1, legend, river), single vertical column on phones. Coordinates are hand-placed in `metroLayout()`.
- `src/i18n/strings.ts`: UI strings (`t(key, lang)`), chapter texts are `{ fr, en }` objects next to the content.
- `src/lib/router.ts`: hash routes `#/<lang>/<chapterId>/<step>` (e.g. `#/fr/1-2/3`), so deep links work on GitHub Pages.
- `src/lib/theme.ts` + inline script in `index.html` (no flash on load).
- `.github/workflows/deploy.yml`: lint, `npm audit --audit-level=high`, build, deploy to GitHub Pages. Actions are pinned to full commit SHAs; keep it that way.

Commands: `npm install`, `npm run dev` (http://localhost:5173), `npm run lint`, `npm run build`, `node scripts/fr-spaces.mjs` (puts a non-breaking space before `: ; ! ?` in every `fr:` string literal so French punctuation never wraps alone; run it after writing French text, `--check` only reports).

## Known gaps and next steps

1. Owner review of line 1 (chapters 1.1 to 1.6), the difficulty colors and the home map, then line 2: 2.1 to 2.8 are built and waiting for owner testing, next is line 3 (3.1 to 3.4). The JS bundle is above 500 kB: lazy-load chapters (dynamic import in the registry) during polish.
2. Re-check the action majors in `src/data/stacks.ts` (`ACTIONS`) right before launch.
3. Add Vitest unit tests (router, i18n, stores, pipeline file generator) and a Playwright smoke test (home, chapter, theme, language, no page scroll at 390, 1366 and 1920 px).
4. Push to a public GitHub repository named `next-stop-prod`, then Settings > Pages > Source: GitHub Actions.
5. Open questions for the owner: license, target date. (Settled: examples use Node/TS, Python and Go, with GitHub Actions and GitLab CI.)
