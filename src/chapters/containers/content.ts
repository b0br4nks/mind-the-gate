import type { LogLine } from '../../data/stacks'
import type { Localized } from '../../i18n/strings'
import type { Stack } from '../../lib/prefs'
import type { ChapterStep, Objective } from '../types'

export const STEP = { layers: 0, secret: 1, scan: 2, slim: 3, challenge: 4 } as const

export type Issue = 'secret' | 'base' | 'root' | 'latest' | 'env'

/** One Dockerfile instruction and the layer it adds to the image. */
export interface Layer {
  instr: string
  /** Size added to the image, in MB (compressed for base images). */
  size: number
  files: string[]
  issue?: Issue
}

export interface Image {
  layers: Layer[]
  /** Dockerfile lines of a build stage that never reaches the final image. */
  buildStage?: string[]
  user: string
}

const ENV_FILE = '.env  (DB_PASSWORD, STRIPE_KEY)'

/** The first Dockerfile: one stage, everything copied, full base image, root user. */
export function naive(stack: Stack, opts: { ignore: boolean; rm: boolean }): Image {
  const copyFiles = (dir: string, extra: string[]) => [
    ...extra,
    ...(opts.ignore ? [] : [`${dir}${ENV_FILE}`, `${dir}.git/  (18 MB)`]),
  ]
  const rm = opts.rm ? [{ instr: 'RUN rm .env', size: 0, files: ['(.env marked as deleted)'] }] : []
  if (stack === 'node')
    return {
      user: 'root',
      layers: [
        { instr: 'FROM node:24', size: 411, files: ['Debian, Node.js 24, npm', 'gcc, make, git, curl, python3'], issue: 'base' },
        { instr: 'WORKDIR /app', size: 0, files: [] },
        {
          instr: 'COPY . .',
          size: opts.ignore ? 0.6 : 19,
          files: copyFiles('app/', ['app/src/', 'app/package.json', 'app/package-lock.json']),
          issue: opts.ignore ? undefined : 'secret',
        },
        { instr: 'RUN npm ci', size: 186, files: ['app/node_modules/  (dev dependencies included)'] },
        { instr: 'RUN npm run build', size: 1.2, files: ['app/dist/'] },
        ...rm,
        { instr: 'CMD ["node", "dist/server.js"]', size: 0, files: [] },
      ],
    }
  if (stack === 'python')
    return {
      user: 'root',
      layers: [
        { instr: 'FROM python:3.14', size: 422, files: ['Debian, Python 3.14, pip', 'gcc, make, git, curl'], issue: 'base' },
        { instr: 'WORKDIR /app', size: 0, files: [] },
        {
          instr: 'COPY . .',
          size: opts.ignore ? 0.3 : 18,
          files: copyFiles('app/', ['app/app/', 'app/requirements.txt', 'app/tests/']),
          issue: opts.ignore ? undefined : 'secret',
        },
        { instr: 'RUN pip install -r requirements.txt', size: 95, files: ['/usr/local/lib/python3.14/site-packages/'] },
        ...rm,
        { instr: 'CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]', size: 0, files: [] },
      ],
    }
  return {
    user: 'root',
    layers: [
      { instr: 'FROM golang:1.26', size: 320, files: ['Debian, Go 1.26 toolchain', 'gcc, make, git, curl'], issue: 'base' },
      { instr: 'WORKDIR /src', size: 0, files: [] },
      {
        instr: 'COPY . .',
        size: opts.ignore ? 0.4 : 18,
        files: copyFiles('src/', ['src/cmd/', 'src/internal/', 'src/go.mod', 'src/go.sum']),
        issue: opts.ignore ? undefined : 'secret',
      },
      { instr: 'RUN go build -o /bin/shop ./cmd/shop', size: 210, files: ['/bin/shop  (12 MB)', '/root/.cache/go-build/', '/go/pkg/mod/'] },
      ...rm,
      { instr: 'CMD ["/bin/shop"]', size: 0, files: [] },
    ],
  }
}

