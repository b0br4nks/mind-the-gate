# Next Stop: Prod - handoff for the AI coding assistant

You are continuing work on **Next Stop: Prod** (French name: *Prochain arrêt : Prod*), a free, interactive, browser-only course that teaches CI/CD pipelines and DevSecOps, drawn as a **metro map**. You are working with the project owner inside Cursor. The project root is the folder that contains this file (the unzipped `next-stop-prod` folder).

## How to work with the owner

- Talk to the owner in **French**. Write all code, comments, commit messages and technical docs in **English**. Planning documents for the owner are in French.
- No emojis. No em dashes. Keep explanations short unless asked.
- Before a big change, state the plan in 2 to 4 steps and wait for the owner's edits.

## Vision

- Take a learner from "what is a pipeline?" to designing a secure software supply chain by **manipulating animated diagrams**, not reading walls of text.
- Audience: **non-developers** first: marketing directors, project managers, buyers of DevSecOps services, and curious beginners. No prior CI/CD knowledge assumed. The course **starts from the basics**.
- **No code on screen.** No lines of code, no YAML, no terminal output, no commands, no stack picker. Concepts are explained with the metro diagram, plain-language cards (`.card-panes`, `.info-card`, `.fact-list`, `.plan-row`...) and real-world consequences. Technical names may appear once, muted, in the Detail tab ("Technical name") so a reader can look them up. Each Detail tab ends with "Why it matters", "Questions to ask the team" and, when useful, "Common tools" in one sentence. The stage root carries the `is-plain` class. The technical version is kept under the git tag `v0-version-technique`.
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
| 1.2 | Basics | What is a pipeline | Follow a new version through trigger, build, tests, package, deploy (**BUILT**) |
| 1.3 | Basics | CI, continuous delivery, continuous deployment | A switch moves the human approval point (**BUILT**) |
| 1.4 | Basics | Reading a pipeline recipe | Hover a line of the recipe, written in plain words, the matching station lights up (**BUILT**) |
| 1.5 | Basics | When it breaks | Fail a check, read the report, fix and re-run (**BUILT**) |
| 1.6 | Basics | Environments and promotion | Promote a build dev to staging to prod, with rollback (**BUILT**) |
| 2.1 | Security enters | Where security fits | Place a bug at each stage, compare fix cost (shift left) (**BUILT**) |
| 2.2 | Security enters | Threat model of a pipeline | Click each part to see what an attacker could do (**BUILT**) |
| 2.3 | Security enters | Secrets | Save a password, remove it, find it again in the project history and in the log (**BUILT**) |
| 2.4 | Security enters | Code analysis (SAST) | Type a rigged search, the analysis flags the step of the program at fault (**BUILT**) |
| 2.5 | Security enters | Dependencies (SCA) | Explore the component tree, watch a flaw spread (**BUILT**) |
| 2.6 | Security enters | Containers | Open an image layer by layer, find what should not be there (**BUILT**) |
| 2.7 | Security enters | Infrastructure as code | Open or close the accesses of a cloud plan, the plan check reacts (**BUILT**) |
| 2.8 | Security enters | Attack test (DAST) | Visit then attack a running test site, find what code analysis missed (**BUILT**) |
| 3.1 | Supply chain attacks | Lookalike name (typosquatting) | Order a component with one wrong letter, read the store sheets, set up barriers (**BUILT**) |
| 3.2 | Supply chain attacks | False twin (dependency confusion) | Pick the version number of the fake, watch which warehouse delivers (**BUILT**) |
| 3.3 | Supply chain attacks | Borrowed tool, trapped tool | Move the label of a trusted tool, compare label, number and fingerprint (**BUILT**) |
| 3.4 | Supply chain attacks | Poisoned pipeline | Let a stranger's proposal rewrite the recipe, then operate the gate yourself (**BUILT**) |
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
- `src/chapters/why-automate/`: chapter 1.1, 8 steps. Two parallel tracks (by hand / pipeline) with two motion engines, the human's checklist in plain words, servers at the terminus, a server-count race (1, 3, 8), the Knight Capital incident (SEC order 34-70694, verified), a "be the human" game, and a challenge of three incident tickets where the learner clicks the manual gesture that failed before the pipeline replays the deploy.
- `src/chapters/what-is-a-pipeline/`: chapter 1.2, the template for new chapters. 8 steps (depot, 5 stations, "break a test" playground, 3-question challenge that marks the chapter done). `content.ts` holds all texts, `Stage.tsx` the diagram and the card that lists what the station does, `Detail.tsx` the inspect tab.
- `src/chapters/ci-cd/`: chapter 1.3, 5 steps (intro, CI, delivery, deployment, challenge). Six stations, an approval gate (with a human figure) that slides along the line per practice (CI stops after tests, delivery waits before prod with an Approve button, deployment has no gate), an automation band, and a challenge where the learner places the human decision for three teams.
- `src/chapters/read-pipeline-file/`: chapter 1.4, 5 steps. The pipeline file told as a recipe in plain words, shown as a keyboard listbox (hover, click, up and down arrows), each line explained, a small vertical line whose station lights up, and a "click the right line" challenge.
- `src/chapters/when-it-breaks/`: chapter 1.5, 6 steps. A failed run told as a plain report, two cards comparing what the test checks with what the program does (case-sensitive coupon), a "click the cause" hunt, the possible reactions with honest outcomes, and a challenge of three red runs (component server down, real bug, outdated test) where the learner picks the reaction that fits.
- `src/chapters/environments/`: chapter 1.6, 6 steps. Build, dev, staging, prod with a card per environment (version, fingerprint, error meter or settings), promotion of one package, a production incident and a timed rollback that counts failed requests. The challenge plays three cases on the cards: a rebuilt package (fingerprint mismatch), staging pointing at the customers' database, and picking the right rollback target.
- `src/chapters/where-security-fits/`: chapter 2.1, 4 steps. Five stations (laptop, review, CI, staging, prod): send the search bug to a station and compare who fixes it and how long it takes (orders of magnitude, the "100 times more expensive" figure is flagged as unsourced in Detail), see which problems each station can detect, then place three checks (password detector, code analysis, attack test) on the right stations.
- `src/chapters/threat-model/`: chapter 2.2, 5 steps. The pipeline as a line (repo, runner, registry, prod) with branches (dependencies, third-party tools, secrets). Each part has a threat, a verified incident (PHP git server 2021, event-stream, Codecov, SolarWinds SUNSPOT, CircleCI 2023) and a defense pointer; attacks are drawn as red dashed paths, the challenge has the learner find the entry point of three scenarios.
- `src/chapters/sast/`: chapter 2.4, 5 steps. The program of the search page described as steps in plain words: a rigged search makes the shop leak its customers, the analysis tags the input and the dangerous step and stops the train at the gate, a switch between text pasted into the question and text sent separately, a false alarm (note it for that line, keep the rule on), and a challenge that triages three alerts. Cites MOVEit (CISA AA23-158A).
- `src/chapters/dependencies/`: chapter 2.5, 5 steps. A component tree drawn as metro branches (4 chosen by the team, 7 brought in, test ones dashed), components named by what they do. Package names are made-up examples, Log4Shell (CISA) is the real reference. The flaw spreads up level by level, an automatic check goes through the tree, the fix updates the chosen component, and a challenge of three alerts is solved by clicking the chosen components that bring the flawed one.
- `src/chapters/containers/`: chapter 2.6, 5 steps. The image as a line of layers with their weight (real compressed sizes of the official base images, checked on Docker Hub) and its recipe in plain words, the password file left in a layer that a later removal does not erase, the exclusion list, an image check (counts are labeled as an example), a one-step / two-step build switch (slim base, limited rights), and a recipe review challenge (unpinned base, key in the settings, administrator rights). Cites the Codecov 2021 statement.
- `src/chapters/secrets/`: chapter 2.3, 5 steps. Project history drawn as a line with the latest version as the train: save a password, remove it and find it again in the old version, leak it through the pipeline log (masking misses encoded values), stop it with a detector gate, then a hunt for the 4 leaks across versions and log lines. Detail has the ordered response (disable the password first).
- `src/chapters/iac/`: chapter 2.7, 5 steps. A cloud map (internet band, cloud account box, load balancer, app, database on the request line, storage on a branch) with an access per resource drawn from the internet: line color when public by design, red marching path when it should not be open. The plan is a list of "who may get in" rows. Toggle three accesses and see what an attacker gets, a plan check that blocks the build until the flagged rows are fixed, drift made by hand that only a comparison with the plan reveals, and a challenge where the learner closes the risky accesses without taking the site or its images down. Cites the Toyota notice of 2023-05-12.
- `src/chapters/dast/`: chapter 2.8, 5 steps. Build, Staging, an attack test gate, Prod. Three visits to the staging site (missing browser instructions, unprotected cookie, talkative error page), observe mode (alerts reported, the train passes) against attack mode (the search runs a rigged text, the gate blocks), testing with a test account (more pages, one more alert), three fixes then a re-run that opens the gate, and a line 2 recap challenge: for five problems, click the check station that catches it first. The alerts are real ZAP alerts, grouped and named in plain words. Cites OWASP Top 10 2025 A02.
- `src/chapters/typosquatting/`: chapter 3.1, 5 steps. A switch sends the order to the real component or to its lookalike; both give the same result on screen. The theft at install time (crossenv, npm 2017), the four clues on the fake one's sheet, three barriers with their limits (approved list, 14-day delay, no program at install), and a challenge of three orders with one intruder each (typo, reassuring suffix, name made up by an AI assistant). Names are made up.
- `src/chapters/dependency-confusion/`: chapter 3.2, 5 steps. Two warehouses on two tracks that join before the build, each with a board showing the version it offers. The learner picks the fake one's number, finds where the internal name leaks (Birsan 2021, The Register), tries three defenses, then predicts which warehouse delivers for four companies. The PyTorch case (December 2022) is in Detail.
- `src/chapters/compromised-tool/`: chapter 3.3, 5 steps. The borrowed tool has its own small line of versions above the pipeline; its label hangs from one version and feeds the Tests station. The learner moves the label (tj-actions/changed-files, CVE-2025-30066), compares label, exact number and fingerprint, picks an update pace, then sorts five projects after an alert.
- `src/chapters/poisoned-pipeline/`: chapter 3.4, 5 steps. Proposal, checks (keys on a branch), human review, prod: the keys leave during the checks, before the review. Direct and indirect variants (OWASP CICD-SEC-4), the Ultralytics case (December 2024, Wiz), three defenses against both traps, and a challenge where the learner opens or keeps shut the gate for four proposals.
- Line 3 shares small pieces to reuse for line 4: `Scenario` (end challenge panel), `PlainDetail` (whole Detail tab), `TokenRow` (choices to try one at a time), `Leak` (keys leaving for the attacker's server), `polyline` (track with bends and distances by x), `useSceneStart` (plays a scene on mount; stages remount their scene with a `key` per step, replay and layout instead of resetting state by hand).
- `src/lib/useReached.ts`: index of the last station a train has reached, re-rendering only when it changes.
- `src/data/stations.ts`: `StationKey`, the five stations of the basic pipeline. The example stacks, CI syntaxes, `Code` component and stack picker were removed with the no-code version (see the tag `v0-version-technique`).
- `src/lib/useTrackMotion.ts`: requestAnimationFrame engine. One distance along an SVG path drives both the train and the track fill (stroke-dashoffset), written straight to the DOM. Pause, replay, sequences (`goTo`, `wait`), instant jumps under `prefers-reduced-motion`. Use it for every moving element on a track. A finished run must read as a full line: when the last move reaches the terminus and the train stops short of the end of the path (pill, servers), pass `{ complete: true }` to `goTo` / `set`, the fill then reaches the end exactly as the train stops. A partial fill only ever means a block or a run in progress.
- `src/components/metro/`: `Track`, `Station`, `Train`, `Gate` (tones idle, pass, block, warn). `src/components/shell/`: `LineRail`, `StepTimeline`, `StepCard`, `ChapterScreen`, `HomeScreen`. `src/components/ui/`: accessible `Tabs`, `Icon`, `InfoCard` (titled plain-language card, used inside `.card-panes`), `PlainNotes` (the "Why it matters", "Questions to ask the team", "Common tools" end of each Detail tab). Lists of plain sentences with a state tag use `.program-row`. There is no quiz component: the owner rejects multiple-choice quizzes, every end challenge is a short scenario played on the diagram (`.choice-row`, `.mini-log` and the `.console.challenge` layout help). Steps citing a real incident set `source` (label + URL), shown under the key idea.
- Expected actions follow one system (end of `src/index.css`): `Ask` / `Cue` in `src/components/ui/Ask.tsx` put the instruction for the next gesture behind a dot that pings while the scene waits (the only looping motion; numbered with `step` when a task takes two gestures). Pickers the learner must use are `.btn.token` buttons with `aria-pressed`, not Tabs (Tabs are for views). Everything clickable now uses the `--action` blue (never the line color, which reads as decoration): action buttons use `.choice-row` or `.is-cta` (tinted, filled when primary, lift on hover, spring on press, one entrance). Things to click during a task get `target` on `Station` or the `.is-target` class (dashed mark, solid on hover).
- `src/lib/progress.ts` (`nsp-progress`): localStorage store shared through `useSyncExternalStore`. `createShared` in `src/lib/store.ts` is the in-memory variant, for state shared by a stage and its Detail tab.
- Keyboard: arrows change step, R replays, Space pauses; ignored inside tabs and form fields.
- `src/components/MetroMap.tsx`: home network map in metro-plan style on desktop (45 degree bends, lines converging on a central PROD terminus, line 3 ending where line 4 starts, correspondences drawn as walkways between related chapters: 2.5/3.1 and 3.4/4.1, legend, river), single vertical column on phones. Coordinates are hand-placed in `metroLayout()`.
- `src/i18n/strings.ts`: UI strings (`t(key, lang)`), chapter texts are `{ fr, en }` objects next to the content.
- `src/lib/router.ts`: hash routes `#/<lang>/<chapterId>/<step>` (e.g. `#/fr/1-2/3`), so deep links work on GitHub Pages.
- `src/lib/theme.ts` + inline script in `index.html` (no flash on load).
- `.github/workflows/deploy.yml`: lint, `npm audit --audit-level=high`, build, deploy to GitHub Pages. Actions are pinned to full commit SHAs; keep it that way.

Commands: `npm install`, `npm run dev` (http://localhost:5173), `npm run lint`, `npm run build`, `node scripts/fr-spaces.mjs` (puts a non-breaking space before `: ; ! ?` in every `fr:` string literal so French punctuation never wraps alone; run it after writing French text, `--check` only reports).

## Known gaps and next steps

1. Owner review of line 1 (chapters 1.1 to 1.6), the difficulty colors and the home map, then line 2: 2.1 to 2.8 are built. All of them were rewritten without code for non-developers (branch `prototype/no-code`). Line 3 (3.1 to 3.4) is built the same way and waits for owner testing. Next is line 4 (4.1 to 4.4), whose titles and pitches in `network.ts` still use technical terms. The JS bundle is above 500 kB: lazy-load chapters (dynamic import in the registry) during polish.
2. Add Vitest unit tests (router, i18n, stores) and a Playwright smoke test (home, chapter, theme, language, no page scroll at 390, 1366 and 1920 px).
3. Push to a public GitHub repository named `next-stop-prod`, then Settings > Pages > Source: GitHub Actions.
4. Open questions for the owner: license, target date.
