# Sources

What each number in the app rests on, how it was checked, and how sure we can be.

**How these were checked.** The studies were checked through their abstracts, library records and published summaries, which are linked here. The full papers were not read. Where two sources disagreed, it is noted.

## The study behind the thousand kites

**Norcross, J. C., and Vangarelli, D. J. (1988).** *The resolution solution: longitudinal examination of New Year's change attempts.* Journal of Substance Abuse, 1(2), 127 to 134.

200 people who had made New Year's resolutions were followed for two years.

| Asked after | Still keeping it |
| --- | --- |
| One week | 77% |
| One month | 55% |
| Three months | 43% |
| Six months | 40% |
| Two years | 19% |

Of those who succeeded, 53% had slipped at least once, and the average was 14 slips over the two years.

- [Abstract on PubMed](https://pubmed.ncbi.nlm.nih.gov/2980864/): 200 people, two years, 53% and 14 slips.
- [A review that quotes all five figures](https://pmc.ncbi.nlm.nih.gov/articles/PMC7725288) (Oscarsson and others, 2020).
- [European Commission research news](https://cordis.europa.eu/article/id/442773-trending-science-what-does-science-say-about-all-the-failed-new-year-s-resolutions): 40% at six months and 19% at two years.

Used in [public/js/sim.js](../public/js/sim.js) as `STUDY`. **How sure:** the figures are solid. How well 200 people in the 1980s stand for someone in India in 2027 is not known, and the app does not pretend otherwise.

## The size of a plan

**Gollwitzer, P. M., and Sheeran, P. (2006).** *Implementation intentions and goal achievement: a meta-analysis of effects and processes.*

Plans of the form "if this happens, I will do that" had a medium to large effect on reaching goals, d = 0.65, across 94 independent tests.

- [Library record at the University of Konstanz](https://kops.uni-konstanz.de/entities/publication/2e749bfb-8533-437c-8203-7e788c910c5f)

Used as `PLAN_SHIFT`. An effect of size d is turned into log-odds by multiplying by π/√3, which is the usual conversion, and gives 1.18. **How sure:** the average is well supported. It mixes goals of many kinds, so its size for one evening at a wedding is an assumption.

## Coming back after a miss

**Milkman, K. L., and others (2021).** *Megastudies improve the impact of applied behavioural science.* Nature.

61,293 members of an American gym chain were split across 54 four-week programmes. The one that worked best gave a tiny reward for returning after a missed workout, and raised weekly visits by 27%.

- [Harvard Kennedy School](https://www.hks.harvard.edu/publications/megastudies-improve-impact-applied-behavioural-science)
- [Carnegie Mellon University](https://www.cmu.edu/dietrich/news/news-stories/2021/megastudy-exercise.html)

This is why "Tomorrow" phones after every call, and why the friend is asked to check on the morning after and not on the day. No number from it is used in the simulation. **How sure:** it is a very large study, over a short period.

## How long a habit takes to settle

**Lally, P., van Jaarsveld, C. H. M., Potts, H. W. W., and Wardle, J. (2010).** *How are habits formed: modelling habit formation in the real world.* European Journal of Social Psychology, 40, 998 to 1009.

96 people took up a new daily habit. For those whose results fitted the model well, the middle person needed 66 days, with a range from 18 to 254. Missing one chance to do it made no material difference.

- [Record of the paper](https://doi.org/10.1002/ejsp.674)
- [University of Surrey, interview with Dr Lally](https://www.surrey.ac.uk/news/does-it-really-take-66-days-form-habit-we-asked-expert-dr-pippa-lally), who says the figure is often misquoted, and that the real finding is how much people vary.

Used as `SETTLE_DAYS`, which sets how quickly coming back gets easier through the year. **How sure:** 66 is a middle value and not a rule. It shapes the timing in the simulation, not the total.

## What is not from a study

These are choices, and the code marks them as such.

| Choice | Value | Why |
| --- | --- | --- |
| Quitting that happens in ordinary weeks | half | Some quitting has no story. Half is a cautious split, because no plan can save those kites |
| How much harder it is to come back on 1 January | 3 on the log-odds scale | Most quitting happens in January |
| Starting odds for each risky day | see [public/js/days2027.js](../public/js/days2027.js) | Sensible guesses, scaled so that an average person follows the study |
| How Prism and the starting odds are combined | halfway, in log-odds | One reading of a few sentences should move the odds and not replace them |
| Weights in the grip on the string | see [public/js/duel.js](../public/js/duel.js) | Chosen by hand. `npm run judge` measures how well they agree with 48 labelled answers |

## Dates in 2027

Festival dates were checked against two published calendars, [Drik Panchang](https://www.drikpanchang.com/calendars/indian/indiancalendar.html?year=2027) and [Hindu Blog](https://www.hindu-blog.com/2026/10/hindu-festivals-2027-calendar-important.html).

| Day | Date used |
| --- | --- |
| Makar Sankranti | 15 January 2027 |
| Holi | 22 March 2027 |
| Ganesh Chaturthi | 4 September 2027 |
| Diwali | 29 October 2027 |

The other risky days (the first cold morning, wedding week, the March rush, the May heat, the first rain, the week after a fever) are typical dates and not fixed ones.

## Sarvam

Everything about Sarvam's products comes from [docs.sarvam.ai](https://docs.sarvam.ai), read on 26 and 27 December 2026. The part of the [API spec](https://docs.sarvam.ai/openapi/apis.json) that the app relies on is saved in [test/fixtures/sarvam-spec.json](../test/fixtures/sarvam-spec.json), and the tests check every request against it.

## Help in a crisis

Tele-MANAS, 14416, is the Government of India's mental health helpline. It is free and open day and night.