/** The multi-stage version: build tools stay in a build stage, the final image is small and non-root. */
export function slim(stack: Stack): Image {
  if (stack === 'node')
    return {
      user: 'node',
      buildStage: [
        'FROM node:24 AS build',
        'WORKDIR /app',
        'COPY package*.json ./',
        'RUN npm ci',
        'COPY src ./src',
        'RUN npm run build && npm prune --omit=dev',
      ],
      layers: [
        { instr: 'FROM node:24-slim', size: 81, files: ['Debian slim, Node.js 24', 'no compiler, no git'] },
        { instr: 'WORKDIR /app', size: 0, files: [] },
        { instr: 'COPY --from=build /app/node_modules ./node_modules', size: 48, files: ['app/node_modules/  (production only)'] },
        { instr: 'COPY --from=build /app/dist ./dist', size: 1.2, files: ['app/dist/'] },
        { instr: 'USER node', size: 0, files: [] },
        { instr: 'CMD ["node", "dist/server.js"]', size: 0, files: [] },
      ],
    }
  if (stack === 'python')
    return {
      user: 'app',
      buildStage: [
        'FROM python:3.14 AS build',
        'RUN python -m venv /venv',
        'COPY requirements.txt .',
        'RUN /venv/bin/pip install -r requirements.txt',
      ],
      layers: [
        { instr: 'FROM python:3.14-slim', size: 53, files: ['Debian slim, Python 3.14', 'no compiler, no git'] },
        { instr: 'COPY --from=build /venv /venv', size: 60, files: ['/venv/  (dependencies only)'] },
        { instr: 'WORKDIR /app', size: 0, files: [] },
        { instr: 'COPY app ./app', size: 0.3, files: ['app/app/'] },
        { instr: 'RUN useradd --uid 10001 app', size: 0, files: ['/etc/passwd'] },
        { instr: 'USER app', size: 0, files: [] },
        { instr: 'CMD ["/venv/bin/gunicorn", "-b", "0.0.0.0:8000", "app:app"]', size: 0, files: [] },
      ],
    }
  return {
    user: 'nonroot',
    buildStage: [
      'FROM golang:1.26 AS build',
      'WORKDIR /src',
      'COPY go.mod go.sum ./',
      'RUN go mod download',
      'COPY . .',
      'RUN CGO_ENABLED=0 go build -o /bin/shop ./cmd/shop',
    ],
    layers: [
      { instr: 'FROM gcr.io/distroless/static-debian12:nonroot', size: 2, files: ['CA certificates, time zones', 'no shell, no package manager'] },
      { instr: 'COPY --from=build /bin/shop /shop', size: 12, files: ['/shop'] },
      { instr: 'USER nonroot:nonroot', size: 0, files: [] },
      { instr: 'ENTRYPOINT ["/shop"]', size: 0, files: [] },
    ],
  }
}

/** The Dockerfile to review in the end challenge, with three problems. */
export function challenge(stack: Stack): Image {
  const base = { node: 'node', python: 'python', go: 'golang' }[stack]
  const middle: Layer[] =
    stack === 'node'
      ? [
          { instr: 'WORKDIR /app', size: 0, files: [] },
          { instr: 'COPY package*.json ./', size: 0.4, files: ['app/package.json', 'app/package-lock.json'] },
          { instr: 'RUN npm ci --omit=dev', size: 48, files: ['app/node_modules/'] },
          { instr: 'COPY dist ./dist', size: 1.2, files: ['app/dist/'] },
        ]
      : stack === 'python'
        ? [
            { instr: 'WORKDIR /app', size: 0, files: [] },
            { instr: 'COPY requirements.txt .', size: 0, files: ['app/requirements.txt'] },
            { instr: 'RUN pip install -r requirements.txt', size: 60, files: ['/usr/local/lib/python3.14/site-packages/'] },
            { instr: 'COPY app ./app', size: 0.3, files: ['app/app/'] },
          ]
        : [
            { instr: 'WORKDIR /src', size: 0, files: [] },
            { instr: 'COPY go.mod go.sum ./', size: 0, files: ['src/go.mod', 'src/go.sum'] },
            { instr: 'RUN go mod download', size: 95, files: ['/go/pkg/mod/'] },
            { instr: 'COPY cmd ./cmd', size: 0.2, files: ['src/cmd/'] },
          ]
  const cmd = { node: 'CMD ["node", "dist/server.js"]', python: 'CMD ["gunicorn", "app:app"]', go: 'CMD ["go", "run", "./cmd/shop"]' }[stack]
  return {
    user: 'root',
    layers: [
      { instr: `FROM ${base}:latest`, size: 420, files: [`${base}:latest`], issue: 'latest' },
      { instr: 'ENV STRIPE_KEY=sk_live_51Hx…f9Q', size: 0, files: ['(image configuration)'], issue: 'env' },
      ...middle,
      { instr: 'USER root', size: 0, files: [], issue: 'root' },
      { instr: cmd, size: 0, files: [] },
    ],
  }
}

