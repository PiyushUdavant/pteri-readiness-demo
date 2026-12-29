// What each screen looks like for a given state `s`. Pure: state in, HTML out.
// data-t marks the elements the guide can point at.

const ICONS = {
  home: 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  link: 'M10 13a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-6-6l-1.5 1.5M14 11a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 6 6l1.5-1.5',
  shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11zM9 12l2 2 4-4',
  activity: 'M2 12h5l3-8 4 16 3-8h5',
  building: 'M3 21h18M5 21V7l7-4 7 4v14M9 10h.01M15 10h.01M9 14h.01M15 14h.01',
  card: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M7 15h3',
  code: 'M8 8l-5 4 5 4M16 8l5 4-5 4M14 4l-4 16',
  globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2c3 3 4.5 6.5 4.5 10S15 19 12 22c-3-3-4.5-6.5-4.5-10S9 5 12 2z',
  check: 'M5 12l4 4L19 6',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  up: 'M12 19V5m-6 6 6-6 6 6',
  refresh: 'M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 3.5v5h5',
  expand: 'M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  pointer: 'M5 3l14 8-6 1.5L10 19z',
  repo: 'M6 3h13v18H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 17h14M9 7h6',
  file: 'M6 3h8l4 4v14H6zM14 3v4h4',
}
const icon = (n, size = 18) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`
const img = (n, size = 22) => `<img src="assets/${n}.svg" alt="" width="${size}" height="${size}">`
const cap = w => w[0].toUpperCase() + w.slice(1)
const SEV = { critical: 'red', high: 'red', medium: 'amber', low: 'grey' }
const pill = (text, tone) => `<span class="pill ${tone}">${text}</span>`
const btn = (label, t, cls = '', off = false) => `<button type="button" class="btn ${cls}"${t ? ` data-t="${t}"` : ''}${off ? ' disabled' : ''}>${label}</button>`

function shell(on, body) {
  const nav = (i, label, extra = '') => `<span class="nav${label === on ? ' on' : ''}">${icon(i)}<span>${label}</span>${extra}</span>`
  return `<div class="shell">
    <aside class="side" aria-hidden="true">
      <div class="ws"><span class="tile">W</span><span><b>Your workspace</b><small>Owner</small></span></div>
      <div class="group"><em>Workspace</em>${nav('home', 'Overview')}${nav('folder', 'Projects')}${nav('link', 'Integrations')}${nav('shield', 'Security')}${nav('activity', 'Activity')}</div>
      <div class="group admin"><em>Administration</em>${nav('building', 'Organization settings')}${nav('card', 'Plan and billing')}${nav('code', 'Developer settings')}</div>
    </aside>
    <div class="scroller"><div class="wrap">${body}</div></div>
  </div>`
}

const SCREENS = {
  projects: () => shell('Projects', `
    <div class="split"><div><h1>Projects</h1><p class="muted">Sites you check for production readiness.</p></div></div>
    <section class="card empty"><span class="tile lg">${icon('globe', 24)}</span><b>No projects yet</b><p class="muted">Add a site to check it for production readiness.</p>${btn('Add project', 'add', 'primary')}</section>`),

  new: s => shell('Projects', `
    <p class="crumb">Projects / Add a project</p>
    <h1>Add a project</h1>
    <section class="card form">
      <div class="field"><b>Start from</b><div class="opts">
        <span class="opt on"><i class="radio on"></i><span><b>A live site</b><small>Check a deployed site by its address.</small></span></span>
        <span class="opt"><i class="radio"></i><span><b>A GitHub repository</b><small>No site needed yet.</small></span></span></div></div>
      <div class="field"><b>Site address</b><button type="button" class="input" data-t="site"><span id="type-site" class="${s.typed ? '' : 'ph'}">${s.typed ? SITE : 'portal.example.com'}</span></button><small>Use the site’s domain name. https is assumed.</small></div>
      <div class="field"><b>Environment</b><div class="seg"><span class="on">Production</span><span>Staging</span><span>Preview</span></div></div>
      <div class="field"><b>Name <small>(optional)</small></b><span class="input"><span id="type-name" class="${s.typed ? '' : 'ph'}">${s.typed ? APP : 'Customer Portal'}</span></span></div>
      <div class="acts">${btn('Add project', 'create', 'primary', !s.typed)}${btn('Cancel')}</div>
    </section>`),

  project: (s) => {
    const r = RESULTS[s.results]
    const running = s.run === 'running'
    const planned = s.repo === 'linked' ? 23 : 14
    const open = r ? r.failed - (s.fixed ? 1 : 0) : 0
    let panel = ''
    if (s.run === 'confirm') {
      panel = `<section class="card focus"><h2>Run a check on ${APP}</h2><p class="muted"><b>Will run: 23 checks.</b> TLS and redirects, security headers, cookies and a security contact, plus the repository checks. PTERI reads the linked repository’s files while they run and does not keep them.</p><div class="acts">${btn('Start check', 'start', 'primary')}${btn('Cancel')}</div></section>`
    }
    if (running) {
      panel = `<section class="card" data-t="run-panel"><div class="split mid"><span class="inline">${pill('Running', 'blue')}<b><span id="run-n">0</span> of ${planned} checks done</b></span><small>You can leave this page, the check keeps running.</small></div><div class="bar"><i id="run-bar" class="pass" style="width:0"></i></div></section>`
    }
    const results = !r
      ? `<section class="card"><small class="lbl">Readiness decision</small><h2 class="big">Not checked yet</h2><p class="muted">Your readiness decision appears here when the check finishes.</p></section>`
      : `<section class="card${running ? ' stale' : ''}" data-t="decision">
          <div class="split top"><div><small class="lbl">Readiness decision</small><h2 class="big">Not ready</h2><p class="muted">${r.high === 1 ? 'A high-severity finding is' : `${r.high} high-severity findings are`} open. An open blocker overrides the score: fix it, then recheck.</p></div>
          <div class="score"><b>${r.score}</b><small>of 100, needs 80</small></div></div>
          <div class="cov"><div class="split mid"><b>${r.total} checks ran</b><span class="keys"><i class="pass"></i>${r.passed} passed<i class="fail"></i>${r.failed} failed</span></div>
          <div class="bar"><i class="pass" style="width:${(100 * r.passed) / r.total}%"></i><i class="fail" style="width:${(100 * r.failed) / r.total}%"></i></div></div>
        </section>
        <section class="card${running ? ' stale' : ''}" data-t="findings">
          <div class="split mid"><h2>Findings</h2><span class="inline">${pill(`${open} open`, 'amber')}${s.fixed ? pill('1 verified fixed', 'green') : ''}</span></div>
          <div class="rows">${r.findings.map((f) => {
            const fix = f.check === FIX_ID
            return `<div class="frow"><button type="button" class="ft"${fix ? ' data-t="finding"' : ''}><span class="flink">${f.title}</span><small>${f.ref}, ${f.site ? 'site' : 'repository'} check ${f.check}</small></button>${pill(cap(f.severity), SEV[f.severity])}${fix && s.fixed ? pill('Verified fixed', 'green') : pill('Open', 'amber')}</div>`
          }).join('')}</div>
        </section>`
    const repo = {
      off: `<p class="muted">GitHub is not connected yet. Connecting it is read-only and you choose which repositories PTERI can see.</p><div class="acts">${btn('Connect GitHub', 'connect', 'primary')}</div>`,
      connected: `<p class="muted">GitHub is connected. Choose the repository this project should read.</p><div class="acts">${btn('Choose a repository', 'choose', 'primary')}</div>`,
      picking: `<div class="focus inner"><small class="lbl">Repository to read</small><span class="inline pick"><i class="radio on"></i><b>${REPO}</b>${pill('Public', 'grey')}</span><div class="acts">${btn('Use this repository', 'use', 'primary')}${btn('Cancel')}</div></div>`,
      linked: `<p class="ok">Saved. The repository checks will read ${REPO} the next time a check runs.</p><div class="split mid linked"><span class="inline"><span class="tile">${icon('repo')}</span><b>${REPO}</b></span>${btn('Run check', 'rerun', s.results === 'full' || s.run ? '' : 'primary', !!s.run)}</div>`,
    }[s.repo || 'off']
    // Until the first result there is nothing to add a repository to, so the card stays out of the way.
    const repoCard = !r || s.results === 'full' ? '' : `<section class="card" data-t="repo"><h2>Repository</h2><p class="muted">The repository the nine repository checks read, read-only. PTERI keeps the results, not the files.</p>${repo}</section>`
    return shell('Projects', `
      <p class="crumb">Projects / ${APP}</p>
      <div class="split"><div><h1>${APP}</h1><p class="muted">Production, ${SITE}</p></div>${btn('Run check', '', r && !s.run && s.repo !== 'linked' ? 'primary' : '', !!s.run)}</div>
      ${panel}${results}${repoCard}`)
  },

  integrations: (s) => {
    const on = s.repo === 'connected'
    const other = (n, name, text) => `<section class="card tool"><div class="split mid nowrap"><span class="inline"><span class="tile lg">${img(n)}</span><b>${name}</b></span></div><p class="muted">${text}</p></section>`
    return shell('Integrations', `
      <h1>Integrations</h1><p class="muted">Bring PTERI findings into the tools you already use. You choose which projects each one can see.</p>
      ${on ? `<p class="ok">GitHub is connected. Open a project and choose which repository its repository checks read.</p><div class="acts">${btn('Back to your project to choose the repository', 'back', 'primary')}</div>` : ''}
      <div class="tools">
        <section class="card tool"><div class="split mid nowrap"><span class="inline"><span class="tile lg">${img('github')}</span><b>GitHub</b></span>${on ? pill('Connected', 'green') : pill('Not connected', 'grey')}</div><p class="muted">Lets PTERI run its repository checks with read-only access to the files in the repositories you choose.</p>${on ? '' : `<div class="acts">${btn('Connect GitHub', 'gh', 'primary')}</div>`}</section>
        ${other('claude', 'Claude', 'Lets Claude check your projects with PTERI and explain what to fix.')}
        ${other('chatgpt', 'ChatGPT', 'Lets ChatGPT read the projects you choose and explain what to fix.')}
      </div>`) + (s.consent ? consent(s) : '')
  },

  github: s => `<div class="scroller gh"><div class="gh-top">${img('github', 28)}</div><div class="gh-body">
      <img class="gh-mark" src="assets/mark.png" alt="" width="60" height="60">
      <h1>Install &amp; Authorize <span>PTERI</span></h1>
      <section class="gh-card">
        <p>Install &amp; Authorize on your personal account</p><hr>
        <p>for these repositories:</p>
        <span class="gh-opt"><i class="radio"></i><span><b>All repositories</b></span></span>
        <span class="gh-opt"><i class="radio on"></i><span><b>Only select repositories</b><small>Select at least one repository.</small></span></span>
        <div class="gh-pick"><button type="button" class="gh-btn" data-t="gh-select">${icon('repo', 16)}Select repositories <span aria-hidden="true">▾</span></button>
        ${s.gh === 'list' ? `<div class="gh-list"><span class="gh-search">Search for a repository</span>
          <button type="button">${icon('repo', 16)}<span>your-account/<b>portfolio</b><small>Personal site</small></span></button>
          <button type="button" data-t="gh-repo">${icon('repo', 16)}<span>your-account/<b>Read-the-Room</b><small>Real-time multiplayer social prediction game</small></span></button>
          <button type="button">${icon('repo', 16)}<span>your-account/<b>notes-app</b><small>Side project</small></span></button></div>` : ''}
        ${s.gh === 'picked' ? `<p class="gh-sel"><small>Selected 1 repository.</small>${icon('repo', 16)} ${REPO.replace('/', '/<b>')}</b></p>` : ''}</div>
        <hr><p>with these permissions:</p>
        <p class="gh-perm">${icon('check', 16)}<span><b>Read</b> access to Dependabot alerts, administration, code, metadata, and secret scanning alerts</span></p>
        <div class="acts"><button type="button" class="gh-btn go" data-t="gh-install"${s.gh === 'picked' ? '' : ' disabled'}>Install &amp; Authorize</button><span class="gh-cancel">Cancel</span></div>
      </section></div></div>`,

  redirect: () => `<div class="gh redirect"><span class="spin"></span><p>You are being redirected to PTERI to finish the installation.</p></div>`,

  finding: (s) => {
    const p = s.phase || 0 // 0 open, 1 marked, 2 rechecking, 3 failed, 4 marked again, 5 rechecking, 6 verified
    const waiting = [1, 2, 4, 5].includes(p)
    const st = p === 6 ? pill('Verified fixed', 'green') : waiting ? pill('Awaiting recheck', 'violet') : pill('Open', 'amber')
    const text = p === 6 ? 'A recheck confirmed the fix. This finding no longer counts against the readiness decision.'
      : waiting ? 'You’ve marked the fix applied. PTERI only marks it fixed after a recheck of the same check passes.'
        : p === 3 ? 'The last recheck didn’t confirm the fix, so this finding stays open.'
          : 'Apply the fix, then mark it applied.'
    const history = [
      'Finding opened by a check', 'Marked fix applied', null, 'Recheck did not confirm the fix, the finding is open again',
      'Marked fix applied', null, 'Recheck passed, fix verified on commit c47f09a',
    ].slice(0, p + 1).filter(Boolean).reverse()
    const act = p === 6 ? btn('Back to results', 'results', 'primary')
      : p === 2 || p === 5 ? btn('Rechecking…', '', 'primary', true)
        : waiting ? btn('Run recheck', 'recheck', 'primary') : btn('Mark fix applied', 'mark', 'primary')
    return shell('Projects', `
      <p class="crumb">Projects / ${APP} / Findings / ${FIX.ref}</p>
      <div><span class="inline">${pill('Medium', 'amber')}${st}</span><h1 class="fh">${FIX.title}</h1></div>
      <section class="card"><h2>Evidence</h2><p class="muted">The repository has no automated workflows.</p><div class="code">${REPO}<br><span>Read at commit 8b1d4e2, default branch</span></div></section>
      <section class="card"><h2>How to fix it</h2><p class="muted">${FIX_WHY}</p><ol class="muted">${FIX_STEPS.map(x => `<li>${x}</li>`).join('')}</ol>
        <div class="acts">${btn(s.copied ? `${icon('check')}Copied` : `${icon('copy')}Copy fix instructions`, 'copy', s.copied ? '' : 'primary')}</div></section>
      <section class="card" data-t="verify"><div class="split mid"><h2>Verify the fix</h2>${st}</div><p class="muted">${text}</p>
        ${p === 2 || p === 5 ? `<div class="note"><b>Recheck running: <span id="run-n">0</span> of 1 checks done</b><div class="bar"><i id="run-bar" class="pass" style="width:0"></i></div></div>` : ''}
        ${p === 3 ? '<div class="warn"><b>The recheck didn’t confirm the fix.</b> The finding is open again.</div>' : ''}
        ${p === 6 ? '<div class="good"><b>The recheck passed.</b> The same check now passes, so this finding is verified fixed.</div>' : ''}
        <div class="acts">${act}</div>
        <ul class="hist">${history.map(h => `<li>${h}</li>`).join('')}</ul></section>`)
  },

  claude: (s) => {
    const p = s.cc || 0 // 0 empty, 1 pasted, 2 working, 3 done, 4 pushing, 5 pushed
    const isNew = p >= 3
    const row = ([d, name, dir, fresh]) => `<span class="tr${fresh ? ' fresh' : ''}" style="padding-left:${10 + d * 14}px"${fresh && !isNew ? ' hidden' : ''}>${icon(dir ? 'folder' : 'file', 15)}${name}${fresh && !dir ? '<em>new</em>' : ''}</span>`
    const quote = '<p class="you">&gt; [Pasted fix instructions from PTERI]</p>'
    return `<div class="cc">
      <aside class="tree"><b>${APP}</b>${TREE.map(row).join('')}</aside>
      <div class="term">
        <div class="log scroller" id="log">
          <div class="hello"><img src="assets/claude.svg" alt="" width="26" height="26"><span><b>Claude Code</b><small>~/projects/${APP}</small></span></div>
          ${p >= 2 ? quote : ''}<div id="cc-work">${p >= 3 ? CC_WORK.map(ccLine).join('') : ''}</div>
          ${p >= 4 ? '<p class="you">&gt; Yes, commit and push it</p>' : ''}<div id="cc-push">${p >= 5 ? CC_PUSH.map(ccLine).join('') : ''}</div>
        </div>
        <div class="prompt">
          ${p === 0 ? '<button type="button" class="ptext ph" data-t="paste"><i class="caret"></i>Paste your fix instructions here</button>' : ''}
          ${p === 1 ? `<div class="ptext pasted">${FIX_TEXT.split('\n').slice(0, 9).join('\n').trim()}</div>` : ''}
          ${p === 2 || p === 4 ? '<span class="ptext ph"><i class="dots"></i>Working…</span>' : ''}
          ${p === 3 ? '<span class="ptext">Yes, commit and push it</span>' : ''}
          ${p === 5 ? '<span class="ptext ph">Ask for another change</span>' : ''}
          <button type="button" class="send" data-t="send" aria-label="Send"${p === 1 || p === 3 ? '' : ' disabled'}>${icon('up')}</button>
        </div>
      </div></div>`
  },
}

const ccLine = ([k, t]) => `<p class="cc-${k}">${t}</p>`

function consent(s) {
  const li = (mark, items) => `<ul class="${mark}">${items.map(i => `<li>${i}</li>`).join('')}</ul>`
  return `<div class="modal"><section class="dialog" role="group" aria-label="GitHub access">
    <h2>Allow PTERI to read the files in your GitHub repositories?</h2>
    <div class="dialog-body">
      <b>What you are allowing</b>${li('yes', ['Read-only access to the repositories you choose, and settings such as branch protection and security alerts.'])}
      <b>What PTERI will never do</b>${li('no', ['Change anything: no edits, pushes, merges or settings.', 'See any repository you did not choose.', 'Keep a copy of your code.'])}
      <button type="button" class="tick" data-t="tick" role="checkbox" aria-checked="${!!s.ticked}"><i class="box${s.ticked ? ' on' : ''}">${s.ticked ? icon('check', 14) : ''}</i><span>I understand that PTERI will be able to read the files in the repositories I choose, read-only, and that it keeps the results of its checks but not the files.</span></button>
    </div>
    <div class="acts end">${btn('Not now')}${btn('Continue to GitHub', 'continue', 'primary', !s.ticked)}</div>
  </section></div>`
}

const COVERS = {
  intro: () => `<section class="cover-card"><h1>Is your app ready to go live?</h1>
    <p>See how PTERI checks a site and its code, then helps you fix what it finds. Follow the flashing button on each screen.</p>
    <ul class="facts"><li><b>14</b>checks with only a site address</li><li><b>9</b>more when you connect GitHub</li><li><b>1</b>copy-ready fix for every finding</li></ul>
    <button type="button" class="btn primary lg" data-t="begin">Start the demo</button><small>About 3 minutes. No sign-up needed.</small></section>`,
  end: () => `<section class="cover-card"><h1>Find it, fix it, prove it</h1>
    <p>That is the whole loop. Repeat it for each finding until nothing blocks your launch.</p>
    <ol class="recap"><li>Add your site and run the first 14 checks</li><li>Connect GitHub to check the code too</li><li>Copy a fix into your AI assistant and push the change</li><li>Recheck, so PTERI can confirm it is fixed</li></ol>
    <div class="acts mid"><a class="btn primary lg" href="${CTA_URL}" target="_blank" rel="noopener">Check your own site</a><button type="button" class="btn lg" data-replay>Replay the demo</button></div></section>`,
}
