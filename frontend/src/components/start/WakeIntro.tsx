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
        stageRef.current?.querySelector(`[data-intro="${id}"]`) ?? null,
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
              <SpookyGhost />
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
            <radialGradient id="gt-intro-hero-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--gt-green-glow)" stopOpacity="0.85" />
              <stop offset="55%" stopColor="var(--gt-green-subtle)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--gt-green)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft static halo behind the creature */}
          <circle
            cx="120"
            cy="49"
            r="54"
            fill="url(#gt-intro-hero-halo)"
            className="gt-intro__hero-halo"
          />

          {/* Creature chassis (top of stage) */}
          <rect x="74" y="42" width="7" height="14" rx="2" className="gt-intro__bolt" />
          <rect x="159" y="42" width="7" height="14" rx="2" className="gt-intro__bolt" />
          <rect x="82" y="12" width="76" height="74" rx="16" className="gt-intro__chassis" />
          <rect x="90" y="20" width="60" height="58" rx="10" className="gt-intro__screen-bezel" />

          {/* Beat 1: Creature eye opening */}
          <g data-intro="eye" data-visible={isVisible('eye')}>
            <circle cx="120" cy="48" r="17" className="gt-intro__eye-ring" />
            <path d="M 107 37 Q 120 31 133 37" className="gt-intro__eye-brow" />
            <circle cx="120" cy="49" r="7.5" className="gt-intro__eye-pupil" />
            <circle cx="117.5" cy="46.5" r="2.2" className="gt-intro__eye-glint" />
          </g>

          {/* Beat 1: Three stitches glowing in sequence */}
          <g data-intro="stitch1" data-visible={isVisible('stitch1')}>
            <line x1="84" y1="24" x2="94" y2="14" className="gt-intro__stitch" />
            <line x1="85" y1="15" x2="93" y2="23" className="gt-intro__stitch" />
          </g>
          <g data-intro="stitch2" data-visible={isVisible('stitch2')}>
            <line x1="146" y1="14" x2="156" y2="24" className="gt-intro__stitch" />
            <line x1="147" y1="23" x2="155" y2="15" className="gt-intro__stitch" />
          </g>
          <g data-intro="stitch3" data-visible={isVisible('stitch3')}>
            <line x1="146" y1="84" x2="156" y2="74" className="gt-intro__stitch" />
            <line x1="147" y1="75" x2="155" y2="83" className="gt-intro__stitch" />
          </g>

          {/* Beats 2-4: Triangle diagram stage + tether from creature to corner B */}
          <g data-intro="triangle" data-visible={isVisible('triangle')}>
            <path d="M 120 86 C 120 102, 124 106, 124 122" className="gt-intro__tether" />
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
            <circle cx="64" cy="212" r="9.5" className="gt-intro__corner-halo" />
            <circle cx="64" cy="212" r="4.5" className="gt-intro__corner-dot" />
          </g>
          <g data-intro="cornerB" data-visible={isVisible('cornerB')}>
            <circle cx="124" cy="122" r="9.5" className="gt-intro__corner-halo" />
            <circle cx="124" cy="122" r="4.5" className="gt-intro__corner-dot" />
          </g>
          <g data-intro="cornerC" data-visible={isVisible('cornerC')}>
            <circle cx="176" cy="212" r="9.5" className="gt-intro__corner-halo" />
            <circle cx="176" cy="212" r="4.5" className="gt-intro__corner-dot" />
          </g>

          {/* Beat 4: Three sound-wave arcs rising from corner A + label A */}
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