export const TOTAL_ISSUES = 3

export const issueFound: Record<'latest' | 'env' | 'root', Localized> = {
  latest: {
    fr: 'Oui. latest change sans prévenir : deux builds du même commit peuvent donner deux images différentes. On fixe la version, en variante slim.',
    en: 'Yes. latest changes without warning: two builds of the same commit can produce two different images. Pin the version, in its slim variant.',
  },
  env: {
    fr: 'Oui. Une valeur ENV est écrite dans la configuration de l’image : docker inspect l’affiche à quiconque peut tirer l’image. Le secret se passe au démarrage du conteneur.',
    en: 'Yes. An ENV value is written into the image configuration: docker inspect shows it to anyone who can pull the image. The secret is passed when the container starts.',
  },
  root: {
    fr: 'Oui. L’application tourne en root : une faille dans le code donne tous les droits dans le conteneur. On déclare un utilisateur sans privilèges.',
    en: 'Yes. The app runs as root: a flaw in the code gives full rights inside the container. Declare an unprivileged user.',
  },
}

export const steps: ChapterStep[] = [
  {
    short: { fr: 'Les couches', en: 'Layers' },
    title: { fr: 'Une image, couche par couche', en: 'An image, layer by layer' },
    text: {
      fr: 'Chaque instruction du Dockerfile ajoute une couche à l’image : la rame les construit une par une. Cliquez une couche pour voir les fichiers qu’elle apporte et son poids.',
      en: 'Each Dockerfile instruction adds a layer to the image: the train builds them one by one. Click a layer to see the files it brings and its weight.',
    },
    keyIdea: {
      fr: 'Une image est une pile de couches, et chacune reste lisible dans l’image finale, même si une couche plus haute la masque.',
      en: 'An image is a stack of layers, and each one stays readable in the final image, even when a higher layer hides it.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Le .env', en: 'The .env' },
    title: { fr: 'Le .env copié par erreur', en: 'The .env copied by mistake' },
    text: {
      fr: 'COPY . . a tout pris, y compris le fichier .env avec les mots de passe. Essayez de le supprimer avec un RUN rm, puis extrayez l’image comme le ferait un attaquant. Essayez ensuite le .dockerignore.',
      en: 'COPY . . took everything, including the .env file with the passwords. Try deleting it with a RUN rm, then extract the image the way an attacker would. Then try .dockerignore.',
    },
    keyIdea: {
      fr: 'Supprimer un fichier dans une couche plus haute ne l’efface pas de la couche où il a été ajouté. Il faut qu’il n’entre jamais dans l’image.',
      en: 'Deleting a file in a higher layer does not erase it from the layer where it was added. It must never enter the image.',
    },
    kind: 'practice',
    source: {
      label: {
        fr: 'Codecov, 2021 : un identifiant extrait d’une image Docker',
        en: 'Codecov, 2021: a credential extracted from a Docker image',
      },
      url: 'https://about.codecov.io/security-update/',
    },
  },
  {
    short: { fr: 'Le scan', en: 'The scan' },
    title: { fr: 'Ce que l’image embarque sans le dire', en: 'What the image carries without saying so' },
    text: {
      fr: 'Le scanner (ici Trivy) lit les paquets système de chaque couche et la configuration de l’image. La plupart des failles viennent de l’image de base complète, avec son compilateur et ses outils. Et le processus tourne en root.',
      en: 'The scanner (Trivy here) reads the system packages of every layer and the image configuration. Most flaws come from the full base image, with its compiler and tools. And the process runs as root.',
    },
    keyIdea: {
      fr: 'Tout ce qui est dans l’image peut être attaqué, même ce que votre application n’utilise jamais.',
      en: 'Everything inside the image can be attacked, even what your app never uses.',
    },
    kind: 'concept',
  },
  {
    short: { fr: 'Multi-stage', en: 'Multi-stage' },
    title: { fr: 'Construire dans une image, livrer dans une autre', en: 'Build in one image, ship in another' },
    text: {
      fr: 'Basculez en build multi-stage : on compile dans une image complète, puis on ne copie que le résultat dans une image minimale, avec un utilisateur sans privilèges. Comparez le poids, le scan et l’utilisateur.',
      en: 'Switch to a multi-stage build: compile in a full image, then copy only the result into a minimal image, with an unprivileged user. Compare the weight, the scan and the user.',
    },
    keyIdea: {
      fr: 'L’image finale ne contient que ce qui sert à faire tourner l’application, donc beaucoup moins de paquets dont il faut suivre les failles.',
      en: 'The final image only holds what the app needs to run, so there are far fewer packages whose flaws you have to track.',
    },
    kind: 'practice',
  },
  {
    short: { fr: 'Défi', en: 'Challenge' },
    title: { fr: 'Défi : relire un Dockerfile', en: 'Challenge: review a Dockerfile' },
    text: {
      fr: 'Un collègue propose ce Dockerfile. Trois couches posent un problème de sécurité. Cliquez-les sur la ligne.',
      en: 'A colleague proposes this Dockerfile. Three layers have a security problem. Click them on the line.',
    },
    keyIdea: {
      fr: 'À chaque revue de Dockerfile, vérifiez la version de l’image de base, l’absence de secret et la ligne USER.',
      en: 'At every Dockerfile review, check the base image version, that no secret is inside, and the USER line.',
    },
    kind: 'challenge',
  },
]

