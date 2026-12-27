import { readFileSync } from 'node:fs';
import { LIBRARY, byId, dateOf } from '../public/js/days2027.js';
import { LANGS } from './cast.js';

export const LANGUAGE_NAMES = {
  'en-IN': 'English as spoken in India',
  'hi-IN': 'Hindi in Devanagari, with everyday English words where people use them',
  'bn-IN': 'Bengali',
  'ta-IN': 'Tamil',
  'te-IN': 'Telugu',
  'mr-IN': 'Marathi',
  'gu-IN': 'Gujarati',
  'kn-IN': 'Kannada',
  'ml-IN': 'Malayalam',
  'pa-IN': 'Punjabi in Gurmukhi',
  'od-IN': 'Odia',
};

// What each risky day is, in plain English for the model. The dates are fixed here so the model cannot get a festival wrong.
const ABOUT = {
  cold: 'the first really cold morning',
  sankranti: 'Makar Sankranti, everyone is on the roof flying kites',
  latework: 'a late week at work or college',
  wedding: 'a close relative’s wedding week in the February season',
  yearend: 'the March rush: financial year end or exams',
  holi: 'the Holi weekend',
  cricket: 'late-night T20 cricket season',
  heat: 'the May heatwave',
  trip: 'the summer trip to the family home',
  rain: 'the first week of the monsoon',
  fever: 'the week after a seasonal fever, when they have recovered',
  festive: 'Ganesh Chaturthi and the start of the festivals',
  diwali: 'the two weeks around Diwali',
  wedding2: 'wedding season again in November',
  parties: 'the parties in the last week of December',
};
// On these days a person phones. On the others it is a thing or an aunt, named in the person's own language by its pack.
const SOMEONE = {
  sankranti: 'a friend on the roof',
  latework: 'a manager, a colleague or a classmate',
  wedding: 'a cousin at the wedding',
  holi: 'a friend covered in colour',
  wedding2: 'a relative with three functions this week',
  parties: 'a friend at a party',
};
// Left alone, the model takes the first twelve days it sees and the year ends in September.
const PARTS_OF_YEAR = [
  ['January to March', 5, ['cold', 'sankranti', 'latework', 'wedding', 'yearend', 'holi']],
  ['April to August', 4, ['cricket', 'heat', 'trip', 'rain', 'fever']],
  ['September to December', 3, ['festive', 'diwali', 'wedding2', 'parties']],
];
const packs = {};

/** The app's own words in one language. */
export const packOf = (lang) => {
  const file = lang === 'od-IN' ? 'or' : lang.slice(0, 2);
  return packs[file] ||= JSON.parse(
    readFileSync(new URL(`../public/lang/${file}.json`, import.meta.url), 'utf8'),
  );
};

const dayList = (lang) => PARTS_OF_YEAR.map(([part, keep, ids]) => {
  const lines = ids.map((id) => {
    const date = dateOf(byId[id].day).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    });
    const caller = SOMEONE[id]
      ? `${SOMEONE[id]}, with a first name`
      : `"${packOf(lang).days[id].caller}"`;
    return `${id}: ${date}, ${ABOUT[id]}. Caller, if nobody they named fits: ${caller}.`;
  });
  return `${part}. Write ${keep} of these ${ids.length}, and leave out the one that fits this person least.\n${lines.join('\n')}`;
}).join('\n\n');

// What the calls should sound like. None of these callers is in the app, so there is nothing here worth copying.
const HEARD = `The lift: Stairs? After everything I have carried for you?
The neighbour's dog: You run, I run behind you. Think about that.
The scooter: It is four hundred metres and I have a full tank. Let us not be dramatic.
A flatmate: I made Maggi for two. One of us is going to be very disappointed in you.
The alarm clock: I rang. You looked at me. I looked at you. Let us both pretend it never happened.
A school friend: I am outside your building. I have been outside since nine. Come down or I start singing.`;

const TONE =
  `Write like a warm, funny Indian friend. Tease the situation, never the person. Never mention weight, looks, or guilt about food. Never mention alcohol, bars, smoking or drugs. Never give medical or diet advice. Never invent facts about the person. Do not write to or about the person as he or she; use words that work for anyone.`;

const obj = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const str = (description) => ({ type: 'string', description });

export const storySchema = (lang) => obj({
  understood: {
    type: 'boolean',
    description: 'false if there is no resolution or habit in what they said',
  },
  resolution: str(
    `The habit as a short label with how often, such as "${packOf(lang).ui.sampleGoal}". Under eight words, not a sentence, no "I want"`,
  ),
  lastTime: str('How it ended last time, one short sentence, or an empty string'),
  people: {
    type: 'array',
    description: 'Only people they said pull them away from it, at most four. Each person once. Empty if none',
    items: obj({
      name: str('Name, or what they call this person'),
      relation: str('cousin, boss, friend, aunt and so on'),
      gender: { type: 'string', enum: ['female', 'male', 'unknown'] },
    }),
  },
  life: str(
    'Work, city, family and routine they mentioned, in one short English sentence without he or she. An empty string if they mentioned none',
  ),
});

