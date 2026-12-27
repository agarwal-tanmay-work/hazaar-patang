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
  // Ask for the microphone first. The SDK asks only once the line is open, and they hang up on ten seconds of silence.
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
  mic.getTracks().forEach((track) => track.stop());

  const turns = [];
  let heardAt = 0; // when their voice last made a sound
  const add = (who, said) => {
    const text = String(said || '').trim();
    if (!text || (turns.length === 1 && who === 'caller' && text === turns[0].text)) return;
    turns.push({ who, text });
    onLine?.({ who, text });
  };

  function dial() {
    let ready, over;
    const connected = new Promise((done) => {
      ready = done;
    });
    const ended = new Promise((done) => {
      over = done;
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
          user_name: '', // new agents come with a made-up name here, and the caller would use it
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
      // waitForConnect() says yes while the line is still opening. This state comes from Sarvam itself.
      stateCallback(state) {
        if (state === 'connected') ready(true);
      },
      async transcriptCallback({ role, content }) {
        add(role === 'user' ? 'you' : 'caller', content);
      },
      async endCallback() {
        over(false);
      },
    });
    return { agent, connected, ended };
  }

  let line, timer, hungUp = false;
  onHangUp?.(() => {
    hungUp = true;
    return line?.agent.stop();
  });
  try {
    // A line that has not opened in eight seconds is stuck. A second try usually opens at once.
    let open = false;
    for (let tries = 0; tries < 2 && !open && !hungUp; tries++) {
      line = dial();
      await line.agent.start();
      const tooLong = new Promise((done) => setTimeout(done, 8000, false));
      open = await Promise.race([line.connected, line.ended, tooLong]);
      if (!open) await line.agent.stop();
    }
    if (hungUp) return turns;
    if (!open) throw new Error('The line did not open');
    onOpen?.();
    add('caller', day.open); // Sarvam speaks the first line but sends no text for it
    timer = setTimeout(() => line.agent.stop(), seconds * 1000);
    await Promise.race([line.agent.waitForDisconnect(), line.ended]);
    await lastWords(() => heardAt);
  } finally {
    clearTimeout(timer);
    onLevel?.(0);
    await line?.agent.stop().catch(() => {});
  }
  return turns;
}
