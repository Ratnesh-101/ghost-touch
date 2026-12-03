/**
 * Gate for decorative spooky sound stings (T105, T109).
 * Never plays when spooky effects are off, VITE_FEATURE_SPOOKY=0, or speech is speaking.
 * AudioDriver.playSting itself also refuses to play while a theremin/guide/earcon tone is active.
 */

import { isSpookyActive } from '../config/features';
import type { Drivers } from './index';

export function playSpookySting(drivers: Drivers, kind: 'creak' | 'swell'): void {
  if (!isSpookyActive()) return;
  if (drivers.speech.isSpeaking?.()) return;
  drivers.audio.playSting?.(kind);
}
