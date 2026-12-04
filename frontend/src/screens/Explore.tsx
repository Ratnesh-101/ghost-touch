/**
 * Explore screen — feel STEM diagrams by touch using relative cursor and haptic engine.
 *
 * Works with TalkBack on (pass-through gesture: double-tap, hold and drag)
 * and TalkBack off (direct touch or same gesture).
 *
 * Pure decisions live in `flow/explore.ts`, `flow/ask.ts`, and `flow/commands.ts`;
 * browser APIs live in `drivers/` (navigation history, canvas context & DOM events here).
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type JSX, type MouseEvent, type PointerEvent } from 'react';
import { AccessibleButton } from '../components/AccessibleButton';
import { Spark } from '../components/lab/Spark';
import { Logo } from '../components/Logo';
import { SettingsLauncher } from '../components/SettingsLauncher';
import { SpookyExploreFrame } from '../components/SpookyExploreFrame';
import { SpookyHostEyes } from '../components/SpookyHostEyes';
import { StatusSheet } from '../components/StatusSheet';
import { StatusText } from '../components/StatusText';
import { VerifiedBanner } from '../components/VerifiedBanner';
import {
  makeInsetViewport,
  toNorm,
  toScreen,
  type NormPoint,
  type ScreenPoint,
  type Viewport,
} from '../core/geometry';
import type { DiagramScene } from '../core/scene';
import type { Target } from '../core/hitTest';
import type { Effect } from '../core/hapticEngine';
import { helpSentences } from '../core/help';
import { speakableName } from '../core/speakable';
import { highlightFor, type Highlight } from '../core/highlight';
import { FallbackHapticDriver, runEffects, runProximityEffects, type Drivers } from '../drivers';
import type { PulseKind } from '../drivers/haptics';
import { leaveExploreEntry, onBack as subscribeBack, pushExploreEntry } from '../drivers/navigation';
import { askErrorMessage, AskManager, LISTENING_BEEP_HZ, LISTENING_BEEP_MS, type AskOutcome } from '../flow/ask';
import type { GuideTarget } from '../api/ask';
import { isGuideActive, isHuntEnvOn } from '../config/features';
import { huntWalk } from '../core/hunt';
import { cappedDpr, reconcileCanvasBox, type CanvasBox } from '../flow/canvasSize';
import { GuideController } from '../flow/guide';
import { resolveTarget, type ResolvedTarget } from '../guide';
import { executeExploreCommand, parseExploreCommand, whereAmI } from '../flow/commands';
import {
  templateWalk,
  startWalk,
  walkStep,
  initialWalkState,
  type WalkAnchor,
  type WalkEffect,
  type WalkState,
} from '../core/walk';
import { walkLineText } from '../flow/walk';

function resolveWalkAnchor(scene: DiagramScene, anchor: WalkAnchor): ResolvedTarget | null {
  if (anchor.kind === 'vertex' || anchor.kind === 'segment' || anchor.kind === 'bar') {
    return resolveTarget(scene, { kind: 'element', elementId: anchor.id });
  }
  if (anchor.kind === 'spot') {
    return {
      x: anchor.spot.x,
      y: anchor.spot.y,
      label: anchor.spot.name,
    };
  }
  return null;
}
import {
  CENTRE_RADIUS_PX,
  CENTRE_TICK_MS,
  checkBarRest,
  checkCentreTick,
  checkTwoFingerLongPress,
  checkTwoFingerSwipeDown,
  checkWhereAmIDwell,
  cornerCompass,
  createHoldKeepAliveTimer,
  DEFAULT_HAPTICS,
  DEFAULT_HEARTBEAT,
  DEFAULT_PROXIMITY,
  DEFAULT_RADII,
  getStoredCornerHeartbeatSetting,
  getStoredDirectionsSetting,
  getStoredFindingSoundSetting,
  getStoredGraphScanSetting,
  getStoredStickyLineSetting,
  getHeldMs,
  getStoredSpeechDetailSetting,
  holdStartWords,
  initialAxisState,
  initialCentreTickState,
  initialHeartbeatState,
  initialPageEdgeState,
  initialProximityState,
  initialSpeechPacingState,
  initialState,
  initialWhereAmIDwellState,
  KEEP_ALIVE_INTERVAL_MS,
  LINE_DWELL_MS,
  lineName,
  joinAnnouncements,
  mergeAnnouncements,
  paceSpeech,
  processPointerMove,
  proximityStep,
  rearmCentreTick,
  resetStickyHoldOnLift,
  resetBarRest,
  resetWhereAmIDwellOnLift,
  scanTone,
  seedAxisState,
  shouldKeepAlive,
  speechText,
  step,
  STICKY_RADIUS_PX,
  subscribeSettings,
  TWO_FINGER_LONG_PRESS_MS,
  TWO_FINGER_MAX_MOVE_PX,
  updateStickyHoldState,
  updateWhereAmIDwellOnMove,
  updateBarMove,
  VERTEX_VISIT_WINDOW_MS,
  WHERE_AM_I_REST_MAX_MOVE_PX,
  WHERE_AM_I_SPEECH_QUIET_MS,
  type AxisTrackerState,
  type CentreTickState,
  type EngineState,
  type HeartbeatState,
  type HoldKeepAliveOptions,
  type HoldKeepAliveTimer,
  type PageEdgeState,
  type PointerHistory,
  type ProximityState,
  type StickyHoldState,
  type SpeechDetail,
  type SpeechPacingState,
  type SpeechSource,
  type WhereAmIDwellState,
} from '../flow/explore';
import { canvasAriaLabel, exploreAnnouncement, sceneName } from '../flow/navigation';
import { getLang, subscribeLang, LANG_BCP47, t, type Lang } from '../i18n';
import {
  markAlivePlayed,
  markReturningFromCorrect,
  resetAliveForTesting,
  shouldPlayAlive,
} from '../flow/alive';
import { buildA11yFeatures, MAX_A11Y_FEATURES, type A11yFeature } from '../flow/a11yFeatures';

export {
  buildA11yFeatures,
  MAX_A11Y_FEATURES,
  resetAliveForTesting,
  createHoldKeepAliveTimer,
  KEEP_ALIVE_INTERVAL_MS,
  shouldKeepAlive,
  type A11yFeature,
  type HoldKeepAliveOptions,
  type HoldKeepAliveTimer,
};

export interface PointerPromotionResult {
  promotedPointerId: number | null;
  promotedCoords: ScreenPoint | null;
}

export interface TouchTapHandlers {
  onPointerDown: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (e: PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (e: PointerEvent<HTMLButtonElement>) => void;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
}

/**
 * Guarded tap activator for secondary-touch buttons while another finger is held on canvas (Item 1).
 * Activates on pointerup when pointerType === 'touch' and started on that button.
 * Suppresses synthetic trailing click (500 ms guard per button).
 * Preserves onClick for keyboard (detail 0) and TalkBack (pointerType not touch).
 */
export function useTouchTap(onActivate: () => void, guardMs = 500): TouchTapHandlers {
  const onActivateRef = useRef(onActivate);
  onActivateRef.current = onActivate;
  const pointerIdRef = useRef<number | null>(null);
  const suppressClickUntilRef = useRef<number>(0);

  const onPointerDown = useCallback((e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') {
      pointerIdRef.current = e.pointerId;
    }
  }, []);

  const onPointerUp = useCallback(
    (e: PointerEvent<HTMLButtonElement>) => {
      if (
        e.pointerType === 'touch' &&
        pointerIdRef.current !== null &&
        pointerIdRef.current === e.pointerId
      ) {
        pointerIdRef.current = null;
        suppressClickUntilRef.current = performance.now() + guardMs;
        onActivateRef.current();
      }
    },
    [guardMs],
  );

  const onPointerCancel = useCallback((e: PointerEvent<HTMLButtonElement>) => {
    if (pointerIdRef.current === e.pointerId) {
      pointerIdRef.current = null;
    }
  }, []);

  const onClick = useCallback((_e: MouseEvent<HTMLButtonElement>) => {
    const now = performance.now();
    if (now < suppressClickUntilRef.current) {
      return;
    }
    onActivateRef.current();
  }, []);

  return { onPointerDown, onPointerUp, onPointerCancel, onClick };
}

/**
 * Promotes the oldest surviving pointer to primary when the active primary pointer lifts (Finding 14, Requirement 4.8).
 * Pure helper for unit testing and screen state tracking.
 */
export function promoteOldestPointer(
  activePointers: Map<number, PointerHistory>,
  liftedPointerId: number,
  currentPrimaryId: number | null,
): PointerPromotionResult {
  activePointers.delete(liftedPointerId);
  if (liftedPointerId !== currentPrimaryId) {
    return { promotedPointerId: currentPrimaryId, promotedCoords: null };
  }
  if (activePointers.size === 0) {
    return { promotedPointerId: null, promotedCoords: null };
  }
  const nextEntry = activePointers.entries().next().value as [number, PointerHistory] | undefined;
  if (!nextEntry) {
    return { promotedPointerId: null, promotedCoords: null };
  }
  const [nextId, history] = nextEntry;
  return {
    promotedPointerId: nextId,
    promotedCoords: { x: history.current.x, y: history.current.y },
  };
}

/**
 * Self-heals the tracked primary pointer id if it was orphaned
 * without a pointercancel/pointerup event (GT-04).
 */
export function selfHealPrimaryPointer(
  primaryId: number | null,
  activePointers: Map<number, unknown>,
): number | null {
  if (primaryId !== null && !activePointers.has(primaryId)) {
    return null;
  }
  return primaryId;
}

/**
 * Determines whether the Explore canvas aria-label should be suppressed to prevent
 * simultaneous speech collisions with Web Speech synthesis (Finding 5, Requirement 13.8).
 */
export function shouldSuppressCanvasAriaLabel(
  canSpeak: boolean,
  announced?: string | boolean,
): boolean {
  return canSpeak && Boolean(announced);
}

/**
 * Resolves the accessible label for the Explore canvas, suppressing it when speech
 * synthesis is active to prevent TalkBack speech collision (Finding 5, Requirement 13.8).
 */
export function resolveCanvasAriaLabel(
  scene: DiagramScene,
  canSpeak: boolean,
  announced?: string | boolean,
): string | undefined {
  if (shouldSuppressCanvasAriaLabel(canSpeak, announced)) {
    return undefined;
  }
  return canvasAriaLabel(scene);
}

/**
 * Caps canvas devicePixelRatio to at most maxDpr (PERF-03).
 * Prevents VRAM exhaustion and LMK tab discards on high-DPI budget phones.
 */
export function computeCanvasDpr(rawDpr: number, maxDpr = 2): number {
  return cappedDpr(rawDpr, maxDpr);
}

export interface CanvasRectCache {
  getRect(): DOMRect | null;
  setRect(rect: DOMRect | null): void;
  update(canvas: HTMLCanvasElement | null): DOMRect | null;
  getCoords(clientX: number, clientY: number, canvas: HTMLCanvasElement | null): ScreenPoint;
}

/**
 * Caches canvas bounding rectangle to eliminate layout thrashing from
 * getBoundingClientRect calls on the high-frequency pointermove path (PERF-02).
 */
export function createCanvasRectCache(): CanvasRectCache {
  let cached: DOMRect | null = null;
  return {
    getRect: () => cached,
    setRect: (rect: DOMRect | null) => {
      cached = rect;
    },
    update: (canvas: HTMLCanvasElement | null) => {
      if (!canvas || typeof canvas.getBoundingClientRect !== 'function') return null;
      const rect = canvas.getBoundingClientRect();
      cached = rect;
      return rect;
    },
    getCoords: (
      clientX: number,
      clientY: number,
      canvas: HTMLCanvasElement | null,
    ): ScreenPoint => {
      let rect = cached;
      if (!rect && canvas && typeof canvas.getBoundingClientRect === 'function') {
        rect = canvas.getBoundingClientRect();
        cached = rect;
      }
      if (!rect) return { x: 0, y: 0 };
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    },
  };
}

interface ExploreProps {
  scene: DiagramScene;
  /** The entry announcement spoken aloud and shown in status text. */
  announced: string;
  drivers: Drivers;
  onBack: () => void;
  onHome?: () => void;
  confirmHome?: () => boolean;
  onCorrect?: () => void;
  isRaw?: boolean;
  /** Show the cursor-offset debug line (off in production; Requirement 53.19). */
  showDebug?: boolean;
  /** Optional override to suppress redundant canvas aria-label (Finding 5). */
  suppressAriaLabel?: boolean;
  /** Optional teacher verification details from a shared diagram link. */
  verified?: {
    by: string;
    note?: string;
    at?: string;
  };
}

/**
 * Renders the "Show me" highlight (Requirement 49) thicker and brighter than the rest of the drawing.
 * Line elements (segments, polylines, axes, bar outlines) are at least 2x lineWidth (8px) in a lighter tint (#a6ffcc).
 * A vertex is drawn with a larger radius (10px) and bright white fill with a dark outline ring.
 *
 * NOTE: Does NOT call ctx.save() or ctx.restore() because test canvas mocks (explore.outlines, explore.bu9)
 * do not implement save/restore. Styles are set explicitly before drawing and reset by hand afterwards.
 */