export const objectives: Objective[] = [
  { text: { fr: 'Lire une image comme une pile de couches', en: 'Read an image as a stack of layers' }, step: STEP.layers },
  { text: { fr: 'Garder les secrets hors de l’image', en: 'Keep secrets out of the image' }, step: STEP.secret },
  { text: { fr: 'Lire un scan d’image', en: 'Read an image scan' }, step: STEP.scan },
  { text: { fr: 'Alléger l’image avec un build multi-stage', en: 'Slim the image with a multi-stage build' }, step: STEP.slim },
]

export const workdir: Record<Stack, string> = { node: 'app', python: 'app', go: 'src' }

const listing: Record<Stack, string> = {
  node: 'dist  node_modules  package-lock.json  package.json  src',
  python: 'app  requirements.txt  tests',
  go: 'cmd  go.mod  go.sum  internal',
}

/** What an attacker gets by unpacking the image. */
export function extraction(stack: Stack, opts: { ignore: boolean; rm: boolean }): LogLine[] {
  const dir = workdir[stack]
  const out: LogLine[] = []
  if (opts.rm) {
    out.push(
      { text: `$ docker run --rm shop:1.4.3 ls -a /${dir}`, tone: 'cmd' },
      { text: `.  ..  ${opts.ignore ? '' : '.git  '}${listing[stack]}`, tone: 'ok' },
    )
  }
  out.push(
    { text: '$ docker save shop:1.4.3 -o shop.tar && tar -xf shop.tar', tone: 'cmd' },
    { text: `$ for l in blobs/sha256/*; do tar -tf $l 2>/dev/null | grep -q ${dir}/.env && echo $l; done`, tone: 'cmd' },
  )
  if (opts.ignore) {
    out.push({ text: '(nothing found)', tone: 'ok' })
    return out
  }
  out.push(
    { text: 'blobs/sha256/3f9ac1…  (layer 3, COPY . .)', tone: 'fail' },
    { text: `$ tar -xOf blobs/sha256/3f9ac1… ${dir}/.env`, tone: 'cmd' },
    { text: 'DB_PASSWORD=pr0d-S3cret!', tone: 'fail' },
    { text: 'STRIPE_KEY=sk_live_51Hx…f9Q', tone: 'fail' },
  )
  return out
}

/** Trivy output for the single-stage or the multi-stage image. Counts are an example. */
export function trivyOutput(stack: Stack, slimmed: boolean): LogLine[] {
  const total = slimmed ? (stack === 'go' ? 'Total: 0 (HIGH: 0, CRITICAL: 0)' : 'Total: 2 (HIGH: 2, CRITICAL: 0)') : 'Total: 34 (HIGH: 30, CRITICAL: 4)'
  const lang = { node: 'node-pkg (package-lock.json)', python: 'python-pkg', go: 'gobinary (/bin/shop)' }[stack]
  return [
    { text: '$ trivy image --severity HIGH,CRITICAL shop:1.4.3', tone: 'cmd' },
    { text: slimmed && stack === 'go' ? 'shop:1.4.3 (debian 12, distroless)' : 'shop:1.4.3 (debian)', tone: 'muted' },
    { text: total, tone: slimmed ? (stack === 'go' ? 'ok' : 'warn') : 'fail' },
    { text: lang, tone: 'muted' },
    { text: 'Total: 0 (HIGH: 0, CRITICAL: 0)', tone: 'ok' },
    { text: '$ trivy config Dockerfile', tone: 'cmd' },
    slimmed
      ? { text: 'Misconfigurations: 0', tone: 'ok' }
      : { text: 'AVD-DS-0002 (HIGH): Specify at least 1 USER command in Dockerfile with non-root user as argument', tone: 'fail' },
  ]
}

