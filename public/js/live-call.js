// A real two-way call through Sarvam Voice Agents. You can interrupt them, and they can interrupt you.
// The official SDK is loaded only when someone takes a live call. It asks our own server for a one-time link,
// so the Sarvam key never reaches the browser.
const SDK = 'https://cdn.jsdelivr.net/npm/@sarvam/voice-agents-sdk@0.0.42/dist/browser.js/+esm';
const RATE = 16000;
const NAMES = {
  'en-IN': 'English',
  'hi-IN': 'Hindi',
  'bn-IN': 'Bengali',
  'ta-IN': 'Tamil',
  'te-IN': 'Telugu',
  'mr-IN': 'Marathi',
  'gu-IN': 'Gujarati',
  'kn-IN': 'Kannada',
  'ml-IN': 'Malayalam',
  'pa-IN': 'Punjabi',
  'od-IN': 'Odia',
};

/** They may hang up while their last sentence is still playing, so wait for a short silence. */
async function lastWords(heardAt) {
  const latest = performance.now() + 6000;
  while (performance.now() < Math.min(latest, heardAt() + 700)) {
    await new Promise((done) => setTimeout(done, 80));
  }
}

/** Resolves with everything that was said, once either side hangs up or the time is over. */
export async function liveCall({
  lang,
  day,
  resolution,
  seconds = 75,
  onOpen,
  onLine,
  onLevel,
  onHangUp,
}) {
  const { ConversationAgent, BrowserAudioInterface, InteractionType } = await import(SDK);
  const turns = [];
  let heardAt = 0; // when their voice last made a sound
  let hungUp;
  const theyHungUp = new Promise((done) => {
    hungUp = done;
  });

  const agent = new ConversationAgent({
    apiKey: '',
    baseUrl: '/api/live/',
    config: {
      org_id: '-',
      // the server fills in the real ones
      workspace_id: '-',
      app_id: '-',
      user_identifier: crypto.randomUUID(),
      user_identifier_type: 'custom',
      interaction_type: InteractionType.CALL,
      input_sample_rate: RATE,
      output_sample_rate: RATE,
      initial_language_name: NAMES[lang],
      initial_bot_message: day.open,
      agent_variables: {
        caller: day.caller,
        moment: `${day.title}. ${day.scene}`,
        resolution,
        language: NAMES[lang],
      },
    },
    audioInterface: new BrowserAudioInterface(RATE, {
      outputLevelCallback({ rms }) {
        if (rms > 0.01) heardAt = performance.now();
        onLevel?.(Math.min(1, rms * 5));
      },
    }),
    async transcriptCallback({ role, content }) {
      const turn = { who: role === 'user' ? 'you' : 'caller', text: String(content || '').trim() };
      if (!turn.text) return;
      turns.push(turn);
      onLine?.(turn);
    },
    async endCallback() {
      hungUp();
    },
  });

  let timer;
  onHangUp?.(() => agent.stop());
  try {
    await agent.start();
    if (!await agent.waitForConnect(12)) throw new Error('The line did not open');
    onOpen?.();
    timer = setTimeout(() => agent.stop(), seconds * 1000);
    await Promise.race([agent.waitForDisconnect(), theyHungUp]);
    await lastWords(() => heardAt);
  } finally {
    clearTimeout(timer);
    onLevel?.(0);
    await agent.stop().catch(() => {});
  }
  return turns;
}
