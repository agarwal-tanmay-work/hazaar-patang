# Live check

Run with a real Sarvam key, through the app's own endpoints, by `npm run prove`. Last run on 27 December 2026 at 7:13 pm IST.
Nothing here is edited by hand. 10 of 11 worked.

| Product | What it did | Result | Took | Checked | What came back |
| --- | --- | --- | --- | --- | --- |
| Sarvam 105B | Reads a typed story into facts | works | 0.5 s | 27 December at 7:13 pm | Gym, three mornings a week; stopped in month 3; pulled away by Rohit |
| Sarvam 105B + Prism | Writes the risky days and sets the odds for all of them | works | 3 s | 27 December at 7:13 pm | 12 days. First really cold morning: “I have extra folds and the room is still dark. Stay here and let the winter do the work.” holds 0.79, comes back 0.60 |
| Bulbul v4 Flash | A quilt speaks | works | 0.7 s | 27 December at 7:13 pm | simran_hi_latenight, 51 KB of mp3 |
| Dictate | Hears a story in Hindi with English words mixed in | works | 2.5 s | 27 December at 7:13 pm | (hi-IN) मैं हफ़्ते में तीन दिन gym जाना चाहती हूँ। पिछले साल March में छूट गया। मेरा cousin Rohit देर रात तक रोक लेता है, और एक दिन छूटा तो पूरा हफ़्ता गया। |
| Saaras v4 | Hears a spoken answer, which Prism then judges and 105B replies to | works | 1.7 s | 27 December at 7:13 pm | heard “No, I am leaving now, and I will be back by nine.” (0% of words wrong), grip 0.65, reply “Arre, you are missing the best of the sangeet right now. Just one dance with me before you rush off, na?” |
| Token Factory | DeepSeek writes one kite’s diary line | works | 0.5 s | 27 December at 7:13 pm | Gym three mornings a week, then the cousin's wedding week arrived and that was that. Holi weekend came and went without it, but this time the routine just didn't come back. |
| Mayura and Sarvam Translate | Put a plan into Tamil and into Urdu for a friend | works | 1.3 s | 27 December at 7:13 pm | இன்னைக்கு ten minutes. அதுவும் count ஆகும். / آج دس منٹ۔ یہ اب بھی شمار ہوگا۔ |
| Document AI | Reads a made-up gym card and finds the month it went quiet | works | 6.6 s | 27 December at 7:13 pm | attendance, 15 visits found, quiet after month 3 |
| Content Studio (cloning) | Speaks a note in the voice of a clip. Here the clip is itself a Bulbul voice | works | 1.7 s | 27 December at 7:13 pm | 56 KB of audio |
| Cowork | An agent searches the web for the next two weeks in Pune | works | 25.4 s | 27 December at 7:13 pm | Vijay Stambh day at Perne Phata (Traffic restrictions are in force around Perne Phata for the Koregaon Bhima Vijay Stambh anniversary, with Pune-Nagar Road closed to general traffic between Kharadi Bypass and Perne village until midnight on 1 January.) https:/ |
| Voice Agents | Opens a one-time line for a live call | not set up yet | 0.1 s | 27 December at 7:13 pm | not set up yet: see docs/SETUP.md |

## Eleven languages, out loud and back

Bulbul speaks one line in each language and Saaras writes down what it hears. "Words wrong" counts spelling variants as wrong.

| Language | Said | Heard | Words wrong |
| --- | --- | --- | --- |
| bn-IN | আজ দশ মিনিট। সেটাও গোনা হবে। | আজ দশ মিনিট সেটাও গোনা হবে | 0% |
| en-IN | Ten minutes today. That still counts. | Ten minutes today, that still counts. | 0% |
| gu-IN | આજે દસ મિનિટ. એ પણ ગણાશે. | આજે દસ મિનિટ એ પણ ગણાશે | 0% |
| hi-IN | आज दस मिनट। वह भी गिना जाएगा। | आज दस मिनट वह भी गिना जाएगा। | 0% |
| kn-IN | ಇವತ್ತು ಹತ್ತು ನಿಮಿಷ. ಅದೂ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ. | ಇವತ್ತು ಹತ್ತು ನಿಮಿಷ ಅದೂ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ | 0% |
| ml-IN | ഇന്ന് പത്ത് മിനിറ്റ്. അതും കണക്കിൽ വരും. | ഇന്ന് പത്ത് മിനിറ്റ് അതും കണക്കിൽ വരും | 0% |
| mr-IN | आज दहा मिनिटं. तेही मोजलं जाईल. | आज दहा मिनिटं तेही मोजलं जाईल | 0% |
| od-IN | ଆଜି ଦଶ ମିନିଟ୍। ସେଇଟା ବି ଗଣାଯିବ। | ଆଜି ଦଶ ମିନିଟ୍ ସେଇଟା ବି ଗଣାଯିବ | 0% |
| pa-IN | ਅੱਜ ਦਸ ਮਿੰਟ। ਉਹ ਵੀ ਗਿਣੇ ਜਾਣਗੇ। | ਅੱਜ ਦਸ ਮਿੰਟ ਉਹ ਵੀ ਗਿਣੇ ਜਾਣਗੇ | 0% |
| ta-IN | இன்று பத்து நிமிடம். அதுவும் கணக்கில் வரும். | இன்று பத்து நிமிடம் அதுவும் கணக்கில் வரும் | 0% |
| te-IN | ఈరోజు పది నిమిషాలు. అది కూడా లెక్కే. | ఈరోజు పది నిమిషాలు అది కూడా లెక్కే | 0% |
