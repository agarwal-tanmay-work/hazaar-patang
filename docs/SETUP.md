# Setting it up

Everything here is optional except step 1. The sample works without any of it.

- [1. Run it](#1-run-it)
- [2. Add your Sarvam key](#2-add-your-sarvam-key)
- [3. Prove that every product answers](#3-prove-that-every-product-answers)
- [4. Give the sample real voices](#4-give-the-sample-real-voices)
- [5. Check the judge and the languages](#5-check-the-judge-and-the-languages)
- [6. Switch on "Check the wind" (Cowork)](#6-switch-on-check-the-wind-cowork)
- [7. Switch on the live rematch (Voice Agents)](#7-switch-on-the-live-rematch-voice-agents)
- [8. Put it online](#8-put-it-online)
- [Settings](#settings)
- [When something goes wrong](#when-something-goes-wrong)
- [Handy addresses](#handy-addresses)

## 1. Run it

You need [Node](https://nodejs.org) 22 or newer. Check with `node --version`.

```bash
node server.mjs
```

Open <http://localhost:4527>. There is nothing to install. To use another port, set `PORT`.

At the bottom of the first screen you will see "Sample mode". It means there is no Sarvam key, so the callers hum instead of speaking and your answers are judged by simple word rules.

## 2. Add your Sarvam key

1. Sign in at the [Sarvam dashboard](https://indus.sarvam.ai/key-management) and create a key.
2. Copy the file `.env.example` and name the copy `.env`.
3. Open `.env` and paste the key after `SARVAM_API_KEY=`, with no spaces or quotes.
4. Stop the server with Ctrl+C and start it again.

The "Sample mode" note is gone, and there is a **Hold to speak** button. Your browser will ask for the microphone the first time you press it.

Keep `.env` to yourself. Git is told to ignore it. If a key ever ends up in a commit, delete that key in the dashboard and make a new one, because removing it from the file does not remove it from the history.

## 3. Prove that every product answers

```bash
npm run prove
```

This plays the whole app through its own endpoints with your key: a typed story, a spoken story, the year, the odds, a voice, an answer, a kite, a translation, a photo, a cloned voice, the wind agent and the live line. Then Bulbul speaks one line in each of 11 languages and Saaras writes down what it hears.

It takes about a minute and costs about ₹8. The full record goes to `docs/LIVE-CHECK.md`, and a summary replaces the status block in the README. Failures are written down too.

Cowork and Voice Agents will say "not set up yet" until you have done steps 6 and 7. After those, check only the new one, and the other results stay as they are:

```bash
npm run prove -- "Voice Agents"
```

## 4. Give the sample real voices

```bash
npm run record              # English and Hindi, about ₹20
npm run record -- ta        # any other language, by the name of its file in public/lang, about ₹10
npm run record -- all       # all eleven, about ₹107
```

Every line the sample's callers can say is spoken once by Bulbul and saved in `public/voice`. From then on, everyone who tries the sample hears real voices, and it costs nothing more. If you change a line later, only that line is recorded again. An old recording is never played over new words.

## 5. Check the judge and the languages

```bash
npm run judge               # writes docs/JUDGE.md, about ₹1
npm run languages           # writes docs/LANGUAGES.md, about ₹1 a language
npm run languages -- ta     # one language only
```

`judge` puts 76 answers to Prism that were labelled firm or giving in beforehand, and lists every disagreement. `languages` asks Prism whether a native speaker would say each line that way, and whether it still means what the English means. Treat it as a second opinion and not as a verdict.

## 6. Switch on "Check the wind" (Cowork)

```bash
npm run setup:cowork
```

This creates a hosted agent on your Sarvam account from [agents/wind.js](../agents/wind.js), publishes it, and writes its id to `.env` as `COWORK_AGENT_ID`. Restart the server, and a **Check the wind** link appears on the last page.

Running it twice does nothing. Add `-- --new` if you have edited the agent and want a fresh one.

## 7. Switch on the live rematch (Voice Agents)

Voice Agents are made in the dashboard. [agents/live-caller.md](../agents/live-caller.md) has the prompt, the variables and the settings to paste. It takes about five minutes.

Then copy three ids and the Voice Agents key from the dashboard into `.env`. That key is separate from the main one:

```text
VOICE_AGENT_KEY=
VOICE_AGENT_ORG=
VOICE_AGENT_WORKSPACE=
VOICE_AGENT_APP=
```

Restart the server. After any call you will see **Harder: a live call, no turns**. A live call costs ₹3.50 a minute and stops itself after 75 seconds.

## 8. Put it online

The project is ready for [Vercel](https://vercel.com). It is a static page and one function, so the free plan is enough.

1. Push the project to a GitHub repository.
2. In Vercel, choose **Add New, Project** and import it. If it asks for a framework, choose **Other**. Leave the build settings empty.
3. Under **Environment Variables**, add `SARVAM_API_KEY`, and the others from `.env` if you use them.
4. Deploy.
5. Open the site on your phone and play one call, because phones treat microphones and sound differently from laptops.

Then put the full address of the picture in `public/index.html`, so that WhatsApp and X can show it when someone shares your link:

```html
<meta property="og:image" content="https://your-site.vercel.app/og.png">
```

## Settings

| Name | What it does | If it is empty |
| --- | --- | --- |
| `SARVAM_API_KEY` | Switches on everything that needs Sarvam | The app runs as a sample |
| `DAILY_CREDITS` | How many credits (₹1 each) the app may spend in a day, Indian time | 40 |
| `COWORK_AGENT_ID` | The wind agent | "Check the wind" is hidden |
| `VOICE_AGENT_KEY`, `VOICE_AGENT_ORG`, `VOICE_AGENT_WORKSPACE`, `VOICE_AGENT_APP` | The live caller | The live rematch is hidden |
| `PORT` | The local port | 4527 |

## When something goes wrong

| What you see | What it means | What to do |
| --- | --- | --- |
| "This copy of the app has no Sarvam key yet" | The server started without a key | Check that the file is called `.env`, not `.env.txt`, then restart the server |
| "Sarvam did not accept the key on this server" | The key is wrong or was deleted | Paste it again, or make a new one |
| "The app has run out of Sarvam credits for now" | The Sarvam account is empty | Add credits in the dashboard. The sample still works |
| "The app has used up today's budget" | `DAILY_CREDITS` was reached | Raise it in `.env`, or wait until midnight in India |
| "That was a lot of requests" | One visitor made more than 90 in ten minutes | Wait a few minutes |
| No microphone button | The page is not on `localhost` or `https`, or the browser is very old | Use one of those two addresses |
| The microphone was blocked | You, or your browser, said no once | Click the icon beside the address and allow the microphone |
| The live call does not open | The agent has no saved version, or an id is wrong | Save a version in the dashboard and check the three ids |
| `EADDRINUSE` when you start the server | Something else is using port 4527 | Close it, or set `PORT` to another number |

The server prints Sarvam's own error, with its request id, for every call that fails. That id is what Sarvam's support team will ask for.

## Handy addresses

These work on any copy, and help when you are testing or giving a demo.

| Add this to the address | What it does |
| --- | --- |
| `?lang=ta-IN` | Opens in that language |
| `?on=2027-02-14` | Pretends that today is that day. Use it after you have flown a year of your own |
| `?kites=148` | What someone sees after a friend shares their number |
| `?quick` | Skips the spoken pauses. The tests use this |
