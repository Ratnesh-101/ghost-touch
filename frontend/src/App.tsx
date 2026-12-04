/**
 * App — root component and screen state machine:
 * Start → Capture → Explore ⇄ Correct
 * Capture → SavedDiagrams (Task 13) ⇄ Capture.
 *
 * Every screen change is spoken here, inside the event handler that causes it
 * (so the first utterance happens within the user's gesture), and the same
 * text is shown on the next screen. The hidden `#/debug` page (Task 5) shows
 * driver support on a phone.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type JSX } from 'react';
import { warmBackendOncePerSession } from './api/health';
import type { SceneMode } from './api/scene';
import { isShareEnvOn, isSpookyActive, subscribeSpooky } from './config/features';
import type { DiagramScene } from './core/scene';
import {
  makeId,
  savedTitle,
  SAVED_DIAGRAMS_CAP,
  type SavedDiagram,
} from './core/savedDiagrams';
import { saveDiagramWithEviction } from './flow/saved';
import { createBrowserDrivers, renderSceneThumbnail, type Drivers } from './drivers';
import { isCaptureActive, takeInterruptedCapture } from './drivers/captureSession';
import { markIntroPlayedThisLaunch } from './drivers/intro';
import {
  clearHash,
  DEBUG_HASH,
  isTeachHash,
  parseShareHash,
  readHash,
  subscribeHash,
  TEACH_HASH,
} from './drivers/hashRoute';
import {
  leaveBuildEntry,
  leaveCaptureEntry,
  leaveCorrectAndExploreEntries,
  leaveCorrectEntry,
  leaveExploreAndBuildEntries,
  leaveExploreEntry,
  leaveSavedEntry,
  onCaptureBack,
  onCorrectBack,
  onSavedBack,
  pushCaptureEntry,
  pushCorrectEntry,
  pushSavedEntry,
  replaceSavedEntryWithExplore,
} from './drivers/navigation';
import { withAskBoxNext } from './flow/host';
import { capturePrompt } from './flow/start';
import {
  exploreAnnouncement,
  leaveByBack,
  mapRawReason,
  verifyCaveatForScene,
  type RawReason,
  type ScreenName,
} from './flow/navigation';
import { buildOverview } from './flow/overview';
import { joinAnnouncements } from './flow/explore';
import { type VerifyMode } from './verify/verify';
import { createPhotoUrlTracker, type PhotoUrlTracker } from './flow/capture';
import { isTeacherActive } from './flow/teach';
import { getDefaultUpdateWatcher, type UpdateWatcher } from './drivers/swUpdate';
import { getLang, LANG_BCP47, subscribeLang, t } from './i18n';
import { Capture } from './screens/Capture';
import { Correct } from './screens/Correct';
import { Debug } from './screens/Debug';
import { Explore } from './screens/Explore';
import { Build } from './screens/Build';
import { SavedDiagrams } from './screens/SavedDiagrams';
import { ShareError as ShareErrorScreen, shareErrorMessage } from './screens/ShareError';
import { Start } from './screens/Start';
import { Teach } from './screens/Teach';
import { ShareGate } from './components/ShareGate';
import {
  buildHonestShareAnnouncement,
  honestSharedByLabel,
  sanitizeShareName,
  sanitizeShareTitle,
} from './flow/share';
import { decodeShare, ShareError, type ShareErrorCode } from './share';

export type ShareRouteResolution =
  | {
      kind: 'explore';
      scene: DiagramScene;
      verified: { by: string; note: string; at: string };
      sceneAnnouncement: string;
      verifiedAnnouncement: string;
      spokenAnnouncement?: string;
    }
  | { kind: 'error'; code: ShareErrorCode; errorMessage: string }
  | { kind: 'ignored' };

/**
 * Joins scene announcement and verified banner text into a single spoken utterance.
 * Joins with a period and space (". ") while avoiding a double full stop if the scene
 * announcement already ends with terminal punctuation (e.g. "." or Hindi "।").
 */
export function joinShareAnnouncements(
  sceneAnnouncement: string,
  verifiedAnnouncement: string,
): string {
  const scene = sceneAnnouncement.trim();
  const verified = verifiedAnnouncement.trim();
  if (!scene) return verified;
  if (!verified) return scene;

  if (scene.endsWith('.') || scene.endsWith('।') || scene.endsWith('!') || scene.endsWith('?')) {
    const normalizedScene = scene.replace(/\.+$/, '.');
    return `${normalizedScene} ${verified}`;
  }
  return `${scene}. ${verified}`;
}

export interface ResolveShareOptions {
  honest?: boolean;
}

/**
 * Pure route resolver for shared diagram links.
 * Returns the resolved screen state, announcements, or error code.
 */
