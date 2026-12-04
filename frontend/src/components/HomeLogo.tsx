/** T124: the brand mark at the top left. A Home button when onHome is given, otherwise decorative. */
import type { JSX, ReactNode } from 'react';
import { Logo } from './Logo';
import { t } from '../i18n';
import '../styles/topbar.css';

export interface HomeLogoProps { onHome?: () => void; children?: ReactNode }

export function HomeLogo({ onHome, children }: HomeLogoProps): JSX.Element {
  const mark = <Logo variant="mark" decorative height={48} className="gt-home-logo__mark" />;
  if (!onHome) return <span className="gt-home-logo" aria-hidden="true">{mark}{children}</span>;
  return (
    <button type="button" className="gt-control gt-home-logo" aria-label={t('explore.home')}
      data-testid="home-logo" onClick={onHome}>
      {mark}{children}
    </button>
  );
}
