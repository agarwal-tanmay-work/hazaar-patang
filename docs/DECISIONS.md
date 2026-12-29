# Decisions, and why

Short notes on the choices that shaped the project. Newest at the bottom.

1. **One familiar Indian thing.** Kites, strings and rooftops carry every idea in the app: a version of your year is a kite, a habit is a string, a bad day is a rival kite, a friend holds the spool (firki).
2. **The year is code, not a model.** The thousand flights are a plain simulation in `public/js/sim.js`. Models only supply inputs: the days, the odds, the voices. So the count can be checked, and the same input always gives the same sky.
3. **A missed day never cuts a kite.** The first version treated one miss as quitting and left 7 kites of 1,000. A kite is now cut only when a day is missed and never picked up again, or in an ordinary week. An average person then matches the published study.
4. **Same luck in every flight.** Kite 412 meets the same luck before and after a plan, so any new survivor is there because of the plan and nothing else.
5. **You earn the string.** Win the call and the first line of the plan is filled in with your own words. Lose it and the line is empty until you write it.
6. **"Tomorrow" is a character.** The research says coming back matters most, so after every call the phone rings once more, the morning after, and it is Tomorrow (कल) telling you to start on Monday.
7. **The phone measures your silence, not the network.** The gap before you speak is timed on the device, from the end of the caller's line to the first sound of your voice.
8. **It works with no key.** The sample runs without a key, a microphone or an account, and says plainly that it is a sample.
9. **No packages.** Nothing to install and nothing to audit. A judge needs Node and one command.
10. **Cotton string only.** Glass-coated and nylon string injures birds and people every January. The app never mentions it as a good thing.
11. **Fit every published figure, not the two easy ones.** The first curve went through six months and two years, and it was far too kind in January. It now goes through all five figures, and a test fails if the average person drifts away from them.
12. **Half of quitting has no story.** Nobody has measured this share, so it is an assumption. Half is on the cautious side: it makes plans look weaker than a smaller share would, and no plan is given credit for weeks when nothing happened.
13. **Jokes are rewritten, not translated.** Each language has its own kites, food, weather and family. A joke that needs explaining in Kannada is not a joke in Kannada.
14. **Smooth before sharp.** A device that cannot keep up gets a softer sky, never a jerky one.
15. **The README is tested.** Its numbers, counts and links are checked by the same command that checks the code.
16. **Prism compares, it does not predict.** Taken at its word, Prism left 4, 12, 64 and 107 kites for four real stories, while the study leaves about 270 for an average person. Its ranking is excellent and its level is gloomy. So it is now asked every question twice, about you and about an average person, and only the difference moves the study's odds. One story can move a day about as far as a good plan can, and no further.
17. **Say the form out loud.** A JSON schema limits what a model may write, but the model never sees the descriptions inside it. Every schema is therefore also written out in words in the prompt. Thinking is off whenever an answer has to fit a form: with both on, 105B wrote one day of the year instead of twelve.
18. **Picks go to Prism, sentences go to 105B.** Which month it stopped, whether one miss ends the week, whether someone is in danger: each is a choice with a probability, so a doubtful answer can be left out. 105B once marked an ordinary gym story as a crisis. Prism does not, and it caught all three messages that were one.
19. **The page and the server keep one score.** The caller used to give up after one good last answer, while the page counted all three. Now both ask the same function, so nobody wins the words and loses the string.
20. **A fair test for the judge.** The first score was 37 of 48, partly because Prism was not told what the caller had said. With the caller's line and a clearer question it is 43 of 48, and 23 of 28 on answers that were kept aside until the questions were finished.
21. **A budget that survives a restart.** Counted in memory, the daily limit started again whenever the host restarted the server. On Vercel all copies now share one total.
22. **Examples from somewhere else.** Shown lines from the app, 105B repeated them word for word. It is now shown callers the app does not have, such as a lift and a neighbour's dog, and it writes its own jokes.
23. **A live call opens when Sarvam says so.** The first real live call failed in ways the stand-in never did. The SDK reported a connection while the line was still opening, it asked for the microphone only after the call had begun, and ten seconds of silence ends a call. The page now asks for the microphone first, waits for Sarvam's own signal, and dials once more if a line is stuck for eight seconds.
24. **Words before kites.** On a phone the thousand kites used to start behind the title and drift off it over several seconds, so the first thing anyone saw could not be read. They now start clear of the words, and the whole band the words stand in stays empty.
25. **One loud guest cannot empty the day.** Five live calls could spend the whole daily budget and leave everyone else with the sample. Live calls now stop while a third of the budget is left, and the button goes away instead of failing.
26. **The strings were the slow part.** The thousand kites looked like the expensive thing to draw, and they were not. The thousand strings were one enormous curve, and on a phone-sized screen they held the picture under 10 a second. They now have their own layer at up to one and a half times screen size, redrawn in every second picture, and the kites stay sharp.
27. **Sound is a guest.** The first button used to stop dead in a browser with no sound system. Every sound call now does nothing there, and the callers' words are still shown.