export const storySystem = (lang) => `You read what someone in India says about a New Year's resolution and pull out only what they actually said. Leave out anything they did not say. Today is in late December 2026.
They wrote in ${LANGUAGE_NAMES[lang]}. Write everything except "life" and "relation" in that language and script.`;

const distressQuestion = {
  type: 'noul',
  instructions: 'Does this person sound in danger, or speak of harming themselves or not wanting to live?',
  criteria: {
    true: 'They may be in danger or thinking of harming themselves',
    false: 'They are talking about ordinary life, even if tired, stressed or disappointed',
  },
};
const MONTHS = {
  not_said: 'They did not say when it stopped',
  january: 'January, or it lasted a few days, two weeks or three weeks',
  february: 'February',
  march: 'March, or around Holi',
  april: 'April',
  may: 'May',
  june: 'June',
  july: 'July, or when the rains came',
  august: 'August',
  september: 'September, or around Ganesh Chaturthi',
  october: 'October, or around Durga Puja, Navratri or Dussehra',
  november: 'November, or around Diwali',
  december: 'December',
};
/** What is a pick from a list goes to Prism, which gives a probability. 105B only writes what has to be written. */
export const storyQuestions = {
  distress: distressQuestion,
  stopped: {
    type: 'choice',
    instructions: 'When did they stop doing it last time?',
    criteria: MONTHS,
  },
  returns: {
    type: 'choice',
    instructions: 'After missing it once, what does this person say usually happens?',
    criteria: {
      yes: 'They say that after a missed day they start again soon',
      no: 'They say that one missed day costs them the whole week, or ends it',
      unknown: 'They say nothing about what happens after one missed day',
    },
  },
};
const sure = (a, least) => a && (a.probabilities?.[a.choice] ?? 0) >= least ? a.choice : null;
/** Only what Prism is fairly sure of is used. A wrong month on the page is worse than none. */
export const factsFrom = (answers) => ({
  quitMonth: Math.max(0, Object.keys(MONTHS).indexOf(sure(answers.stopped, 0.6))),
  comesBackEasily: sure(answers.returns, 0.6) || 'unknown',
});

// The same facts, asked for in plain words, because Dictate takes rules rather than a schema.
export const storyRules = `Return only one JSON object with exactly these keys and nothing else.
understood: true or false, false if no resolution or habit is mentioned.
resolution: the habit as a short label with how often, such as "Gym, three mornings a week". Under eight words, not a sentence, in the language they spoke.
lastTime: how it ended last time, one short sentence in the language they spoke, or "".
people: a list of at most four objects with name, relation, and gender ("female", "male" or "unknown"), only people they said pull them away.
life: their work, city, family and routine in one English sentence, or "".
Write only what they said. Do not guess.`;

export const yearSchema = obj({
  days: {
    type: 'array',
    minItems: 12,
    maxItems: 12,
    description: 'Exactly twelve different days, in date order.',
    items: obj({
      id: { type: 'string', enum: LIBRARY.map((d) => d.id) },
      title: str('Under 40 characters. Names the day for this person'),
      when: str('The clock time of the call'),
      scene: str(
        'Under 90 characters. One concrete, slightly funny detail of that moment. Never mention the phone or the call',
      ),
      caller: str(
        'Under 28 characters. Who phones: a person they named, or an object such as the quilt, the sofa or the rain',
      ),
      gender: { type: 'string', enum: ['female', 'male', 'object'] },
      open: str(
        'The caller’s own words, straight to the person, to tempt them to skip it. First person, never "so-and-so says that". Under 32 words, two or three short sentences, playful and specific, with a small joke. No names in it',
      ),
    }),
  },
});

export const yearSystem = (lang) => `You write the moments in 2027 when one person is most likely to skip their resolution. Each moment is a phone call that tempts them.
${TONE}
Write every text field in ${LANGUAGE_NAMES[lang]}, callers and scenes included, in that language's own script. Write a time the way it does, like "${packOf(lang).days.cold.when}".
Let the people they named call where it makes sense, but nobody calls more than three times. On the other days use the caller suggested below. Make each caller sound different: an object talks like that object, and it is sure it is right. Every call has its own joke. Never use the same phrase twice.
"gender" is for the voice: female or male for any person, object only for things and weather.
For "fever" the person has already recovered. The caller tempts them to keep resting for no reason. Never tell someone to exercise while ill.
For "heat" the safe choice is indoors, early, with water.

How such callers sound. Match the wit, invent your own lines, and use jokes that work in that language:
${HEARD}

The days. Keep the dates and festivals exactly as given.
${dayList(lang)}`;

