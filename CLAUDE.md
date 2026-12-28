# Your Friend, Speaker Coach

A free interview speaking-practice site. Live at https://mikepav-dot.github.io/Your-Friend-Speaker-Coach/

Plain HTML, CSS and JavaScript with no build step. The README lists what each file does. Pushing to `main` publishes the site in about a minute (GitHub Pages).

## The owner's rules

**Never break these**
- Don't break existing features, and never lose anyone's saved stories or attempts.
- No personal data in this project: no real resume text, real stories, contact details or names. Every visitor starts with an empty app. The one exception is the Meet the creator page, where the owner asked for their name, photo and LinkedIn link.
- Free for everyone: no paid services, no account, and everything is saved only in the visitor's own browser.
- Names typed by visitors must not allow inappropriate words.
- Only claim as many companies as the site really has.

**How it should look**
- Loud, vibrant and inviting on every page, with each page in its own colors. Never bland.
- Classy, not like a template: a side menu on computers and a bar at the bottom on phones, solid flat colors with no fades, one big moment per page, thin lines instead of boxes, and slightly soft corners instead of round buttons.
- No little grey words. Text is large, bold and clear, with a plain color behind it. Patterns and rays stay beside the words, never under them.
- Full of energy: each page has a big, clean face with its own expression, a backdrop only they have (never the same circle for everyone), and many bright things moving around it. No full bodies: the owner tried them and found them less clean. Empty areas get the faint pattern of little logos (`pattern.svg`, `pattern-light.svg`), never a plain white box.
- Friendly illustrated characters explain each page. The man on the home page is the logo.
- The fonts are Baloo (bold, bubbly headings and buttons) and Nunito (everything else). The owner chose them over Lora: big and small words, friendly, never thin.
- No big blank gaps that make people think the page has ended.
- Not too much at once: one step at a time, with Continue or Next.
- The main thing to do always fits on the first screen. Only Home scrolls like a long page; elsewhere, scrolling is for lists and reading. Extra choices go behind one clear button, and the footer shows only on Home and the creator page.

**How it should read**
- Clear and simple, so anyone knows what to do.
- CEO Mode is for people with real work experience, and the page says so.
- Grades come with evidence from the person's own answer and a tip they can use.

**Where things go**
- Sharing, feedback and Meet the creator are at the bottom of the home page.

## Working on it

- The owner is not a developer. Explain results in plain words, and don't hand over steps that can be done for them.
- After any change to a `.js`, `.css` or image file, raise the version number everywhere it appears (`?v=42` becomes `?v=43`), or visitors keep the old files:

  ```bash
  sed -i 's/v=42/v=43/g' *.html *.js *.css
  ```

- Look at screenshots of the pages you changed, on a computer and on a phone, before publishing.
- Test before publishing, then test the live site after.

### Tests

They need Node and Playwright with Chromium. Claude Code on the web already has both. They take about a minute.

```bash
node tests/run.js
```

```bash
node tests/run.js live
```

- To run a few, add part of a name: `node tests/run.js phones resume`.
- Screenshots go to `tests/out`, which is not saved in the project. `UPDATE_DOCS=1 node tests/run.js first-visit` also refreshes the pictures in the README.
- `tests/old-version` is an early copy of the site. It proves that data saved back then still opens, so keep it.
- The microphone and speech are pretend. Only a person with a real phone can check real speech recognition.

### Good to know

- Saved data is in local storage under `story-bank-v1` and names starting with `speaker-coach-`. Never rename them.
- The site must not contact any other website by itself. The tests fail if it does.
- On phones the microphone goes only to speech recognition, because both cannot use it at once. That is why phones have no playback.
- If no words are heard, the visitor can type the answer and still get a scorecard. Never send them back to the start.
- Text sizes are 15, 16, 18, 20, 24, 28, 32, 40, 56 and 76. Corners are 8px, and full-width color bands have none. Gaps go in steps of 4.
- The big scenes (backdrops and moving things) are in `figures.js`; faces, expressions and round portraits are in `guides.js`. All movement stops with “Turn off movement” in the More menu and for people who ask their device for less motion.
- The browser tab and phone icons are `coach-tab.svg` (a copy of `logo.svg`), `docs/coach-tab.png`, `favicon.ico` and `docs/coach-home.png`. If the logo changes, remake all of them and give them new names, because browsers and chat apps keep old icons for a long time.
- Each page's colors are `--hue`, `--hue2`, `--pop` and `--bg` in `styles.css`.
