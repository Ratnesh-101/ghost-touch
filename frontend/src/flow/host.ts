/**
 * Ghost Host wiring (Requirement 53.6 and 53.15): one failure tracker per flow, built on the pure
 * `core/hostPolicy.ts`. The policy decides; this file only keeps the per-flow state and looks up
 * the wording. An error with a joke is two keys: the plain key (in the language tables) and
 * `<plain key>.joke` (English only, read with `englishOnly`).
 * No browser API, no React.
 */
import {
  composeErrorLine,
  INITIAL_HOST_FLOW,
  mayJoke,
  nextFlowState,
  type HostFlowState,
} from '../core/hostPolicy';
import { englishOnly, getLang, t } from '../i18n';
import { joinAnnouncements } from './explore';

export type HostFlowName = 'capture' | 'ask' | 'save';

/** Screens that have a `host.<screen>.next` line (Requirement 53.3). */
export type HostScreen =
  | 'start'
  | 'capture'
  | 'explore'
  | 'ask'
  | 'correct'
  | 'teach'
  | 'build'
  | 'saved'
  | 'settings'
  | 'raw';

/** i18n key of the next-step line of a screen. */
export function hostNextKey(screen: HostScreen): string {
  return `host.${screen}.next`;
}

/**
 * The one utterance spoken when a screen opens: the screen's own lead (title or intro) followed
 * by its host.<screen>.next line (Requirement 53.3, 53.15a). Joined so speak() never cancels
 * the first half with the second.
 */
export function hostEntryAnnouncement(screen: HostScreen, ...lead: readonly string[]): string {
  return joinAnnouncements([...lead, t(hostNextKey(screen))]);
}

/**
 * Requirement 53.24d (amended, task 93.3): WHEN Explore opens with the typing box already open
 * (the browser cannot listen), no error line has said so, so `host.ask.next` joins the entry
 * utterance. One utterance, never a second `speak()`. When the box is closed the entry line is
 * returned unchanged.
 */
export function withAskBoxNext(entry: string, boxOpen: boolean): string {
  return boxOpen ? joinAnnouncements([entry, t(hostNextKey('ask'))]) : entry;
}

/**
 * Compose a spooky line (Requirement 56.9b, design.md: joke clause first, then plain part).
 * If joke is absent or blank, returns the plain line.
 * Uses composeErrorLine under the hood: composeErrorLine({ plain: joke, joke: plain }, true).
 */
export function composeSpookyLine(plain: string, joke: string | null | undefined): string {
  const p = typeof plain === 'string' ? plain.trim() : '';
  const j = typeof joke === 'string' ? joke.trim() : '';
  if (j === '') return plain;
  if (p === '') return j;
  return composeErrorLine({ plain: j, joke: p }, true);
}

export interface HostFlow {
  /**
   * The spoken error line for one failure. Counts the failure first, so the second failure in a
   * row is the plain part only. A protected line (`jokeless`) never carries a joke.
   * For spooky error keys (keys starting with `spooky.`), places the joke clause first via composeSpookyLine.
   */
  errorLine(plainKey: string, options?: { readonly jokeless?: boolean }): string;
  /**
   * Spoken line on success (e.g. spooky success lines).
   * Respects the one-joke-in-three-lines limit and resets the failure count.
   * Protected lines (jokeless) get no joke.
   */
  successLine(plainKey: string, options?: { readonly jokeless?: boolean }): string;
  /**
   * Spoken spooky error line (joke clause first, then plain part with action).
   * Respects failure count (first failure only) and one-joke-in-three-lines limit.
   */
  spookyErrorLine(plainKey: string, options?: { readonly jokeless?: boolean }): string;
  /** A success resets the failure count. */
  success(): void;
  /** Leaving the flow resets the failure count. */
  leave(): void;
  /** Forgets everything, including the joke history (tests and a fresh app start). */
  reset(): void;
  /** For tests. */
  snapshot(): HostFlowState;
}

export function createHostFlow(): HostFlow {
  let state: HostFlowState = INITIAL_HOST_FLOW;

  function buildSpookyErrorLine(plainKey: string, options?: { readonly jokeless?: boolean }): string {
    const plain = t(plainKey);
    const jokeKey = `${plainKey}.joke`;
    state = nextFlowState(state, { kind: 'failure' });
    const allow = options?.jokeless !== true && mayJoke('error', state, jokeKey, getLang());
    const joke = allow ? (englishOnly(jokeKey) ?? englishOnly(plainKey) ?? '') : '';
    const usable = allow && joke.trim() !== '';
    const line = usable ? composeSpookyLine(plain, joke) : plain;
    state = nextFlowState(state, usable ? { kind: 'line', jokeId: jokeKey } : { kind: 'line' });
    return line;
  }

  return {
    errorLine(plainKey, options) {
      if (plainKey.startsWith('spooky.')) {
        return buildSpookyErrorLine(plainKey, options);
      }
      const plain = t(plainKey);
      const jokeKey = `${plainKey}.joke`;
      state = nextFlowState(state, { kind: 'failure' });
      const allow = options?.jokeless !== true && mayJoke('error', state, jokeKey, getLang());
      const joke = allow ? (englishOnly(jokeKey) ?? '') : '';
      const usable = allow && joke.trim() !== '';
      const line = composeErrorLine({ plain, joke }, usable);
      state = nextFlowState(state, usable ? { kind: 'line', jokeId: jokeKey } : { kind: 'line' });
      return line;
    },
    spookyErrorLine(plainKey, options) {
      return buildSpookyErrorLine(plainKey, options);
    },
    successLine(plainKey, options) {
      state = nextFlowState(state, { kind: 'success' });
      const plain = t(plainKey);
      const jokeKey = `${plainKey}.joke`;
      const allow = options?.jokeless !== true && mayJoke('nextStep', state, plainKey, getLang());
      const spooky = allow
        ? (englishOnly(plainKey) ??
          (englishOnly(jokeKey) ? composeSpookyLine(plain, englishOnly(jokeKey)) : null))
        : null;
      const usable = allow && spooky !== null && spooky.trim() !== '';
      const line = usable ? spooky : plain;
      state = nextFlowState(state, usable ? { kind: 'line', jokeId: plainKey } : { kind: 'line' });
      return line;
    },
    success() {
      state = nextFlowState(state, { kind: 'success' });
    },
    leave() {
      state = nextFlowState(state, { kind: 'leave' });
    },
    reset() {
      state = INITIAL_HOST_FLOW;
    },
    snapshot() {
      return state;
    },
  };
}

export const hostFlows: Readonly<Record<HostFlowName, HostFlow>> = {
  capture: createHostFlow(),
  ask: createHostFlow(),
  save: createHostFlow(),
};

/**
 * Spoken line for spooky success moments (Lane S2, Requirement 56).
 * Respects one-joke-in-three-lines limit and protected line constraints.
 */
export function spookySuccessLine(
  flowName: HostFlowName,
  plainKey: string,
  options?: { readonly jokeless?: boolean },
): string {
  return hostFlows[flowName].successLine(plainKey, options);
}

/**
 * Spoken spooky error line with joke clause first, then plain part with action.
 * Respects failure count (first failure only) and one-joke-in-three-lines limit.
 */
export function spookyErrorLine(
  flowName: HostFlowName,
  plainKey: string,
  options?: { readonly jokeless?: boolean },
): string {
  return hostFlows[flowName].spookyErrorLine(plainKey, options);
}

/** Resets every flow (tests, and a fresh app start). */
export function resetHostFlows(): void {
  hostFlows.capture.reset();
  hostFlows.ask.reset();
  hostFlows.save.reset();
}