export function renderHighlightElement(
  ctx: CanvasRenderingContext2D,
  view: Viewport,
  scene: DiagramScene,
  hl: Highlight,
): void {
  if (hl.kind === 'vertex') {
    const p = scene.points?.find((pt) => pt.id === hl.id);
    if (!p) return;
    const sp = toScreen(p, view);
    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowColor = '#a6ffcc';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 10, 0, Math.PI * 2);
    ctx.fill();

    if (p.label) {
      ctx.shadowBlur = 0;
      ctx.shadowColor = '#000000';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillText(p.label, sp.x + 10, sp.y - 10);
    }

    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.font = '10px sans-serif';
  } else if (hl.kind === 'segment') {
    const seg = scene.segments?.find((s) => s.id === hl.id);
    if (!seg) return;
    const pointMap = new Map<string, { x: number; y: number }>();
    if (scene.points) {
      for (const pt of scene.points) {
        pointMap.set(pt.id, pt);
      }
    }
    const a = pointMap.get(seg.a);
    const b = pointMap.get(seg.b);
    if (!a || !b) return;
    const sa = toScreen(a, view);
    const sb = toScreen(b, view);
    ctx.strokeStyle = '#a6ffcc';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#a6ffcc';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(sa.x, sa.y);
    ctx.lineTo(sb.x, sb.y);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
  } else if (hl.kind === 'polyline') {
    const poly = scene.polylines?.find((pl) => pl.id === hl.id);
    if (!poly || !poly.points || poly.points.length < 2) return;
    const first = poly.points[0];
    if (!first) return;
    ctx.strokeStyle = '#a6ffcc';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#a6ffcc';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    const start = toScreen({ x: Number(first[0]), y: Number(first[1]) }, view);
    ctx.moveTo(start.x, start.y);
    for (let i = 1; i < poly.points.length; i++) {
      const pt = poly.points[i];
      if (pt) {
        const sp = toScreen({ x: Number(pt[0]), y: Number(pt[1]) }, view);
        ctx.lineTo(sp.x, sp.y);
      }
    }
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
  } else if (hl.kind === 'bar') {
    const b = scene.bars?.find((bar) => bar.id === hl.id);
    if (!b) return;
    const topLeft = toScreen(
      { x: Math.min(b.x0, b.x1), y: Math.min(b.y_top, b.y_base) },
      view,
    );
    const bottomRight = toScreen(
      { x: Math.max(b.x0, b.x1), y: Math.max(b.y_top, b.y_base) },
      view,
    );
    const bw = bottomRight.x - topLeft.x;
    const bh = bottomRight.y - topLeft.y;
    ctx.strokeStyle = '#a6ffcc';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#a6ffcc';
    ctx.shadowBlur = 16;
    ctx.strokeRect(topLeft.x, topLeft.y, bw, bh);

    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
  } else if (hl.kind === 'axis') {
    ctx.strokeStyle = '#a6ffcc';
    ctx.lineWidth = 8;
    ctx.shadowColor = '#a6ffcc';
    ctx.shadowBlur = 16;
    if (hl.id === 'x-axis' && scene.axes?.x_axis_y != null) {
      const p1 = toScreen({ x: 0, y: scene.axes.x_axis_y }, view);
      const p2 = toScreen({ x: 1, y: scene.axes.x_axis_y }, view);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else if (hl.id === 'y-axis' && scene.axes?.y_axis_x != null) {
      const p1 = toScreen({ x: scene.axes.y_axis_x, y: 0 }, view);
      const p2 = toScreen({ x: scene.axes.y_axis_x, y: 1 }, view);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
    ctx.shadowColor = '#000000';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
  }
}

export function Explore({
  scene,
  announced,
  drivers,
  onBack,
  onHome,
  confirmHome,
  onCorrect,
  isRaw,
  showDebug = false,
  verified,
}: ExploreProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const canvasRectCache = useRef<CanvasRectCache>(createCanvasRectCache());
  const highlightRef = useRef<Highlight>({ kind: 'none', id: null });

  const updateHighlightCanvasAttr = (hl: Highlight): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const attr = hl.kind === 'none' || !hl.id ? 'none' : `${hl.kind}:${hl.id}`;
    canvas.setAttribute('data-highlight', attr);
  };

  const applyHighlight = (hit: Target | null | undefined): void => {
    if (guideController.current?.isGuiding() || isGuiding) {
      clearHighlight();
      return;
    }
    const hl = highlightFor(hit, sceneRef.current);
    highlightRef.current = hl;
    updateHighlightCanvasAttr(hl);
  };

  const clearHighlight = (): void => {
    const hl: Highlight = { kind: 'none', id: null };
    highlightRef.current = hl;
    updateHighlightCanvasAttr(hl);
  };

  const askButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const focusInputAfterAskRef = useRef(false);
  const [isListening, setIsListening] = useState(false);

  const engineState = useRef<EngineState>(initialState());
  const heartbeatState = useRef<HeartbeatState>(initialHeartbeatState());
  const proximityState = useRef<ProximityState>(initialProximityState());
  const centreTickState = useRef<CentreTickState>(initialCentreTickState());
  const axisState = useRef<AxisTrackerState>(initialAxisState());
  const pageEdgeState = useRef<PageEdgeState>(initialPageEdgeState());
  const speechPacingState = useRef<SpeechPacingState>(initialSpeechPacingState());
  const activePointers = useRef<Map<number, PointerHistory>>(new Map());
  const primaryPointerId = useRef<number | null>(null);
  const leaving = useRef(false);
  const viewportRef = useRef<Viewport>(makeInsetViewport(300, 300));
  const firstTouchOffset = useRef<{ dx: number; dy: number } | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasBoxRef = useRef<CanvasBox | null>(null);
  const rafId = useRef<number | null>(null);
  const pendingCursor = useRef<ScreenPoint | null>(null);
  const lastSpokenRef = useRef<string>(announced);
  const cornerIndexRef = useRef<number>(-1);
  const prevTargetRef = useRef<Target>({ kind: 'none' });
  const stickyHoldRef = useRef<StickyHoldState>(resetStickyHoldOnLift());
  const lastVertexVisitRef = useRef<Map<string, number>>(new Map());
  const lineDwellRef = useRef<{
    lineId: string | null;
    enterTime: number;
    anchor: ScreenPoint | null;
    spoken: boolean;
  }>({
    lineId: null,
    enterTime: 0,
    anchor: null,
    spoken: false,
  });

  const directionsSettingRef = useRef<boolean>(getStoredDirectionsSetting());
  const findingSoundSettingRef = useRef<boolean>(getStoredFindingSoundSetting());
  const graphScanSettingRef = useRef<boolean>(getStoredGraphScanSetting());
  const stickyLineSettingRef = useRef<boolean>(getStoredStickyLineSetting());
  const cornerHeartbeatSettingRef = useRef<boolean>(getStoredCornerHeartbeatSetting());
  const speechDetailSettingRef = useRef<SpeechDetail>(getStoredSpeechDetailSetting());

  useEffect(() => {
    return subscribeSettings(() => {
      directionsSettingRef.current = getStoredDirectionsSetting();
      findingSoundSettingRef.current = getStoredFindingSoundSetting();
      graphScanSettingRef.current = getStoredGraphScanSetting();
      stickyLineSettingRef.current = getStoredStickyLineSetting();
      cornerHeartbeatSettingRef.current = getStoredCornerHeartbeatSetting();
      speechDetailSettingRef.current = getStoredSpeechDetailSetting();
    });
  }, []);

  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  const askManager = useRef<AskManager>(new AskManager());
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busyRef = useRef(false);
  const askActive = useRef(false);
  const keepAliveTimer = useRef<HoldKeepAliveTimer | null>(null);
  const whereAmIDwellState = useRef<WhereAmIDwellState>(initialWhereAmIDwellState());
  const lastSpeechStartRef = useRef<number>(-Infinity);
  const lastFingerNormRef = useRef<NormPoint | null>(null);
  const playingScanToneRef = useRef(false);
  const liftSpeechQuietTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const askAnswerSpeakingRef = useRef<boolean>(false);
  const walkSpeechRef = useRef<boolean>(false);
  const walkTouchSpokenRef = useRef<boolean>(false);
  const walkRef = useRef<WalkState>(initialWalkState());
  const walkPhaseRef = useRef<WalkState['phase']>('idle');
  const [walkPhase, setWalkPhase] = useState<WalkState['phase']>('idle');
  const walkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearWalkInterval = useCallback((): void => {
    if (walkIntervalRef.current !== null) {
      clearInterval(walkIntervalRef.current);
      walkIntervalRef.current = null;
    }
  }, []);

  const syncWalkPhase = useCallback((newPhase: WalkState['phase']): void => {
    if (walkPhaseRef.current !== newPhase) {
      walkPhaseRef.current = newPhase;
      setWalkPhase(newPhase);
    }
  }, []);

  const startWalkInterval = useCallback((): void => {
    clearWalkInterval();
    walkIntervalRef.current = setInterval(() => {
      if (walkRef.current.phase === 'idle' || walkRef.current.phase === 'done') {
        clearWalkInterval();
        return;
      }
      const now = performance.now();
      const tickRes = walkStep(walkRef.current, { kind: 'tick', t: now });
      walkRef.current = tickRes.state;
      syncWalkPhase(tickRes.state.phase);
      if (tickRes.state.phase === 'idle' || tickRes.state.phase === 'done') {
        clearWalkInterval();
      }
    }, 5000);
  }, [clearWalkInterval, syncWalkPhase]);

  useEffect(() => {
    return () => {
      clearWalkInterval();
    };
  }, [clearWalkInterval]);

  const clearLiftSpeechQuietTimer = (): void => {
    if (liftSpeechQuietTimer.current !== null) {
      clearTimeout(liftSpeechQuietTimer.current);
      liftSpeechQuietTimer.current = null;
    }
  };

  const isSpeechSpeaking = useCallback((): boolean => {
    if (typeof drivers.speech.isSpeaking === 'function') {
      try {
        if (drivers.speech.isSpeaking()) return true;
      } catch {
        // ignore
      }
    } else if (
      'speaking' in drivers.speech &&
      Boolean((drivers.speech as { speaking?: boolean }).speaking)
    ) {
      return true;
    }
    return false;
  }, [drivers.speech]);

  const isAskAnswerSpeaking = (): boolean => {
    if (!askAnswerSpeakingRef.current && !walkSpeechRef.current) return false;
    if (!isSpeechSpeaking()) {
      askAnswerSpeakingRef.current = false;
      walkSpeechRef.current = false;
      return false;
    }
    return true;
  };

  const markSpeechStart = (now = performance.now()): void => {
    lastSpeechStartRef.current = now;
  };

  const currentLang = useSyncExternalStore(subscribeLang, getLang, getLang);
  const [statusMessage, setStatusMessage] = useState(announced);
  const [isHelpActive, setIsHelpActive] = useState(false);
  const helpTextRef = useRef<string>('');

  const isHelpDisplayed =
    isHelpActive && statusMessage === helpTextRef.current && helpTextRef.current !== '';

  const statusCardRef = useRef<HTMLDivElement | null>(null);
  const statusOpenRef = useRef<HTMLButtonElement | null>(null);
  const [statusClipped, setStatusClipped] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetText, setSheetText] = useState('');

  useLayoutEffect(() => {
    const measure = (): void => {
      const card = statusCardRef.current;
      const p = card?.querySelector('.gt-explore__status');
      if (!card || !p) {
        setStatusClipped(false);
        return;
      }
      if (isHelpDisplayed) {
        setStatusClipped(card.scrollHeight > card.clientHeight + 1);
      } else {
        setStatusClipped(p.scrollHeight > p.clientHeight + 1);
      }
    };
    measure();
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', measure);
    }
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) measure();
      });
    }
    return () => {
      cancelled = true;
      if (typeof window !== 'undefined') {
        window.removeEventListener('resize', measure);
      }
    };
  }, [statusMessage, isHelpDisplayed]);

  useEffect(() => {
    if (isHelpActive && !isHelpDisplayed) {
      setIsHelpActive(false);
    }
  }, [isHelpActive, isHelpDisplayed]);

  const isRawScene = isRaw ?? (scene.kind === 'unknown' || announced.includes(t('raw.announce')));
  const walk = useMemo(() => templateWalk(scene, { raw: isRawScene }), [scene, isRawScene]);
  const isWalkRunning = walkPhase !== 'idle' && walkPhase !== 'done';
  const hunt = useMemo(() => (isHuntEnvOn() ? huntWalk(scene, { raw: isRawScene }) : null), [scene, isRawScene]);
  const huntRunningRef = useRef<boolean>(false);
  const activeWalk = walk ?? hunt;

  const deriveAnnouncement = useCallback((): string => {
    const mode = isRawScene ? 'raw' : verified ? 'shared' : 'ai';
    return exploreAnnouncement(
      scene,
      mode,
      undefined,
      verified ? { honestTitle: true } : undefined,
    );
  }, [scene, isRawScene, verified]);

  const prevLangRef = useRef<Lang>(currentLang);
  useEffect(() => {
    if (prevLangRef.current !== currentLang) {
      prevLangRef.current = currentLang;
      const updated = deriveAnnouncement();
      setStatusMessage(updated);
      lastSpokenRef.current = updated;
    }
  }, [currentLang, deriveAnnouncement]);

  // Sync statusMessage and lastSpokenRef with announced prop updates
  // without re-speaking (R5-01).
  useEffect(() => {
    setStatusMessage(announced);
    lastSpokenRef.current = announced;
  }, [announced]);
  const [isBusy, setIsBusy] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ w: 300, h: 300 });
  const a11yEngine = useRef<EngineState>(initialState());
  const [showTextFallback, setShowTextFallback] = useState(!drivers.speech.canListen);
  const [questionText, setQuestionText] = useState('');
  const [debugText, setDebugText] = useState(() => t('explore.debugWaiting'));
  const [offeredTarget, setOfferedTarget] = useState<GuideTarget | null>(null);
  const [isGuiding, setIsGuiding] = useState(false);
  const guideController = useRef<GuideController | null>(null);
  const initialAliveRef = useRef<boolean>(shouldPlayAlive(scene));
  const [isAlive, setIsAlive] = useState(initialAliveRef.current);
  const prevSceneRef = useRef<DiagramScene>(scene);
  const [pulse, setPulse] = useState<{ kind: PulseKind; x: number; y: number } | null>(null);
  const pulseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Announce missing vibration warning once on entry if fallback is active
  useEffect(() => {
    if (!drivers.haptics.supported) {
      drivers.speech.speak(
        t('explore.noVibration'),
        LANG_BCP47[getLang()] ?? 'en-IN',
        { queue: true },
      );
      markSpeechStart();
    }
  }, []);

  // Connect visual pulse callback to fallback haptic driver if active
  useEffect(() => {
    const haptics = drivers.haptics;
    if ('onPulse' in haptics) {
      (haptics as FallbackHapticDriver).onPulse = (kind: PulseKind) => {
        const cursor = pendingCursor.current ?? {
          x: viewportRef.current.canvasWidth / 2,
          y: viewportRef.current.canvasHeight / 2,
        };
        setPulse({ kind, x: cursor.x, y: cursor.y });
        if (pulseTimer.current !== null) {
          clearTimeout(pulseTimer.current);
        }
        pulseTimer.current = setTimeout(() => {
          setPulse(null);
          pulseTimer.current = null;
        }, 120);
      };
    }
    return () => {
      if ('onPulse' in haptics) {
        (haptics as FallbackHapticDriver).onPulse = undefined;
      }
      if (pulseTimer.current !== null) {
        clearTimeout(pulseTimer.current);
        pulseTimer.current = null;
      }
    };
  }, [drivers.haptics]);

  if (typeof window === 'undefined' && initialAliveRef.current) {
    markAlivePlayed(scene);
  }

  useEffect(() => {
    if (initialAliveRef.current) {
      markAlivePlayed(scene);
    }
  }, [scene]);

  useEffect(() => {
    guideController.current?.setDeps({ lang: LANG_BCP47[currentLang] ?? 'en-IN' });
  }, [currentLang]);

  useEffect(() => {
    if (prevSceneRef.current !== scene) {
      prevSceneRef.current = scene;
      if (guideController.current?.isGuiding()) {
        guideController.current.stop('user');
      }
      setOfferedTarget(null);
      drivers.audio.setTone(null);
      playingScanToneRef.current = false;
      engineState.current = initialState();
      heartbeatState.current = initialHeartbeatState();
      clearHighlight();
      clearWalkInterval();
      walkRef.current = initialWalkState();
      walkSpeechRef.current = false;
      walkPhaseRef.current = 'idle';
      setWalkPhase('idle');
      scheduleDraw(viewportRef.current, null);
      if (shouldPlayAlive(scene)) {
        markAlivePlayed(scene);
        setIsAlive(true);
      }
    }
  }, [scene]);

  useEffect(() => {
    const stopAudio = (): void => {
      drivers.audio.setTone(null);
      playingScanToneRef.current = false;
    };
    const onVisibilityChange = (): void => {
      if (typeof document !== 'undefined' && document.hidden) {
        stopAudio();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', stopAudio);
    }
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }
    return () => {
      stopAudio();
      if (typeof window !== 'undefined') {
        window.removeEventListener('blur', stopAudio);
      }
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
    };
  }, [drivers.audio]);

  const handleAliveDone = useCallback((): void => {
    setIsAlive(false);
  }, []);

  const handleCorrectClick = (): void => {
    markReturningFromCorrect();
    onCorrect?.();
  };
  const rawNoticeTranslation = t('lab.raw.notice');
  const rawNoticeText =
    rawNoticeTranslation !== 'lab.raw.notice'
      ? rawNoticeTranslation
      : t('raw.announce');

  const clearLongPressTimer = (): void => {
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  /** Re-arm the two-finger long-press timer (GT-09). */
  const armTwoFingerLongPressTimer = (now: number): void => {
    clearLongPressTimer();
    if (activePointers.current.size !== 2) return;
    for (const pointer of activePointers.current.values()) {
      pointer.start = { x: pointer.current.x, y: pointer.current.y, t: now };
    }
    longPressTimer.current = setTimeout(() => {
      if (activePointers.current.size === 2) {
        const entries = Array.from(activePointers.current.values());
        const p1 = entries[0];
        const p2 = entries[1];
        if (p1 && p2 && checkTwoFingerLongPress(p1, p2, performance.now())) {
          void handleVoiceAsk();
        }
      }
    }, TWO_FINGER_LONG_PRESS_MS);
  };

  /** Controls are disabled while busy; focus only works once React re-enables them. */
  const focusAfterRender = (ref: { current: HTMLElement | null }): void => {
    setTimeout(() => ref.current?.focus(), 0);
  };
  const focusStatusOpenOrCanvas = (): void => {
    setTimeout(() => {
      const btn = statusOpenRef.current;
      if (btn && btn.isConnected) {
        btn.focus();
      } else {
        canvasRef.current?.focus();
      }
    }, 0);
  };
  // The typing box is disabled while busy, and a disabled input cannot take focus. The timeout
  // can fire before React commits isBusy = false, so focus is also retried after each render.
  const pendingInputFocusRef = useRef(false);
  useEffect(() => {
    const el = textInputRef.current;
    if (pendingInputFocusRef.current && el && !el.disabled) {
      pendingInputFocusRef.current = false;
      el.focus();
    }
  });
  /**
   * Opens the typing box after a failed voice ask and remembers to move focus to it (GH-01,
   * Requirement 53.5): an error line that says "type your question in the box" must not leave
   * focus on the Ask button.
   */
  const openTextFallback = (): void => {
    focusInputAfterAskRef.current = true;
    pendingInputFocusRef.current = true;
    setShowTextFallback(true);
  };

  const handleCloseTextBox = (): void => {
    setShowTextFallback(false);
    focusAfterRender(askButtonRef);
  };

  const sendProximityLift = (now = performance.now()): void => {
    const { state } = proximityStep(proximityState.current, { kind: 'lift', t: now });
    proximityState.current = state;
  };

  const startGuide = (target: ResolvedTarget): void => {
    keepAliveTimer.current?.stop();
    sendProximityLift();
    drivers.haptics.stop();
    drivers.audio.setTone(null);
    playingScanToneRef.current = false;
    engineState.current = initialState();
    prevTargetRef.current = { kind: 'none' };
    stickyHoldRef.current = resetStickyHoldOnLift();
    heartbeatState.current = initialHeartbeatState();
    clearHighlight();
    guideController.current?.start(target);
    setIsGuiding(true);
    scheduleDraw(viewportRef.current, pendingCursor.current);
  };

  const handleStartGuideFromOffer = (): void => {
    if (!offeredTarget) return;
    const resolved = resolveTarget(sceneRef.current, offeredTarget);
    if (resolved && guideController.current) {
      setOfferedTarget(null);
      drivers.audio.unlock();
      startGuide(resolved);
      const msg = t('guide.start').replace('{label}', resolved.label);
      setStatusMessage(msg);
      lastSpokenRef.current = msg;
    }
  };

  const teardownForLeave = (): void => {
    leaving.current = true;
    try {
      drivers.speech.cancelListen?.();
    } catch {
      // ignore
    }
    askActive.current = false;
    askManager.current.abort();
    drivers.audio.setTone(null);
    playingScanToneRef.current = false;
    drivers.audio.playEarcon?.('back');
    markSpeechStart();
    clearLongPressTimer();
    activePointers.current.clear();
    primaryPointerId.current = null;
    pageEdgeState.current = initialPageEdgeState();
    whereAmIDwellState.current = resetWhereAmIDwellOnLift();
    speechPacingState.current = initialSpeechPacingState(speechDetailSettingRef.current);
    lineDwellRef.current = { lineId: null, enterTime: 0, anchor: null, spoken: false };
    prevTargetRef.current = { kind: 'none' };
    stickyHoldRef.current = resetStickyHoldOnLift();
    heartbeatState.current = initialHeartbeatState();
    clearHighlight();
    walkRef.current = initialWalkState();
    walkSpeechRef.current = false;
    walkPhaseRef.current = 'idle';
    setWalkPhase('idle');
  };

  const handleExit = (): void => {
    clearLiftSpeechQuietTimer();
    keepAliveTimer.current?.stop();
    sendProximityLift();
    if (guideController.current?.isGuiding()) {
      guideController.current.stop('back');
      return;
    }
    if (leaving.current) return;
    teardownForLeave();
    leaveExploreEntry();
    onBack();
  };

  const handleHome = (): void => {
    if (!onHome) return;
    if (leaving.current) return;
    if (confirmHome && !confirmHome()) return;
    clearLiftSpeechQuietTimer();
    keepAliveTimer.current?.stop();
    sendProximityLift();
    if (guideController.current?.isGuiding()) {
      guideController.current.setDeps({
        drivers: {
          ...drivers,
          speech: {
            ...drivers.speech,
            speak: () => undefined,
          },
        },
        onStopped: () => {
          setIsGuiding(false);
        },
      });
      guideController.current.stop('user');
    }
    teardownForLeave();
    onHome();
  };

  const speakWalkKey = (
    key: 'walk.stopped' | 'walk.none' | 'walk.notRunning',
    now = performance.now(),
  ): void => {
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    const text = t(key);
    walkSpeechRef.current = true;
    drivers.speech.speak(text, lang);
    markSpeechStart(now);
    lastSpokenRef.current = text;
    setStatusMessage(text);
  };

  const runWalkEffects = (effects: readonly WalkEffect[], now = performance.now()): void => {
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    const lines: string[] = [];
    for (const eff of effects) {
      if (eff.kind === 'speak') {
        const text = walkLineText(eff.line);
        if (text) lines.push(text);
      } else if (eff.kind === 'guideTo' && isGuideActive()) {
        const resolved = resolveWalkAnchor(sceneRef.current, eff.anchor);
        if (resolved) startGuide(resolved);
      }
    }
    if (lines.length > 0) {
      const text = joinAnnouncements(lines);
      walkSpeechRef.current = true;
      drivers.speech.speak(text, lang);
      markSpeechStart(now);
      lastSpokenRef.current = text;
      setStatusMessage(text);
    }
  };

  const handleStartHunt = (now = performance.now()): void => {
    if (hunt === null) return;
    clearWalkInterval();
    walkRef.current = initialWalkState();
    walkSpeechRef.current = false;
    huntRunningRef.current = true;
    const { state, effects } = startWalk(sceneRef.current, hunt, now);
    walkRef.current = state;
    syncWalkPhase(state.phase);
    runWalkEffects(effects, now);
    if (state.phase !== 'idle' && state.phase !== 'done') {
      startWalkInterval();
    }
  };

  const handleStartWalk = (now = performance.now()): void => {
    huntRunningRef.current = false;
    if (!walk) {
      speakWalkKey('walk.none', now);
      return;
    }
    clearWalkInterval();
    const { state, effects } = startWalk(sceneRef.current, walk, now);
    walkRef.current = state;
    syncWalkPhase(state.phase);
    runWalkEffects(effects, now);
    if (state.phase !== 'idle' && state.phase !== 'done') {
      startWalkInterval();
    }
  };

  const handleWalkNext = (now = performance.now()): void => {
    if (activeWalk === null) {
      speakWalkKey('walk.none', now);
      return;
    }
    const wasRunning = walkRef.current.phase !== 'idle' && walkRef.current.phase !== 'done';
    if (!wasRunning) {
      speakWalkKey('walk.notRunning', now);
      return;
    }
    const tickRes = walkStep(walkRef.current, { kind: 'tick', t: now });
    walkRef.current = tickRes.state;
    syncWalkPhase(tickRes.state.phase);
    if (tickRes.state.phase === 'idle' || tickRes.state.phase === 'done') {
      clearWalkInterval();
      speakWalkKey('walk.stopped', now);
      return;
    }
    const { state, effects } = walkStep(walkRef.current, { kind: 'next', t: now });
    walkRef.current = state;
    syncWalkPhase(state.phase);
    runWalkEffects(effects, now);
    if (state.phase === 'idle' || state.phase === 'done') {
      clearWalkInterval();
    }
  };

  const handleWalkRepeat = (now = performance.now()): void => {
    if (activeWalk === null) {
      speakWalkKey('walk.none', now);
      return;
    }
    const wasRunning = walkRef.current.phase !== 'idle' && walkRef.current.phase !== 'done';
    if (!wasRunning) {
      speakWalkKey('walk.notRunning', now);
      return;
    }
    const tickRes = walkStep(walkRef.current, { kind: 'tick', t: now });
    walkRef.current = tickRes.state;
    syncWalkPhase(tickRes.state.phase);
    if (tickRes.state.phase === 'idle' || tickRes.state.phase === 'done') {
      clearWalkInterval();
      speakWalkKey('walk.stopped', now);
      return;
    }
    const { state, effects } = walkStep(walkRef.current, { kind: 'repeat', t: now });
    walkRef.current = state;
    syncWalkPhase(state.phase);
    runWalkEffects(effects, now);
    if (state.phase === 'idle' || state.phase === 'done') {
      clearWalkInterval();
    }
  };

  const handleWalkClick = (): void => {
    if (isBusy || leaving.current || !walk) return;
    drivers.audio.unlock();
    const now = performance.now();
    const wasRunning = walkRef.current.phase !== 'idle' && walkRef.current.phase !== 'done';
    if (wasRunning) {
      const tickRes = walkStep(walkRef.current, { kind: 'tick', t: now });
      walkRef.current = tickRes.state;
      syncWalkPhase(tickRes.state.phase);
      if (tickRes.state.phase === 'idle' || tickRes.state.phase === 'done') {
        clearWalkInterval();
        speakWalkKey('walk.stopped', now);
        return;
      }
      handleWalkNext(now);
    } else {
      handleStartWalk(now);
    }
  };

  const walkTap = useTouchTap(handleWalkClick);

  const handleHuntClick = (): void => {
    if (isBusy || leaving.current || hunt === null) return;
    drivers.audio.unlock();
    handleStartHunt(performance.now());
  };
  const huntTap = useTouchTap(handleHuntClick);

  const stepWalkTouch = (
    target: Target,
    finger: ScreenPoint,
    view: Viewport,
    now: number,
    held = false,
  ): string[] => {
    if (activeWalk === null || walkRef.current.phase === 'idle') {
      walkTouchSpokenRef.current = false;
      return [];
    }
    const touchRes = walkStep(walkRef.current, {
      kind: 'touch',
      t: now,
      target,
      finger,
      view,
      held,
    });
    walkRef.current = touchRes.state;
    syncWalkPhase(touchRes.state.phase);
    if (touchRes.state.phase === 'done' || touchRes.state.phase === 'idle') {
      clearWalkInterval();
    }
    const lines: string[] = [];
    for (const eff of touchRes.effects) {
      if (eff.kind === 'speak') {
        const text = walkLineText(eff.line);
        if (text) lines.push(text);
      } else if (eff.kind === 'guideTo' && isGuideActive()) {
        const resolved = resolveWalkAnchor(sceneRef.current, eff.anchor);
        if (resolved) startGuide(resolved);
      }
    }
    walkTouchSpokenRef.current = lines.length > 0;
    return lines;
  };

  /** T123: run an Explore command (Guide, stop, walk, help, ...) from a voice or typed phrase. True when handled locally. */
  const runLocalCommand = (transcript: string, lang: string): boolean => {
    const isGuide = isGuideActive();
    const isWalk = activeWalk !== null && walkRef.current.phase !== 'idle' && walkRef.current.phase !== 'done';
    // Check if recognized phrase is an Explore voice command
    const cmd = parseExploreCommand(transcript, { isGuideActive: isGuide, isWalkActive: isWalk });
    if (cmd.type === 'walk_start') {
      if (walk !== null) {
        handleStartWalk(performance.now());
      } else {
        speakWalkKey('walk.none');
      }
      return true;
    }
    if (cmd.type === 'walk_next') {
      if (activeWalk === null) {
        speakWalkKey('walk.none');
      } else if (!isWalk) {
        speakWalkKey('walk.notRunning');
      } else {
        handleWalkNext(performance.now());
      }
      return true;
    }
    if (cmd.type !== 'unknown') {
      const currentNorm = pendingCursor.current
        ? toNorm(pendingCursor.current, viewportRef.current)
        : null;
      const currentRate = drivers.speech.getRate ? drivers.speech.getRate() : 'normal';
      const result = executeExploreCommand(cmd, {
        scene,
        view: viewportRef.current,
        cursorNorm: currentNorm,
        lastSpoken: lastSpokenRef.current,
        currentCornerIndex: cornerIndexRef.current,
        currentRate,
        isGuiding: guideController.current?.isGuiding(),
        isGuideActive: isGuide,
        isWalkActive: isWalk,
      });

      if (result.walkRepeat) {
        handleWalkRepeat(performance.now());
        return true;
      }

      if (result.stopWalk) {
        clearWalkInterval();
        walkRef.current = initialWalkState();
        walkSpeechRef.current = false;
        syncWalkPhase('idle');
      }

      if (result.stopGuide) {
        guideController.current?.stop('voice');
      } else if (result.guideTarget) {
        startGuide(result.guideTarget);
      }

      if (result.nextCornerIndex !== undefined) {
        cornerIndexRef.current = result.nextCornerIndex;
      }
      if (result.nextCursor) {
        pendingCursor.current = result.nextCursor;
        scheduleDraw(viewportRef.current, result.nextCursor);
      }
      if (result.nextRate) {
        drivers.speech.setRate?.(result.nextRate);
      }
      if (result.earcon) {
        try {
          drivers.audio.playEarcon?.(result.earcon);
          markSpeechStart();
        } catch {
          // ignore
        }
      }

      setStatusMessage(result.speech);
      if (!result.stopGuide && !result.guideTarget) {
        try {
          drivers.speech.speak(result.speech, lang);
          markSpeechStart();
        } catch {
          // ignore
        }
      }
      lastSpokenRef.current = result.speech;
      return true;
    }
    return false;
  };

  const handleVoiceAsk = async (): Promise<void> => {
    // GT-01: Re-entry guard for handleVoiceAsk
    if (busyRef.current || askManager.current.isBusy()) return;
    busyRef.current = true;
    clearLongPressTimer();
    keepAliveTimer.current?.stop();
    setIsBusy(true);

    // GT-02: Stop tone and haptics and mark askActive while voice listening is open
    askActive.current = true;
    sendProximityLift();
    prevTargetRef.current = { kind: 'none' };
    stickyHoldRef.current = resetStickyHoldOnLift();
    try {
      drivers.audio.setTone(null);
      playingScanToneRef.current = false;
      engineState.current = initialState();
      heartbeatState.current = initialHeartbeatState();
      drivers.haptics.stop();
    } catch {
      // ignore
    }

    const lang = LANG_BCP47[getLang()] ?? 'en-IN';

    try {
      if (!drivers.speech.canListen || typeof drivers.speech.listen !== 'function') {
        const msg = t('ask.errorUnsupported');
        setStatusMessage(msg);
        try {
          drivers.speech.speak(msg, lang);
          markSpeechStart();
        } catch {
          // ignore
        }
        lastSpokenRef.current = msg;
        openTextFallback();
        return;
      }

      // Stop TTS and play listening earcon / beep
      try {
        drivers.speech.stopSpeaking?.();
        if (drivers.audio.playEarcon) {
          drivers.audio.playEarcon('listening');
        } else {
          drivers.audio.beep(LISTENING_BEEP_HZ, LISTENING_BEEP_MS);
        }
        markSpeechStart();
      } catch {
        // audio cues are best-effort
      }
      setStatusMessage(t('ask.listening'));
      setIsListening(true);

      askManager.current.setActiveSpeech(drivers.speech);

      let transcript = '';
      try {
        transcript = await drivers.speech.listen(lang);
      } catch (err: unknown) {
        if (leaving.current) return;
        try {
          drivers.audio.playEarcon?.('error');
          markSpeechStart();
        } catch {
          // ignore
        }
        const msg = askErrorMessage(err);
        setStatusMessage(msg);
        try {
          drivers.speech.speak(msg, lang);
          markSpeechStart();
        } catch {
          // ignore
        }
        lastSpokenRef.current = msg;
        openTextFallback();
        return;
      } finally {
        setIsListening(false);
        askActive.current = false;
        askManager.current.setActiveSpeech(null);
      }

      if (leaving.current) return;

      const isGuide = isGuideActive();
      if (runLocalCommand(transcript, lang)) return;

      // If not a local command, submit to Ask backend
      setStatusMessage(t('ask.thinking'));
      try {
        drivers.speech.speak(t('ask.thinking'), lang);
        markSpeechStart();
      } catch {
        // ignore
      }

      const outcome = await askManager.current.submitTextAsk(transcript, {
        audio: drivers.audio,
        speech: drivers.speech,
        scene,
        lang,
        formatAnswer: (ans: string, target?: GuideTarget) => {
          askAnswerSpeakingRef.current = true;
          if (target && isGuide) {
            return `${ans} ${t('ask.guideOffer')}`;
          }
          return ans;
        },
        say: (text: string) => {
          setStatusMessage(text);
          try {
            drivers.speech.speak(text, lang);
            markSpeechStart();
          } catch {
            // ignore
          }
          lastSpokenRef.current = text;
        },
        onStatusChange: (status: string) => {
          setStatusMessage(status);
        },
        onFallbackNeeded: () => {
          openTextFallback();
        },
      });

      if (leaving.current) return;
      if (outcome.kind === 'success') {
        askAnswerSpeakingRef.current = true;
        if (outcome.target && isGuide) {
          setOfferedTarget(outcome.target);
        }
      } else if (outcome.kind === 'failed') {
        openTextFallback();
      }
    } catch (err: unknown) {
      if (leaving.current) return;
      try {
        drivers.audio.playEarcon?.('error');
        markSpeechStart();
      } catch {
        // ignore
      }
      const msg = askErrorMessage(err);
      setStatusMessage(msg);
      try {
        drivers.speech.speak(msg, lang);
        markSpeechStart();
      } catch {
        // ignore
      }
      lastSpokenRef.current = msg;
      openTextFallback();
    } finally {
      askActive.current = false;
      askManager.current.setActiveSpeech(null);
      busyRef.current = false;
      if (!leaving.current) {
        setIsBusy(false);
        const toInput = focusInputAfterAskRef.current;
        focusInputAfterAskRef.current = false;
        if (toInput) {
          // Prefer the typing box; fall back to the Ask button if it did not mount.
          setTimeout(() => (textInputRef.current ?? askButtonRef.current)?.focus(), 0);
        } else {
          focusAfterRender(askButtonRef);
        }
      }
    }
  };

  const handleTextSubmit = async (): Promise<void> => {
    // GT-01: Re-entry guard
    if (busyRef.current || askManager.current.isBusy()) return;
    if (!questionText.trim()) {
      const msg = t('ask.errorEmpty');
      setStatusMessage(msg);
      try {
        drivers.speech.speak(msg, LANG_BCP47[getLang()]);
        markSpeechStart();
      } catch {
        // ignore
      }
      lastSpokenRef.current = msg;
      return;
    }
    // T123: a typed command ("guide me to A", "stop", "help") runs locally, as the same phrase does by voice.
    if (runLocalCommand(questionText, LANG_BCP47[getLang()] ?? 'en-IN')) {
      setQuestionText('');
      setShowTextFallback(false);
      focusAfterRender(askButtonRef);
      return;
    }
    setIsBusy(true);
    prevTargetRef.current = { kind: 'none' };
    stickyHoldRef.current = resetStickyHoldOnLift();
    const q = questionText;
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    let outcome: AskOutcome | null = null;
    try {
      outcome = await askManager.current.submitTextAsk(q, {
        audio: drivers.audio,
        speech: drivers.speech,
        scene,
        lang,
        formatAnswer: (ans: string, target?: GuideTarget) => {
          askAnswerSpeakingRef.current = true;
          if (target && isGuideActive()) {
            return `${ans} ${t('ask.guideOffer')}`;
          }
          return ans;
        },
        say: (text: string) => {
          setStatusMessage(text);
          try {
            drivers.speech.speak(text, lang);
            markSpeechStart();
          } catch {
            // ignore
          }
          lastSpokenRef.current = text;
        },
        onStatusChange: (status: string) => {
          setStatusMessage(status);
        },
        onFallbackNeeded: () => {
          setShowTextFallback(true);
        },
      });
    } catch (err: unknown) {
      if (leaving.current) return;
      try {
        drivers.audio.playEarcon?.('error');
        markSpeechStart();
      } catch {
        // ignore
      }
      const msg = askErrorMessage(err);
      setStatusMessage(msg);
      try {
        drivers.speech.speak(msg, lang);
        markSpeechStart();
      } catch {
        // ignore
      }
      lastSpokenRef.current = msg;
      outcome = { kind: 'failed', message: msg, error: err };
    } finally {
      if (!leaving.current) {
        setIsBusy(false);
        if (outcome?.kind === 'success') {
          askAnswerSpeakingRef.current = true;
          if (outcome.target && isGuideActive()) {
            setOfferedTarget(outcome.target);
          }
          setQuestionText('');
          setShowTextFallback(false);
          focusAfterRender(askButtonRef);
        } else {
          // Keep the typed question so it can be retried; return focus to the input.
          pendingInputFocusRef.current = true;
          focusAfterRender(textInputRef.current ? textInputRef : askButtonRef);
        }
      }
    }
  };

  const renderStaticScene = (view: Viewport, dpr: number): void => {
    const scene = sceneRef.current;
    const { canvasWidth: w, canvasHeight: h } = view;
    if (typeof document === 'undefined') return;
    let offscreen = offscreenCanvasRef.current;
    if (!offscreen) {
      offscreen = document.createElement('canvas');
      offscreenCanvasRef.current = offscreen;
    }
    offscreen.width = Math.round(w * dpr);
    offscreen.height = Math.round(h * dpr);
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = '#0b0e0c';
    ctx.fillRect(0, 0, w, h);

    // Faint green dashed ring (CENTRE_RADIUS_PX) + 2px centre dot for sighted observers
    const cx = w / 2;
    const cy = h / 2;
    ctx.strokeStyle = 'rgba(57, 255, 136, 0.28)';
    ctx.lineWidth = 1;
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, CENTRE_RADIUS_PX, 0, Math.PI * 2);
    ctx.stroke();
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(57, 255, 136, 0.28)';
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing green lines (#39ff88, lineWidth 4, shadowBlur 12)
    ctx.strokeStyle = '#39ff88';
    ctx.lineWidth = 4;
    ctx.shadowColor = '#39ff88';
    ctx.shadowBlur = 12;

    // Coordinate axes if present
    if (scene.axes?.x_axis_y != null) {
      const p1 = toScreen({ x: 0, y: scene.axes.x_axis_y }, view);
      const p2 = toScreen({ x: 1, y: scene.axes.x_axis_y }, view);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    if (scene.axes?.y_axis_x != null) {
      const p1 = toScreen({ x: scene.axes.y_axis_x, y: 0 }, view);
      const p2 = toScreen({ x: scene.axes.y_axis_x, y: 1 }, view);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }

    // Segments
    const pointMap = new Map<string, { x: number; y: number }>();
    if (scene.points) {
      for (const p of scene.points) {
        pointMap.set(p.id, p);
      }
    }
    if (scene.segments) {
      for (const s of scene.segments) {
        const a = pointMap.get(s.a);
        const b = pointMap.get(s.b);
        if (a && b) {
          const sa = toScreen(a, view);
          const sb = toScreen(b, view);
          ctx.beginPath();
          ctx.moveTo(sa.x, sa.y);
          ctx.lineTo(sb.x, sb.y);
          ctx.stroke();
        }
      }
    }

    // Polylines
    if (scene.polylines) {
      for (const poly of scene.polylines) {
        if (poly.points && poly.points.length > 1) {
          const first = poly.points[0];
          if (first) {
            ctx.beginPath();
            const start = toScreen({ x: Number(first[0]), y: Number(first[1]) }, view);
            ctx.moveTo(start.x, start.y);
            for (let i = 1; i < poly.points.length; i++) {
              const pt = poly.points[i];
              if (pt) {
                const sp = toScreen({ x: Number(pt[0]), y: Number(pt[1]) }, view);
                ctx.lineTo(sp.x, sp.y);
              }
            }
            ctx.stroke();
          }
        }
      }
    }

    // Bars
    if (scene.bars) {
      for (const b of scene.bars) {
        const topLeft = toScreen({ x: Math.min(b.x0, b.x1), y: Math.min(b.y_top, b.y_base) }, view);
        const bottomRight = toScreen({ x: Math.max(b.x0, b.x1), y: Math.max(b.y_top, b.y_base) }, view);
        const bw = bottomRight.x - topLeft.x;
        const bh = bottomRight.y - topLeft.y;
        ctx.strokeRect(topLeft.x, topLeft.y, bw, bh);
      }
    }

    // Visible labels on bar charts, polylines, and function_graph axes
    const clampLabelX = (x: number): number => Math.max(4, Math.min(w - 4, x));
    const clampLabelY = (y: number): number => Math.max(14, Math.min(h - 4, y));

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e8ffe8';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';

    if (scene.bars) {
      for (const b of scene.bars) {
        const baseLeft = toScreen({ x: b.x0, y: b.y_base }, view);
        const baseRight = toScreen({ x: b.x1, y: b.y_base }, view);
        const topPos = toScreen({ x: b.x0, y: b.y_top }, view);
        const cxBar = (baseLeft.x + baseRight.x) / 2;
        if (b.label) {
          ctx.fillText(b.label, clampLabelX(cxBar), clampLabelY(baseLeft.y + 18));
        }
        ctx.fillText(String(b.value), clampLabelX(cxBar), clampLabelY(topPos.y - 8));
      }
    }

    if (scene.polylines) {
      for (const poly of scene.polylines) {
        if (poly.label && poly.points && poly.points.length > 0) {
          const last = poly.points[poly.points.length - 1];
          if (last) {
            const sp = toScreen({ x: Number(last[0]), y: Number(last[1]) }, view);
            ctx.fillText(poly.label, clampLabelX(sp.x), clampLabelY(sp.y - 8));
          }
        }
      }
    }

    if (scene.kind === 'function_graph' && scene.axes) {
      if (scene.axes.x_axis_y != null) {
        const rightEnd = toScreen({ x: 1, y: scene.axes.x_axis_y }, view);
        ctx.fillText('x', clampLabelX(rightEnd.x - 8), clampLabelY(rightEnd.y - 8));
      }
      if (scene.axes.y_axis_x != null) {
        const topEnd = toScreen({ x: scene.axes.y_axis_x, y: 0 }, view);
        ctx.fillText('y', clampLabelX(topEnd.x + 10), clampLabelY(topEnd.y + 14));
      }
    }

    ctx.textAlign = 'start';

    // Vertex dots and labels
    ctx.shadowBlur = 0;
    ctx.font = '16px system-ui, sans-serif';
    if (scene.points) {
      for (const p of scene.points) {
        const sp = toScreen(p, view);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#e8ffe8';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 6, 0, Math.PI * 2);
        ctx.fill();
        if (p.label) {
          ctx.fillText(p.label, sp.x + 10, sp.y - 10);
        }
      }
    }
  };

  const draw = (view: Viewport, cursor: ScreenPoint | null): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    updateHighlightCanvasAttr(highlightRef.current);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { canvasWidth: w, canvasHeight: h } = view;
    ctx.clearRect(0, 0, w, h);

    const offscreen = offscreenCanvasRef.current;
    if (offscreen) {
      ctx.drawImage(offscreen, 0, 0, w, h);
    }

    // "Show me" highlight (Requirement 49, task 81)
    const hl = highlightRef.current;
    if (hl.kind !== 'none' && hl.id !== null) {
      renderHighlightElement(ctx, view, sceneRef.current, hl);
    }

    // Cursor indicator for sighted observers
    if (cursor !== null) {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cursor.x, cursor.y, 5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cursor.x, cursor.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Guide target indicator for sighted observers
    const guideTarget = guideController.current?.getTarget();
    const isGuidingNow = Boolean(guideController.current?.isGuiding() || isGuiding);
    if (isGuidingNow && guideTarget) {
      const sp = toScreen(guideTarget, view);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const scheduleDraw = (view: Viewport, cursor: ScreenPoint | null): void => {
    pendingCursor.current = cursor;
    if (rafId.current === null && typeof requestAnimationFrame !== 'undefined') {
      rafId.current = requestAnimationFrame(() => {
        rafId.current = null;
        draw(viewportRef.current ?? view, pendingCursor.current);
      });
    } else if (typeof requestAnimationFrame === 'undefined') {
      draw(view, cursor);
    }
  };

  const updateRect = (): DOMRect | null => {
    return canvasRectCache.current.update(canvasRef.current);
  };

  const updateDimensions = (): void => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // The rect cache is refreshed every time (pointer coordinates need the current origin),
    // but the bitmap is only touched when the CONTAINER's CSS size changed (Requirement 25.3).
    const rect = updateRect();
    if (!rect) return;
    const container = canvas.parentElement;
    // The CSS size comes from the container, never from the canvas itself (25.2). The canvas
    // rect is only a fallback for environments that do not lay out (jsdom); the canvas is
    // absolutely positioned inset 0, so there it equals the container anyway.
    const measured =
      container && container.clientWidth > 0 && container.clientHeight > 0
        ? { width: container.clientWidth, height: container.clientHeight }
        : { width: rect.width, height: rect.height };
    const rawDpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1;
    const { box, changed } = reconcileCanvasBox(canvasBoxRef.current, measured, rawDpr, 2);
    canvasBoxRef.current = box;
    if (!changed) return;

    canvas.width = box.bitmapWidth;
    canvas.height = box.bitmapHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(box.dpr, 0, 0, box.dpr, 0, 0);
    }

    const view = makeInsetViewport(box.cssWidth, box.cssHeight);
    viewportRef.current = view;
    setCanvasSize((prev) =>
      prev.w === box.cssWidth && prev.h === box.cssHeight
        ? prev
        : { w: box.cssWidth, h: box.cssHeight },
    );
    renderStaticScene(view, box.dpr);
    draw(view, pendingCursor.current);
  };

  useEffect(() => {
    pushExploreEntry();

    const gc = new GuideController({
      drivers,
      lang: LANG_BCP47[getLang()] ?? 'en-IN',
      onArrived: (target) => {
        setIsGuiding(false);
        const resolvedLabel = speakableName(target.label, target.label) ?? t('vertex.unnamed');
        const msg = t('guide.arrived').replace('{label}', resolvedLabel);
        setStatusMessage(msg);
        lastSpokenRef.current = msg;
        markSpeechStart();
      },
      onStopped: (_reason) => {
        setIsGuiding(false);
        const msg = t('guide.stopped');
        setStatusMessage(msg);
        lastSpokenRef.current = msg;
        markSpeechStart();
      },
      onStateChange: (st) => {
        setIsGuiding(st.phase === 'guiding');
      },
    });
    guideController.current = gc;

    const unbindBack = subscribeBack(() => {
      keepAliveTimer.current?.stop();
      sendProximityLift();
      if (guideController.current?.isGuiding()) {
        guideController.current.stop('back');
        pushExploreEntry();
        return;
      }
      if (leaving.current) return;
      leaving.current = true;
      try {
        drivers.speech.cancelListen?.();
      } catch {
        // ignore
      }
      askActive.current = false;
      askManager.current.abort();
      drivers.audio.playEarcon?.('back');
      markSpeechStart();
      clearLongPressTimer();
      activePointers.current.clear();
      primaryPointerId.current = null;
      prevTargetRef.current = { kind: 'none' };
      stickyHoldRef.current = resetStickyHoldOnLift();
      heartbeatState.current = initialHeartbeatState();
      clearHighlight();
      clearWalkInterval();
      walkRef.current = initialWalkState();
      walkSpeechRef.current = false;
      walkPhaseRef.current = 'idle';
      setWalkPhase('idle');
      onBackRef.current();
    });

    // GT-04: Clear active pointers, primary pointer, and engine tone on visibilitychange hidden or window blur
    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        keepAliveTimer.current?.stop();
        sendProximityLift();
        if (guideController.current?.isGuiding()) {
          guideController.current.stop('user');
        }
        drivers.haptics.stop();
        drivers.audio.setTone(null);
        drivers.audio.setGuideTone?.(null);
        clearLongPressTimer();
        activePointers.current.clear();
        primaryPointerId.current = null;
        pageEdgeState.current = initialPageEdgeState();
        whereAmIDwellState.current = resetWhereAmIDwellOnLift();
        speechPacingState.current = resetBarRest(speechPacingState.current);
        lineDwellRef.current = { lineId: null, enterTime: 0, anchor: null, spoken: false };
        prevTargetRef.current = { kind: 'none' };
        stickyHoldRef.current = resetStickyHoldOnLift();
        heartbeatState.current = initialHeartbeatState();
        clearHighlight();
        const { state, effects } = step(engineState.current, { kind: 'lift', t: performance.now() });
        engineState.current = state;
        runEffects(effects, drivers);
        scheduleDraw(viewportRef.current, null);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleWindowBlur = (): void => {
      keepAliveTimer.current?.stop();
      sendProximityLift();
      if (guideController.current?.isGuiding()) {
        guideController.current.stop('user');
      }
      drivers.haptics.stop();
      drivers.audio.setTone(null);
      drivers.audio.setGuideTone?.(null);
      clearLongPressTimer();
      activePointers.current.clear();
      primaryPointerId.current = null;
      pageEdgeState.current = initialPageEdgeState();
      whereAmIDwellState.current = resetWhereAmIDwellOnLift();
      lineDwellRef.current = { lineId: null, enterTime: 0, anchor: null, spoken: false };
      prevTargetRef.current = { kind: 'none' };
      stickyHoldRef.current = resetStickyHoldOnLift();
      heartbeatState.current = initialHeartbeatState();
      clearHighlight();
      const { state, effects } = step(engineState.current, { kind: 'lift', t: performance.now() });
      engineState.current = state;
      runEffects(effects, drivers);
      scheduleDraw(viewportRef.current, null);
    };
    window.addEventListener('blur', handleWindowBlur);

    canvasRef.current?.focus();
    updateDimensions();

    const handleResize = (): void => updateDimensions();
    const handleScroll = (): void => {
      updateRect();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });

    const canvas = canvasRef.current;
    let observer: ResizeObserver | null = null;
    // Observe the CONTAINER, not the canvas (Requirement 25.3): the canvas bitmap is resized
    // by updateDimensions, and observing it would re-trigger itself.
    const observed = canvas?.parentElement ?? null;
    if (typeof ResizeObserver !== 'undefined' && observed) {
      observer = new ResizeObserver(() => {
        updateDimensions();
      });
      observer.observe(observed);
    }

    return () => {
      clearLiftSpeechQuietTimer();
      keepAliveTimer.current?.stop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      gc.destroy();
      guideController.current = null;
      clearLongPressTimer();
      try {
        drivers.speech.cancelListen?.();
      } catch {
        // ignore
      }
      askActive.current = false;
      askManager.current.abort();
      unbindBack();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
      observer?.disconnect();
      if (rafId.current !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(rafId.current);
        rafId.current = null;
      }
      // Lift on unmount
      prevTargetRef.current = { kind: 'none' };
      stickyHoldRef.current = resetStickyHoldOnLift();
      heartbeatState.current = initialHeartbeatState();
      clearHighlight();
      const { effects } = step(engineState.current, { kind: 'lift', t: performance.now() });
      runEffects(effects, drivers);
      sendProximityLift(performance.now());
    };
  }, []);

  const getCanvasCoords = (e: PointerEvent<HTMLCanvasElement>): ScreenPoint => {
    return canvasRectCache.current.getCoords(e.clientX, e.clientY, canvasRef.current);
  };

  /**
   * Unified move pipeline result applicator (R3-03).
   * Updates engine/centre/axis states and runs merged announcements and effects.
   */
  const applyMoveResult = (
    moveResult: ReturnType<typeof processPointerMove>,
    lang: string,
    extraAnnouncements: readonly string[] = [],
    compassAnnouncements: readonly string[] = [],
    isStillness = false,
    coords?: ScreenPoint | null,
  ): void => {
    engineState.current = moveResult.nextEngineState;
    heartbeatState.current = moveResult.heartbeatState;
    centreTickState.current = moveResult.centreCheck.nextState;
    axisState.current = moveResult.nextAxisState;
    if (moveResult.pageEdge) {
      pageEdgeState.current = moveResult.pageEdge.nextState;
    }

    if (moveResult.centreCheck.tick) {
      drivers.haptics.vibrate(CENTRE_TICK_MS);
    }

    const detail = speechDetailSettingRef.current;
    const now = performance.now();
    const effectiveCoords = coords ?? pendingCursor.current;

    // Track pointer movement on bar or reset if moving away
    if (!isStillness) {
      if (moveResult.target.kind === 'bar') {
        speechPacingState.current = updateBarMove(
          speechPacingState.current,
          now,
          moveResult.target.id,
          effectiveCoords,
        );
      } else {
        speechPacingState.current = resetBarRest(speechPacingState.current);
      }
    }

    // Pace axis crossings (Lane A7)
    const pacedAxisCrossings: string[] = [];
    for (const axisText of moveResult.axisCrossings) {
      const paced = paceSpeech(speechPacingState.current, {
        t: now,
        text: axisText,
        source: 'axis',
        detail,
      });
      speechPacingState.current = paced.state;
      if (paced.speakNow !== null) {
        pacedAxisCrossings.push(paced.speakNow);
      }
    }

    // Pace engine speech effects (corners, bars, etc.)
    const pacedEffects: Effect[] = [];
    for (const effect of moveResult.effects) {
      if (effect.kind !== 'speak' && effect.kind !== 'speakKey') {
        pacedEffects.push(effect);
        continue;
      }
      const words = speechText(effect);
      if (!words) continue;

      const target = moveResult.target;
      const barTarget = target.kind === 'bar' ? target : null;
      const vertexTarget = target.kind === 'vertex' ? target : null;
      const source: SpeechSource =
        vertexTarget !== null
          ? 'corner'
          : barTarget !== null
          ? 'bar'
          : 'other';

      const cornerLabel = vertexTarget
        ? (speakableName(vertexTarget.label, vertexTarget.id) ?? t('vertex.unnamed'))
        : undefined;

      const paced = paceSpeech(speechPacingState.current, {
        t: now,
        text: words,
        source,
        detail,
        barId: barTarget ? barTarget.id : null,
        label: barTarget ? barTarget.label : cornerLabel,
        value: barTarget ? barTarget.value : undefined,
        coords: effectiveCoords,
      });
      speechPacingState.current = paced.state;
      if (paced.speakNow !== null) {
        pacedEffects.push({ kind: 'speak', text: paced.speakNow });
      }
    }

    // R3-01 / R3-03: Unified move pipeline calls mergeAnnouncements (previously in pointerdown, move, promotion)
    // PointerDown: mergeAnnouncements([centreMsg, ...axisCrossings], effects) (R3-01)
    // PointerMove: mergeAnnouncements(moveResult.axisCrossings, moveResult.effects)
    // Promotion: mergeAnnouncements(moveResult.axisCrossings, moveResult.effects)
    const edgeAnnouncements = moveResult.pageEdge?.spoken ? [moveResult.pageEdge.spoken] : [];
    const moveEffects = mergeAnnouncements(
      [...extraAnnouncements, ...pacedAxisCrossings, ...edgeAnnouncements],
      pacedEffects,
      compassAnnouncements,
    );
    // R3-02: update lastSpokenRef unconditionally from the merged speak effect
    const hasWalkSpeech = walkTouchSpokenRef.current;
    walkTouchSpokenRef.current = false;
    const joined = moveEffects.find((e) => e.kind === 'speak');
    if (joined?.kind === 'speak') {
      askAnswerSpeakingRef.current = false;
      walkSpeechRef.current = hasWalkSpeech;
      lastSpokenRef.current = joined.text;
      lastSpeechStartRef.current = performance.now();
      if (moveResult.pageEdge?.spoken || hasWalkSpeech) {
        setStatusMessage(joined.text);
      }
    }
    proximityState.current = moveResult.proximityState;
    runEffects(moveEffects, drivers, lang);

    if (moveResult.target.kind === 'bar') {
      const restResult = checkBarRest(speechPacingState.current, now, moveResult.target.id);
      speechPacingState.current = restResult.state;
      if (
        restResult.speakNow !== null &&
        !leaving.current &&
        !askActive.current &&
        !guideController.current?.isGuiding()
      ) {
        drivers.speech.speak(restResult.speakNow, lang);
        lastSpeechStartRef.current = now;
        lastSpokenRef.current = restResult.speakNow;
        setStatusMessage(restResult.speakNow);
      }
    }

    if (
      findingSoundSettingRef.current &&
      !askActive.current &&
      !guideController.current?.isGuiding()
    ) {
      runProximityEffects(moveResult.proximityEffects, drivers);
    }

    // Graph scan tone (Lane A6)
    const engineEmittedToneNullForVertex =
      moveResult.target.kind === 'vertex' &&
      moveResult.effects.some((e) => e.kind === 'tone' && e.hz === null);

    if (
      graphScanSettingRef.current &&
      !askActive.current &&
      !guideController.current?.isGuiding()
    ) {
      if (engineEmittedToneNullForVertex) {
        playingScanToneRef.current = false;
      } else {
        const scan = scanTone(
          sceneRef.current,
          moveResult.target,
          moveResult.xNorm,
          moveResult.yNorm,
        );
        if (scan !== null) {
          drivers.audio.setTone(scan.hz, scan.level);
          playingScanToneRef.current = true;
        } else if (playingScanToneRef.current) {
          playingScanToneRef.current = false;
          const isPolyline =
            moveResult.target.kind === 'line' && moveResult.target.elementKind === 'polyline';
          const isBar = moveResult.target.kind === 'bar';
          if (!isPolyline && !isBar) {
            drivers.audio.setTone(null);
          }
        }
      }
    } else if (playingScanToneRef.current) {
      playingScanToneRef.current = false;
      if (!engineEmittedToneNullForVertex) {
        const isPolyline =
          moveResult.target.kind === 'line' && moveResult.target.elementKind === 'polyline';
        const isBar = moveResult.target.kind === 'bar';
        if (!isPolyline && !isBar) {
          drivers.audio.setTone(null);
        }
      }
    }
  };

  const checkVertexCompass = (target: Target, now: number): string[] => {
    if (target.kind !== 'vertex') return [];
    const vertexId = target.id;
    const isNewEntry =
      prevTargetRef.current.kind !== 'vertex' || prevTargetRef.current.id !== vertexId;
    if (!isNewEntry) return [];

    const arrivedLineId =
      prevTargetRef.current.kind === 'line' ? prevTargetRef.current.id : null;
    const lastVisit = lastVertexVisitRef.current.get(vertexId);
    const visitedRecently =
      lastVisit !== undefined && now - lastVisit < VERTEX_VISIT_WINDOW_MS;

    lastVertexVisitRef.current.set(vertexId, now);

    if (!directionsSettingRef.current) return [];

    const text = cornerCompass(sceneRef.current, vertexId, arrivedLineId, visitedRecently);
    return text ? [text] : [];
  };

  const checkLineDwell = (
    target: Target,
    coords: ScreenPoint,
    now: number,
    lang: string,
  ): void => {
    if (target.kind === 'line') {
      const lineId = target.id;
      if (lineDwellRef.current.lineId !== lineId) {
        lineDwellRef.current = { lineId, enterTime: now, anchor: coords, spoken: false };
      } else {
        const anchor = lineDwellRef.current.anchor ?? coords;
        const dist = Math.hypot(coords.x - anchor.x, coords.y - anchor.y);
        if (dist >= WHERE_AM_I_REST_MAX_MOVE_PX) {
          lineDwellRef.current = { lineId, enterTime: now, anchor: coords, spoken: false };
          return;
        }
        if (
          !lineDwellRef.current.spoken &&
          now - lineDwellRef.current.enterTime >= LINE_DWELL_MS
        ) {
          if (
            directionsSettingRef.current &&
            !askActive.current &&
            !guideController.current?.isGuiding() &&
            !isSpeechSpeaking() &&
            now - lastSpeechStartRef.current >= WHERE_AM_I_SPEECH_QUIET_MS
          ) {
            lineDwellRef.current.spoken = true;
            const text = lineName(sceneRef.current, lineId);
            if (text) {
              drivers.speech.speak(text, lang);
              markSpeechStart(now);
              lastSpokenRef.current = text;
              setStatusMessage(text);
            }
          }
        }
      }
    } else {
      lineDwellRef.current = { lineId: null, enterTime: 0, anchor: null, spoken: false };
    }
  };

  const checkWhereAmIDwellLocal = (
    targetKind: Target['kind'],
    coords: ScreenPoint,
    now: number,
  ): void => {
    const dwellResult = checkWhereAmIDwell(whereAmIDwellState.current, {
      targetKind,
      coords,
      now,
      lastSpeechStartTime: lastSpeechStartRef.current,
      isAskActive: askActive.current,
      isGuiding: Boolean(guideController.current?.isGuiding()),
      isDirectionsEnabled: directionsSettingRef.current,
    });
    if (
      dwellResult.shouldSpeak &&
      directionsSettingRef.current &&
      !leaving.current &&
      !isSpeechSpeaking()
    ) {
      whereAmIDwellState.current = dwellResult.nextState;
      const view = viewportRef.current;
      const norm = toNorm(coords, view);
      const text = whereAmI(sceneRef.current, view, norm);
      const lang = LANG_BCP47[getLang()] ?? 'en-IN';
      drivers.speech.speak(text, lang);
      markSpeechStart(now);
      lastSpokenRef.current = text;
      setStatusMessage(text);
    } else if (!dwellResult.shouldSpeak) {
      whereAmIDwellState.current = dwellResult.nextState;
    }
  };

  if (!keepAliveTimer.current) {
    keepAliveTimer.current = createHoldKeepAliveTimer({
      intervalMs: KEEP_ALIVE_INTERVAL_MS,
      shouldRun: () =>
        !leaving.current &&
        primaryPointerId.current !== null &&
        !askActive.current &&
        !guideController.current?.isGuiding(),
      onTick: (coords, now) => {
        const view = viewportRef.current;
        const lang = LANG_BCP47[getLang()] ?? 'en-IN';
        const heldMs = getHeldMs(stickyHoldRef.current, prevTargetRef.current, now);
        const moveResult = processPointerMove(
          sceneRef.current,
          coords,
          view,
          now,
          engineState.current,
          centreTickState.current,
          axisState.current,
          DEFAULT_RADII,
          DEFAULT_HAPTICS,
          proximityState.current,
          DEFAULT_PROXIMITY,
          heartbeatState.current,
          cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
          pageEdgeState.current,
          {
            enabled: stickyLineSettingRef.current,
            prevTarget: prevTargetRef.current,
            heldMs,
            stickyRadiusPx: STICKY_RADIUS_PX,
          },
        );
        const compassAnnouncements = checkVertexCompass(moveResult.target, now);
        checkLineDwell(moveResult.target, coords, now, lang);

        const walkLines =
          activeWalk !== null && walkRef.current.phase !== 'idle'
            ? stepWalkTouch(moveResult.target, coords, view, now, true)
            : [];
        applyMoveResult(
          moveResult,
          lang,
          [],
          [...compassAnnouncements, ...walkLines],
          true,
          coords,
        );
        stickyHoldRef.current = updateStickyHoldState(
          stickyHoldRef.current,
          moveResult.target,
          now,
        );
        prevTargetRef.current = moveResult.target;
        applyHighlight(moveResult.target);
        scheduleDraw(view, coords);

        if (moveResult.target.kind === 'bar') {
          const restResult = checkBarRest(speechPacingState.current, now, moveResult.target.id);
          speechPacingState.current = restResult.state;
          if (
            restResult.speakNow !== null &&
            !leaving.current &&
            !askActive.current &&
            !guideController.current?.isGuiding()
          ) {
            drivers.speech.speak(restResult.speakNow, lang);
            lastSpeechStartRef.current = now;
            lastSpokenRef.current = restResult.speakNow;
            setStatusMessage(restResult.speakNow);
          }
        }

        checkWhereAmIDwellLocal(moveResult.target.kind, coords, now);
      },
    });
  }

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (leaving.current) return;
    clearLiftSpeechQuietTimer();
    drivers.audio.unlock();
    directionsSettingRef.current = getStoredDirectionsSetting();
    findingSoundSettingRef.current = getStoredFindingSoundSetting();
    graphScanSettingRef.current = getStoredGraphScanSetting();
    stickyLineSettingRef.current = getStoredStickyLineSetting();
    cornerHeartbeatSettingRef.current = getStoredCornerHeartbeatSetting();
    speechDetailSettingRef.current = getStoredSpeechDetailSetting();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A synthesized or already-released pointer (TalkBack's double-tap hold) can be refused
      // with InvalidPointerId. Exploring still works without capture, so carry on (CORE-08).
    }
    updateDimensions();
    const coords = getCanvasCoords(e);
    pendingCursor.current = coords;
    const now = performance.now();
    const view = viewportRef.current;
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';

    // Track active pointer for gesture detection
    activePointers.current.set(e.pointerId, {
      start: { x: coords.x, y: coords.y, t: now },
      current: { x: coords.x, y: coords.y, t: now },
    });

    // Check two-finger long-press timer setup (GT-09)
    if (activePointers.current.size === 2) {
      armTwoFingerLongPressTimer(now);
    } else {
      clearLongPressTimer();
    }

    if (guideController.current?.isGuiding()) {
      clearHighlight();
      keepAliveTimer.current?.stop();
      primaryPointerId.current = e.pointerId;
      const norm = toNorm(coords, view);
      axisState.current = seedAxisState(norm, scene.axes);
      pageEdgeState.current = initialPageEdgeState();
      guideController.current.move(norm, now);
      scheduleDraw(view, coords);
      return;
    }

    // GT-04: Self-heal if the tracked primary pointer is not in activePointers
    primaryPointerId.current = selfHealPrimaryPointer(
      primaryPointerId.current,
      activePointers.current,
    );
    if (primaryPointerId.current === null) {
      keepAliveTimer.current?.stop();
    }

    // Only the first active pointer drives the engine (finding 11)
    if (primaryPointerId.current !== null) {
      return;
    }
    primaryPointerId.current = e.pointerId;

    // Re-centre on each new hold (Requirement 13)
    engineState.current = initialState();
    heartbeatState.current = initialHeartbeatState();
    // Re-arm centre tick state on every new hold (finding 2)
    centreTickState.current = rearmCentreTick(centreTickState.current);
    prevTargetRef.current = { kind: 'none' };
    stickyHoldRef.current = resetStickyHoldOnLift();

    // Reset axis tracking on every pointerdown and seed side without speaking (finding 7)
    const norm = toNorm(coords, view);
    lastFingerNormRef.current = norm;
    whereAmIDwellState.current = updateWhereAmIDwellOnMove(whereAmIDwellState.current, coords, now);
    axisState.current = seedAxisState(norm, scene.axes);
    pageEdgeState.current = initialPageEdgeState();

    // Check centre reference tick
    const cx = view.canvasWidth / 2;
    const cy = view.canvasHeight / 2;
    const dx = coords.x - cx;
    const dy = coords.y - cy;
    const distFromCentre = Math.hypot(dx, dy);

    if (firstTouchOffset.current === null) {
      firstTouchOffset.current = { dx, dy };
      setDebugOffset(dx, dy);
    }

    // EX-02: Gate pointerdown while Ask listening is open (no tone, vibration or speech)
    const heldMs = getHeldMs(stickyHoldRef.current, prevTargetRef.current, now);
    const stickyOpts = {
      enabled: stickyLineSettingRef.current,
      prevTarget: prevTargetRef.current,
      heldMs,
      stickyRadiusPx: STICKY_RADIUS_PX,
    };
    if (askActive.current) {
      keepAliveTimer.current?.stop();
      const moveResult = processPointerMove(
        scene,
        coords,
        view,
        now,
        engineState.current,
        centreTickState.current,
        axisState.current,
        DEFAULT_RADII,
        DEFAULT_HAPTICS,
        proximityState.current,
        DEFAULT_PROXIMITY,
        heartbeatState.current,
        cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
        pageEdgeState.current,
        stickyOpts,
      );
      engineState.current = moveResult.nextEngineState;
      centreTickState.current = moveResult.centreCheck.nextState;
      axisState.current = moveResult.nextAxisState;
      proximityState.current = moveResult.proximityState;
      heartbeatState.current = moveResult.heartbeatState;
      pageEdgeState.current = moveResult.pageEdge.nextState;
      stickyHoldRef.current = updateStickyHoldState(
        stickyHoldRef.current,
        moveResult.target,
        now,
      );
      prevTargetRef.current = moveResult.target;
      applyHighlight(moveResult.target);
      scheduleDraw(view, coords);
      return;
    }

    const centreResult = checkCentreTick(
      distFromCentre,
      centreTickState.current,
      false,
      true,
    );
    centreTickState.current = centreResult.nextState;

    if (centreResult.tick) {
      drivers.haptics.vibrate(CENTRE_TICK_MS);
    }

    // Process move pipeline at the touch point
    const moveResult = processPointerMove(
      scene,
      coords,
      view,
      now,
      engineState.current,
      centreTickState.current,
      axisState.current,
      DEFAULT_RADII,
      DEFAULT_HAPTICS,
      proximityState.current,
      DEFAULT_PROXIMITY,
      heartbeatState.current,
      cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
      pageEdgeState.current,
      stickyOpts,
    );
    const compassAnnouncements = [
      ...checkVertexCompass(moveResult.target, now),
      ...stepWalkTouch(moveResult.target, coords, view, now),
    ];
    checkLineDwell(moveResult.target, coords, now, lang);
    // R3-01 + T114: centre words merged into applyMoveResult; on a corner or bar the name comes
    // first and "Centre." is left out, and on a bar edge the bar's own sentence replaces it (Req 13.3).
    const centreAnnouncements = holdStartWords(
      scene,
      moveResult.target,
      centreResult.speakCentre ? [t('explore.centre')] : [],
    );
    if (
      moveResult.target.kind === 'line' &&
      moveResult.target.elementKind === 'bar-edge' &&
      centreAnnouncements.length > 0 &&
      centreAnnouncements[0] !== t('explore.centre')
    ) {
      // The bar was just named: the 800 ms line dwell must not say "Q2" again on this rest.
      lineDwellRef.current = { ...lineDwellRef.current, spoken: true };
    }
    applyMoveResult(moveResult, lang, centreAnnouncements, compassAnnouncements);
    stickyHoldRef.current = updateStickyHoldState(
      stickyHoldRef.current,
      moveResult.target,
      now,
    );
    prevTargetRef.current = moveResult.target;
    applyHighlight(moveResult.target);
    scheduleDraw(view, coords);
    keepAliveTimer.current?.start(coords, now);
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>): void => {
    if (leaving.current) return;
    const coords = getCanvasCoords(e);
    const now = performance.now();
    const view = viewportRef.current;
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';

    const pointer = activePointers.current.get(e.pointerId);
    if (pointer) {
      pointer.current = { x: coords.x, y: coords.y, t: now };
    }

    // Check two-finger gestures: swipe down exit or long-press drift cancel
    if (activePointers.current.size >= 2) {
      const entries = Array.from(activePointers.current.values());
      const p1 = entries[0];
      const p2 = entries[1];
      if (p1 && p2) {
        if (checkTwoFingerSwipeDown(p1, p2)) {
          handleExit();
          return;
        }
        const d1 = Math.hypot(p1.current.x - p1.start.x, p1.current.y - p1.start.y);
        const d2 = Math.hypot(p2.current.x - p2.start.x, p2.current.y - p2.start.y);
        if (d1 > TWO_FINGER_MAX_MOVE_PX || d2 > TWO_FINGER_MAX_MOVE_PX) {
          clearLongPressTimer();
        }
      }
    }

    // Only primary pointer drives the engine (finding 11)
    if (e.pointerId !== primaryPointerId.current) {
      return;
    }

    if (guideController.current?.isGuiding()) {
      clearHighlight();
      const norm = toNorm(coords, view);
      guideController.current.move(norm, now);
      scheduleDraw(view, coords);
      if (guideController.current.isGuiding()) {
        keepAliveTimer.current?.stop();
        return;
      }
    }

    const heldMs = getHeldMs(stickyHoldRef.current, prevTargetRef.current, now);
    const stickyOpts = {
      enabled: stickyLineSettingRef.current,
      prevTarget: prevTargetRef.current,
      heldMs,
      stickyRadiusPx: STICKY_RADIUS_PX,
    };

    // GT-02: When Ask starts, skip runEffects and axis speech until listening ends
    if (askActive.current) {
      keepAliveTimer.current?.stop();
      const moveResult = processPointerMove(
        scene,
        coords,
        view,
        now,
        engineState.current,
        centreTickState.current,
        axisState.current,
        DEFAULT_RADII,
        DEFAULT_HAPTICS,
        proximityState.current,
        DEFAULT_PROXIMITY,
        heartbeatState.current,
        cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
        pageEdgeState.current,
        stickyOpts,
      );
      engineState.current = moveResult.nextEngineState;
      centreTickState.current = moveResult.centreCheck.nextState;
      axisState.current = moveResult.nextAxisState;
      proximityState.current = moveResult.proximityState;
      heartbeatState.current = moveResult.heartbeatState;
      pageEdgeState.current = moveResult.pageEdge.nextState;
      stickyHoldRef.current = updateStickyHoldState(
        stickyHoldRef.current,
        moveResult.target,
        now,
      );
      prevTargetRef.current = moveResult.target;
      applyHighlight(moveResult.target);
      scheduleDraw(view, coords);
      return;
    }

    const norm = toNorm(coords, view);
    lastFingerNormRef.current = norm;
    whereAmIDwellState.current = updateWhereAmIDwellOnMove(whereAmIDwellState.current, coords, now);

    // Per-move pipeline (R3-03)
    const moveResult = processPointerMove(
      scene,
      coords,
      view,
      now,
      engineState.current,
      centreTickState.current,
      axisState.current,
      DEFAULT_RADII,
      DEFAULT_HAPTICS,
      proximityState.current,
      DEFAULT_PROXIMITY,
      heartbeatState.current,
      cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
      pageEdgeState.current,
      stickyOpts,
    );
    const compassAnnouncements = [
      ...checkVertexCompass(moveResult.target, now),
      ...stepWalkTouch(moveResult.target, coords, view, now),
    ];
    checkLineDwell(moveResult.target, coords, now, lang);
    applyMoveResult(moveResult, lang, [], compassAnnouncements, false, coords);
    stickyHoldRef.current = updateStickyHoldState(
      stickyHoldRef.current,
      moveResult.target,
      now,
    );
    prevTargetRef.current = moveResult.target;
    applyHighlight(moveResult.target);
    scheduleDraw(view, coords);
    keepAliveTimer.current?.update(coords, now);

    checkWhereAmIDwellLocal(moveResult.target.kind, coords, now);
  };

  const handlePointerLift = (e: PointerEvent<HTMLCanvasElement>): void => {
    const now = performance.now();
    clearLongPressTimer();
    const isPrimaryLift = e.pointerId === primaryPointerId.current;
    const { promotedPointerId, promotedCoords } = promoteOldestPointer(
      activePointers.current,
      e.pointerId,
      primaryPointerId.current,
    );

    // GT-09: Re-arm the two-finger long-press timer when finger count drops back to exactly two
    if (activePointers.current.size === 2) {
      armTwoFingerLongPressTimer(now);
    }

    if (guideController.current?.isGuiding()) {
      clearHighlight();
      if (isPrimaryLift) {
        keepAliveTimer.current?.stop();
        primaryPointerId.current = promotedPointerId;
        if (promotedPointerId === null || promotedCoords === null) {
          guideController.current.lift(performance.now());
          scheduleDraw(viewportRef.current, null);
        } else {
          const norm = toNorm(promotedCoords, viewportRef.current);
          guideController.current.move(norm, performance.now());
          scheduleDraw(viewportRef.current, promotedCoords);
        }
      } else {
        scheduleDraw(viewportRef.current, pendingCursor.current);
      }
      return;
    }

    if (isPrimaryLift) {
      keepAliveTimer.current?.stop();
      if (promotedPointerId !== null && promotedCoords !== null) {
        // Promote oldest surviving pointer to primary (Finding 14, Requirement 4.8)
        primaryPointerId.current = promotedPointerId;
        directionsSettingRef.current = getStoredDirectionsSetting();
        findingSoundSettingRef.current = getStoredFindingSoundSetting();
        graphScanSettingRef.current = getStoredGraphScanSetting();
        stickyLineSettingRef.current = getStoredStickyLineSetting();
        cornerHeartbeatSettingRef.current = getStoredCornerHeartbeatSetting();
        speechDetailSettingRef.current = getStoredSpeechDetailSetting();
        const view = viewportRef.current;
        const lang = LANG_BCP47[getLang()] ?? 'en-IN';

        // GT-03: On promotion of a second finger to primary, first run step(state, {kind: 'lift'})
        // and its effects (tone off, vibrate stop) before resetting and processing the promoted point
        const liftResult = step(engineState.current, { kind: 'lift', t: now });
        runEffects(liftResult.effects, drivers);
        sendProximityLift(now);

        engineState.current = initialState();
        prevTargetRef.current = { kind: 'none' };
        stickyHoldRef.current = resetStickyHoldOnLift();
        pageEdgeState.current = initialPageEdgeState();
        heartbeatState.current = initialHeartbeatState();
        const norm = toNorm(promotedCoords, view);
        axisState.current = seedAxisState(norm, scene.axes);

        const heldMs = getHeldMs(stickyHoldRef.current, prevTargetRef.current, now);
        const moveResult = processPointerMove(
          scene,
          promotedCoords,
          view,
          now,
          engineState.current,
          centreTickState.current,
          axisState.current,
          DEFAULT_RADII,
          DEFAULT_HAPTICS,
          proximityState.current,
          DEFAULT_PROXIMITY,
          heartbeatState.current,
          cornerHeartbeatSettingRef.current ? DEFAULT_HEARTBEAT : null,
          pageEdgeState.current,
          {
            enabled: stickyLineSettingRef.current,
            prevTarget: prevTargetRef.current,
            heldMs,
            stickyRadiusPx: STICKY_RADIUS_PX,
          },
        );
        const compassAnnouncements = !askActive.current
          ? [
              ...checkVertexCompass(moveResult.target, now),
              ...stepWalkTouch(moveResult.target, promotedCoords, view, now),
            ]
          : [];
        checkLineDwell(moveResult.target, promotedCoords, now, lang);
        // Promotion of surviving pointer
        applyMoveResult(
          moveResult,
          lang,
          [],
          compassAnnouncements,
          false,
          promotedCoords,
        );
        stickyHoldRef.current = updateStickyHoldState(
          stickyHoldRef.current,
          moveResult.target,
          now,
        );
        prevTargetRef.current = moveResult.target;
        applyHighlight(moveResult.target);
        scheduleDraw(view, promotedCoords);
        if (!guideController.current?.isGuiding() && !askActive.current) {
          keepAliveTimer.current?.start(promotedCoords, now);
        }
      } else {
        // All fingers lifted: silence effects
        primaryPointerId.current = null;
        axisState.current = initialAxisState();
        pageEdgeState.current = initialPageEdgeState();
        whereAmIDwellState.current = resetWhereAmIDwellOnLift();
        speechPacingState.current = resetBarRest(speechPacingState.current);
        lineDwellRef.current = { lineId: null, enterTime: 0, anchor: null, spoken: false };
        prevTargetRef.current = { kind: 'none' };
        stickyHoldRef.current = resetStickyHoldOnLift();
        heartbeatState.current = initialHeartbeatState();
        clearHighlight();
        const { state, effects } = step(engineState.current, { kind: 'lift', t: performance.now() });
        engineState.current = state;
        runEffects(effects, drivers);
        playingScanToneRef.current = false;
        sendProximityLift(performance.now());
        scheduleDraw(viewportRef.current, null);

        clearLiftSpeechQuietTimer();
        if (!leaving.current && !isAskAnswerSpeaking()) {
          liftSpeechQuietTimer.current = setTimeout(() => {
            liftSpeechQuietTimer.current = null;
            if (!leaving.current && !isAskAnswerSpeaking()) {
              try {
                drivers.speech.stopSpeaking?.();
              } catch {
                // ignore
              }
            }
          }, 300);
        }
      }
    }
  };

  const setDebugOffset = (dx: number, dy: number): void => {
    setDebugText(
      t('explore.debugOffset')
        .replace('{dx}', dx.toFixed(1))
        .replace('{dy}', dy.toFixed(1)),
    );
  };

  /**
   * TalkBack / keyboard focus on a feature: run the same engine rules a finger would hit
   * (corner pulse + label, line buzz, bar label + pitch, curve tone) through the drivers.
   */
  const handleFeatureFocus = (feature: A11yFeature): void => {
    if (leaving.current || askActive.current) return;
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    try {
      drivers.audio.unlock();
    } catch {
      // best-effort
    }
    const { state, effects } = step(initialState(), {
      kind: 'move',
      t: performance.now(),
      target: feature.target,
      yNorm: feature.yNorm,
    });
    a11yEngine.current = state;
    const mappedEffects = effects.map((e) => {
      if (e.kind === 'speakKey') {
        const text = speechText(e);
        return text ? ({ kind: 'speak', text } as Effect) : e;
      }
      return e;
    });
    const speak = mappedEffects.find((e) => e.kind === 'speak');
    if (speak?.kind === 'speak') {
      lastSpokenRef.current = speak.text;
      markSpeechStart();
    }
    runEffects(mappedEffects, drivers, lang);
  };

  const handleFeatureBlur = (): void => {
    const { state, effects } = step(a11yEngine.current, { kind: 'lift', t: performance.now() });
    a11yEngine.current = state;
    runEffects(effects, drivers);
  };

  const handleFeatureActivate = (feature: A11yFeature): void => {
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    setStatusMessage(feature.label);
    lastSpokenRef.current = feature.label;
    markSpeechStart();
    try {
      drivers.speech.speak(feature.label, lang);
    } catch {
      // speech is best-effort
    }
  };

  const handleWhereAmIClick = (): void => {
    if (isBusy || leaving.current) return;
    drivers.audio.unlock();
    const view = viewportRef.current;
    const norm = lastFingerNormRef.current ?? { x: 0.5, y: 0.5 };
    const text = whereAmI(sceneRef.current, view, norm);
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    drivers.speech.speak(text, lang);
    markSpeechStart();
    lastSpokenRef.current = text;
    setStatusMessage(text);
  };

  const handleHelpClick = (): void => {
    if (leaving.current) return;
    try {
      drivers.audio.unlock();
    } catch {
      // best-effort
    }
    const sentences = helpSentences({
      raw: isRawScene,
      guideOn: isGuideActive(),
      askOn: true,
    });
    const text = joinAnnouncements(sentences.map((k) => t(k)));
    const lang = LANG_BCP47[getLang()] ?? 'en-IN';
    drivers.speech.speak(text, lang);
    markSpeechStart();
    lastSpokenRef.current = text;
    helpTextRef.current = text;
    setIsHelpActive(true);
    setStatusMessage(text);
  };

  const whereAmITap = useTouchTap(handleWhereAmIClick);
  const helpTap = useTouchTap(handleHelpClick);

  const renderA11yTree = (): JSX.Element => {
    const view = makeInsetViewport(canvasSize.w, canvasSize.h);
    return (
      <div
        className="gt-explore__a11y-tree"
        role="group"
        aria-label={t('a11y.tree')}
        data-testid="explore-a11y-tree"
      >
        {buildA11yFeatures(scene).map((f) => {
          const c = toScreen({ x: f.cx, y: f.cy }, view);
          return (
            <button
              key={f.key}
              type="button"
              className={`gt-explore__a11y-item gt-explore__a11y-item--${f.kind}`}
              data-a11y-kind={f.kind}
              aria-label={f.label}
              style={{
                left: `${(c.x / view.canvasWidth) * 100}%`,
                top: `${(c.y / view.canvasHeight) * 100}%`,
                width: `${((f.w * view.scale) / view.canvasWidth) * 100}%`,
                height: `${((f.h * view.scale) / view.canvasHeight) * 100}%`,
              }}
              onFocus={() => handleFeatureFocus(f)}
              onBlur={handleFeatureBlur}
              onClick={() => handleFeatureActivate(f)}
            />
          );
        })}
      </div>
    );
  };

  return (
    <main className={`gt-explore gt-lab-explore${isGuiding ? ' gt-explore--guiding' : ''}`}>
      <SpookyExploreFrame />
      <header className="gt-explore__header gt-lab-header">
        <div className="gt-toolbar">
          <SettingsLauncher
            drivers={drivers}
            speak={(text) => drivers.speech.speak(text, LANG_BCP47[getLang()])}
          />
          {onHome ? (
            <button
              type="button"
              className="gt-control gt-explore__brand gt-explore__home"
              aria-label={t('explore.home')}
              data-testid="explore-home"
              onClick={handleHome}
            >
              <Logo variant="mark" decorative height={48} className="gt-explore__brand-mark" />
              <SpookyHostEyes />
            </button>
          ) : (
            <span className="gt-explore__brand">
              <Logo variant="mark" decorative height={48} className="gt-explore__brand-mark" />
              <SpookyHostEyes />
            </span>
          )}
        </div>
        <div className="gt-explore__title-row">
          <h1 className="gt-explore__title">{sceneName(scene)}</h1>
          <span className="gt-explore__badge gt-lab-badge" aria-hidden="true">Diagram</span>
        </div>
      </header>

      {verified && (
        <VerifiedBanner
          by={verified.by}
          note={verified.note}
          at={verified.at}
          onSpeak={(text) => drivers.speech.speak(text, LANG_BCP47[getLang()])}
        />
      )}

      {isRawScene && (
        <div
          className="gt-explore__raw-notice gt-lab-raw-notice"
          {...(drivers.speech.canSpeak ? {} : { role: 'status', 'aria-live': 'polite' as const })}
        >
          <span className="gt-explore__raw-badge" aria-hidden="true">Raw</span>
          <span className="gt-explore__raw-text">{rawNoticeText}</span>
        </div>
      )}

      <div
        ref={statusCardRef}
        className={`gt-explore__status-card gt-lab-status-card${isAlive ? ' gt-lab-status-card--alive' : ''}${isHelpDisplayed ? ' gt-explore__status-card--help gt-explore__status--help' : ''}${statusClipped ? ' gt-explore__status-card--clipped' : ''}`}
        tabIndex={isHelpDisplayed ? 0 : undefined}
      >
        <StatusText
          className={`gt-explore__status${isHelpDisplayed ? ' gt-explore__status--help' : ''}`}
          spoken={drivers.speech.canSpeak}
        >
          {statusMessage}
        </StatusText>
        {statusClipped && (
          <button
            type="button"
            ref={statusOpenRef}
            className="gt-control gt-explore__status-open"
            onClick={() => {
              setSheetText(statusMessage);
              setSheetOpen(true);
            }}
          >
            {t('explore.readAll')}
          </button>
        )}
      </div>

      {!drivers.haptics.supported && (
        <div
          className="gt-explore__no-vibration"
          data-testid="explore-no-vibration"
          role="note"
        >
          {t('explore.noVibration')}
        </div>
      )}

      <div className="gt-explore__canvas-container gt-lab-specimen-table" data-lab-specimen-table="true">
        <div className="gt-lab-frame" data-lab-frame aria-hidden="true">
          <span className="gt-lab-rivet gt-lab-rivet--tl" aria-hidden="true" />
          <span className="gt-lab-rivet gt-lab-rivet--tr" aria-hidden="true" />
          <span className="gt-lab-rivet gt-lab-rivet--bl" aria-hidden="true" />
          <span className="gt-lab-rivet gt-lab-rivet--br" aria-hidden="true" />
          <span className="gt-lab-suture-border" aria-hidden="true" />
          <svg
            className="gt-lab-stitches"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M 2 6 L 5 3 M 4 8 L 7 5 M 6 10 L 9 7" stroke="var(--gt-copper)" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M 98 6 L 95 3 M 96 8 L 93 5 M 94 10 L 91 7" stroke="var(--gt-copper)" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M 2 94 L 5 97 M 4 92 L 7 95 M 6 90 L 9 93" stroke="var(--gt-copper)" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d="M 98 94 L 95 97 M 96 92 L 93 95 M 94 90 L 91 93" stroke="var(--gt-copper)" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {isAlive && (
            <div className="gt-explore__spark-wrapper" aria-hidden="true">
              <Spark
                className="gt-explore__spark"
                overlay={false}
                onDone={handleAliveDone}
              />
            </div>
          )}
        </div>
        {pulse && (
          <div
            className={`gt-explore__pulse-ring gt-explore__pulse-ring--${pulse.kind}`}
            data-testid="explore-pulse-ring"
            data-pulse-kind={pulse.kind}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: `${pulse.x}px`,
              top: `${pulse.y}px`,
              pointerEvents: 'none',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <span className="gt-explore__ring gt-explore__ring--outer" aria-hidden="true" />
            {pulse.kind === 'corner' && (
              <span className="gt-explore__ring gt-explore__ring--inner" aria-hidden="true" />
            )}
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="gt-explore__canvas"
          data-highlight="none"
          tabIndex={0}
          role="img"
          aria-label={canvasAriaLabel(scene)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerLift}
          onPointerCancel={handlePointerLift}
          onLostPointerCapture={handlePointerLift}
        />
        {renderA11yTree()}
      </div>

      {showDebug && (
        <div className="gt-explore__debug" data-testid="explore-debug-offset" aria-hidden="true">
          {debugText}
        </div>
      )}

      <footer className={`gt-explore__footer${showTextFallback ? ' gt-explore__footer--typing' : ''}`}>
        <div className="gt-explore__actions">
          {offeredTarget && isGuideActive() && (
            <AccessibleButton
              data-testid="explore-guide-me"
              className="gt-control gt-btn gt-btn--primary gt-explore__guide-me"
              onClick={handleStartGuideFromOffer}
              disabled={isBusy}
              aria-label={t('ask.guideMe')}
              style={{ minWidth: '48px', minHeight: '48px' }}
            >
              {t('ask.guideMe')}
            </AccessibleButton>
          )}
          {hunt !== null && !isWalkRunning && (
            <AccessibleButton
              data-testid="explore-hunt"
              className="gt-control gt-explore__hunt"
              onPointerDown={huntTap.onPointerDown}
              onPointerUp={huntTap.onPointerUp}
              onPointerCancel={huntTap.onPointerCancel}
              onClick={huntTap.onClick}
              disabled={isBusy}
              aria-label={t('hunt.start')}
              style={{ minWidth: '48px', minHeight: '48px' }}
            >
              {t('hunt.start')}
            </AccessibleButton>
          )}
          {walk !== null && !(isWalkRunning && huntRunningRef.current) && (
            <AccessibleButton
              data-testid="explore-walk"
              className="gt-control gt-explore__walk"
              onPointerDown={walkTap.onPointerDown}
              onPointerUp={walkTap.onPointerUp}
              onPointerCancel={walkTap.onPointerCancel}
              onClick={walkTap.onClick}
              disabled={isBusy}
              aria-label={isWalkRunning ? t('walk.next') : t('walk.start')}
              style={{ minWidth: '48px', minHeight: '48px' }}
            >
              {isWalkRunning ? t('walk.next') : t('walk.start')}
            </AccessibleButton>
          )}
          <AccessibleButton
            data-testid="explore-where-am-i"
            className="gt-control gt-explore__where-am-i"
            onPointerDown={whereAmITap.onPointerDown}
            onPointerUp={whereAmITap.onPointerUp}
            onPointerCancel={whereAmITap.onPointerCancel}
            onClick={whereAmITap.onClick}
            disabled={isBusy}
            aria-label={t('explore.whereAmI')}
            style={{ minWidth: '48px', minHeight: '48px' }}
          >
            {t('explore.whereAmI')}
          </AccessibleButton>
          <AccessibleButton
            ref={askButtonRef}
            className={`gt-control gt-explore__ask${isListening ? ' gt-explore__ask--listening' : ''}`}
            aria-pressed={isListening}
            onClick={() => void handleVoiceAsk()}
            disabled={isBusy}
          >
            {t('ask.button')}
          </AccessibleButton>
          <AccessibleButton
            className="gt-control gt-explore__help"
            onPointerDown={helpTap.onPointerDown}
            onPointerUp={helpTap.onPointerUp}
            onPointerCancel={helpTap.onPointerCancel}
            onClick={helpTap.onClick}
            aria-label={t('explore.help')}
            style={{ minWidth: '48px', minHeight: '48px' }}
          >
            {t('explore.help')}
          </AccessibleButton>
          {onCorrect && (
            <AccessibleButton
              className="gt-control gt-explore__correct"
              onClick={handleCorrectClick}
              disabled={isBusy}
            >
              {t('explore.correct')}
            </AccessibleButton>
          )}
          <AccessibleButton
            ref={backButtonRef}
            className="gt-control gt-explore__back"
            onClick={handleExit}
          >
            {t('common.back')}
          </AccessibleButton>
        </div>
        {showTextFallback && (
          <form
            className="gt-explore__ask-form"
            onSubmit={(e) => {
              e.preventDefault();
              void handleTextSubmit();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !isBusy) {
                e.preventDefault();
                e.stopPropagation();
                handleCloseTextBox();
              }
            }}
          >
            <label htmlFor="gt-ask-input" className="gt-visually-hidden">
              {t('ask.placeholder')}
            </label>
            <input
              id="gt-ask-input"
              ref={textInputRef}
              type="text"
              className="gt-control gt-explore__ask-input"
              placeholder={t('ask.placeholder')}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              maxLength={500}
              disabled={isBusy}
            />
            <AccessibleButton
              type="submit"
              className="gt-control gt-explore__send"
              disabled={isBusy}
            >
              {t('ask.send')}
            </AccessibleButton>
            <AccessibleButton
              type="button"
              className="gt-control gt-explore__ask-close"
              onClick={handleCloseTextBox}
              disabled={isBusy}
            >
              {t('ask.closeBox')}
            </AccessibleButton>
          </form>
        )}
      </footer>
      {sheetOpen && (
        <StatusSheet
          text={sheetText}
          title={t('explore.readAllTitle')}
          closeLabel={t('explore.readAllClose')}
          onClose={() => {
            setSheetOpen(false);
            focusStatusOpenOrCanvas();
          }}
        />
      )}
    </main>
  );
}
