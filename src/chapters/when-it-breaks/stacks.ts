import { stacks, type StationKey } from '../../data/stacks'
import type { Stack } from '../../lib/prefs'

/** What a log line is to someone hunting the failure. Unmarked lines are noise. */
export type LogRole = 'name' | 'cause' | 'location' | 'summary' | 'exit'

export interface LogEntry {
  text: string
  station: StationKey
  tone?: 'cmd' | 'ok' | 'fail' | 'warn' | 'muted'
  role?: LogRole
}

export interface Snippet {
  file: string
  /** Line number of the first line, so the log's file:line points at the right place. */
  start: number
  lines: string[]
  /** Index in `lines` of the line that matters (the bug or the assertion). */
  mark: number
}

export interface BreakStack {
  source: Snippet
  test: Snippet
  /** The correct fix: replaces the bug line. */
  fixLine: string
  /** The tempting fix: skip the test. Replaces or inserts a line in the test. */
  skip: { at: number; line: string; insert: boolean }
  /** Lines of the failing run, from checkout to the exit code. */
  failing: LogEntry[]
  /** Test output once the bug is fixed, and once the test is skipped. */
  testGreen: LogEntry[]
  testSkipped: LogEntry[]
}

const L = (station: StationKey, text: string, tone?: LogEntry['tone'], role?: LogRole): LogEntry => ({
  text,
  station,
  tone,
  role,
})

const exit = L('test', 'Error: Process completed with exit code 1.', 'fail', 'exit')

const checkout = (setup: string, setupOut: string): LogEntry[] => [
  L('trigger', 'Run actions/checkout@v7', 'cmd'),
  L('trigger', '  Syncing repository: acme/shop'),
  L('trigger', '  HEAD is now at a1b2c3d Add a 10% cart discount'),
  L('build', `Run ${setup}`, 'cmd'),
  L('build', `  ${setupOut}`),
]