export function resolveShareRoute(
  hash: string,
  isFeatureOn: boolean = isShareEnvOn(),
  options?: ResolveShareOptions,
): ShareRouteResolution {
  if (!isFeatureOn) {
    return { kind: 'ignored' };
  }
  const payload = parseShareHash(hash);
  if (payload === null) {
    return { kind: 'ignored' };
  }
  try {
    const decoded = decodeShare(hash);
    const useHonest = options?.honest ?? true;

    // R3 sanitization: strip leading checkmarks and "verified"/"certified" from author name
    const cleanName = sanitizeShareName(decoded.verifiedBy);

    // Honest scene announcement with "Title: " prefix and stripped words
    const honestSceneAnnouncement = exploreAnnouncement(
      decoded.scene,
      'shared',
      'shared',
      { honestTitle: true },
    );
    const honestSharedBy = honestSharedByLabel(cleanName);
    const honestSpokenAnnouncement = buildHonestShareAnnouncement({
      sceneAnnouncement: honestSceneAnnouncement,
      verifiedBy: cleanName,
    });

    // Legacy announcement for backward-compatibility with k1 test suite
    const legacySceneAnnouncement = exploreAnnouncement(decoded.scene, 'shared');
    const legacyVerifiedName =
      decoded.verifiedBy.trim() !== '' ? decoded.verifiedBy : t('legacy.verified');
    const legacyVerifiedAnnouncement = t('legacy.verifiedBy').replace('{name}', legacyVerifiedName);
    const legacySpokenAnnouncement = joinShareAnnouncements(
      legacySceneAnnouncement,
      legacyVerifiedAnnouncement,
    );

    return {
      kind: 'explore',
      scene: decoded.scene,
      verified: {
        by: cleanName,
        note: decoded.note,
        at: decoded.verifiedAt,
      },
      sceneAnnouncement: useHonest ? honestSceneAnnouncement : legacySceneAnnouncement,
      verifiedAnnouncement: useHonest ? honestSharedBy : legacyVerifiedAnnouncement,
      spokenAnnouncement: useHonest ? honestSpokenAnnouncement : legacySpokenAnnouncement,
    };
  } catch (err) {
    const code: ShareErrorCode = err instanceof ShareError ? err.code : 'bad-format';
    const errorMessage = shareErrorMessage(code);
    return {
      kind: 'error',
      code,
      errorMessage,
    };
  }
}

/**
 * Pure route resolver for shared diagram links with R1/R3 honesty enforcement.
 */
export function resolveHonestShareRoute(
  hash: string,
  isFeatureOn: boolean = isShareEnvOn(),
): ShareRouteResolution {
  return resolveShareRoute(hash, isFeatureOn, { honest: true });
}

/**
 * Dispatches spoken announcements in exact contract order:
 * Speaks ONE utterance that joins the scene announcement and the verified line,
 * avoiding speech driver cancellation of back-to-back utterances.
 */
export function speakShareAnnouncements(
  speech: Drivers['speech'],
  resolution: ShareRouteResolution,
  langBcp47: string,
): void {
  if (resolution.kind === 'explore') {
    const utterance =
      resolution.spokenAnnouncement ??
      joinShareAnnouncements(resolution.sceneAnnouncement, resolution.verifiedAnnouncement);
    speech.speak(utterance, langBcp47);
  } else if (resolution.kind === 'error') {
    if (speech.canSpeak) {
      speech.speak(resolution.errorMessage, langBcp47);
    }
  }
}

export interface SharedExploreViewState {
  screen: 'explore';
  scene: DiagramScene;
  announced: string;
  verified: { by: string; note: string; at: string };
  fromShare: true;
}

/**
 * Handles user activation tap on the share gate:
 * Unlocks audio, plays greeting earcon, speaks diagram announcements,
 * and transitions view state to Explore.
 */
export function openSharedDiagram(
  drivers: Drivers,
  resolution: Extract<ShareRouteResolution, { kind: 'explore' }>,
  langBcp47: string,
): SharedExploreViewState {
  drivers.audio.unlock();
  drivers.audio.playEarcon?.('start');
  speakShareAnnouncements(drivers.speech, resolution, langBcp47);
  return {
    screen: 'explore',
    scene: resolution.scene,
    announced: resolution.sceneAnnouncement,
    verified: resolution.verified,
    fromShare: true,
  };
}

type View =
  | { screen: 'start'; startInIntro?: boolean }
  | { screen: 'capture'; announced: string }
  | {
      screen: 'explore';
      scene: DiagramScene;
      announced: string;
      verified?: { by: string; note?: string; at?: string };
      fromShare?: boolean;
    }
  | { screen: 'correct'; scene: DiagramScene }
  | { screen: 'saved' }
  | { screen: 'teach'; scene?: DiagramScene }
  | { screen: 'build' }
  | { screen: 'shareError'; code: ShareErrorCode; announced: string }
  | {
      screen: 'shareGate';
      resolution: Extract<ShareRouteResolution, { kind: 'explore' }>;
    };

export interface AppProps {
  watcher?: UpdateWatcher;
  drivers?: Drivers;
}

