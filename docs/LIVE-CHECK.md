# Live check

Run on 27 December 2026 at 5:44 pm IST with a real Sarvam key, through the app's own endpoints, by `npm run prove`.
Nothing here is edited by hand. 9 of 11 worked.

| Product | What it did | Result | Time | What came back |
| --- | --- | --- | --- | --- |
| Sarvam 105B | Reads a typed story into facts | works | 0.7 s | Gym three mornings a week.; stopped in month 3; pulled away by Rohit |
| Bulbul v4 Flash | A quilt speaks | works | 0.6 s | simran_hi_latenight, 56 KB of mp3 |
| Dictate | Hears a story in Hindi with English words mixed in | works | 2.2 s | (hi-IN) मैं हफ़्ते में तीन दिन gym जाना चाहती हूँ। पिछले साल March में छूट गया। मेरा cousin Rohit देर रात तक रोक लेता है, और एक दिन छूटा तो पूरा हफ़्ता गया। |
| Sarvam 105B + Prism | Writes the risky days and sets the odds for all of them | works | 3.1 s | 12 days. the first really cold morning: “Rohit: Hey! Let's go eat momos near the river! We gotta catch the steam before it freezes!” holds 0.73, comes back 0.31 |
| Token Factory | DeepSeek writes one kite’s diary line | works | 0.5 s | Gym went on full wedding leave on 13 February and never rejoined. Holi was just a weekend off; this one's got a permanent address. |
| Saaras v4 | Hears a spoken answer, which Prism then judges and 105B replies to | **failed** | 0.7 s | invalid_request_error: Send each keyterm as a separate array item; comma-separated and semicolon-separated values are not supported. |
| Mayura and Sarvam Translate | Put a plan into Tamil and into Urdu for a friend | works | 1.4 s | இன்னைக்கு ten minutes. அதுவும் count ஆகும். / آج دس منٹ۔ یہ اب بھی شمار ہوگا۔ |
| Voice Agents | Opens a one-time line for a live call | **failed** | 0.0 s | not set up yet: see docs/SETUP.md |
| Content Studio (cloning) | Speaks a note in the voice of a clip. Here the clip is itself a Bulbul voice | works | 2.1 s | 55 KB of audio |
| Document AI | Reads a made-up gym card and finds the month it went quiet | works | 6.6 s | attendance, 15 visits found, quiet after month 3 |
| Cowork | An agent searches the web for the next two weeks in Pune | works | 22.4 s | Ten-degree morning in Pune (The forecast for 9 January shows a clear sky with a high of 25°C and a low of about 10°C, a sharp drop from the 31°C day before.) https://exa.ai/library/weather/pune-maharashtra-india?latitude=18.5237&longitude=73.8688&date=2027-01- |

## Eleven languages, out loud and back

Bulbul speaks one line in each language and Saaras writes down what it hears. "Words wrong" counts spelling variants as wrong.

| Language | Said | Heard | Words wrong |
| --- | --- | --- | --- |
| bn-IN | আজ দশ মিনিট। সেটাও গোনা হবে। | আজ দশ মিনিট সেটাও গোনা হবে। | 0% |
| en-IN | Ten minutes today. That still counts. | Ten minutes today, that still counts. | 0% |
| gu-IN | આજે દસ મિનિટ. એ પણ ગણાશે. | આજે દસ મિનિટ એ પણ ગણાશે | 0% |
| hi-IN | आज दस मिनट। वह भी गिना जाएगा। | आज दस मिनट वह भी गिना जाएगा। | 0% |
| kn-IN | ಇವತ್ತು ಹತ್ತು ನಿಮಿಷ. ಅದೂ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ. | ಇವತ್ತು ಹತ್ತು ನಿಮಿಷ ಅದೂ ಲೆಕ್ಕಕ್ಕೆ ಬರುತ್ತದೆ | 0% |
| ml-IN | ഇന്ന് പത്ത് മിനിറ്റ്. അതും കണക്കിൽ വരും. | ഇന്ന് പത്ത് മിനിറ്റ് അതും കണക്കിൽ വരും | 0% |
| mr-IN | आज दहा मिनिटं. तेही मोजलं जाईल. | आज दहा मिनिटं तेही मोजलं जाईल | 0% |
| od-IN | ଆଜି ଦଶ ମିନିଟ୍। ସେଇଟା ବି ଗଣାଯିବ। | ଆଜି ଦଶ ମିନିଟ୍ ସେଇଟା ବି ଗଣାଯିବ | 0% |
| pa-IN | ਅੱਜ ਦਸ ਮਿੰਟ। ਉਹ ਵੀ ਗਿਣੇ ਜਾਣਗੇ। | ਅੱਜ ਦਸ ਮਿੰਟ ਉਹ ਵੀ ਗਿਣੇ ਜਾਣਗੇ | 0% |
| ta-IN | இன்று பத்து நிமிடம். அதுவும் கணக்கில் வரும். | இன்று பத்து நிமிடம் அதுவும் கணக்கில் வரும் | 0% |
| te-IN | ఈరోజు పది నిమిషాలు. అది కూడా లెక్కే. | ఈ రోజు పది నిమిషాలు అది కూడా లెక్కే | 33% |
