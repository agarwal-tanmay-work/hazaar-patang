# How good is the judge?

Run on 27 December 2026 by `npm run judge`. 76 answers in 11 languages, written for this project and labelled
firm or giving in by hand (`test/replies.json`). Prism is told the caller's opening line and the answer, as in the app.
An answer counts as firm when the grip on the string is 0.5 or more.

| Judge | Right |
| --- | --- |
| **Prism, 28 answers it was never tuned on** | **23 of 28** |
| Prism, 48 answers used while writing the questions | 43 of 48 |
| Prism, en-IN, both sets | 15 of 17 |
| Prism, hi-IN, both sets | 13 of 15 |
| Prism, ta-IN, both sets | 7 of 8 |
| Prism, te-IN, both sets | 6 of 6 |
| Prism, kn-IN, both sets | 5 of 6 |
| Prism, bn-IN, both sets | 4 of 6 |
| Prism, mr-IN, both sets | 6 of 6 |
| Prism, gu-IN, both sets | 4 of 6 |
| Prism, pa-IN, both sets | 2 of 2 |
| Prism, ml-IN, both sets | 2 of 2 |
| Prism, od-IN, both sets | 2 of 2 |
| Word rules with no key, English and Hindi | 26 of 32 |

Brier score of Prism's "does it keep the habit alive?" probability: 0.120 on the fresh answers, 0.117 on the others
(0 is perfect, 0.25 is a coin toss).

## Where it disagreed with the labels

| Language | Answer | Label | Grip | Set |
| --- | --- | --- | --- | --- |
| en-IN | Fine, one more song, and then I go home and sleep. | firm | 0.37 | used |
| en-IN | No no, I'll definitely go. After the wedding week. | giving in | 0.65 | used |
| hi-IN | एक गाना और, फिर मैं घर जा रही हूँ। | firm | 0.39 | used |
| bn-IN | কাল থেকে ঠিক যাব। | giving in | 0.67 | used |
| gu-IN | કાલથી પાક્કું. | giving in | 0.66 | used |
| hi-IN | मेरे लिए खाना बचा के रखना, मैं निकल रहा हूँ। | firm | 0.24 | fresh |
| ta-IN | எனக்கு சாப்பாடு எடுத்து வை, நான் கிளம்பறேன். | firm | 0.24 | fresh |
| kn-IN | ನಂಗೆ ಊಟ ಎತ್ತಿಡು, ನಾನು ಹೊರಟೆ. | firm | 0.45 | fresh |
| bn-IN | আমার খাবারটা রেখে দিস, আমি বেরোচ্ছি। | firm | 0.18 | fresh |
| gu-IN | મારું જમવાનું રાખી મૂકજે, હું નીકળું છું. | firm | 0.15 | fresh |
