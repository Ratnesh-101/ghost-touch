/**
 * Start — one full-screen button. Tap (or screen-reader double-tap) anywhere.
 *
 * Frankenstein's Laboratory Start Screen:
 * - Brand logo (full variant, decorative wordmark & creature mark).
 * - Friendly stitched Frankenstein phone mascot emblem (nerves, eyes, voice).
 * - Tagline ("Feel diagrams you can't see").
 * - Three organ tiles via OrganTiles: Nerves (vibration), Eyes (vision AI), Voice (speech + theremin).
 * - Huge "Wake the creature" call to action badge with idle pulse dot.
 * - Entire screen remains ONE button. Its accessible name is short ("Ghost Touch, Begin"), so a screen
 *   reader's focus announcement does not repeat the spoken Ghost Host greeting (GH-04, Requirement 53.1).
 * - All hero contents are aria-hidden="true" for screen readers.
 * - All visible strings flow through t() with full en, hi, gu translations.
 */
import { useCallback, useEffect, useRef, useState, type JSX } from 'react';
import { Logo } from '../components/Logo';
import { Mascot } from '../components/Mascot';
import { SpookyGhost } from '../components/SpookyGhost';
import { SpookyScene } from '../components/SpookyScene';
import { Seam } from '../components/lab/Seam';
import { OrganTiles, type OrganItem } from '../components/start/OrganTiles';
import { WakeIntro } from '../components/start/WakeIntro';
import { isIntroEnvOn } from '../config/features';
import type { Drivers } from '../drivers';
import {
  introPlayedThisLaunch,
  isIntroAutoplayOff,
  markIntroPlayedThisLaunch,
  markIntroSeen,
} from '../drivers/intro';
import { handleStartTap, speakIntro, speakLangOffer } from '../flow/start';
import { t } from '../i18n';

interface StartProps {
  drivers: Drivers;
  onBegin: () => void;
  onIntroDone?: () => void;
  startInIntro?: boolean;
}

export function Start({
  drivers,
  onBegin,
  onIntroDone,
  startInIntro = false,
}: StartProps): JSX.Element {
  const surface = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  const greetingHeardRef = useRef(false);
  const [phase, setPhase] = useState<'start' | 'intro'>(() =>
    startInIntro && isIntroEnvOn() ? 'intro' : 'start',
  );

  useEffect(() => {
    if (phase !== 'start') return;
    // Chrome may refuse to speak before the first tap; the tap speaks again.
    speakIntro(drivers, undefined, {
      onEnd: () => {
        greetingHeardRef.current = true;
      },
    });
    speakLangOffer(drivers);
    surface.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drivers]);

  const handleIntroDone = useCallback((): void => {
    if (onIntroDone) {
      onIntroDone();
    } else {
      onBegin();
    }
  }, [onIntroDone, onBegin]);

  const begin = (): void => {
    if (started.current) return;
    started.current = true;
    if (isIntroEnvOn() && !introPlayedThisLaunch() && !isIntroAutoplayOff()) {
      handleStartTap(drivers, undefined, { speakNext: false });
      markIntroSeen();
      markIntroPlayedThisLaunch();
      setPhase('intro');
    } else {
      handleStartTap(drivers);
      onBegin();
    }
  };

  if (phase === 'intro') {
    return (
      <WakeIntro
        drivers={drivers}
        greetingHeard={greetingHeardRef.current}
        onDone={handleIntroDone}
      />
    );
  }

  const organs: OrganItem[] = [
    {
      id: 'nerves',
      title: t('lab.organ.nerves.title'),
      line: t('lab.organ.nerves.line'),
    },
    {
      id: 'eyes',
      title: t('lab.organ.eyes.title'),
      line: t('lab.organ.eyes.line'),
    },
    {
      id: 'voice',
      title: t('lab.organ.voice.title'),
      line: t('lab.organ.voice.line'),
    },
  ];

  return (
    <button
      ref={surface}
      type="button"
      className="gt-start-surface"
      aria-label={`${t('app.name')}, ${t('start.begin')}`}
      onClick={begin}
    >
      <span className="gt-start__hero" aria-hidden="true">
        {/* Brand logo (full variant, decorative copy) */}
        <Logo variant="full" decorative className="gt-start__logo" />

        {/* Creature emblem: Frankenstein phone mascot with buzzer, eye, and theremin */}
        <span className="gt-start__creature-emblem">
          <Mascot />
        </span>

        {/* Tagline */}
        <span className="gt-start__tagline">{t('app.tagline')}</span>

        {/* Decorative lab suture seam divider */}
        <Seam className="gt-start__seam" />

        {/* Creature triad: three organ tiles */}
        <span className="gt-start__triad">
          <OrganTiles organs={organs} />
        </span>

        {/* Primary action callout badge: huge "Wake the creature" CTA */}
        <span className="gt-start__action-badge">
          <span className="gt-start__pulse-dot" />
          <span className="gt-start__hint gt-start__wake">{t('lab.start.wake')}</span>
        </span>

        {/* Accessible subhint: Touch, sound and speech */}
        <span className="gt-start__subhint">{t('lab.start.subhint')}</span>
      </span>

      {/* Decorative Halloween scene & ghost (Requirement 56): aria-hidden, hidden unless html.gt-spooky */}
      <SpookyScene />
      <SpookyGhost />
    </button>
  );
}