export function App({ watcher, drivers: initialDrivers }: AppProps = {}): JSX.Element {
  const activeWatcher = watcher ?? getDefaultUpdateWatcher();
  const hash = useSyncExternalStore(subscribeHash, readHash, readHash);
  const currentLang = useSyncExternalStore(subscribeLang, getLang, getLang);
  const [drivers] = useState<Drivers>(() => initialDrivers ?? createBrowserDrivers());
  useEffect(() => {
    // Spooky lab (Requirement 56.3e): class on <html> at start and at once when the switch changes.
    const apply = (): void => {
      document.documentElement.classList.toggle('gt-spooky', isSpookyActive());
    };
    apply();
    const unsubscribe = subscribeSpooky(apply);
    return () => {
      unsubscribe();
      document.documentElement.classList.remove('gt-spooky');
    };
  }, []);
  const lastExploreScene = useRef<DiagramScene | null>(null);
  // Tracks whether the cold-load share error speech has been spoken within a user gesture.
  // Starts false; set to true the first time handleGoToStart fires from a shareError cold load
  // so subsequent taps don't re-speak the error (the user has already heard it once on tap).
  const coldLoadSpeechRef = useRef(false);
  // The initial hash at mount time, captured once so cold-load effects can read it without
  // subscribing to hash changes (the hash effect below handles subsequent changes separately).
  const initialHashRef = useRef(readHash());
  const [view, setView] = useState<View>(() => {
    const currentHash = initialHashRef.current;
    if (isTeachHash(currentHash) && isTeacherActive()) {
      return { screen: 'teach' };
    }
    const resolution = resolveShareRoute(currentHash, isShareEnvOn(), { honest: true });
    if (resolution.kind === 'explore') {
      return {
        screen: 'shareGate',
        resolution,
      };
    }
    if (resolution.kind === 'error') {
      return {
        screen: 'shareError',
        code: resolution.code,
        announced: resolution.errorMessage,
      };
    }
    if (takeInterruptedCapture()) {
      markIntroPlayedThisLaunch();
      return { screen: 'capture', announced: t('capture.photoLost') };
    }
    return { screen: 'start' };
  });
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const photoTracker = useRef<PhotoUrlTracker>(createPhotoUrlTracker());
  const lastProcessedHash = useRef<string | null>(initialHashRef.current);
  // The hash handler runs after the browser has already moved the URL, so it reads the screen
  // that is showing through a ref instead of a stale closure.
  const viewRef = useRef(view);
  viewRef.current = view;
  // The Teacher editor reports unsaved changes here so Back can ask before discarding them.
  const teachDirty = useRef(false);
  const setTeachDirty = useCallback((dirty: boolean): void => {
    teachDirty.current = dirty;
  }, []);
  const correctDirty = useRef(false);
  const buildDirty = useRef(false);
  const buildFeel = useRef(false);
  const buildBackToFormRef = useRef<(() => void) | null>(null);
  const pendingUpdateRef = useRef(false);
  const reloadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStorageError = useRef<string | null>(null);
  const lastSavedDiagramId = useRef<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  // Explore opens the typing box at once when the browser cannot listen (task 93.3, Req 53.24d).
  const askBoxNext = (entry: string): string => withAskBoxNext(entry, drivers.speech.canListen === false);

  const makeExploreAnnounced = useCallback((baseAnnounced: string): string => {
    const err = pendingStorageError.current;
    pendingStorageError.current = null;
    return err ? `${baseAnnounced} ${err}` : baseAnnounced;
  }, []);

  const setStorageError = useCallback((errKey: string): void => {
    const err = t(errKey);
    setView((prev) => {
      if (prev.screen === 'explore') {
        pendingStorageError.current = null;
        return { ...prev, announced: `${prev.announced} ${err}` };
      }
      pendingStorageError.current = err;
      return prev;
    });
  }, []);

  const updatePhotoUrl = useCallback((newUrl: string | null): void => {
    photoTracker.current.update(newUrl);
    setPhotoUrl(newUrl);
  }, []);

  useEffect(() => {
    return () => {
      photoTracker.current.dispose();
    };
  }, []);

  useEffect(() => {
    if (isShareEnvOn() && (parseShareHash(readHash()) !== null || isTeachHash(readHash()))) {
      return;
    }
    void warmBackendOncePerSession();
  }, []);

  // Task 98 — G2: speak the share error (or share-gate announcement) on cold load.
  //
  // On a hashchange the hash effect below calls speakShareAnnouncements. On a cold tab open
  // there is no hashchange, so a blind user opening a bad share link hears silence.
  //
  // Pattern mirrors Start's speakIntro: attempt speech on mount; if Chrome blocked it
  // (speech requires a user gesture), the first tap on "Go to start" speaks the error again
  // before the navigation message so the user always hears it (Task 98 / G2).
  //
  // Share-gate users tap "Open" which already calls speakShareAnnouncements via openSharedDiagram,
  // so we only need to speak for shareError here (the gate is a user-initiated flow anyway).
  useEffect(() => {
    const initView = viewRef.current;
    if (initView.screen === 'capture') {
      if (drivers.speech.canSpeak) {
        drivers.speech.speak(initView.announced, LANG_BCP47[getLang()]);
      }
      if (typeof window !== 'undefined') {
        const onFirstPointerDown = (): void => {
          drivers.audio.unlock();
          if (!coldLoadSpeechRef.current && drivers.speech.canSpeak) {
            coldLoadSpeechRef.current = true;
            drivers.speech.speak(initView.announced, LANG_BCP47[getLang()]);
          }
        };
        window.addEventListener('pointerdown', onFirstPointerDown, { once: true, capture: true });
        return () => {
          window.removeEventListener('pointerdown', onFirstPointerDown, { capture: true });
        };
      }
      return;
    }
    if (initView.screen !== 'shareError') {
      // If we started on the teach hash but teacher tools are disabled, clear the stale hash
      // so the browser's back-button history is not polluted and the URL is clean.
      if (isTeachHash(initialHashRef.current) && !isTeacherActive()) {
        clearHash();
      }
      return;
    }
    if (!drivers.speech.canSpeak) return;
    // Attempt speech on mount — Chrome may block it before the first gesture.
    // coldLoadSpeechRef stays false so handleGoToStart knows to re-speak on the first tap.
    drivers.speech.speak(initView.announced, LANG_BCP47[getLang()]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const isSafeScreen = (screen: string): boolean => screen === 'start' || screen === 'capture';

    // T127: never reload while a photo is being picked or uploaded, or while the page is hidden
    // (camera app open). Poll each second until idle and visible, then reload.
    const reloadWhenIdle = (): void => {
      const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
      if (isCaptureActive() || hidden) {
        reloadTimerRef.current = setTimeout(reloadWhenIdle, 1000);
        return;
      }
      reloadTimerRef.current = null;
      if (!isSafeScreen(viewRef.current.screen)) {
        pendingUpdateRef.current = true;
        return;
      }
      activeWatcher.reloadOnce('sw-update');
    };

    if (isSafeScreen(view.screen)) {
      if (pendingUpdateRef.current && !reloadTimerRef.current) {
        pendingUpdateRef.current = false;
        drivers.speech.speak(t('app.updatedReloading'), LANG_BCP47[getLang()]);
        reloadTimerRef.current = setTimeout(reloadWhenIdle, 2500);
      }
    } else {
      if (reloadTimerRef.current !== null) {
        clearTimeout(reloadTimerRef.current);
        reloadTimerRef.current = null;
        pendingUpdateRef.current = true;
      }
    }

    const unsubscribe = activeWatcher.onUpdate(() => {
      const currentScreen = viewRef.current.screen;
      if (isSafeScreen(currentScreen)) {
        if (!reloadTimerRef.current) {
          drivers.speech.speak(t('app.updatedReloading'), LANG_BCP47[getLang()]);
          reloadTimerRef.current = setTimeout(reloadWhenIdle, 2500);
        }
      } else {
        pendingUpdateRef.current = true;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [view.screen, activeWatcher, drivers]);

  useEffect(() => {
    if (hash === lastProcessedHash.current) {
      return;
    }
    lastProcessedHash.current = hash;

    if (isTeachHash(hash)) {
      if (isTeacherActive()) {
        setView((prev) => {
          if (prev.screen === 'teach') return prev;
          const scene = prev.screen === 'explore' ? prev.scene : lastExploreScene.current ?? undefined;
          return { screen: 'teach', scene };
        });
      }
      return;
    }

    const resolution = resolveShareRoute(hash, isShareEnvOn(), { honest: true });
    if (resolution.kind === 'explore') {
      setView({
        screen: 'shareGate',
        resolution,
      });
    } else if (resolution.kind === 'error') {
      if (drivers.speech.canSpeak) {
        speakShareAnnouncements(drivers.speech, resolution, LANG_BCP47[currentLang]);
      }
      setView({
        screen: 'shareError',
        code: resolution.code,
        announced: resolution.errorMessage,
      });
    } else if (hash === '' || hash === '#') {
      // Back from `#/teach`, a shared diagram, the share gate or the share error screen.
      const current = viewRef.current;
      const fromShare =
        (current.screen === 'explore' && current.fromShare === true) ||
        current.screen === 'shareGate';
      const leaving: ScreenName | null =
        current.screen === 'teach' ||
        current.screen === 'shareError' ||
        current.screen === 'shareGate' ||
        current.screen === 'build'
          ? current.screen
          : fromShare
            ? 'explore'
            : null;
      if (leaving !== null) {
        const hasScene = Boolean(lastExploreScene.current);
        const step = leaveByBack(leaving, {
          dirty: teachDirty.current,
          correctDirty: correctDirty.current,
          fromShare,
          hasScene,
          buildDirty: buildDirty.current,
          buildFeel: buildFeel.current,
        });
        if (step.needsConfirm) {
          let confirmMsg: string;
          switch (leaving as ScreenName) {
            case 'correct':
              confirmMsg = t('correct.confirmLeave');
              break;
            case 'build':
              confirmMsg = t('build.leaveConfirm');
              break;
            default:
              confirmMsg = t('teach.confirmLeave');
              break;
          }
          drivers.speech.speak(confirmMsg, LANG_BCP47[currentLang]);
          const confirmed =
            typeof window !== 'undefined' && typeof window.confirm === 'function'
              ? window.confirm(confirmMsg)
              : true;
          if (!confirmed) {
            // Stay in the editor: put the URL back if teach.
            if (leaving === 'teach') {
              window.location.hash = TEACH_HASH;
              drivers.speech.speak(t('teach.stayingInEditor'), LANG_BCP47[currentLang]);
              document.querySelector<HTMLElement>('.gt-teach__title')?.focus();
            }
            return;
          }
        }
        if (step.next === 'build') {
          buildFeel.current = false;
          buildBackToFormRef.current?.();
          drivers.speech.speak(t(step.announceKey), LANG_BCP47[currentLang]);
          return;
        }
        buildDirty.current = false;
        buildFeel.current = false;
        if (step.next === 'explore' && lastExploreScene.current) {
          const scene = lastExploreScene.current;
          const announced = askBoxNext(exploreAnnouncement(scene, 'ai'));
          drivers.speech.speak(announced, LANG_BCP47[currentLang]);
          setView({ screen: 'explore', scene, announced });
        } else if (step.next === 'capture') {
          const announced = t(step.announceKey);
          drivers.speech.speak(announced, LANG_BCP47[currentLang]);
          setView({ screen: 'capture', announced });
        } else {
          drivers.speech.speak(t(step.announceKey), LANG_BCP47[currentLang]);
          setView({ screen: 'start' });
        }
      }
    }
  }, [hash, drivers, currentLang]);

  useEffect(() => {
    if (view.screen === 'capture') {
      pushCaptureEntry();
      return onCaptureBack(() => {
        const step = leaveByBack('capture', { dirty: false, fromShare: false });
        drivers.speech.speak(t(step.announceKey), LANG_BCP47[getLang()]);
        setView({ screen: 'start' });
      });
    }
    if (view.screen === 'saved') {
      return onSavedBack(() => {
        const announced = t('host.capture.next');
        drivers.speech.speak(announced, LANG_BCP47[getLang()]);
        setView({ screen: 'capture', announced });
      });
    }
    if (view.screen === 'correct') {
      const scene = view.scene;
      return onCorrectBack(() => {
        const step = leaveByBack('correct', {
          dirty: teachDirty.current,
          correctDirty: correctDirty.current,
          fromShare: false,
        });
        if (step.needsConfirm) {
          drivers.speech.speak(t('correct.confirmLeave'), LANG_BCP47[currentLang]);
          const confirmed =
            typeof window !== 'undefined' && typeof window.confirm === 'function'
              ? window.confirm(t('correct.confirmLeave'))
              : true;
          if (!confirmed) {
            pushCorrectEntry();
            drivers.speech.speak(t('correct.stayingInEditor'), LANG_BCP47[currentLang]);
            document.querySelector<HTMLElement>('.gt-correct__title')?.focus();
            return;
          }
        }
        correctDirty.current = false;
        leaveCorrectEntry();
        const baseAnnounced = askBoxNext(exploreAnnouncement(scene, 'ai'));
        drivers.speech.speak(baseAnnounced, LANG_BCP47[currentLang]);
        setView({
          screen: 'explore',
          scene,
          announced: makeExploreAnnounced(baseAnnounced),
        });
      });
    }
    if (view.screen === 'build') {
      const handlePopState = (e: PopStateEvent): void => {
        if (e.state?.screen === 'build') return;
        const step = leaveByBack('build', {
          dirty: teachDirty.current,
          correctDirty: correctDirty.current,
          fromShare: false,
          buildDirty: buildDirty.current,
          buildFeel: buildFeel.current,
        });
        if (step.needsConfirm) {
          drivers.speech.speak(t('build.leaveConfirm'), LANG_BCP47[currentLang]);
          const confirmed =
            typeof window !== 'undefined' && typeof window.confirm === 'function'
              ? window.confirm(t('build.leaveConfirm'))
              : true;
          if (!confirmed) {
            if (typeof window !== 'undefined' && window.history) {
              window.history.pushState({ screen: 'build' }, '', window.location.href);
            }
            return;
          }
        }
        if (step.next === 'build') {
          buildFeel.current = false;
          buildBackToFormRef.current?.();
          drivers.speech.speak(t(step.announceKey), LANG_BCP47[currentLang]);
          if (typeof window !== 'undefined' && window.history) {
            window.history.pushState({ screen: 'build' }, '', window.location.href);
          }
          return;
        }
        buildDirty.current = false;
        buildFeel.current = false;
        const announced = t(step.announceKey);
        drivers.speech.speak(announced, LANG_BCP47[currentLang]);
        setView({ screen: 'capture', announced });
      };
      if (typeof window !== 'undefined') {
        if (window.history && window.history.state?.screen !== 'build') {
          window.history.pushState({ screen: 'build' }, '', window.location.href);
        }
        window.addEventListener('popstate', handlePopState);
        return () => {
          window.removeEventListener('popstate', handlePopState);
        };
      }
    }
  }, [view, drivers, currentLang, makeExploreAnnounced]);

  // After Start, the vibration warning (if any) was already spoken by the tap.
  const openCapture = (): void => {
    setView({ screen: 'capture', announced: capturePrompt(drivers.haptics.supported) });
  };

  const handleIntroDone = useCallback((): void => {
    const announced = capturePrompt(drivers.haptics.supported);
    drivers.speech.speak(announced, LANG_BCP47[getLang()]);
    setView({ screen: 'capture', announced });
  }, [drivers]);

  const handleReplayIntro = useCallback((): void => {
    leaveCaptureEntry();
    setView({ screen: 'start', startInIntro: true });
  }, []);

  /**
   * Save a diagram entry to the store, evicting oldest unpinned entry if needed.
   * Called inside handleScene after navigation so it doesn't block exploration.
   * GT-06: Storage failures update status text only; never speak or cancel exploration.
   * R5-03 + R5-05: Serialised via promise chain and tracks entry ID to prevent duplication
   * and preserve pinned/createdAt on in-place updates.
   */
  const saveDiagram = useCallback(
    (
      scene: DiagramScene,
      explicitTarget?: string | DiagramScene | null,
    ): Promise<void> => {
      const task = async (): Promise<void> => {
        try {
          const listResult = await drivers.diagramStore.list();
          if (!listResult.ok) {
            setStorageError('saved.errorStorageUnavailable');
            return;
          }

          const existing = listResult.value;
          let targetId =
            typeof explicitTarget === 'string'
              ? explicitTarget
              : explicitTarget === null
                ? null
                : lastSavedDiagramId.current;

          if (!targetId && explicitTarget && typeof explicitTarget === 'object') {
            const prev = existing.find(
              (e) =>
                e.scene === explicitTarget ||
                JSON.stringify(e.scene) === JSON.stringify(explicitTarget),
            );
            if (prev) targetId = prev.id;
          }

          const matchingEntry = targetId
            ? existing.find((e) => e.id === targetId)
            : undefined;

          const thumbnailDataUrl = renderSceneThumbnail(scene);
          const entryToSave: SavedDiagram = matchingEntry
            ? {
                ...matchingEntry,
                title: savedTitle(scene, currentLang),
                thumbnailDataUrl,
                scene,
              }
            : {
                id: makeId(Date.now(), Math.random),
                createdAt: Date.now(),
                title: savedTitle(scene, currentLang),
                thumbnailDataUrl,
                scene,
                pinned: false,
              };

          const result = await saveDiagramWithEviction(
            drivers.diagramStore,
            existing,
            entryToSave,
            SAVED_DIAGRAMS_CAP,
          );
          if (!result.ok) {
            const key =
              result.error === 'all_pinned'
                ? 'saved.errorAllPinned'
                : 'saved.errorSave';
            setStorageError(key);
            return;
          }

          lastSavedDiagramId.current = entryToSave.id;
        } catch {
          setStorageError('saved.errorSave');
        }
      };

      const chained = saveQueue.current.then(task, task);
      saveQueue.current = chained;
      return chained;
    },
    [drivers, currentLang, setStorageError],
  );

  const handleOpenSharedDiagram = (
    resolution: Extract<ShareRouteResolution, { kind: 'explore' }>,
  ): void => {
    lastSavedDiagramId.current = null;
    updatePhotoUrl(null);
    lastExploreScene.current = resolution.scene;
    setView(openSharedDiagram(drivers, resolution, LANG_BCP47[currentLang]));
  };

  const handleScene = (
    scene: DiagramScene,
    mode: SceneMode,
    photo?: string,
    source?: 'camera' | 'file' | 'sample',
    rawReason?: RawReason,
  ): void => {
    updatePhotoUrl(photo ?? null);
    lastExploreScene.current = scene;
    lastSavedDiagramId.current = null;
    const verifyMode: VerifyMode = source === 'sample' ? 'sample' : mode;
    const resolvedRawReason = mode === 'raw' ? mapRawReason(rawReason) : undefined;
    const baseAnnounced = askBoxNext(
      exploreAnnouncement(scene, mode, verifyMode, undefined, resolvedRawReason),
    );
    drivers.speech.speak(baseAnnounced, LANG_BCP47[currentLang]);
    setView({
      screen: 'explore',
      scene,
      announced: makeExploreAnnounced(baseAnnounced),
    });
    if (source !== 'sample') {
      void saveDiagram(scene, null);
    }
  };

  // Coming back from Explore: just the prompt, not the one-time vibration warning.
  // When opened via share link, goes back to start and clears hash via history.replaceState.
  const handleBack = (): void => {
    updatePhotoUrl(null);
    if ((view.screen === 'explore' && view.fromShare) || view.screen === 'shareGate') {
      clearHash();
      const announced = t('host.start.next');
      drivers.speech.speak(announced, LANG_BCP47[currentLang]);
      setView({ screen: 'start' });
      return;
    }
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  };

  const handleExploreHome = (): void => {
    updatePhotoUrl(null);
    leaveExploreEntry();
    if (view.screen === 'explore' && view.fromShare) {
      clearHash();
    }
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  };

  const handleGoToStart = (): void => {
    clearHash();
    // Task 98 / G2: if the app cold-loaded on shareError, speak the error on the first gesture
    // (Chrome blocks speech synthesis before a user gesture; the mount-time speak may have been
    // silent). We use coldLoadSpeechRef to fire only once and avoid a double-speak loop.
    if (!coldLoadSpeechRef.current && viewRef.current.screen === 'shareError') {
      coldLoadSpeechRef.current = true;
      drivers.speech.speak(viewRef.current.announced, LANG_BCP47[getLang()]);
      drivers.speech.speak(t('host.start.next'), LANG_BCP47[currentLang], { queue: true });
    } else {
      drivers.speech.speak(t('host.start.next'), LANG_BCP47[currentLang]);
    }
    setView({ screen: 'start' });
  };

  const openBuild = useCallback((): void => {
    buildDirty.current = false;
    buildFeel.current = false;
    // Build speaks its title and next step as one utterance on mount.
    setView({ screen: 'build' });
  }, [currentLang, drivers]);

  const handleBuildBack = useCallback((): void => {
    const step = leaveByBack('build', {
      dirty: teachDirty.current,
      correctDirty: correctDirty.current,
      fromShare: false,
      buildDirty: buildDirty.current,
      buildFeel: buildFeel.current,
    });
    if (step.needsConfirm) {
      drivers.speech.speak(t('build.leaveConfirm'), LANG_BCP47[currentLang]);
      const confirmed =
        typeof window !== 'undefined' && typeof window.confirm === 'function'
          ? window.confirm(t('build.leaveConfirm'))
          : true;
      if (!confirmed) {
        return;
      }
    }
    if (step.next === 'build') {
      buildFeel.current = false;
      buildBackToFormRef.current?.();
      drivers.speech.speak(t(step.announceKey), LANG_BCP47[currentLang]);
      return;
    }
    buildDirty.current = false;
    buildFeel.current = false;
    leaveBuildEntry();
    const announced = t(step.announceKey);
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  }, [currentLang, drivers]);

  const handleBuildHome = useCallback((): void => {
    buildDirty.current = false;
    buildFeel.current = false;
    leaveExploreAndBuildEntries();
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  }, [currentLang, drivers]);

  const handleCorrect = (): void => {
    if (view.screen !== 'explore') return;
    pushCorrectEntry();
    // Correct speaks its intro once on mount.
    setView({ screen: 'correct', scene: view.scene });
  };

  const handleSaveCorrect = (scene: DiagramScene, notice?: string): void => {
    if (viewRef.current.screen !== 'correct') return;
    correctDirty.current = false;
    leaveCorrectEntry();
    lastExploreScene.current = scene;
    const exploreMsg = exploreAnnouncement(scene, 'ai');
    const prefix = notice ?? t('correct.saved');
    const spokenAnnounced = `${prefix} ${exploreMsg}`;
    drivers.speech.speak(spokenAnnounced, LANG_BCP47[currentLang]);
    setView({
      screen: 'explore',
      scene,
      announced: makeExploreAnnounced(spokenAnnounced),
    });
    void saveDiagram(scene);
  };

  const handleCancelCorrect = (): void => {
    if (view.screen !== 'correct') return;
    correctDirty.current = false;
    leaveCorrectEntry();
    const baseAnnounced = exploreAnnouncement(view.scene, 'ai');
    drivers.speech.speak(baseAnnounced, LANG_BCP47[currentLang]);
    setView({
      screen: 'explore',
      scene: view.scene,
      announced: makeExploreAnnounced(baseAnnounced),
    });
  };

  const handleCorrectHome = (): void => {
    if (view.screen !== 'correct') return;
    correctDirty.current = false;
    leaveCorrectAndExploreEntries();
    updatePhotoUrl(null);
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  };

  const openSaved = (): void => {
    pushSavedEntry();
    // The Saved screen speaks its heading, next step and list as one utterance on load.
    setView({ screen: 'saved' });
  };

  const handleSavedBack = (): void => {
    leaveSavedEntry();
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  };

  const handleSavedOpen = (scene: DiagramScene, title: string, id?: string): void => {
    replaceSavedEntryWithExplore();
    updatePhotoUrl(null);
    lastExploreScene.current = scene;
    lastSavedDiagramId.current = id ?? null;
    // Open an offline saved diagram: goes straight to Explore, no network call, no re-save
    const isRaw = scene.kind === 'unknown';
    const overview = isRaw ? '' : buildOverview(scene, title);
    const lead = overview.length > 0 ? overview : title;
    const base = joinAnnouncements([lead, t('host.explore.next'), t('explore.backHint')]);
    const caveat = verifyCaveatForScene(scene, 'ai');
    const baseAnnounced = askBoxNext(caveat ? joinAnnouncements([base, caveat]) : base);
    drivers.speech.speak(baseAnnounced, LANG_BCP47[currentLang]);
    setView({
      screen: 'explore',
      scene,
      announced: makeExploreAnnounced(baseAnnounced),
    });
  };

  const handleTeachBack = (): void => {
    teachDirty.current = false;
    lastProcessedHash.current = '';
    clearHash();
    if (lastExploreScene.current) {
      const scene = lastExploreScene.current;
      const baseAnnounced = askBoxNext(exploreAnnouncement(scene, 'ai'));
      drivers.speech.speak(baseAnnounced, LANG_BCP47[currentLang]);
      setView({
        screen: 'explore',
        scene,
        announced: makeExploreAnnounced(baseAnnounced),
      });
    } else {
      // Teach opens from Capture (Settings), so Back returns there, not to Start.
      const announced = t('host.capture.next');
      drivers.speech.speak(announced, LANG_BCP47[currentLang]);
      setView({ screen: 'capture', announced });
    }
  };

  const handleTeachHome = (): void => {
    teachDirty.current = false;
    lastProcessedHash.current = '';
    clearHash();
    leaveExploreEntry();
    const announced = t('host.capture.next');
    drivers.speech.speak(announced, LANG_BCP47[currentLang]);
    setView({ screen: 'capture', announced });
  };

  // Every hook above runs on every render. Returning earlier crashed React (error #300) when
  // `#/debug` was opened while the app was running (found by the round 2 CSP browser check).
  if (hash === DEBUG_HASH) return <Debug />;

  switch (view.screen) {
    case 'start':
      return (
        <Start
          drivers={drivers}
          onBegin={openCapture}
          onIntroDone={handleIntroDone}
          startInIntro={view.startInIntro}
        />
      );
    case 'capture':
      return (
        <Capture
          drivers={drivers}
          initialStatus={view.announced}
          onScene={handleScene}
          onSavedDiagrams={openSaved}
          onBuild={openBuild}
          onReplayIntro={handleReplayIntro}
        />
      );
    case 'build':
      return (
        <Build
          drivers={drivers}
          onBack={handleBuildBack}
          onHome={handleBuildHome}
          onDirtyChange={(dirty) => {
            buildDirty.current = dirty;
          }}
          onFeelChange={(feel) => {
            buildFeel.current = feel;
          }}
          onRegisterBackToForm={(backToForm) => {
            buildBackToFormRef.current = backToForm;
          }}
        />
      );
    case 'explore':
      return (
        <Explore
          scene={view.scene}
          announced={view.announced}
          drivers={drivers}
          onBack={handleBack}
          onHome={handleExploreHome}
          onCorrect={isTeacherActive() ? handleCorrect : undefined}
          verified={view.verified}
        />
      );
    case 'shareError':
      return (
        <ShareErrorScreen
          code={view.code}
          onGoToStart={handleGoToStart}
          canSpeak={drivers.speech.canSpeak}
        />
      );
    case 'correct':
      return (
        <Correct
          scene={view.scene}
          photoUrl={photoUrl}
          drivers={drivers}
          onSave={handleSaveCorrect}
          onCancel={handleCancelCorrect}
          onHome={handleCorrectHome}
          onDirtyChange={(dirty) => {
            correctDirty.current = dirty;
          }}
        />
      );
    case 'saved':
      return (
        <SavedDiagrams
          diagramStore={drivers.diagramStore}
          speech={drivers.speech}
          onOpen={handleSavedOpen}
          onBack={handleSavedBack}
          lang={currentLang}
        />
      );
    case 'teach':
      return (
        <Teach
          initialScene={view.scene ?? lastExploreScene.current ?? undefined}
          currentExploreScene={lastExploreScene.current}
          drivers={drivers}
          onBack={handleTeachBack}
          onHome={handleTeachHome}
          onDirtyChange={setTeachDirty}
        />
      );
    case 'shareGate':
      return (
        <ShareGate
          onOpen={() => handleOpenSharedDiagram(view.resolution)}
          title={
            typeof view.resolution.scene.title === 'string'
              ? sanitizeShareTitle(view.resolution.scene.title)
              : undefined
          }
          sharedBy={view.resolution.verified.by}
        />
      );
  }
}
