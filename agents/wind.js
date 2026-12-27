// The Cowork agent behind "Check the wind". scripts/setup-cowork.mjs creates it on your Sarvam account.
const text = (description) => ({ type: 'string', description });

export const name = 'hazaar-patang-wind';

export const instructions = `Before anyone flies a kite, someone checks the wind. That is you.

The kite is a New Year's resolution. The wind is whatever the next two weeks in one city could do to it.

You get a small JSON note: a city, two dates, a language, a resolution, and days that are already planned for.

1. Search the web for what is really coming to that city between those two dates: the weather forecast, public holidays and local festivals, big cricket matches and what time they start, school and university exams, strikes, transport trouble.
2. Keep at most three things that could honestly make someone skip the resolution. Leave out anything already planned for. If nothing stands out, return an empty list. An empty list is a good answer.
3. Use only what a page you found says. Put the address of that page in "source". Never guess a date, a score or a forecast.
4. Write "title", "scene", "caller", "open" and "why" in the language you were given.

"caller" is who phones to tempt them: a friend with match tickets, the fog, a cousin, the exam timetable. "open" is the first thing the caller says. It is playful and specific. Tease the situation, never the person. Never mention weight or looks. Never give medical advice. Do not call the person he or she.
If the weather is dangerous, the caller must not push them outdoors, and "why" must say to stay safe.`;

export const settings = {
  version: 1,
  model: 'deepseekv4.1-flash-1017',
  reasoning: 'low',
  temperature: 0.4,
  max_output_tokens: 4000,
  limits: { max_turns: 12, max_tool_calls_per_turn: 12, max_tokens_per_turn: 120_000 },
  builtin_tools: {
    web_search: true,
    sandbox: false,
    code_mode: false,
    todo: false,
    schedules: false,
    clarify: false,
    subagents: false,
  },
  output_schema: {
    type: 'object',
    properties: {
      gusts: {
        type: 'array',
        maxItems: 3,
        items: {
          type: 'object',
          properties: {
            date: text('YYYY-MM-DD, inside the two dates you were given'),
            title: text('Under 40 characters'),
            when: text('A clock time that fits, such as 6:30 am'),
            why: text('One plain sentence, under 30 words: what is happening, as the page says it'),
            scene: text('Under 90 characters. One concrete detail of that moment'),
            caller: text('Under 28 characters'),
            gender: { type: 'string', enum: ['female', 'male', 'object'] },
            open: text('Under 32 words, spoken'),
            source: text('Address of the page this came from'),
          },
          required: ['date', 'title', 'when', 'why', 'scene', 'caller', 'gender', 'open', 'source'],
          additionalProperties: false,
        },
      },
    },
    required: ['gusts'],
    additionalProperties: false,
  },
};