export const breakStacks: Record<Stack, BreakStack> = {
  node: {
    source: {
      file: 'src/cart.ts',
      start: 8,
      lines: [
        'export function applyDiscount(total: number, coupon: string): number {',
        "  if (coupon === 'save10') {",
        '    return total * 0.9',
        '  }',
        '  return total',
        '}',
      ],
      mark: 1,
    },
    test: {
      file: 'src/cart.test.ts',
      start: 11,
      lines: [
        "test('applies the 10% discount', () => {",
        "  expect(applyDiscount(90, 'SAVE10')).toBe(81)",
        '})',
      ],
      mark: 1,
    },
    fixLine: "  if (coupon.toLowerCase() === 'save10') {",
    skip: { at: 0, line: "test.skip('applies the 10% discount', () => {", insert: false },
    failing: [
      ...checkout('actions/setup-node@v7', 'Found in cache: node 24.x'),
      L('build', 'Run npm ci', 'cmd'),
      L('build', '  added 412 packages, and audited 413 packages in 9s'),
      L('build', '  found 0 vulnerabilities'),
      L('build', 'Run npm run build', 'cmd'),
      L('build', '  vite building for production...'),
      L('build', '  ✓ 214 modules transformed.', 'ok'),
      L('build', '  ✓ built in 4.1s', 'ok'),
      L('test', 'Run npm test', 'cmd'),
      L('test', '  > shop@1.4.2 test'),
      L('test', '  > vitest run'),
      L('test', '  ✓ src/api.test.ts (41 tests) 812ms', 'ok'),
      L('test', '  ✓ src/catalog.test.ts (63 tests) 1204ms', 'ok'),
      L('test', '  ❯ src/cart.test.ts (24 tests | 1 failed) 380ms', 'fail'),
      L('test', '    × applies the 10% discount', 'fail', 'name'),
      L('test', '  FAIL  src/cart.test.ts > applies the 10% discount', 'fail', 'name'),
      L('test', '  AssertionError: expected 90 to be 81 // Object.is equality', 'fail', 'cause'),
      L('test', '  - Expected  81', 'fail', 'cause'),
      L('test', '  + Received  90', 'fail', 'cause'),
      L('test', '   ❯ src/cart.test.ts:12:39', 'fail', 'location'),
      L('test', '  Test Files  1 failed | 2 passed (3)', 'fail', 'summary'),
      L('test', '       Tests  1 failed | 127 passed (128)', 'fail', 'summary'),
      exit,
    ],
    testGreen: [
      L('test', 'Run npm test', 'cmd'),
      L('test', '  ✓ src/cart.test.ts (24 tests) 371ms', 'ok'),
      L('test', '       Tests  128 passed (128)', 'ok'),
    ],
    testSkipped: [
      L('test', 'Run npm test', 'cmd'),
      L('test', '  ↓ src/cart.test.ts > applies the 10% discount [skipped]', 'warn'),
      L('test', '       Tests  127 passed | 1 skipped (128)', 'warn'),
    ],
  },
  python: {
    source: {
      file: 'shop/cart.py',
      start: 4,
      lines: [
        'def apply_discount(total: float, coupon: str) -> float:',
        '    if coupon == "save10":',
        '        return total * 0.9',
        '    return total',
      ],
      mark: 1,
    },
    test: {
      file: 'tests/test_cart.py',
      start: 17,
      lines: ['def test_discount():', '    assert apply_discount(90, "SAVE10") == 81'],
      mark: 1,
    },
    fixLine: '    if coupon.lower() == "save10":',
    skip: { at: 0, line: '@pytest.mark.skip(reason="flaky")', insert: true },
    failing: [
      ...checkout('actions/setup-python@v7', 'Successfully set up CPython (3.14)'),
      L('build', 'Run pip install -r requirements.txt', 'cmd'),
      L('build', '  Collecting fastapi'),
      L('build', '  Collecting pydantic'),
      L('build', '  Successfully installed 37 packages', 'ok'),
      L('test', 'Run pytest', 'cmd'),
      L('test', '  ============ test session starts ============'),
      L('test', '  collected 128 items'),
      L('test', '  tests/test_api.py ..................... [ 32%]'),
      L('test', '  tests/test_cart.py .......F............ [ 50%]', 'fail'),
      L('test', '  tests/test_catalog.py ................. [100%]'),
      L('test', '  ================ FAILURES ================'),
      L('test', '  ____________ test_discount ____________', 'fail', 'name'),
      L('test', '      def test_discount():'),
      L('test', '  >       assert apply_discount(90, "SAVE10") == 81', 'fail', 'cause'),
      L('test', '  E       assert 90 == 81', 'fail', 'cause'),
      L('test', "  E        +  where 90 = apply_discount(90, 'SAVE10')", 'fail', 'cause'),
      L('test', '  tests/test_cart.py:18: AssertionError', 'fail', 'location'),
      L('test', '  FAILED tests/test_cart.py::test_discount - assert 90 == 81', 'fail', 'summary'),
      L('test', '  ======= 1 failed, 127 passed in 4.91s =======', 'fail', 'summary'),
      exit,
    ],
    testGreen: [
      L('test', 'Run pytest', 'cmd'),
      L('test', '  tests/test_cart.py .................... [ 50%]', 'ok'),
      L('test', '  ============ 128 passed in 4.87s ============', 'ok'),
    ],
    testSkipped: [
      L('test', 'Run pytest', 'cmd'),
      L('test', '  tests/test_cart.py .......s............ [ 50%]', 'warn'),
      L('test', '  ======= 127 passed, 1 skipped in 4.80s =======', 'warn'),
    ],
  },
  go: {
    source: {
      file: 'cart/cart.go',
      start: 9,
      lines: [
        'func ApplyDiscount(total float64, coupon string) float64 {',
        '\tif coupon == "save10" {',
        '\t\treturn total * 0.9',
        '\t}',
        '\treturn total',
        '}',
      ],
      mark: 1,
    },
    test: {
      file: 'cart/cart_test.go',
      start: 39,
      lines: [
        'func TestDiscount(t *testing.T) {',
        '\tgot := ApplyDiscount(90, "SAVE10")',
        '\tif got != 81 {',
        '\t\tt.Errorf("got %v, want 81", got)',
        '\t}',
        '}',
      ],
      mark: 3,
    },
    fixLine: '\tif strings.EqualFold(coupon, "save10") {',
    skip: { at: 1, line: '\tt.Skip("flaky")', insert: true },
    failing: [
      ...checkout('actions/setup-go@v7', 'Setup go version spec 1.26'),
      L('build', 'Run go build -o bin/shop ./cmd/shop', 'cmd'),
      L('build', '  go: downloading github.com/go-chi/chi/v5'),
      L('build', '  go: downloading github.com/jackc/pgx/v5'),
      L('test', 'Run go test ./...', 'cmd'),
      L('test', '  ok    acme/shop/api      0.88s', 'ok'),
      L('test', '  ok    acme/shop/catalog  0.52s', 'ok'),
      L('test', '  --- FAIL: TestDiscount (0.00s)', 'fail', 'name'),
      L('test', '      cart_test.go:42: got 90, want 81', 'fail', 'cause'),
      L('test', '  FAIL', 'fail'),
      L('test', '  FAIL  acme/shop/cart  0.39s', 'fail', 'summary'),
      L('test', '  FAIL', 'fail'),
      exit,
    ],
    testGreen: [
      L('test', 'Run go test ./...', 'cmd'),
      L('test', '  ok    acme/shop/cart     0.37s', 'ok'),
    ],
    testSkipped: [
      L('test', 'Run go test ./...', 'cmd'),
      L('test', '  ok    acme/shop/cart     0.36s  (1 skipped)', 'warn'),
    ],
  },
}

/** Lines of a full run after the tests, taken from the shared stack data. */
export function afterTests(stack: Stack): LogEntry[] {
  const runs = stacks[stack].runs
  const block = (station: 'artifact' | 'deploy'): LogEntry[] => [
    ...runs[station].commands.map((c) => L(station, `Run ${c}`, 'cmd')),
    ...runs[station].output.map((o) => L(station, `  ${o.text}`, o.tone)),
  ]
  return [...block('artifact'), ...block('deploy')]
}
