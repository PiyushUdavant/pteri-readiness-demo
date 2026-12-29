// The guided flow. Each step says what the screen looks like (`set` is merged onto the steps before it),
// what the guide says and which element to click. To add a chapter (for example site ownership), add its
// steps here and any new screen in screens.js.
//   at:    data-t of the element the guide points at     act:  what to click (a click step)
//   to:    what that click does                          auto: animation; `next: true` moves on by itself
(() => {
  const CHAPTERS = ['Add your site', 'First check', 'Connect GitHub', 'Full check', 'Fix a finding', 'Recheck']

  const STEPS = [
    { cover: 'intro', ch: -1, set: { screen: 'projects', repo: 'off' } },
    // 1. Add your site
    { ch: 0, at: 'add', title: 'Start with a project', text: 'A project is one app you want to check before it goes live.', act: 'Add project', to: 'Opens the Add a project form' },
    { ch: 0, set: { screen: 'new' }, at: 'site', title: 'Enter your live site address', text: 'It is all PTERI needs for the first check. Nothing to install, no code access.', act: 'Site address', to: 'Fills in a sample address' },
    { ch: 0, set: { typed: true }, auto: typeForm, at: 'create', title: 'Add the project', text: 'The first check starts by itself as soon as the project opens.', act: 'Add project', to: 'Opens your project and starts 14 checks' },
    // 2. First check
    { ch: 1, set: { screen: 'project', run: 'running' }, auto: () => runChecks(LIGHT_CHECKS, 3600), next: true, at: 'run-panel', title: '14 checks are running', text: 'They look at what any visitor’s browser can see.', live: true },
    { ch: 1, set: { run: null, results: 'light' }, at: 'decision', title: 'Your first answer', text: '11 checks passed and 3 failed. A high-severity finding blocks the launch, whatever the score.' },
    { ch: 1, at: 'findings', title: 'Each failed check is a finding', text: 'Every finding has a severity and its own fix. Before fixing one, let’s check the code too.' },
    // 3. Connect GitHub
    { ch: 2, at: 'connect', title: 'Add your code', text: '9 more checks read your repository for leaked secrets, vulnerable packages, missing tests and more.', act: 'Connect GitHub', to: 'Opens Integrations' },
    { ch: 2, set: { screen: 'integrations' }, at: 'gh', title: 'Connect GitHub', text: 'PTERI is added to GitHub as an app, with read-only access.', act: 'Connect GitHub', to: 'Shows exactly what PTERI can read' },
    { ch: 2, set: { consent: true }, at: 'tick', title: 'See what you are allowing', text: 'PTERI can read, never change. It keeps the results, not your files.', act: 'The checkbox', to: 'Unlocks Continue to GitHub' },
    { ch: 2, set: { ticked: true }, at: 'continue', title: 'Continue on GitHub', text: 'You pick the repositories on GitHub’s own page.', act: 'Continue to GitHub', to: 'Opens GitHub’s install page' },
    { ch: 2, set: { screen: 'github', consent: false }, at: 'gh-select', title: 'Share only what you want', text: 'Keep “Only select repositories” on, so PTERI can’t see the rest.', act: 'Select repositories', to: 'Opens your repository list' },
    { ch: 2, set: { gh: 'list' }, at: 'gh-repo', title: 'Pick your app’s repository', text: 'This sample app is a small multiplayer game.', act: 'Read-the-Room', to: 'Adds it to the selection' },
    { ch: 2, set: { gh: 'picked' }, at: 'gh-install', title: 'Install the app', text: 'Look at the permissions first: read access only.', act: 'Install & Authorize', to: 'Takes you back to PTERI' },
    { ch: 2, set: { screen: 'redirect' }, auto: () => sleep(1500), next: true, quiet: true },
    { ch: 2, set: { screen: 'integrations', repo: 'connected' }, at: 'back', title: 'GitHub is connected', text: 'One thing left: tell your project which repository to read.', act: 'Back to your project', to: 'Returns to your project' },
    { ch: 2, set: { screen: 'project' }, at: 'choose', title: 'Link the repository', text: 'Each project reads one repository.', act: 'Choose a repository', to: 'Lists the repositories you shared' },
    { ch: 2, set: { repo: 'picking' }, at: 'use', title: 'Use the one you shared', text: 'Only the repository you picked on GitHub shows up here.', act: 'Use this repository', to: 'Links it to this project' },
    // 4. Full check
    { ch: 3, set: { repo: 'linked' }, at: 'rerun', title: 'Run a check again', text: 'Your results don’t include the code yet. A new check adds it.', act: 'Run check', to: 'Shows what will run' },
    { ch: 3, set: { run: 'confirm' }, at: 'start', title: '23 checks this time', text: '14 on the site and 9 in the repository.', act: 'Start check', to: 'Runs the full check' },
    { ch: 3, set: { run: 'running' }, auto: () => runChecks([...LIGHT_CHECKS, ...REPO_CHECKS], 4600), next: true, at: 'run-panel', title: '23 checks are running', text: 'PTERI reads the repository only while the check runs.', live: true },
    { ch: 3, set: { run: null, results: 'full' }, at: 'decision', title: 'Now you see everything', text: '15 passed and 8 failed. The score is lower because PTERI can see more, not because the app got worse.' },
    { ch: 3, at: 'finding', title: 'Open a finding', text: 'Let’s fix this one: nothing tests the code before it ships.', act: FIX.title, to: 'Opens the evidence and the fix' },
    // 5. Fix a finding
    { ch: 4, set: { screen: 'finding', phase: 0 }, at: 'copy', title: 'Copy the fix', text: 'These instructions are a ready-made prompt for your AI assistant.', act: 'Copy fix instructions', to: 'Copies the prompt', did: copyFix },
    { ch: 4, set: { copied: true }, at: 'mark', title: 'What if you skip the fix?', text: 'Let’s try. Nothing has changed in the code yet.', act: 'Mark fix applied', to: 'Unlocks Run recheck' },
    { ch: 4, set: { phase: 1 }, at: 'recheck', title: 'Ask PTERI to look again', text: 'Marking it applied is not proof. A recheck is.', act: 'Run recheck', to: 'Runs this one check again' },
    { ch: 4, set: { phase: 2 }, auto: () => runChecks([REPO_CHECKS[4]], 1800), next: true, quiet: true, at: 'verify' },
    { ch: 4, set: { phase: 3 }, at: 'verify', title: 'Still not fixed', text: 'PTERI read the real repository and nothing had changed, so the finding stays open.' },
    { ch: 4, set: { ccTab: true }, at: 'tab-claude', title: 'Now fix it for real', text: 'Open your AI assistant in the project folder. This demo shows Claude Code, but any assistant works.', act: 'Claude Code', to: 'Switches to your coding tool' },
    { ch: 4, set: { screen: 'claude', cc: 0 }, at: 'paste', title: 'Paste the instructions', text: 'The assistant can see your project files, so it knows where the change goes.', act: 'The prompt box', to: 'Pastes what you copied' },
    { ch: 4, set: { cc: 1 }, at: 'send', title: 'Send the prompt', text: 'It says what PTERI saw, what is required and how to fix it.', act: 'Send', to: 'The assistant starts working' },
    { ch: 4, set: { cc: 2 }, auto: () => ccPlay('cc-work', CC_WORK), next: true, quiet: true },
    { ch: 4, set: { cc: 3 }, at: 'send', title: 'Review it, then push', text: 'It added one file. PTERI accepts a code fix only on a new commit.', act: 'Send', to: 'Commits and pushes the fix' },
    { ch: 4, set: { cc: 4 }, auto: () => ccPlay('cc-push', CC_PUSH), next: true, quiet: true },
    // 6. Recheck
    { ch: 5, set: { cc: 5 }, at: 'tab-pteri', title: 'The fix is pushed', text: 'Go back and let PTERI confirm it.', act: 'PTERI', to: 'Returns to the finding' },
    { ch: 5, set: { screen: 'finding' }, at: 'mark', title: 'Mark it applied again', text: 'This time the fix really is in the repository.', act: 'Mark fix applied', to: 'Unlocks Run recheck' },
    { ch: 5, set: { phase: 4 }, at: 'recheck', title: 'Run the recheck', text: 'PTERI reads the new commit and repeats the same check.', act: 'Run recheck', to: 'Runs this one check again' },
    { ch: 5, set: { phase: 5 }, auto: () => runChecks([REPO_CHECKS[4]], 1800), next: true, quiet: true, at: 'verify' },
    { ch: 5, set: { phase: 6 }, at: 'results', title: 'Verified fixed', text: 'The check passes on your new commit. Only a passing recheck closes a finding.', act: 'Back to results', to: 'Shows what is left' },
    { ch: 5, set: { screen: 'project', fixed: true }, at: 'findings', title: 'One done, seven to go', text: 'Repeat for the rest: copy, fix, push, recheck. Your score updates with the next full check.', nextLabel: 'Finish' },
    { cover: 'end', ch: 6 },
  ]

  const $ = id => document.getElementById(id)
  const stage = $('stage'), screen = $('screen'), ring = $('ring'), coach = $('coach'), cover = $('cover'), tabs = $('tabs')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = () => stage.clientWidth < 640
  let i = 0, token = 0, target = null, side = '', shown = '', started = false

  // ---- timing: every wait belongs to one step and stops when the step changes
  const STOP = {}
  function sleep(ms) {
    const mine = token
    return new Promise((ok, no) => setTimeout(() => (mine === token ? ok() : no(STOP)), calm ? ms / 3 : ms))
  }

  // ---- animations
  async function typeForm() {
    for (const [id, text] of [['type-site', SITE], ['type-name', APP]]) {
      const el = $(id)
      el.className = 'typing'
      for (let n = 1; n <= text.length; n++) { el.textContent = text.slice(0, n); await sleep(id === 'type-site' ? 32 : 40) }
      el.className = ''
    }
  }
  async function runChecks(list, ms) {
    for (let n = 0; n <= list.length; n++) {
      if ($('run-n')) $('run-n').textContent = n
      if ($('run-bar')) $('run-bar').style.width = `${(100 * n) / list.length}%`
      const live = $('live')
      if (live && list[n]) live.textContent = list[n][1]
      await sleep(n === list.length ? 600 : ms / list.length)
    }
  }
  async function ccPlay(id, lines) {
    const log = $('log'), box = $(id)
    await sleep(500)
    for (const line of lines) {
      box.insertAdjacentHTML('beforeend', ccLine(line))
      if (line[1] === 'Wrote 10 lines') document.querySelectorAll('.tr.fresh').forEach((r) => { r.hidden = false })
      log.scrollTop = log.scrollHeight
      await sleep(line[0] === 'add' ? 90 : line[0] === 'say' ? 900 : 480)
    }
  }
  function copyFix() {
    // Works on its own page; inside a blog the iframe needs allow="clipboard-write". The demo goes on either way.
    if (navigator.clipboard) navigator.clipboard.writeText(FIX_TEXT).catch(() => {})
  }

  // ---- drawing
  const stateAt = n => Object.assign({}, ...STEPS.slice(0, n + 1).map(x => x.set || {}))
  function drawTabs(s) {
    const cur = s.screen === 'claude' ? 'claude' : ['github', 'redirect'].includes(s.screen) ? 'github' : 'pteri'
    const list = [['pteri', 'PTERI', '<img src="assets/favicon.png" alt="" width="16" height="16">']]
    if (cur === 'github') list.push(['github', 'GitHub', img('github', 16)])
    if (s.ccTab) list.push(['claude', 'Claude Code', img('claude', 16)])
    tabs.innerHTML = list.map(([id, label, pic]) => `<button type="button" data-t="tab-${id}" class="${id === cur ? 'on' : ''}">${pic}${label}</button>`).join('')
  }
  function drawChapters(ch) {
    $('chapters').innerHTML = `<ol>${CHAPTERS.map((c, n) => `<li class="${n < ch ? 'done' : n === ch ? 'now' : ''}"><button type="button" data-ch="${n}"${n === ch ? ' aria-current="step"' : ''}><i></i><span>${c}</span></button></li>`).join('')}</ol>`
  }
  function drawCoach(st) {
    const acting = !!st.act
    const label = CHAPTERS[st.ch]
    coach.innerHTML = `<small class="c-ch">${st.ch + 1} of ${CHAPTERS.length}, ${label}</small><h3>${st.title}</h3><p>${st.text}</p>
      ${st.live ? '<p class="c-live"><i class="spin"></i><span id="live"></span></p>' : ''}
      ${acting ? `<div class="c-act"><span class="c-do">${icon('pointer', 16)}<span>Click <b>${st.act}</b></span></span><span class="c-to">${icon('arrow', 16)}<span>${st.to}</span></span></div>` : ''}
      ${st.next ? '' : `<div class="c-nav"><button type="button" data-go="back">Back</button><button type="button" data-go="next" class="${acting ? '' : 'main'}">${acting ? 'Do it for me' : st.nextLabel || 'Next'}</button></div>`}`
  }

  // Only the element of the current step can be reached with Tab; the rest is scenery.
  function wire(st) {
    target = null
    stage.querySelectorAll('#screen button, #tabs button').forEach((b) => { b.tabIndex = -1 })
    if (!st.at) return
    target = stage.querySelector(`#screen [data-t="${st.at}"], #tabs [data-t="${st.at}"]`)
    if (target && st.act) target.tabIndex = 0
  }

  // Moves our own scroll area only. (scrollIntoView would also scroll the blog page around the iframe.)
  const scrollerOf = el => el && el.closest('.scroller, .dialog-body')
  function scrollToTarget(smooth) {
    const box = scrollerOf(target)
    if (!box) return
    const b = box.getBoundingClientRect(), t = target.getBoundingClientRect()
    const room = small() ? Math.max(120, b.height - coach.offsetHeight - 20) : b.height
    const lead = t.height > room * 0.7 ? 14 : (room - t.height) * (small() ? 0.5 : 0.4)
    const top = Math.max(0, box.scrollTop + t.top - b.top - lead)
    if (Math.abs(top - box.scrollTop) < 4) return
    box.scrollTo({ top, behavior: smooth && !calm ? 'smooth' : 'auto' })
  }

  function place() {
    if (target && !target.isConnected) return
    const S = stage.getBoundingClientRect()
    const st = STEPS[i]
    let t = null
    if (target) {
      const r = target.getBoundingClientRect()
      t = { x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height }
      // Keep the ring inside the visible part of the scroll area.
      const box = scrollerOf(target)
      const c = box ? box.getBoundingClientRect() : S
      const y1 = Math.max(t.y - 5, c.top - S.top + 2), y2 = Math.min(t.y + t.h + 5, c.bottom - S.top - 2)
      const visible = y2 - y1 > 12
      ring.style.visibility = visible ? '' : 'hidden'
      Object.assign(ring.style, { left: `${Math.max(2, t.x - 5)}px`, top: `${y1}px`, width: `${Math.min(S.width - 4, t.w + 10)}px`, height: `${Math.max(0, y2 - y1)}px` })
      t.y = Math.min(Math.max(y1, 0), S.height); t.h = Math.max(0, y2 - y1)
    }
    if (coach.hidden) return
    const cw = coach.offsetWidth, chh = coach.offsetHeight, pad = 12, gap = 16
    let x, y
    if (small() || !t) {
      x = (S.width - cw) / 2
      // Bottom edge by default; when that hides the thing to click, the spot that hides the least of it.
      const low = S.height - chh - pad
      const hidden = at => Math.max(0, Math.min(at + chh, t.y + t.h) - Math.max(at, t.y))
      const spots = t && st.act ? [low, Math.max(pad, Math.min(low, t.y - chh - gap)), pad] : [low]
      y = spots.reduce((best, at) => (hidden(at) < hidden(best) ? at : best))
      coach.dataset.side = 'dock'
    }
    else {
      const card = target.closest('.card, .gh-card, .dialog')
      const c = card ? card.getBoundingClientRect() : { left: S.left + t.x, right: S.left + t.x + t.w }
      const mid = t.x + t.w / 2 - cw / 2, level = t.y + Math.min(t.h / 2, 60) - 60
      const spots = {
        beside: [c.right - S.left + gap, level],
        right: [t.x + t.w + gap, level],
        left: [t.x - gap - cw, level],
        below: [t.w > cw ? t.x + 24 : mid, t.y + t.h + gap],
        belowEnd: [t.x + t.w - cw, t.y + t.h + gap],
        above: [t.w > cw ? t.x + 24 : mid, t.y - gap - chh],
        aboveEnd: [c.right - S.left - cw - gap, t.y - gap - chh],
        corner: [S.width - cw - pad, S.height - chh - pad],
      }
      const clamp = ([a, b]) => [Math.max(pad, Math.min(a, S.width - cw - pad)), Math.max(pad, Math.min(b, S.height - chh - pad))]
      // Chosen once per step: the spot that hides the least of the target and of what the step talks about.
      if (!spots[side]) {
        const overlap = ([a, b], r) => Math.max(0, Math.min(a + cw, r.x + r.w) - Math.max(a, r.x)) * Math.max(0, Math.min(b + chh, r.y + r.h) - Math.max(b, r.y))
        const keep = [...screen.querySelectorAll('h1, h2, .ok, .warn, .good, .gh-perm, .gh-sel, .score, .tick, .dialog li, .pasted, .cc-say, .focus p, .linked')].map((el) => {
          const r = el.getBoundingClientRect()
          return { x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height }
        })
        const cost = (k) => { const p = clamp(spots[k]); return 50 * overlap(p, t) + keep.reduce((n, r) => n + overlap(p, r), 0) }
        side = Object.keys(spots).map(k => [k, cost(k)]).sort((a, b) => a[1] - b[1])[0][0]
      }
      ;[x, y] = clamp(spots[side])
      coach.dataset.side = side
    }
    coach.style.left = `${Math.round(x)}px`
    coach.style.top = `${Math.round(y)}px`
  }
  function follow() { if (!ring.hidden || !coach.hidden) place(); requestAnimationFrame(follow) }

  function flash() {
    ring.classList.remove('flash'); void ring.offsetWidth; ring.classList.add('flash')
  }
  function reveal(st, focus) {
    coach.hidden = !!st.quiet
    ring.hidden = !target || !!st.next
    ring.classList.toggle('area', !st.act)
    side = ''
    place()
    if (!ring.hidden) flash()
    if (focus && target && st.act) target.focus({ preventScroll: true })
  }

  async function go(n, { back = false } = {}) {
    i = Math.max(0, Math.min(STEPS.length - 1, n))
    const mine = ++token
    const st = STEPS[i], s = stateAt(i)
    ring.hidden = true; coach.hidden = true
    drawTabs(s); drawChapters(st.ch)

    // Redraw, but keep the scroll position when the screen is the same one.
    const old = screen.querySelector('.scroller')
    const keep = shown === s.screen && old ? old.scrollTop : 0
    screen.innerHTML = SCREENS[s.screen](s)
    const now = screen.querySelector('.scroller')
    if (now) now.scrollTop = keep
    screen.classList.toggle('enter', shown !== s.screen)
    shown = s.screen

    cover.hidden = !st.cover
    cover.innerHTML = st.cover ? COVERS[st.cover]() : ''
    if (st.cover) { target = null; if (started) cover.querySelector('.btn').focus({ preventScroll: true }); return }

    drawCoach(st); wire(st)
    // Measured while invisible, so small screens know how much room the guide takes.
    coach.style.visibility = 'hidden'; coach.hidden = !!st.quiet
    stage.style.setProperty('--dock', small() ? `${coach.offsetHeight + 24}px` : '0px')
    if (s.screen === 'claude') now.scrollTop = now.scrollHeight
    try {
      if (st.auto && !(back && !st.next)) {
        if (st.next) { scrollToTarget(false); coach.style.visibility = ''; reveal(st, false) }
        else coach.hidden = true
        await st.auto()
        if (st.next) return go(i + 1)
        coach.hidden = !!st.quiet // measurable again before scrolling, still invisible
      }
      scrollToTarget(keep > 0 || shown === s.screen)
      await sleep(calm ? 0 : 380)
      coach.style.visibility = ''
      reveal(st, true)
    }
    catch (e) { if (e !== STOP) throw e }
    finally { if (mine === token) coach.style.visibility = '' }
  }
  function next() {
    const st = STEPS[i]
    if (st.next || token === 0) return
    if (st.did) st.did()
    started = true
    go(i + 1)
  }
  function prev() {
    let n = i - 1
    while (n > 0 && STEPS[n].next) n--
    go(n, { back: true })
  }

  // ---- input
  stage.addEventListener('click', (e) => {
    const st = STEPS[i]
    if (e.target.closest('[data-replay]')) return go(1)
    if (e.target.closest('[data-t="begin"]')) return next()
    const nav = e.target.closest('[data-go]')
    if (nav) return nav.dataset.go === 'back' ? prev() : next()
    if (st.cover || st.next || coach.contains(e.target) || ring.hidden) return
    if (st.act && target && target.contains(e.target)) return next()
    // A click anywhere else: point at the right place again.
    scrollToTarget(true); flash()
  })
  $('chapters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ch]')
    if (b) { started = true; go(STEPS.findIndex(x => x.ch === +b.dataset.ch)) }
  })
  $('restart').addEventListener('click', () => go(0))
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || STEPS[i].cover) return
    if (e.key === 'ArrowRight' && !ring.hidden) { e.preventDefault(); next() }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev() }
  })
  let was = 0
  new ResizeObserver(() => {
    const w = stage.clientWidth
    stage.style.setProperty('--dock', small() && !coach.hidden ? `${coach.offsetHeight + 24}px` : '0px')
    if (was && w !== was && target) scrollToTarget(false)
    was = w; side = ''
  }).observe(stage)

  $('restart').innerHTML = icon('refresh')
  $('expand').innerHTML = icon('expand')
  if (window.self !== window.top) $('expand').hidden = false
  follow()
  go(0)
  window.__demo = { steps: STEPS.length, at: () => i, go } // used by the automated walkthrough test
})()
