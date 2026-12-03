/**
 * WakeIntro — Short, skippable onboarding intro between Start and Capture (Requirement 57, Lane T99b).
 *
 * - Focus moves to the single Skip control on mount.
 * - Any tap/click on the stage, activating Skip, or pressing Escape ends the intro immediately.
 * - Inline SVG holds every IntroElementId with `data-intro="<id>"` and `aria-hidden="true"`.
 * - Spooky fog and ghost render only when `isSpookyActive()` is true.
 * - Reduced motion renders each beat as a still card at its end state with zero anim calls.
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type JSX,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { isSpookyActive, subscribeSpooky } from '../../config/features';
import type { Drivers } from '../../drivers';
import { prefersReducedMotion, webMotionDriver } from '../../drivers/motion';
import { createIntroController, introPlan } from '../../flow/intro';
import { INTRO_TEST_IDS, type IntroElementId } from '../../flow/introTypes';
import { getLang, subscribeLang, t } from '../../i18n';
import { SpookyGhost } from '../SpookyGhost';
import { SpookyScene } from '../SpookyScene';
import '../../styles/intro.css';

export interface WakeIntroProps {
  drivers: Drivers;
  greetingHeard: boolean;
  onDone: () => void;
}

export function WakeIntro({ drivers, greetingHeard, onDone }: WakeIntroProps): JSX.Element {
  const lang = useSyncExternalStore(subscribeLang, getLang, getLang);
  const spooky = useSyncExternalStore(subscribeSpooky, isSpookyActive, isSpookyActive);
  const [reducedMotion] = useState<boolean>(() => prefersReducedMotion());
  const [beatIndex, setBeatIndex] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const controllerRef = useRef<ReturnType<typeof createIntroController> | null>(null);

  const plan = useMemo(
    () => introPlan({ spooky, reducedMotion, lang }),
    [spooky, reducedMotion, lang],
  );

  useEffect(() => {
    skipRef.current?.focus();
  }, []);

  useEffect(() => {
    const controller = createIntroController({
      drivers,
      motion: webMotionDriver,
      plan,
      lang,
      greetingHeard,
      resolveTarget: (id: IntroElementId) =>
        id.startsWith('amb')
          ? (stageRef.current?.querySelector(`[data-ambient="${id}"]`) ?? null)
          : (stageRef.current?.querySelector(`[data-intro="${id}"]`) ?? null),
      onBeat: (index: number) => setBeatIndex(index),
      onDone: () => onDoneRef.current(),
    });
    controllerRef.current = controller;
    controller.start();

    return () => {
      controller.dispose();
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }
    };
  }, [drivers, greetingHeard, lang, plan]);

  const skip = useCallback(() => {
    controllerRef.current?.skip();
  }, []);

  const handleRootKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skip();
      }
    },
    [skip],
  );

  const handleSkipClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      skip();
    },
    [skip],
  );

  const currentBeat = plan.beats[beatIndex] ?? plan.beats[0];
  const visibleSet = useMemo(
    () => new Set<IntroElementId>(currentBeat?.elements ?? []),
    [currentBeat],
  );
  const isVisible = (id: IntroElementId): 'true' | 'false' =>
    visibleSet.has(id) ? 'true' : 'false';

  const captionText =
    currentBeat?.captionTitleKey && currentBeat?.captionLineKey
      ? `${t(currentBeat.captionTitleKey)}: ${t(currentBeat.captionLineKey)}`
      : '';

  return (
    <section
      data-testid={INTRO_TEST_IDS.root}
      className="gt-intro"
      data-beat={currentBeat?.id ?? 'wake'}
      data-reduced={reducedMotion ? 'true' : 'false'}
      aria-label={t('intro.label')}
      onClick={skip}
      onKeyDown={handleRootKeyDown}
    >
      <div className="gt-intro__header">
        <button
          ref={skipRef}
          type="button"
          data-testid={INTRO_TEST_IDS.skip}
          className="gt-intro__skip"
          onClick={handleSkipClick}
        >
          {t('intro.skip')}
        </button>
      </div>

      <div ref={stageRef} data-testid={INTRO_TEST_IDS.stage} className="gt-intro__stage">
        {spooky && (
          <>
            <SpookyScene />
            <div
              className="gt-intro__fog"
              data-intro="fog"
              data-visible={isVisible('fog')}
              aria-hidden="true"
            />
            <div
              className="gt-intro__ghost"
              data-intro="ghost"
              data-visible={isVisible('ghost')}
              aria-hidden="true"
            >
              <div className="gt-intro__ghost-float" data-ambient="ambGhost">
                <SpookyGhost />
              </div>
            </div>
          </>
        )}

        <svg
          className="gt-intro__svg"
          viewBox="0 0 240 250"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <clipPath id="gt-intro-scan-clip">
              <rect x="44" y="108" width="152" height="122" />
            </clipPath>
            <linearGradient id="gt-intro-beam-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--gt-cyan)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--gt-cyan)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--gt-cyan)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gt-intro-face-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--gt-lab-charcoal)" />
              <stop offset="62%" stopColor="var(--gt-surface-raised)" />
              <stop offset="100%" stopColor="var(--gt-green-dim)" />
            </linearGradient>
            <radialGradient id="gt-intro-chin-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--gt-green-glow-strong)" />
              <stop offset="100%" stopColor="var(--gt-green)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g data-ambient="ambHead">
            {/* Glow from below the chin (lights the face from underneath) */}
            <ellipse cx="121" cy="104" rx="52" ry="14" fill="url(#gt-intro-chin-glow)" className="gt-intro__chin-glow" />

            {/* Long copper neck bolts */}
            <rect x="58" y="76" width="22" height="9" rx="1.5" className="gt-intro__bolt" />
            <rect x="54" y="74" width="6" height="13" rx="1" className="gt-intro__bolt" />
            <rect x="162" y="73" width="22" height="9" rx="1.5" className="gt-intro__bolt" />
            <rect x="182" y="71" width="6" height="13" rx="1" className="gt-intro__bolt" />

            {/* Crooked flat-topped head */}
            <path d="M78 22 L162 14 L166 74 Q164 96 144 100 L98 100 Q78 96 76 76 Z" className="gt-intro__head" />
            {/* Jagged fringe */}
            <path d="M76 34 L78 18 L163 10 L168 30 L160 36 L153 27 L146 38 L137 28 L129 39 L120 29 L111 40 L102 30 L94 39 L86 29 Z" className="gt-intro__fringe" />
            {/* Forehead scar (stitches below are separate data-intro groups) */}
            <path d="M118 45 L130 42 L142 46 L156 42" className="gt-intro__scar" />
            {/* Heavy sloped brow, angled down toward the nose */}
            <path d="M80 48 L117 57 L116 62 L80 54 Z" className="gt-intro__brow" />
            <path d="M125 57 L164 46 L164 52 L126 62 Z" className="gt-intro__brow" />
            {/* Hollow cheeks */}
            <path d="M86 78 Q92 88 90 94" className="gt-intro__crease" />
            <path d="M156 76 Q150 86 152 93" className="gt-intro__crease" />
            {/* Stitched flat mouth */}
            <path d="M100 89 L143 87" className="gt-intro__mouth" />
            <path d="M106 85 L106 93 M114 85 L114 92 M122 84 L122 92 M130 84 L130 91 M138 83 L138 91" className="gt-intro__mouth-stitch" />

            {/* Beat 1: eyes wake one at a time (A, then B), both open at the end */}
            <g data-intro="eyeA" data-visible={isVisible('eyeA')}>
              <path d="M86 68 Q100 58 114 68 Q100 77 86 68 Z" className="gt-intro__eye-socket" />
              <g data-ambient="ambIrisA">
                <circle cx="100" cy="68" r="6.2" className="gt-intro__eye-iris" />
                <ellipse cx="100" cy="68" rx="1.5" ry="5.4" className="gt-intro__eye-slit" />
              </g>
            </g>
            <g data-intro="eyeB" data-visible={isVisible('eyeB')}>
              <path d="M131 66 Q141 60 151 66 Q141 71 131 66 Z" className="gt-intro__eye-socket" />
              <g data-ambient="ambIrisB">
                <circle cx="141" cy="66" r="4.2" className="gt-intro__eye-iris" />
                <ellipse cx="141" cy="66" rx="1.1" ry="3.7" className="gt-intro__eye-slit" />
              </g>
            </g>

            {/* Beat 1: three scar stitches pull in */}
            <g data-intro="stitch1" data-visible={isVisible('stitch1')}>
              <line x1="126" y1="38" x2="128" y2="48" className="gt-intro__stitch" />
            </g>
            <g data-intro="stitch2" data-visible={isVisible('stitch2')}>
              <line x1="137" y1="39" x2="137" y2="50" className="gt-intro__stitch" />
            </g>
            <g data-intro="stitch3" data-visible={isVisible('stitch3')}>
              <line x1="149" y1="38" x2="147" y2="49" className="gt-intro__stitch" />
            </g>
          </g>

          <g data-ambient="ambDiagram">
            {/* Beats 2-4: Triangle diagram stage + tether from creature to corner B */}
            <g data-intro="triangle" data-visible={isVisible('triangle')}>
              <path d="M 121 100 C 121 108, 124 112, 124 122" className="gt-intro__tether" />
              <polygon points="64,212 124,122 176,212" className="gt-intro__triangle-shape" />
            </g>

            {/* Beat 2: Nerve line draws from corner A to corner B */}
            <line
              data-intro="nerveLine"
              data-visible={isVisible('nerveLine')}
              x1="64"
              y1="212"
              x2="124"
              y2="122"
              pathLength={100}
              strokeDasharray="100"
              className="gt-intro__nerve-line"
            />

            {/* Beat 3: Soft scan beam sweeps across the triangle */}
            <g clipPath="url(#gt-intro-scan-clip)">
              <g data-intro="beam" data-visible={isVisible('beam')}>
                <rect x="106" y="108" width="28" height="122" fill="url(#gt-intro-beam-grad)" />
                <line x1="120" y1="110" x2="120" y2="228" className="gt-intro__beam-line" />
              </g>
            </g>

            {/* Beat 3: Corners A, B, C light up as the beam passes */}
            <g data-intro="cornerA" data-visible={isVisible('cornerA')}>
              <g data-ambient="ambHaloA">
                <circle cx="64" cy="212" r="9.5" className="gt-intro__corner-halo" />
              </g>
              <circle cx="64" cy="212" r="4.5" className="gt-intro__corner-dot" />
            </g>
            <g data-intro="cornerB" data-visible={isVisible('cornerB')}>
              <g data-ambient="ambHaloB">
                <circle cx="124" cy="122" r="9.5" className="gt-intro__corner-halo" />
              </g>
              <circle cx="124" cy="122" r="4.5" className="gt-intro__corner-dot" />
            </g>
            <g data-intro="cornerC" data-visible={isVisible('cornerC')}>
              <g data-ambient="ambHaloC">
                <circle cx="176" cy="212" r="9.5" className="gt-intro__corner-halo" />
              </g>
              <circle cx="176" cy="212" r="4.5" className="gt-intro__corner-dot" />
            </g>

            {/* Beat 4: Three sound-wave arcs rising from corner A + label A */}
            <g data-ambient="ambWaves">
              <path
                data-intro="wave1"
                data-visible={isVisible('wave1')}
                d="M 52 198 A 18 18 0 0 0 48 220"
                className="gt-intro__wave"
              />
              <path
                data-intro="wave2"
                data-visible={isVisible('wave2')}
                d="M 43 190 A 28 28 0 0 0 38 226"
                className="gt-intro__wave"
              />
              <path
                data-intro="wave3"
                data-visible={isVisible('wave3')}
                d="M 34 182 A 38 38 0 0 0 28 232"
                className="gt-intro__wave"
              />
            </g>
            <text
              data-intro="labelA"
              data-visible={isVisible('labelA')}
              x="64"
              y="238"
              textAnchor="middle"
              className="gt-intro__label-a"
            >
              A
            </text>
          </g>
        </svg>

        <div className="gt-intro__copy">
          {currentBeat?.id === 'wake' && (
            <p data-testid={INTRO_TEST_IDS.greeting} className="gt-intro__greeting">
              {t('host.intro.greeting')}
            </p>
          )}
          <p
            data-testid={INTRO_TEST_IDS.caption}
            data-intro="caption"
            className="gt-intro__caption"
            // Spoken by the app when it can speak, so not live then (never both, Requirement 53.21).
            aria-live={drivers.speech.canSpeak ? undefined : 'polite'}
            aria-atomic={drivers.speech.canSpeak ? undefined : true}
          >
            {captionText}
          </p>
          <div className="gt-intro__dots" aria-hidden="true">
            {plan.beats.map((beat, index) => (
              <span
                key={beat.id}
                className={
                  index === beatIndex ? 'gt-intro__dot gt-intro__dot--active' : 'gt-intro__dot'
                }
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
