// The other end of a live call, for tests. It speaks the message format of @sarvam/voice-agents-sdk 0.0.42
// over a hand-made WebSocket, says its lines as a soft tone, and answers once it has heard enough of the caller.
import { createHash } from 'node:crypto';

const RATE = 16000;

const tone = (seconds, pitch) => {
  const b = Buffer.alloc(Math.round(RATE * seconds) * 2);
  for (let i = 0; i < b.length / 2; i++) {
    b.writeInt16LE(
      Math.round(Math.sin(i / RATE * pitch * 6.283) * 5000 * Math.sin(i / b.length * 6.283)),
      i * 2,
    );
  }
  return b.toString('base64');
};

function frame(text) {
  const body = Buffer.from(text);
  const n = body.length;
  const head = n < 126
    ? Buffer.from([0x81, n])
    : n < 65536
    ? Buffer.from([0x81, 126, n >> 8, n & 255])
    : Buffer.alloc(10);
  if (n >= 65536) {
    head[0] = 0x81;
    head[1] = 127;
    head.writeBigUInt64BE(BigInt(n), 2);
  }
  return Buffer.concat([head, body]);
}

/** Pulls whole messages out of the byte stream. Browsers always mask what they send. */
function reader(onText) {
  let buf = Buffer.alloc(0);
  return (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 6) {
      let n = buf[1] & 127, at = 2;
      if (n === 126) {
        n = buf.readUInt16BE(2);
        at = 4;
      } else if (n === 127) {
        if (buf.length < 14) return;
        n = Number(buf.readBigUInt64BE(2));
        at = 10;
      }
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4);
      const body = Buffer.from(buf.subarray(at + 4, at + 4 + n));
      for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
      const kind = buf[0] & 15;
      buf = buf.subarray(at + 4 + n);
      if (kind === 1) onText(body.toString('utf8'));
    }
  };
}

const TURNS = [
  ['user', 'No. I am leaving at seven.'],
  ['bot', 'Seven in the morning? Even the sun is not up.'],
  ['user', 'Ten minutes, then home. Bye.'],
  ['bot', 'Fine. Go. Take my umbrella.'],
];

export function answerCalls(server, log) {
  server.on('upgrade', (req, socket) => {
    const accept = createHash('sha1').update(
      `${req.headers['sec-websocket-key']}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`,
    ).digest('base64');
    socket.write(
      `HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`,
    );
    const send = (type, more = {}) => {
      if (!socket.destroyed) {
        socket.write(
          frame(JSON.stringify({ type, origin: 'server', timestamp: Date.now() / 1000, ...more })),
        );
      }
    };

    const bot = (content, first) => {
      // The real service sends no text for the opening line
      if (!first) send('server.event.transcription', { role: 'bot', content });
      send('server.media.audio_chunk', { audio_base64: tone(0.7, 210), status: 'pending' });
      send('server.media.audio_chunk', { audio_base64: '', status: 'completed' });
    };

    let heard = 0, turn = 0;
    socket.on('error', () => {});
    socket.on(
      'data',
      reader((text) => {
        const m = JSON.parse(text);
        if (m.type === 'client.action.interaction_start') {
          log.start = m;
          send('server.action.interaction_connected', { reference_id: 'ref1', interaction_id: 'int1' });
          bot(m.initial_bot_message || 'Hello?', true);
        } else if (m.type === 'client.media.audio_chunk') {
          log.chunks = (log.chunks || 0) + 1;
          if (++heard < 12) return;
          heard = 0;
          const next = TURNS[turn++];
          if (!next) return send('server.action.interaction_end');
          if (next[0] === 'bot') return bot(next[1]);
          send('server.event.transcription', { role: 'user', content: next[1] });
        }
      }),
    );
  });
}
