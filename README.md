# Hazaar Patang (हज़ार पतंग)

**A thousand versions of your 2027, flown as kites. Then a phone call from the day yours was cut.**

**[Open the live app](https://hazaar-patang.vercel.app)** · **[Watch the film](https://hazaar-patang.vercel.app/film/)** (two minutes, with sound)

Nothing to install, no account, and the sample needs no microphone.

[![tests](https://github.com/agarwal-tanmay-work/hazaar-patang/actions/workflows/tests.yml/badge.svg)](https://github.com/agarwal-tanmay-work/hazaar-patang/actions/workflows/tests.yml)

![A year goes by in the sky. A thousand kites start in January, risky days cut them, and the 81 that reach December spell their own number.](docs/images/flight.webp)

*This is the running app, sped up.*

[![A phone in the evening sky is ringing. Beside it: this is a phone call from 13 February.](docs/images/film.jpg)](https://hazaar-patang.vercel.app/film/)

*The film: two minutes with the running app. Every voice in it is Bulbul.*

Tell it your New Year's resolution, out loud, in your own language. It flies a thousand kites, and every one of them is you in a different 2027. The year runs from January to December while risky days cut the strings: the first cold morning, a cousin's wedding, the March rush. On 31 December the kites that are left spell out how many of you made it.

Then the day that cut the most of them phones you. It is your cousin Rohit, the DJ has only just started, and he would like you to skip the gym. You argue back. Whatever you say becomes your plan for that day, the same thousand kites fly again with the same luck, and you can count how many more of you reach December.

| | |
| --- | --- |
| Made for | Sarvam Year-End Hackathon, 25 to 30 December 2026 |
| Track | Hit the Gym |
| Sarvam products | All 11 on the hackathon page, each with a job of its own ([the list](#every-sarvam-product-and-its-job)). All 11 run on the live site |
| Languages | 11 languages, for the calls and for every page |
| To run it | Node 22 or newer. Nothing to install, and no key needed for the sample |

## If you are judging this

| The question | The short answer | Check it yourself |
| --- | --- | --- |
| Does it work? | Yes, from the first screen to the second flight. The sample needs nothing. Your own story runs on Sarvam, live | [Open the app](https://hazaar-patang.vercel.app), or read [what each product answered](docs/LIVE-CHECK.md) |
| Is Sarvam at the heart of it? | The story, the twelve days, the odds, every voice, every judgement and every reply come from Sarvam. Without it there are only kites | [Every product, and its job](#every-sarvam-product-and-its-job) |
| Is it useful? | It works on the moment that decides a resolution: the day you miss, and whether you come back | [Why it exists](#why-it-exists) |
| Is it a new idea? | The temptation speaks first, on the phone, while the day is still months away, and you can count what your answer is worth | [What happens, step by step](#what-happens-step-by-step) |
| Is it finished? | Eleven languages with their own jokes, keyboard and screen reader support, a page for the friend who helps, 64 tests, and its limits written down | [Limits](#limits), [how it is tested](#how-it-is-tested) |

## Contents

- [Try it now](#try-it-now)
- [Where it stands today](#where-it-stands-today)
- [Why it exists](#why-it-exists)
- [What happens, step by step](#what-happens-step-by-step)
- [Every Sarvam product, and its job](#every-sarvam-product-and-its-job)
- [What happens when you answer the phone](#what-happens-when-you-answer-the-phone)
- [How the thousand kites are worked out](#how-the-thousand-kites-are-worked-out)
- [How an answer is judged](#how-an-answer-is-judged)
- [How it is built](#how-it-is-built)
- [Privacy and safety](#privacy-and-safety)
- [What it costs, and how far it can grow](#what-it-costs-and-how-far-it-can-grow)
- [Set it up with your own key](#set-it-up-with-your-own-key)
- [How it is tested](#how-it-is-tested)
- [Languages](#languages)
- [Design](#design)
- [Limits](#limits)
- [Questions people ask](#questions-people-ask)
- [Sources](#sources)

## Try it now

```bash
git clone https://github.com/agarwal-tanmay-work/hazaar-patang.git
cd hazaar-patang
node server.mjs
```

Open <http://localhost:4527> and press **Fly Riya's kites**. You do not need an account, a microphone or a key. Riya is a made-up person, and the page says that you are looking at a sample.

**If you have three minutes:**

1. Press **Fly Riya's kites** and watch January. Nearly half of everything that falls, falls in that one month.
2. When the kites spell **103**, press **See what cut the rest**, then tap **Your cousin's wedding week**.
3. Answer the phone. Pick a reply or type your own. Try giving in once, to see the string go.
4. Win the call, then press **And if you still miss it?** This time it is Tomorrow on the line, and Tomorrow would like you to start again on Monday.
5. Press **Tie it on and fly again**. The same thousand kites meet the same luck, and now **148** reach December.
6. Press **That's my 2027**, then **See the morning after**, to see what the app says on 14 February.
7. Change the language at the top right to தமிழ், বাংলা or ಕನ್ನಡ. The whole thing comes with it, jokes included.

## Where it stands today

<!-- proof:start -->
**11 of 11 worked with a real Sarvam key. Last run: 27 December 2026 at 10:23 pm IST.**

| Product | What it did | Result | Took |
| --- | --- | --- | --- |
| Sarvam 105B | Reads a typed story into facts | works | 0.5 s |
| Sarvam 105B + Prism | Writes the risky days and sets the odds for all of them | works | 3 s |
| Bulbul v4 Flash | A quilt speaks | works | 0.7 s |
| Dictate | Hears a story in Hindi with English words mixed in | works | 2.5 s |
| Saaras v4 | Hears a spoken answer, which Prism then judges and 105B replies to | works | 1.7 s |
| Token Factory | DeepSeek writes one kite’s diary line | works | 0.5 s |
| Mayura and Sarvam Translate | Put a plan into Tamil and into Urdu for a friend | works | 1.3 s |
| Document AI | Reads a made-up gym card and finds the month it went quiet | works | 6.6 s |
| Content Studio (cloning) | Speaks a note in the voice of a clip. Here the clip is itself a Bulbul voice | works | 1.7 s |
| Cowork | An agent searches the web for the next two weeks in Pune | works | 25.4 s |
| Voice Agents | Opens a one-time line for a live call | works | 0.4 s |

Bulbul also spoke one line in each of 11 languages, and Saaras wrote down what it heard in 11 of them. In the middle language, 0% of words came back wrong, counting every spelling variant as wrong.

This block is written by `npm run prove` and never by hand. What each product answered is in [docs/LIVE-CHECK.md](docs/LIVE-CHECK.md). Before any key was involved, every request was already checked in the tests against [Sarvam's published API spec](https://docs.sarvam.ai/openapi/apis.json).
<!-- proof:end -->

The first real run was worth more than fifty tests. It found that a key term with a comma in it is refused, that 105B writes one day instead of twelve when it is asked to think and to fill a strict form at the same time, and that Prism is far gloomier than a published study when it is taken at its word. Each of those is fixed, and [docs/DECISIONS.md](docs/DECISIONS.md) says how.

| Part | State |
| --- | --- |
| The thousand kites, the calendar file, the picture, the friend's link, coming back in January | Works with no key, on your own device |
| The sample, in all eleven languages | Works with no key. Every line the callers say was recorded once with Bulbul: 979 lines, in 57 different voices |
| Your own story, typed in English or Hindi | Works with no key, using simple word rules. The page says when it is doing this |
| Your own story spoken aloud, live voices, judged answers, photo reading, translation, a note in your own voice, the wind | Works, checked with a real key |
| The live rematch (Voice Agents) | Works, checked with real calls in a browser, using a recorded voice as the microphone |

## Why it exists

In a study that followed 200 people with New Year's resolutions, 77% were still going after a week, 55% after a month, 40% after six months and 19% after two years ([sources](docs/SOURCES.md)). Habit apps mostly answer this with reminders and streaks. Both have the same weakness: they start working after the day that beats you.

This app is built on three findings:

1. **The people who make it also slip.** In that same study, the ones who kept their resolution for two years slipped 14 times on average along the way. Missing a day is normal. Not coming back is what ends it.
2. **Coming back is the thing to help with.** In a study of 61,293 gym members, 54 ideas were tried. The one that worked best was a tiny reward for returning after a missed workout.
3. **Deciding in advance works.** "If this happens, I will do that" plans had a medium to large effect across 94 separate tests.

So Hazaar Patang does the opposite of a streak counter. It starts with the day you quit, while that day is still far away. It lets the temptation speak first. And it makes you say your answer out loud once, in your own words, so that in February it will not be the first time you have heard yourself say it.

**Why kites?** Kites go up across much of India around 14 and 15 January, two weeks into the year, just as resolutions start to fall. Everyone already knows the rules: your string is held by someone behind you, other people try to cut it, and when they do, the whole street shouts. A kite explains a habit without a single chart.

## What happens, step by step

### 1. You say it

![A thousand kites over a rooftop at dusk. The title reads Hazaar Patang.](docs/images/1-arrive.jpg)

Hold the button and talk for up to 28 seconds: what you want to keep doing, how it ended last time, who pulls you away. Mixing Hindi and English is fine. You can type instead. If you have last year's gym card or a bank statement, you can add a photo, and the app finds the month when the visits stopped.

### 2. The year flies

![The year in flight. A label reads 13 Feb, your cousin's wedding week, 243 cut.](docs/images/2-the-year.jpg)

Sarvam 105B writes twelve risky days for this person, on real 2027 dates, in their own language. Prism says how this person compares with an average one on each of those days. Then a thousand kites go up on 1 January. When a day cuts a kite it drops, drifts, and lands on a roof. A tanpura plays underneath, and it thins out as the sky empties.

### 3. The survivors spell their number

![Kites arranged in the night sky to form the number 103.](docs/images/3-the-number.jpg)

The kites still flying on 31 December arrange themselves into their own count. Tap any one of them to read a line from that version of the year.

### 4. You see what cut the rest

![Fallen kites sorted into rows by the day that cut them.](docs/images/4-what-cut-the-rest.jpg)

The fallen kites gather by cause. Every heap is made of the actual kites that fell that day, so the picture is the chart. "An ordinary week when it just stopped" has a row too, because some quitting has no story behind it, and no plan can fix that part.

### 5. The day phones you

![A paper card shows Rohit's call. Two kites are tangled in the sky behind it.](docs/images/5-the-call.jpg)

Pick a day and it rings. It might be Rohit, or your aunt with the sweets, or the quilt on the first cold morning. There are three rounds. In the sky your kite and theirs are caught on each other, and your string tightens or frays with every answer. Hold it to the end and theirs is cut: **वो काटा!** Give in, and yours goes.

Then the phone rings again. It is **Tomorrow** (कल), the morning after, suggesting that since you have missed one day you may as well start fresh on Monday. This is the call that matters most.

If your copy is set up for it, there is a harder version: a live call with no turns, where they can interrupt you and you can interrupt them.

### 6. Your words become the plan

![The plan for 13 February, with two lines filled in from the call.](docs/images/6-the-plan.jpg)

What you said on the two calls is already on the paper: one line for when Rohit phones, one line for if you miss it anyway. Change it if you like. If you lost the call the line is empty, and you have to write it yourself. You can also have it read back in your own voice, to save for that evening.

### 7. The same thousand kites fly again

![The number is now 148. The text says 45 more made it, because of one phone call.](docs/images/7-same-kites-again.jpg)

Kite 412 meets exactly the same luck as before. The only thing that has changed is your plan, so every extra kite is there because of it.

### 8. You take it with you

- **A calendar file** with a reminder the evening before each planned day, and another the morning after, which is the one that counts.
- **A picture** of your number to share.
- **A link for a friend.** Kites need two people: one flies, one holds the spool. Your friend gets one job, which is to ask "did you go back?" the next morning. If they read another language, the page can be put into theirs, in any of 21.
- **Check the wind.** An agent searches the web for what is coming to your city in the next two weeks, such as fog, a festival or a late match, and adds those days to your year.

![The friend's page: you are holding the string for Riya.](docs/images/9-the-friend.jpg)

### 9. You come back in January

![The return page, with the next hard day and a button that says I missed a day.](docs/images/8-coming-back.jpg)

Your year stays on your phone. Open it again and it shows the next hard day and the call to practise. If you press **I missed a day**, Tomorrow phones at once. The app never counts a streak. It tells you how many days the kites that reach December also miss.

## Every Sarvam product, and its job

Each product is used for the thing it is best at. Taking any of them out would remove something you can see.

| Product | What it does here | How it is called | Code |
| --- | --- | --- | --- |
| **Dictate** | Hears your story in any of the app's 11 languages, with English mixed in. It follows written rules, so clean text and the facts (the habit, how it ended, who pulls you away) come back from one request | `POST /v2/dictate` with `output_rules` | [routes/story.js](routes/story.js) |
| **Sarvam 105B** | Writes your twelve risky days, plays every caller, and turns your answers into two lines of a plan. It also reads the story if you typed it. The talking is done by its conversational twin, which is better at sounding like a cousin | `POST /v2/chat/completions` with a strict JSON schema; `sarvam-105b` and `sarvam-105b-conversations` | [routes/year.js](routes/year.js), [routes/duel.js](routes/duel.js) |
| **Sarvam Prism** | Makes every decision that is a pick from a list. Is this person safe? When did they stop last year? How do they compare with an average person on each of the twelve days? Did that answer hold? It returns probabilities, not text, which is exactly what a simulation needs | `POST /v2/systemone` with `noul`, `choice` and `score` questions, 48 of them for one year | [routes/story.js](routes/story.js), [routes/year.js](routes/year.js), [routes/duel.js](routes/duel.js) |
| **Bulbul v4 Flash** | Gives every caller a voice of their own. 63 different voices play the cousins, aunts, quilts and rain across 11 languages | `POST /text-to-speech` | [lib/cast.js](lib/cast.js), [routes/say.js](routes/say.js) |
| **Saaras v4** | Hears your answer word for word. Verbatim mode keeps every "umm", and an "umm" is evidence | `POST /speech-to-text`, `mode: verbatim`, with the caller and habit as key terms | [routes/duel.js](routes/duel.js) |
| **Token Factory** | Tap any of the thousand kites and DeepSeek V4.1 Flash writes a diary line from that version of your year | `deepseekv4.1-flash-1214` | [routes/kite.js](routes/kite.js) |
| **Document AI** | Reads a photo of last year's gym card, list or statement into dates. Plain code then finds the month they stop | `POST /doc-ai/v1/job/extract` with a schema | [routes/evidence.js](routes/evidence.js) |
| **Mayura and Sarvam Translate** | Puts your plan into the language your friend reads. Mayura does the app's own 11 languages in everyday speech. Sarvam Translate does the whole page in ten more, such as Urdu, Assamese and Nepali, in a request or two | `POST /translate`, `mayura:v1` or `sarvam-translate:v1` | [routes/words.js](routes/words.js) |
| **Content Studio** (instant voice cloning) | Reads your plan back to you in your own voice, for the evening you will need it | `POST /voices/clone`, with the clip sent inline so that no voice is saved | [routes/note.js](routes/note.js) |
| **Cowork** (Managed Agents) | A hosted agent searches the web for your city's next two weeks and returns at most three events, each with a date and the page it came from | `POST /v1/responses` on an agent made by `npm run setup:cowork` | [agents/wind.js](agents/wind.js), [routes/wind.js](routes/wind.js) |
| **Voice Agents** | The live rematch: a real two-way call where both sides can interrupt | A one-time link made on the server, then the official web SDK | [agents/live-caller.md](agents/live-caller.md), [routes/live.js](routes/live.js) |

Every call to Sarvam goes through one file, [lib/sarvam.js](lib/sarvam.js). It retries when Sarvam is busy, never retries a timeout, asks once more if an answer is not readable, and turns every failure into a sentence a person can act on.

**Models write, code counts.** No model is ever asked how many kites survive. The models supply words, voices and odds. The count is ordinary arithmetic, so it can be checked, and the same story always gives the same sky.

## What happens when you answer the phone

This is one spoken answer, from the moment you press the button:

```mermaid
sequenceDiagram
    participant You
    participant Page as The page
    participant Server
    participant Saaras
    participant Prism
    participant LLM as Sarvam 105B
    participant Bulbul
    You->>Page: hold the button and speak
    Note over Page: times the silence before your first word,<br/>on your device, so the network does not count
    Page->>Server: 16 kHz recording, the call so far, the silence
    Server->>Saaras: verbatim, listening for "Rohit" and "gym"
    Saaras-->>Server: "umm, no, I am leaving now"
    Server->>Prism: four typed questions about that answer
    Prism-->>Server: keeps the habit alive? concrete? wavering? in danger?
    Note over Server: grip() turns these into one number from 0 to 1
    Server->>LLM: you are Rohit, and you are losing. Reply in one line
    LLM-->>Server: "Fine, go. But who will dance with Nani?"
    Server->>Bulbul: say it in Rohit's voice
    Bulbul-->>Server: mp3
    Server-->>Page: what you said, how firmly, the reply and its voice
    Page-->>You: your string tightens, and Rohit answers
```

Two details matter here:

- **Prism judges before 105B replies.** The caller is told whether they are winning, so Rohit presses his advantage when you waver, gets more inventive when you do not, and gives up with a joke when you have beaten him.
- **Danger stops the game.** Prism checks your story and every answer for it. If someone may be in danger or thinking of harming themselves, the call ends, and Tele-MANAS (14416, free, day and night) takes its place. "I feel useless and my boss is killing me with work" is ordinary tiredness, and it is treated that way.

## How the thousand kites are worked out

The simulation is about 120 lines of plain code in [public/js/sim.js](public/js/sim.js). It runs on your device in about a millisecond.

### What cuts a kite

A kite falls in one of two ways:

1. **On a risky day** it misses, and then never comes back.
2. **In an ordinary week** it quietly stops, for no reason anyone could name.

Missing a day never cuts a kite by itself. That rule comes from the research above, and it is why the text under the number says how many days the survivors missed.

### Where the odds come from

**First, the study.** One smooth curve goes through the five figures the study published. If `t` is years since 1 January, the share still going is

```text
S(t) = exp(-1.315 × t^0.38)
```

Half of that quitting is put down to ordinary weeks, and each kite makes a single draw to see whether, and when, that happens to it.

**Second, the day.** Every risky day has two starting odds: that an average person still does it, and that they come back within a few days if they miss it. A wedding week starts at 0.45 and 0.74.

**Third, you.** Prism answers both questions for all twelve days, twice: once about you, and once about an average adult who has made the same resolution. Only the *difference* between the two answers moves the starting odds. If Prism thinks you are exactly average, the study stands. And there is a limit: one story can move a day about as far as a good plan can (1.18 on the log-odds scale) and no further.

This is the part that only real calls could teach. The first version let Prism's own numbers meet the study's halfway, and for four real stories 4, 12, 64 and 107 kites out of 1,000 were left. Prism ranks days and people very well. "If I miss one morning the whole week is gone" gets a 5% chance of coming back, and "I am back the next day" gets 97%. But its level is not the study's level, and a sky that is always empty helps nobody.

**Fourth, the time of year.** Coming back is hardest in January and gets easier as the habit settles. The scale for this is 66 days, the middle value in a study of 96 people forming a new habit.

**Fifth, your plan.** Tying a string for a day raises both of its odds by the amount found across 94 tests of if-then plans: d = 0.65, which is 1.18 on the log-odds scale. A coin toss becomes about 76%.

### Does an average person come out right?

This is the output of `npm run calibrate`, which flies 40,000 kites for a person with average odds and no plan:

| Still going after | In the study | In this app |
| --- | --- | --- |
| One week | 77% | 86% |
| One month | 55% | 62% |
| Three months | 43% | 44% |
| Six months | 40% | 35% |
| 31 December | not measured (the curve says 27%) | 27% |

With 200 people, the study's own margin of error is about 6 or 7 points either way. The app is inside that margin from one month on, and kinder than the study in the first week. One thing was not fitted at all: a kite that lasts the whole year misses 5.4 of its twelve risky days on the way and comes back each time. The people who succeeded in the study slipped about seven times a year.

### Why the second flight is a fair test

Each kite's luck comes from a hash of three things: your story, the kite's number and the day. Nothing is drawn again when you add a plan, so the two flights differ only by the plan. A test checks that a plan can never cut a kite that would have survived without it.

For Riya, the sample person:

| Strings tied for | Kites on 31 December |
| --- | --- |
| Nothing | 103 |
| The wedding | 148 |
| The wedding and the summer trip | 167 |
| The wedding, the trip and Diwali | 192 |

### What is assumed, not known

- Half of all quitting happens in ordinary weeks. No study gave this number. Raising it would make plans look weaker, lowering it would make them look stronger.
- The starting odds of each risky day are sensible guesses, scaled so that an average person follows the study.
- The effect of plans was measured on goals of many kinds, not on wedding weeks.

So this is practice, not a prediction. The app says so in the first line of "How is this worked out?", and the README and the code use the same numbers, because a test fails if they drift apart.

## How an answer is judged

Prism answers four questions about each reply, and [public/js/duel.js](public/js/duel.js) turns them into one number, the grip on the string:

| What | Effect on the grip |
| --- | --- |
| Does it keep the habit alive: by refusing, by leaving, or with a smaller version you will really do? | up to 0.78 |
| Is it concrete: a time, a place, a first small step? | up to 0.22 |
| Does it sound unsure? | down by up to 0.18 |
| Silence before you spoke, beyond a second and a half | down by up to 0.18 |
| Every "umm" that Saaras heard | down 0.04 each, up to 0.12 |

The three rounds count 25%, 30% and 45%, because the last thing you say is the one people act on. Half or more wins.

The questions are worded so that "not the full hour, but ten minutes" wins, and "tomorrow, promise" does not. A joke is fine, as long as it ends with you leaving.

**How good is the judge?** [test/replies.json](test/replies.json) holds 76 answers in all eleven languages, written for this project and labelled firm or giving in by hand. `npm run judge` puts them to Prism the way the app does, and writes the score, with every disagreement, to [docs/JUDGE.md](docs/JUDGE.md).

| Judge | Agreed with the label |
| --- | --- |
| Prism, on 28 answers kept aside until its questions were finished | 23 of 28 |
| Prism, on the 48 answers used while writing those questions | 43 of 48 |
| The simple word rules that stand in when there is no key, English and Hindi only | 26 of 32 |

All five misses on the fresh answers are the same sentence in five languages: "Save me a plate, I'm leaving." Prism hears the plate and thinks you are staying. That is why the plan is always yours to edit, and why the page tells you when it is using word rules instead.

## How it is built

No framework, no build step and no packages. The browser gets plain JavaScript modules and one canvas. The server is one small function.

```mermaid
flowchart LR
    subgraph you["Your phone"]
        direction TB
        mic["Hold to speak<br/>times your silence"]
        sim["The sums<br/>sim.js"]
        sky["The sky<br/>1,000 kites on a canvas"]
        keep["Your year<br/>kept on this device"]
        sim --> sky
        sim --> keep
    end
    subgraph fn["One server function"]
        direction TB
        guard["Daily budget<br/>Limit per visitor"]
        routes["13 small routes"]
        client["lib/sarvam.js"]
        guard --> routes --> client
    end
    subgraph sarvam["Sarvam AI"]
        direction TB
        api["api.sarvam.ai<br/>105B, Prism, Token Factory, Saaras, Dictate,<br/>Bulbul, Mayura, Document AI, voice cloning"]
        cowork["Cowork agent"]
        calls["Voice Agents"]
    end
    mic --> guard
    client --> api
    client --> cowork
    client -->|one-time link| calls
    you <-.->|live call| calls
```

**Files**

```text
api/index.js          the only server function; picks one of the routes below
routes/               one short file for each thing the server can do
  story.js              your story, spoken or typed, into facts
  year.js               twelve days from 105B, and you against an average person from Prism
  say.js                one line in one caller's voice
  duel.js               one exchange on the phone, the plan, the verdict on a live call
  kite.js               a diary line for one kite
  evidence.js           a photo of last year's records
  words.js              the friend's page in another language
  note.js               a note in your own voice
  wind.js               the next two weeks in your city
  live.js               a one-time link for a live call
  health.js             what this copy is set up for
lib/
  sarvam.js             every call to Sarvam
  http.js               requests, limits, and errors in plain words
  purse.js              what has been spent today, shared by every copy of the server
  prompts.js            every prompt, question and schema
  cast.js               who speaks with which voice
agents/                 the Cowork agent, and the Voice Agent to paste into the dashboard
public/
  index.html, styles.css
  lang/                 one file of words for each language
  js/sim.js             the thousand kites, as numbers
  js/sky.js             the thousand kites, as a picture
  js/duel.js            the grip on the string
  js/sound.js           wind, tanpura, dhol and telephone, made in the browser from nothing
  js/pages/             one file for each page
scripts/                calibrate, prove, judge, record, languages, setup-cowork
test/                   64 tests, and the two stand-ins they run against
docs/                   setup, sources, decisions, and the reports the scripts write
```

**Choices worth knowing about** (all of them, with reasons, are in [docs/DECISIONS.md](docs/DECISIONS.md)):

- **Nothing to install.** A judge needs Node and one command. There is no dependency to go stale and none to audit.
- **Every heap is made of the real kites.** Nothing on the screen is decoration pretending to be data.
- **Late answers are dropped.** If you move on while a request is still out, its answer can never appear on the wrong page.
- **It gets softer, not slower.** If a device cannot keep up, the sky is drawn with fewer pixels so that the kites keep moving smoothly. The thousand strings have their own layer, redrawn in every second picture. At the size of a small phone, on a laptop with Intel graphics and at full sharpness, that took the first screen from under 10 pictures a second to between 36 and 52.
- **Small.** All the page's own code is about 65 KB compressed.

## Privacy and safety

**What leaves your phone, and what does not**

| | Where it goes |
| --- | --- |
| Your recording | To the app's server, on to Sarvam, and nowhere else. The app never saves it |
| Your year, your plans, your missed days | Only in this browser. "Forget my year" deletes them |
| The link for your friend | The whole plan is inside the link, after the `#`. Browsers never send that part to a server |
| A photo of your records | Read once by Document AI. The app keeps a single number from it: the month the visits stop. It is told to ignore names, balances and account numbers |
| Your own voice | Cloned only after you press the button and read a sentence of consent aloud. The clip is sent inline, so no voice is created on Sarvam's side or here |
| Analytics, cookies, accounts | None. The page does load its font from Google Fonts, and a live call loads Sarvam's own SDK from jsDelivr |

What Sarvam itself does with a request is covered by Sarvam's terms.

**What the app will not do**

- It never shames anyone. The prompts forbid any mention of weight, looks or guilt about food, and the callers tease the situation, never the person.
- It gives no medical or diet advice. On the fever day the caller only tempts someone who has already recovered.
- It never calls a missed day a failure.
- It shows no made-up reviews, users or numbers. Where something is a sample or an estimate, it says so.

**What protects the server**

- The Sarvam key stays on the server. For a live call the browser gets a link that works once.
- A daily budget (`DAILY_CREDITS`, ₹40 by default) is charged *before* each call, so a rush of visitors cannot run up a bill. On Vercel all copies of the server share one total, so a restart does not reset it, and `/api/health` shows it. When it is spent, the sample keeps working. Live calls cost the most, so they stop while a third of the day is still left for ordinary visitors.
- Each visitor may make 90 requests in ten minutes.
- A strict content security policy lists the only places the page may load from or talk to. The local server sends the same headers as the live one, so a page that works here works there.
- Friend links are treated as hostile: checked, trimmed, and shown only as text.
- The ticket for the wind agent's job is signed, so nobody can use it to read someone else's.

## What it costs, and how far it can grow

These are **estimates from [Sarvam's price list](https://docs.sarvam.ai/api/getting-started/pricing)** of December 2026, before GST. They have not been checked against a real bill.

| What | How it is counted | About |
| --- | --- | --- |
| Telling your story | 28 seconds of Dictate at ₹0.50 a minute | ₹0.23 |
| Your year | About 2,000 tokens into 105B and 2,000 out, 6,000 into Prism | ₹0.10 |
| One phone call, with Tomorrow after it | About 750 characters of Bulbul, 25 seconds of Saaras, and the models | ₹1.80 |
| **A first evening with three calls** | | **about ₹6** |
| A note in your own voice, a photo, a check of the wind | Once each | about ₹3 |
| A live call | ₹3.50 for each minute begun. The app ends the call after 75 seconds | ₹3.50 to ₹7 |
| Coming back every week until December | Runs on your device | ₹0 |

The expensive part happens once. The simulation, the second and third flights, the calendar, the picture and every return visit cost nothing and never touch the server. A friend's page is free too, unless they ask to read it in another language. The sample costs nothing either, however many people try it, because its voices are recorded once.

**What would break first?** The tightest limit is requests to 105B, and an evening with three calls makes about 20 of them. On Sarvam's pay-as-you-go plan (60 a minute) that is around 4,000 such evenings a day. On the Business plan (2,000 a minute) it is around 140,000. This is arithmetic, not a load test. Beyond that, the static page and the single function scale on their own, and there is no database to grow.

**The same engine fits other promises.** Nothing in the simulation knows about gyms. Savings, studies, medicine on time or a language to learn need new risky days and a new curve, and the calls, the plan and the second flight stay as they are.

## Set it up with your own key

The short version. [docs/SETUP.md](docs/SETUP.md) has every step, with what to do when one goes wrong.

1. Get a key from the [Sarvam dashboard](https://indus.sarvam.ai/key-management).
2. Copy `.env.example` to `.env` and put the key after `SARVAM_API_KEY=`. Git ignores this file.
3. Run `node server.mjs` and open <http://localhost:4527>. The microphone button is there now, and the sample note is gone.

| Command | What it does | Cost |
| --- | --- | --- |
| `npm start` | Runs the app | |
| `npm test` | Runs the 64 tests, with no key and no network | free |
| `npm run prove` | Puts every Sarvam product through the app's own endpoints and writes down what happened. Add a name, as in `-- "Voice Agents"`, to check only that one | about ₹8 for all |
| `npm run record` | Records the sample's callers with Bulbul, once, in English and Hindi. Add `-- all` for every language | about ₹20, or ₹107 for all eleven |
| `npm run judge` | Scores Prism on 76 answers that were labelled in advance | about ₹1 |
| `npm run languages` | Asks Prism two questions about every line of every language file | about ₹1 a language |
| `npm run setup:cowork` | Creates the wind agent on your account | |
| `npm run calibrate` | Fits the simulation to the study again and prints the table above | free |

**The live call** needs one agent made by hand in the Voice Agents dashboard, which takes about five minutes. [agents/live-caller.md](agents/live-caller.md) has exactly what to paste.

**To put it online** on Vercel: import the repository, choose "Other" as the framework, add `SARVAM_API_KEY`, and deploy. `vercel.json` already sets the Mumbai region, the security headers and the route.

## How it is tested

```bash
npm test
```

64 tests run in under two seconds, with no key and no network. GitHub runs them again on every push, on Node 22 and 24.

| File | What it makes sure of |
| --- | --- |
| [test/sim.test.mjs](test/sim.test.mjs) | An average person stays close to every figure the study published. The kites agree with the exact odds. A plan never cuts a kite. Festival dates are the 2027 ones |
| [test/duel.test.mjs](test/duel.test.mjs) | Clear answers hold and giving in does not, in English and Hindi. Silence and "umm" count, within limits. One story cannot empty the sky. A spoken line is never cut half way |
| [test/page.test.mjs](test/page.test.mjs) | The calendar file survives a strict reader. A friend's link comes out as it went in, and an edited one is refused. Every language has every line with the same blanks |
| [test/sarvam.test.mjs](test/sarvam.test.mjs) | Every request matches Sarvam's published spec: paths, field names, allowed values, sizes. All 63 voices exist. No voice is cloned without a yes. The key never reaches the browser. The budget stops spending, across every copy of the server |
| [test/readme.test.mjs](test/readme.test.mjs) | The numbers, counts and links in this README are the ones in the code |

The Sarvam tests do not mock the client. The real code sends real HTTP requests to a stand-in ([test/fake-sarvam.mjs](test/fake-sarvam.mjs)) that checks each one against the spec and records every difference. A second stand-in ([test/fake-call.mjs](test/fake-call.mjs)) speaks the Voice Agents protocol over a WebSocket, so the official SDK can be tested in a browser as well.

It has also been played through in a real browser at laptop and phone size: won and lost, in English and Hindi, with clicks and with only a keyboard, with a simulated microphone, going offline in the middle, and coming back after a missed day. The other nine languages were checked from the first screen to the phone call. With a real key it has been played from a typed story to the second flight and the wind, and the wind came back with road closures, an art fair and a drizzle, each with the page it was found on.

## Languages

![Ten phones showing the app in Hindi, Telugu, Gujarati, Bengali, Marathi, Malayalam, Tamil, Punjabi, Kannada and Odia.](docs/images/languages.jpg)

The callers speak and understand 11 languages: English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi and Odia. The year is written in whatever language you told your story in, even if the buttons around it are in another.

The pages themselves are written in all eleven too, and they are not word-for-word translations. The jokes were rewritten for each place:

- In **Gujarat** the kite day is Vasi Uttarayan, and it comes with undhiyu.
- In **Tamil Nadu** it is Pongal, and the sample person is Kavya from Coimbatore.
- In **Kerala** the kites fly on the beach, the first cold morning is 21 degrees, and the festivals begin with Onam payasam.
- In **Punjab** it is Lohri week, and the wedding begins with a jaggo.
- In **Karnataka** the TV promises "ee sala cup namde", and Holi comes with a holige.
- In **Andhra and Telangana** the Diwali sweet that says "we're so thin, we don't even count" is a box of pootharekulu.
- In **Odisha** the aunt reminds you that there are thirteen festivals in twelve months.

**Please know this:** these files were written with care, but native speakers have not checked them yet. `npm run languages` gets a second opinion on every line from Prism. It found 97% of the Hindi lines natural and 78% of the Tamil ones, with the rest in between, and [docs/LANGUAGES.md](docs/LANGUAGES.md) lists every line it doubted. Corrections are very welcome. Each language is one file in [public/lang](public/lang), and adding one means adding that file and one line in [public/js/i18n.js](public/js/i18n.js).

## Design

The look comes from the thing itself: rooftops at dusk in January, tissue-paper kites, a paper chit from the string-maker.

- **One sky, one paper.** Words sit on the sky when there is something to look at, and on paper when there is something to do.
- **The sky is the interface.** It carries the time of day, the season, the count, the chart and the fight. When you read, the kites move aside for the words.
- **Kites are built like kites.** One sheet, a straight spine, a bent bow. Twelve paper patterns, and every caller flies their own: Rohit's has gold wedding trim, the quilt's is stitched, the aunt's is cut like kaju katli.
- **One type family.** Anek was drawn for Indian scripts and Latin together, so all ten scripts share one voice.
- **It can be used by everyone.** The whole journey works from a keyboard, each page starts at its heading for screen readers, and motion is cut back for people who ask their device for less.
- **The sounds are made, not sampled.** Wind, tanpura, dhol and telephone are built in the browser from tones and noise.

[DESIGN.md](DESIGN.md) has the colours, type and rules.

## Limits

- **It is practice, not a prediction.** The odds come from one study of 200 people in the 1980s, sensible guesses about Indian calendar days, and a model's reading of a few sentences.
- **No one has used it for a year.** The case for it rests on published research about plans and about coming back. Whether this app helps people in February will only be known in February.
- **The judge can be wrong.** It hears words, not faces. That is why your plan is always yours to edit.
- **Without a key it is a sample.** The callers use recorded lines, and typed answers are judged by word rules in English and Hindi only.
- **Reminders live in your calendar.** The app cannot ring your real phone on 13 February. The calendar file and your friend do that job.
- **The daily budget is an estimate.** It is counted from Sarvam's price list, not from the bill, and the limit per visitor is kept by each copy of the server on its own.

## Questions people ask

**Is the number real?**
It is a real count from a real simulation, and the same story always gives the same number. It is not a forecast of your life.

**Why let the temptation talk at all?**
Because it will anyway. It is easier to answer a cousin in February if you already answered him in December, from your own sofa, with nothing at stake.

**What if I lose the call?**
Your string is cut, you can play again, and the line on the plan stays empty until you write it. Losing here is the cheap place to lose.

**What if I simply miss the day?**
Then you do what the surviving kites do. Press "I missed a day", tell Tomorrow what you will do today, and carry on.

**Can I use it for something other than the gym?**
Yes. Say whatever it is you want to keep doing. The risky days are written around it.

**Why not send push notifications?**
Reminders are easy to swipe away. A sentence in your own words, or a friend asking one question, is harder to ignore.

**Real kite string hurts birds and people.**
It does, when it is coated with glass or made of nylon. Use cotton. The app never shows the other kind as a good thing.

## Sources

| Claim | Source |
| --- | --- |
| 200 people: 77%, 55%, 43%, 40% and 19% still going; those who made it slipped 14 times on average | Norcross and Vangarelli, 1988 ([abstract](https://pubmed.ncbi.nlm.nih.gov/2980864/), [figures in a later review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288)) |
| If-then plans: d = 0.65 across 94 tests | Gollwitzer and Sheeran, 2006 ([record](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f)) |
| 61,293 gym members; of 54 ideas, a tiny reward for returning after a missed workout worked best | Milkman and others, 2021 ([Harvard Kennedy School](https://www.hks.harvard.edu/publications/megastudies-improve-impact-applied-behavioural-science)) |
| 96 people; 66 days for the middle person; missing one chance made no material difference | Lally and others, 2010 ([record](https://doi.org/10.1002/ejsp.674)) |
| Festival dates for 2027 | Checked against two published calendars |
| Every Sarvam request, price and limit | [docs.sarvam.ai](https://docs.sarvam.ai), read on 26 and 27 December 2026 |

[docs/SOURCES.md](docs/SOURCES.md) says what each one is used for, how it was checked, and how sure we can be.

## Licence

[MIT](LICENSE). The research, the festival dates and Sarvam's documentation belong to their owners.

Made for the [Sarvam Year-End Hackathon](https://www.sarvam.ai/year-end-hackathon).
