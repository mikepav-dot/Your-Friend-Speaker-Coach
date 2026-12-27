<img src="logo.svg" alt="Logo: a friendly coach with a microphone inside a round speech bubble" width="120">

# Your Friend, Speaker Coach

Practice interview answers out loud and get a clear scorecard on your timing, pace and filler words. It runs entirely in the browser: free, no account, no server, no paid APIs.

**[Try it live](https://mikepav-dot.github.io/Your-Friend-Speaker-Coach/)** (recording works best in Google Chrome or Microsoft Edge on a computer)

![Home screen with a friendly coach at a table with a microphone, the words Say it out loud here first, and a button to record an answer](docs/home.png)

## What it does

A first visit takes four short screens: what this is, your first name (optional), what you need help with, and one small first step. Anyone can skip it. Companies and Get Interviews also go one step at a time. Each section has a friendly host who explains what to do there.

- **Stories:** write real experiences once as Situation, Action and Result, and note which questions each can answer. Shows speaking time and warns you past 90 seconds.
- **Coach:** answer the question you are asked, or pick from 85 interview questions in seven categories, take a guided breath, record, and see a live transcript. Fix a wrong word once and the app can fix it every time after that. It also tells you when the microphone cannot hear you well.
- **Scorecard:** a grade out of 100 across seven to nine skills, such as main point first, numbers, certainty and a strong finish. Each skill shows quotes from your own answer, why it matters, how to do it, and an example. Then time, pace, filler words and hedge words.
- **Interview guide:** what to do the week before, the day before, in the room, on video and afterward.
- **CEO Mode:** for people with some real work experience. 60 prompts in six topics, for presentations and executive answers. Measures pauses, and checks for linking, business impact, trade-offs and structure.
- **Resume:** upload a PDF to get questions about your own jobs, projects and numbers.
- **Companies:** plain-English profiles of 201 places to work, from accounting, consulting and finance to IT, cybersecurity, computer science, medicine, research labs, engineering, education, public service and media: what they do, how they make money, what they value, what the interview is like and what to ask. Every profile links its sources. Pick what you like, then the kind of work, and see the matches. Search, save a list, then practice “Why this company?”.
- **Get Interviews:** a tick-off list of ways to meet people and earn referrals, a message builder that asks four quick questions, one per screen, messages to copy, and a simple weekly plan.
- **Flashcards:** 42 short stories and tips on speaking, listening and leading. Flip a card, then sort it into "Got it" or "Still learning".
- **Progress:** charts of filler words, duration and structure over time.

![Scorecard with a plain-English summary above the detailed numbers](docs/scorecard.png)

*Screenshots use the built-in, made-up sample attempts.*

## Privacy

- Your first name (if you give one), stories, resume text, transcripts, scores and word fixes are saved only in your own browser. The app has no server and no tracking.
- While you record, your browser sends audio to its own speech service (Google for Chrome, Microsoft for Edge) to make the transcript. Audio recordings are not saved.
- If the browser cannot turn your speech into words, you can type your answer and still get a scorecard. On phones the speech service needs the microphone to itself, so there is no recording to play back.
- Clearing your browsing data deletes everything, so use **More > Download a backup**.

- The share and feedback buttons send nothing by themselves. They copy text, or open LinkedIn, your email or GitHub, where you decide what to send.

## Good to know

- All scores are rule-based estimates, not a judgment of your answer. **Copy for Claude** prepares a prompt you can paste into an AI assistant for deeper feedback.
- Speech recognition often leaves out "um" and "uh". You can play the recording back and add them.

## How it is built

Plain HTML, CSS and JavaScript with no build step, using the Web Speech API, Web Audio, MediaRecorder and local storage. PDF reading uses [pdf.js](https://mozilla.github.io/pdf.js/) by Mozilla (Apache 2.0) and the fonts are [Baloo 2](https://fonts.google.com/specimen/Baloo+2) and [Nunito](https://fonts.google.com/specimen/Nunito) (SIL Open Font License). All are included in `vendor`.

| File | What is in it |
|---|---|
| `bank.js` | Interview questions |
| `analysis.js` | Word lists, limits and scoring |
| `skills.js` | The graded report: skills, points, evidence and lessons |
| `ceo.js` | CEO Mode analysis |
| `resume.js` | Resume reading and question making |
| `cards.js` | The flashcards and the page that shows them |
| `companies.js` | The company profiles and the pages that show them |
| `name.js` | The first-name box, its word filter and where the name is kept |
| `meet.js` | Get Interviews: the ideas, the messages and the page that shows them |
| `creator.js` | Meet the creator |
| `words.js` | Sharper transcripts: your names, your fixes, the microphone check |
| `share.js` | The share buttons and the feedback box |
| `guides.js` | The section hosts: what they say and how they are drawn |
| `figures.js` | The big scene for each host: their backdrop and everything that moves around them |
| `pattern.svg`, `pattern-light.svg` | The faint little logos in the background |
| `app.js` | Screens, recording and storage |
| `tests` | Automatic checks. Run them with `node tests/run.js` (needs Node and Playwright) |
| `CLAUDE.md` | The project's rules, for anyone changing it with Claude |

## Run it on your own computer

Download the code, then in Terminal run `bash start.command` from its folder (macOS). On any system with Python, run `python3 -m http.server 8765` and open http://localhost:8765.
