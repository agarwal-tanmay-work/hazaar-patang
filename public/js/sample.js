// A made-up person, so anyone can try the whole thing without a microphone or a key.
import { byId } from './days2027.js';
const day = (id, hold, back) => ({ ...byId[id], hold, back });
export const SAMPLE = {
  name: 'Riya',
  seed: 2027,
  days: [
    day('cold', 0.72, 0.84),
    day('sankranti', 0.62, 0.90),
    day('latework', 0.58, 0.78),
    day('wedding', 0.16, 0.44),
    day('yearend', 0.48, 0.66),
    day('holi', 0.46, 0.80),
    day('trip', 0.24, 0.50),
    day('rain', 0.36, 0.60),
    day('fever', 0.12, 0.58),
    day('festive', 0.46, 0.74),
    day('diwali', 0.20, 0.46),
    day('parties', 0.42, 0.70),
  ],
};
