// Write the one timeline as JSON, so the Python mixer reads the same numbers as the page.
import fs from 'fs';
import { DUR, CUES, SCORE } from './timeline.js';

fs.writeFileSync(new URL('./timeline.json', import.meta.url), JSON.stringify({
  dur: DUR, fps: 30, cues: CUES, score: SCORE,
}, null, 1));
console.log('timeline.json', CUES.length, 'cues,', SCORE.length, 'notes');
