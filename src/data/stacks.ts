import type { Localized } from '../i18n/strings'
import type { CiSystem, Stack } from '../lib/prefs'

/** The five stations of a basic pipeline, shared by every stack. */
export type StationKey = 'trigger' | 'build' | 'test' | 'artifact' | 'deploy'

export interface LogLine {
  text: string
  tone?: 'cmd' | 'ok' | 'fail' | 'warn' | 'muted'
}

export interface StationRun {
  commands: string[]
  output: LogLine[]
  /** Rough wall-clock time on a CI runner, for the log. */
  seconds: number
}

export interface StackDef {
  id: Stack
  label: string
  runtime: string
  artifact: string
  /** One sentence on what "build" and "artifact" mean for this stack. */
  note: Localized
  runs: Record<StationKey, StationRun>
  testFailure: LogLine[]
  /** Commands a fresh job needs before running tests (GitLab jobs do not share files). */
  install: string[]
  /** Folder the build produces and later jobs need, if any. */
  buildOutput: string | null
  github: { action: string; versionKey: string; version: string }
  gitlabImage: string
}

/**
 * Action versions used in teaching snippets. checkout and setup-node match
 * .github/workflows/deploy.yml; the others must be checked before launch.
 */
const ACTIONS = {
  checkout: 'actions/checkout@v7',
  setupNode: 'actions/setup-node@v7',
  setupPython: 'actions/setup-python@v7',
  setupGo: 'actions/setup-go@v7',
  upload: 'actions/upload-artifact@v7',
  download: 'actions/download-artifact@v8',
}

const push: StationRun = {
  commands: ['git push origin main'],
  output: [
    { text: 'To github.com:acme/shop.git', tone: 'muted' },
    { text: '   9f8e7d6..a1b2c3d  main -> main', tone: 'ok' },
  ],
  seconds: 1,
}

const deploy = (file: string): StationRun => ({
  commands: [`./deploy.sh ${file} --env production`],
  output: [
    { text: 'uploading to 3 servers...', tone: 'muted' },
    { text: '✓ production now serves v1.4.2', tone: 'ok' },
  ],
  seconds: 25,
})

export const stacks: Record<Stack, StackDef> = {
  node: {
    id: 'node',
    label: 'Node / TS',
    runtime: 'Node.js 24',
    artifact: 'shop-1.4.2.tgz',
    note: {
      fr: 'TypeScript est compilé en JavaScript, puis regroupé dans un dossier dist/. On archive ce dossier.',
      en: 'TypeScript is compiled to JavaScript and bundled into a dist/ folder. That folder is archived.',
    },
    runs: {
      trigger: push,
      build: {
        commands: ['npm ci', 'npm run build'],
        output: [
          { text: 'added 412 packages in 9s', tone: 'muted' },
          { text: 'vite building for production...', tone: 'muted' },
          { text: '✓ built in 4.1s', tone: 'ok' },
        ],
        seconds: 18,
      },
      test: {
        commands: ['npm test'],
        output: [{ text: '✓ 128 tests passed (3.2s)', tone: 'ok' }],
        seconds: 9,
      },
      artifact: {
        commands: ['tar -czf shop-1.4.2.tgz dist/'],
        output: [{ text: '✓ shop-1.4.2.tgz  1.8 MB', tone: 'ok' }],
        seconds: 2,
      },
      deploy: deploy('shop-1.4.2.tgz'),
    },
    testFailure: [
      { text: '✗ cart.test.ts > applies the 10% discount', tone: 'fail' },
      { text: '  expected 90 to be 81', tone: 'fail' },
      { text: '1 failed, 127 passed', tone: 'fail' },
    ],
    install: ['npm ci'],
    buildOutput: 'dist/',
    github: { action: ACTIONS.setupNode, versionKey: 'node-version', version: '24' },
    gitlabImage: 'node:24',
  },
  python: {
    id: 'python',
    label: 'Python',
    runtime: 'Python 3.14',
    artifact: 'shop-1.4.2-py3-none-any.whl',
    note: {
      fr: "Python n'est pas compilé : le build installe les dépendances dans un environnement propre. L'artefact est un paquet wheel.",
      en: 'Python is not compiled: the build installs dependencies in a clean environment. The artifact is a wheel package.',
    },
    runs: {
      trigger: push,
      build: {
        commands: ['pip install -r requirements.txt'],
        output: [{ text: '✓ Successfully installed 37 packages', tone: 'ok' }],
        seconds: 14,
      },
      test: {
        commands: ['pytest'],
        output: [{ text: '===== 128 passed in 4.87s =====', tone: 'ok' }],
        seconds: 8,
      },
      artifact: {
        commands: ['pip install build', 'python -m build --wheel'],
        output: [{ text: '✓ Successfully built shop-1.4.2-py3-none-any.whl', tone: 'ok' }],
        seconds: 6,
      },
      deploy: deploy('shop-1.4.2-py3-none-any.whl'),
    },
    testFailure: [
      { text: 'FAILED tests/test_cart.py::test_discount', tone: 'fail' },
      { text: '  assert 90 == 81', tone: 'fail' },
      { text: '===== 1 failed, 127 passed in 4.91s =====', tone: 'fail' },
    ],
    install: ['pip install -r requirements.txt'],
    buildOutput: null,
    github: { action: ACTIONS.setupPython, versionKey: 'python-version', version: '"3.14"' },
    gitlabImage: 'python:3.14',
  },
  go: {
    id: 'go',
    label: 'Go',
    runtime: 'Go 1.26',
    artifact: 'shop-1.4.2-linux-amd64.tgz',
    note: {
      fr: 'Go compile tout en un seul binaire, sans rien à installer sur le serveur. On archive ce binaire.',
      en: 'Go compiles everything into a single binary with nothing to install on the server. That binary is archived.',
    },
    runs: {
      trigger: push,
      build: {
        commands: ['go build -o bin/shop ./cmd/shop'],
        output: [{ text: '✓ bin/shop  14 MB, static binary', tone: 'ok' }],
        seconds: 11,
      },
      test: {
        commands: ['go test ./...'],
        output: [
          { text: 'ok   acme/shop/cart  0.41s', tone: 'ok' },
          { text: 'ok   acme/shop/api   0.88s', tone: 'ok' },
        ],
        seconds: 6,
      },
      artifact: {
        commands: ['tar -czf shop-1.4.2-linux-amd64.tgz -C bin shop'],
        output: [{ text: '✓ shop-1.4.2-linux-amd64.tgz  5.2 MB', tone: 'ok' }],
        seconds: 2,
      },
      deploy: deploy('shop-1.4.2-linux-amd64.tgz'),
    },
    testFailure: [
      { text: '--- FAIL: TestDiscount (0.00s)', tone: 'fail' },
      { text: '    cart_test.go:42: got 90, want 81', tone: 'fail' },
      { text: 'FAIL acme/shop/cart  0.39s', tone: 'fail' },
    ],
    install: [],
    buildOutput: 'bin/',
    github: { action: ACTIONS.setupGo, versionKey: 'go-version', version: '"1.26"' },
    gitlabImage: 'golang:1.26',
  },
}

