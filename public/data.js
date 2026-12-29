// All sample content of the demo. Nothing here contacts PTERI, GitHub or any site.
// Check names, severities, weights and fix text are copied from the product:
// backend-nestjs/src/projects/site-controls.ts and remediation.ts. Update both together.

const CTA_URL = 'https://www.pteri.org' // where "Check your own site" goes

const SITE = 'read-the-room.example.com'
const APP = 'Read-the-Room'
const REPO = 'your-account/Read-the-Room'

// [id, title, severity, finding title when it fails in this sample]
const LIGHT_CHECKS = [
  ['TLS-01', 'The site is served over HTTPS', 'high'],
  ['TLS-02', 'The certificate is valid and not about to expire', 'high'],
  ['TLS-03', 'HTTP requests are redirected to HTTPS', 'high', 'HTTP requests are not redirected to HTTPS'],
  ['TLS-04', 'Strict-Transport-Security is set', 'medium', 'The Strict-Transport-Security header is missing or too short'],
  ['TLS-05', 'Only modern TLS versions are used', 'medium'],
  ['HDR-01', 'A Content-Security-Policy is set', 'medium'],
  ['HDR-02', 'Content type sniffing is turned off', 'low'],
  ['HDR-03', 'The site cannot be framed by other sites', 'medium'],
  ['HDR-04', 'A Referrer-Policy is set', 'low'],
  ['HDR-05', 'A Permissions-Policy is set', 'low'],
  ['CKS-01', 'Cookies are marked Secure', 'medium'],
  ['CKS-02', 'Session cookies are HttpOnly', 'medium'],
  ['CKS-03', 'Cookies set a SameSite policy', 'low'],
  ['CFG-01', 'A security contact is published', 'low', 'No security.txt is published'],
]
const REPO_CHECKS = [
  ['REP-01', 'No secrets are committed', 'critical'],
  ['REP-02', 'Dependencies have no known critical vulnerabilities', 'high'],
  ['REP-03', 'The default branch is protected', 'high', 'The default branch is not protected'],
  ['REP-04', 'Changes need a review', 'medium', 'Merges do not require a review'],
  ['REP-05', 'Automated tests run on every change', 'medium', 'No automated tests run on changes'],
  ['REP-06', 'Dependency updates are automated', 'low', 'Automated dependency updates are off'],
  ['REP-07', 'A security policy is published', 'low', 'The repository has no security policy'],
  ['REP-08', 'Secret scanning is on', 'medium'],
  ['REP-09', 'Build output is not committed', 'medium'],
]
const FIX_ID = 'REP-05' // the finding the demo fixes

// Same scoring as the product: weight of passed checks over weight of tested checks.
const WEIGHT = { critical: 5, high: 3, medium: 2, low: 1 }
const RANK = ['critical', 'high', 'medium', 'low']
function summarize(checks) {
  const sum = list => list.reduce((n, c) => n + WEIGHT[c[2]], 0)
  const failed = checks.filter(c => c[3])
  return {
    total: checks.length,
    failed: failed.length,
    passed: checks.length - failed.length,
    high: failed.filter(c => c[2] === 'high' || c[2] === 'critical').length,
    score: Math.round((100 * (sum(checks) - sum(failed))) / sum(checks)),
    // Findings are numbered in the order they were found, and listed by severity.
    findings: failed.map((c, i) => ({ ref: `PTR-000${i + 1}`, check: c[0], severity: c[2], title: c[3], site: !c[0].startsWith('REP') }))
      .sort((a, b) => RANK.indexOf(a.severity) - RANK.indexOf(b.severity)),
  }
}
const RESULTS = { light: summarize(LIGHT_CHECKS), full: summarize([...LIGHT_CHECKS, ...REPO_CHECKS]) }
const FIX = RESULTS.full.findings.find(f => f.check === FIX_ID)

const FIX_STEPS = [
  'Add a CI workflow that runs your tests when a pull request is opened. On GitHub, workflow files live in the .github/workflows folder.',
  'Use the same commands you run locally to run your tests, and keep the trigger on pull requests.',
  'Commit the workflow to the default branch.',
]
const FIX_WHY = 'Tests that run on every pull request catch breakages before they are merged, instead of after.'
const FIX_TEXT = `${FIX.ref}: ${FIX.title}
Site: https://${SITE} (Production)
Check: ${FIX_ID}, PTERI Standard v1   Severity: Medium

Affected resource: ${REPO}
What PTERI observed: ${FIX.title}. The repository has no automated workflows.
What is required: A CI workflow runs tests on pull requests.
Why it matters: ${FIX_WHY}

How to fix it:
${FIX_STEPS.map((s, i) => `${i + 1}. ${s}`).join('\n')}

How to check it yourself:
- Open a pull request: the workflow should start and show as a check on it.
- Push the fix to the default branch. PTERI verifies a code fix only on a new commit.

Then in PTERI: mark the fix applied and run a recheck.`

// Claude Code preview: [kind, text]. Kinds: say, tool, out, add (a line written to the new file).
const CC_WORK = [
  ['say', 'I’ll check how this project runs its tests first.'],
  ['tool', '<b>Read</b>(package.json)'],
  ['out', 'Found "test": "vitest run"'],
  ['tool', '<b>Write</b>(.github/workflows/tests.yml)'],
  ['out', 'Wrote 10 lines'],
  ['add', 'name: tests'],
  ['add', 'on: pull_request'],
  ['add', 'jobs:'],
  ['add', '  test:'],
  ['add', '    runs-on: ubuntu-latest'],
  ['add', '    steps:'],
  ['add', '      - uses: actions/checkout@v4'],
  ['add', '      - uses: actions/setup-node@v4'],
  ['add', '      - run: npm ci'],
  ['add', '      - run: npm test'],
  ['tool', '<b>Bash</b>(npm test)'],
  ['out', '12 tests passed'],
  ['say', 'Done. Your tests now run on every pull request. I added one file and changed nothing else. Should I commit and push it?'],
]
const CC_PUSH = [
  ['tool', '<b>Bash</b>(git commit -m "Run tests on pull requests")'],
  ['out', '1 file changed, 10 insertions(+)'],
  ['tool', '<b>Bash</b>(git push origin main)'],
  ['out', '8b1d4e2..c47f09a  main -&gt; main'],
  ['say', 'Pushed. You can run the recheck in PTERI now.'],
]
// [depth, name, folder?, "new" = added by the fix]
const TREE = [
  [0, '.github', 1, 'new'], [1, 'workflows', 1, 'new'], [2, 'tests.yml', 0, 'new'],
  [0, 'src', 1], [1, 'components', 1], [1, 'game', 1], [1, 'App.tsx'], [1, 'main.tsx'],
  [0, 'worker', 1], [1, 'index.ts'], [1, 'room.ts'],
  [0, 'tests', 1], [1, 'scoring.test.ts'],
  [0, 'index.html'], [0, 'package.json'], [0, 'README.md'], [0, 'wrangler.toml'],
]
