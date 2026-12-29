# PTERI product readiness: interactive demo

A guided, clickable demo for the blog. Static HTML, CSS and JavaScript: no build, no dependencies, no requests to PTERI or GitHub. All data is made up.

## Run it

    npm start        # http://localhost:4173

## Deploy on Render

Push this folder as its own repository, then either:

- **New > Blueprint** and pick the repository (`render.yaml` has the settings), or
- **New > Static Site** with build command `echo ok` and publish directory `public`.

## Embed it in the blog

Replace the address with your Render address:

    <iframe
      src="https://YOUR-DEMO.onrender.com"
      title="PTERI product readiness demo"
      style="width:100%;height:min(720px,90vh);border:1px solid #E8E5F1;border-radius:16px"
      allow="clipboard-write"
      loading="lazy"></iframe>

Give it 680px of height or more. It adapts from phones to full width; an embedded copy shows a button that opens it in a new tab.

## Change it

| What | Where |
|---|---|
| Sample site, checks, fix text, Claude Code lines, the "Check your own site" link (`CTA_URL`) | `public/data.js` |
| Guide texts, order of the steps, chapters | `STEPS` in `public/demo.js` |
| How each screen looks | `public/screens.js`, `public/styles.css` |

Scores are worked out from the check list with the product's own weights. If you change which checks fail, also update the numbers written in the guide texts.

To add site ownership later: add its chapter name to `CHAPTERS`, its steps to `STEPS`, and any new screen to `screens.js`.