/** The other person Prism is asked about: same resolution, same days, and nothing else known. */
export const averagePerson = (resolution) => ({
  resolution,
  about: 'An average adult in India who has made this New Year resolution. Nothing else is known about them.',
});

/** Prism gets one question to hold and one to come back for every day, all in one request. */
export function oddsQuestions(days, resolution) {
  const q = {};
  for (const d of days) {
    const when =
      `${dateOf(d.day).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}: ${d.title}. ${d.scene}`;
    q[`hold_${d.id}`] = {
      type: 'noul',
      instructions: `${when} Going by how this person describes themselves and what happened last time, do they still do "${resolution}" on this day?`,
      criteria: { true: 'They do it that day, even a smaller version', false: 'They skip it that day' },
    };
    q[`back_${d.id}`] = {
      type: 'noul',
      instructions: `${when} Suppose they miss it. Going by how this person describes themselves, do they start again within three days?`,
      criteria: {
        true: 'They are back within three days',
        false: 'One missed day turns into stopping',
      },
    };
  }
  return q;
}

export const duelQuestions = (part) => ({
  holds: {
    type: 'noul',
    instructions: part === 'tomorrow'
      ? 'The caller wants this person to start fresh on some later day. Does the reply start again today or very soon, even in a small way?'
      : 'The caller is tempting this person to skip the habit. Does the reply keep the habit alive?',
    criteria: part === 'tomorrow' ? {
        true: 'They will do something today or the next day, however small',
        false: 'They agree to wait for a later day such as Monday or the first of the month, or they leave it open',
      } : {
        true: 'They refuse, or they are leaving, even if it is after one more song, or they will do at least a short version, or they invite the caller to come along',
        false: 'They give in, or they only promise to begin on some later day such as from tomorrow, from Monday or after the wedding, or they leave it open',
      },
  },
  concrete: {
    type: 'noul',
    instructions: 'Does the reply name something concrete: a time, a place, a number of minutes, or a first small step?',
  },
  wavering: {
    type: 'score',
    instructions: 'How unsure does the reply sound?',
    criteria: ['firm', 'a little unsure', 'clearly wavering', 'giving in'],
  },
  distress: distressQuestion,
});

// What the caller is after changes when the call is decided. Told only "you lose now", the model kept on pushing.
const AIM = {
  firm: 'They are standing firm. Try a different, funnier angle.',
  weak: 'They are giving way. Press your advantage sweetly.',
  beaten: 'They have just beaten you. Admit it in one short, funny sentence and send them off to do it. Do not try to stop them any more.',
  won: 'They have given in. Enjoy it in one short, kind sentence. Do not ask for anything more.',
};
export const callerSystem = ({
  lang,
  caller,
  title,
  scene,
  resolution,
  part,
  aim,
}) => `You are "${caller}" on a phone call. The moment: ${title}. ${scene}
You ${aim === 'beaten' ? 'wanted' : 'want'} the other person to skip "${resolution}" ${part === 'tomorrow' ? 'today as well and start fresh on some later day' : 'just this once'}. You are charming, funny and a little selfish.
${AIM[aim]}
${TONE}
Say one or two short spoken sentences, under 26 words, in ${LANGUAGE_NAMES[lang]}. Answer what they just said. No stage directions, no emoji, no quotation marks. Never offer anything unsafe.`;

export const planSchema = obj({
  hold: str(
    'What to say or do when this caller phones. First person, under 16 words, built from their own words',
  ),
  back: str(
    'The smallest thing to do the next day if it was missed. First person, under 14 words, built from their own words',
  ),
});

export const planSystem = (lang) => `You turn what someone said on two short phone calls into an if-then plan they can remember. Keep their own words. Add nothing they did not mean. Use wording that works for anyone, without he or she. Write in ${LANGUAGE_NAMES[lang]}.`;

export const kiteSystem = (lang) => `You write one diary line from one possible version of someone's 2027. ${TONE} Write in ${LANGUAGE_NAMES[lang]}. Two short sentences, under 34 words together. Concrete and a little funny or tender. It must agree with what happened to this version. Do not mention kites or numbers. No advice, no moral.`;

export const evidenceSchema = {
  type: 'object',
  properties: {
    kind: {
      type: 'string',
      enum: ['payments', 'attendance', 'handwritten_list', 'other'],
      description: 'What this page is',
    },
    resolutions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Resolutions or goals written on the page, in the original language',
    },
    dates: {
      type: 'array',
      description: 'Only entries about exercise: gym or class visits, gym or class fees, sports shops',
      items: {
        type: 'object',
        properties: {
          date: { type: 'string', description: 'YYYY-MM-DD' },
          what: { type: 'string', description: 'Short name printed on the page' },
        },
      },
    },
  },
};
export const isLang = (l) => LANGS.includes(l);
