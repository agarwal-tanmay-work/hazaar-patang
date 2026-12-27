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