export const fmtSize = (mb: number, lang: 'fr' | 'en') => {
  if (mb === 0) return '0 B'
  const unit = lang === 'fr' ? 'Mo' : 'MB'
  const n = mb < 10 ? mb.toFixed(1) : Math.round(mb).toString()
  return `${lang === 'fr' ? n.replace('.', ',') : n} ${unit}`
}

export const text = {
  image: { fr: 'image', en: 'image' },
  layer: { fr: 'Couche', en: 'Layer' },
  files: { fr: 'Fichiers ajoutés', en: 'Files added' },
  noFiles: { fr: 'Aucun fichier : cette instruction ne change que la configuration.', en: 'No file: this instruction only changes the configuration.' },
  size: { fr: 'Poids', en: 'Weight' },
  pickLayer: { fr: 'Cliquez une couche sur la ligne.', en: 'Click a layer on the line.' },
  attacker: { fr: 'Ce que voit un attaquant', en: 'What an attacker sees' },
  rmToggle: { fr: 'Ajouter RUN rm .env', en: 'Add RUN rm .env' },
  ignoreToggle: { fr: 'Ajouter un .dockerignore', en: 'Add a .dockerignore' },
  rmNote: {
    fr: 'Dans le conteneur, le fichier a disparu. Mais la couche 3 le contient toujours : n’importe qui peut l’extraire de l’image.',
    en: 'Inside the container, the file is gone. But layer 3 still holds it: anyone can extract it from the image.',
  },
  ignoreNote: {
    fr: 'Le .dockerignore empêche .env et .git d’entrer dans le contexte de build. Ils ne sont dans aucune couche.',
    en: '.dockerignore keeps .env and .git out of the build context. They are in no layer at all.',
  },
  leakNote: {
    fr: 'Le .env est dans la couche 3. Il suffit de décompresser l’image pour le lire.',
    en: 'The .env is in layer 3. Unpacking the image is enough to read it.',
  },
  scanner: { fr: 'Scanner', en: 'Scanner' },
  exampleCounts: {
    fr: 'Les nombres sont un exemple : ils changent chaque semaine, au fil des failles publiées sur les paquets de l’image de base.',
    en: 'The counts are an example: they change every week, as flaws are published for the base image packages.',
  },
  single: { fr: 'Une seule étape', en: 'Single stage' },
  multi: { fr: 'Multi-stage', en: 'Multi-stage' },
  buildMode: { fr: 'Mode de build', en: 'Build mode' },
  buildStage: { fr: 'étape de build, absente de l’image finale', en: 'build stage, not in the final image' },
  found: { fr: 'trouvés', en: 'found' },
  huntHint: {
    fr: 'Cliquez les couches qui posent un problème.',
    en: 'Click the layers that have a problem.',
  },
  fine: {
    fr: 'Rien d’anormal dans cette couche.',
    en: 'Nothing wrong with this layer.',
  },
  solved: {
    fr: 'Les trois problèmes sont trouvés : version flottante, secret dans la configuration, utilisateur root.',
    en: 'All three problems found: floating version, secret in the configuration, root user.',
  },
  restart: { fr: 'Recommencer', en: 'Start over' },
  reflexes: { fr: 'Les bons réflexes', en: 'Good habits' },
  reflexList: {
    fr: 'Un .dockerignore qui exclut .env, .git et les dossiers locaux|Une image de base fixée (version, idéalement digest), en variante slim ou distroless|Un build multi-stage : les outils de compilation restent dans l’étape de build|USER avec un utilisateur sans privilèges|Les secrets passés au démarrage, jamais dans ENV ni dans un fichier copié|Un scan de l’image dans le pipeline, avant de pousser au registre',
    en: 'A .dockerignore that excludes .env, .git and local folders|A pinned base image (version, ideally digest), slim or distroless|A multi-stage build: build tools stay in the build stage|USER with an unprivileged user|Secrets passed at startup, never in ENV or in a copied file|An image scan in the pipeline, before pushing to the registry',
  },
  inThePipeline: { fr: 'Dans le pipeline', en: 'In the pipeline' },
  pinNote: {
    fr: 'L’action Trivy est épinglée par son SHA de commit : un tag peut être déplacé vers un autre code, un SHA non (chapitre 3.3).',
    en: 'The Trivy action is pinned by its commit SHA: a tag can be moved to other code, a SHA cannot (chapter 3.3).',
  },
} satisfies Record<string, Localized>