/** One line of a pipeline file, tagged with the station it belongs to. */
export interface FileLine {
  text: string
  station?: StationKey
}

const tagged = (station: StationKey | undefined, ...texts: string[]): FileLine[] =>
  texts.map((text) => ({ text, station }))

function githubFile(s: StackDef): FileLine[] {
  const r = s.runs
  return [
    ...tagged(undefined, 'name: shop'),
    ...tagged('trigger', 'on:', '  push:', '    branches: [main]'),
    ...tagged(undefined, '', 'jobs:'),
    ...tagged(
      'build',
      '  build:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      `      - uses: ${ACTIONS.checkout}`,
      `      - uses: ${s.github.action}`,
      '        with:',
      `          ${s.github.versionKey}: ${s.github.version}`,
      ...r.build.commands.map((c) => `      - run: ${c}`),
    ),
    ...tagged('test', ...r.test.commands.map((c) => `      - run: ${c}`)),
    ...tagged(
      'artifact',
      ...r.artifact.commands.map((c) => `      - run: ${c}`),
      `      - uses: ${ACTIONS.upload}`,
      '        with:',
      '          name: shop',
      `          path: ${s.artifact}`,
    ),
    ...tagged(undefined, ''),
    ...tagged(
      'deploy',
      '  deploy:',
      '    needs: build',
      '    runs-on: ubuntu-latest',
      '    environment: production',
      '    steps:',
      `      - uses: ${ACTIONS.checkout}`,
      `      - uses: ${ACTIONS.download}`,
      '        with:',
      '          name: shop',
      ...r.deploy.commands.map((c) => `      - run: ${c}`),
    ),
  ]
}

function gitlabFile(s: StackDef): FileLine[] {
  const r = s.runs
  const script = (commands: string[]) => ['  script:', ...commands.map((c) => `    - ${c}`)]
  return [
    ...tagged(undefined, 'stages: [build, test, package, deploy]', ''),
    ...tagged('trigger', 'workflow:', '  rules:', '    - if: $CI_COMMIT_BRANCH == "main"'),
    ...tagged(undefined, '', 'default:', `  image: ${s.gitlabImage}`, ''),
    ...tagged(
      'build',
      'build:',
      '  stage: build',
      ...script(r.build.commands),
      ...(s.buildOutput ? ['  artifacts:', `    paths: [${s.buildOutput}]`] : []),
    ),
    ...tagged(undefined, ''),
    ...tagged('test', 'test:', '  stage: test', ...script([...s.install, ...r.test.commands])),
    ...tagged(undefined, ''),
    ...tagged(
      'artifact',
      'package:',
      '  stage: package',
      ...script(r.artifact.commands),
      '  artifacts:',
      `    paths: [${s.artifact}]`,
    ),
    ...tagged(undefined, ''),
    ...tagged(
      'deploy',
      'deploy:',
      '  stage: deploy',
      '  environment: production',
      ...script(r.deploy.commands),
    ),
  ]
}

export function pipelineFile(stack: Stack, ci: CiSystem): FileLine[] {
  return ci === 'github' ? githubFile(stacks[stack]) : gitlabFile(stacks[stack])
}

export const pipelineFileName: Record<CiSystem, string> = {
  github: '.github/workflows/ci.yml',
  gitlab: '.gitlab-ci.yml',
}

export const ciLabel: Record<CiSystem, string> = {
  github: 'GitHub Actions',
  gitlab: 'GitLab CI',
}
