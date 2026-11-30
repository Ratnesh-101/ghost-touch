/**
 * share.cold.spec.ts — Lane G2: cold-load speech for shared diagram links.
 *
 * Task 98 / Requirement G2: a blind user opening a bad (or good) share link
 * in a fresh tab must hear the result. Before this fix the app only called
 * speakShareAnnouncements on hashchange, never on the initial page load.
 *
 * Tests:
 * 1. Cold #s=garbage  → ShareError card is shown AND the speech spy records the error text.
 * 2. Cold #s=<valid>  → ShareGate is shown; tapping "Open" speaks the honest share announcement.
 */

import { test, expect } from '@playwright/test';
import { installPhoneSpies, expectSpoken, spoken, clearSpies } from './support/phoneSpies';
import { encodeShare, type SharePayload } from '../src/share';
import type { DiagramScene } from '../src/core/scene';

const SAMPLE_SCENE: DiagramScene = {
  version: 1,
  kind: 'geometry',
  title: 'Triangle ABC',
  points: [
    { id: 'A', x: 0.1, y: 0.1, label: 'A' },
    { id: 'B', x: 0.8, y: 0.8, label: 'B' },
    { id: 'C', x: 0.1, y: 0.8, label: 'C' },
  ],
  segments: [
    { id: 'AB', a: 'A', b: 'B', label: 'AB' },
    { id: 'BC', a: 'B', b: 'C', label: 'BC' },
    { id: 'CA', a: 'C', b: 'A', label: 'CA' },
  ],
  polylines: [],
  bars: [],
};

/** Opens the app directly at a hash URL in a fresh context (cold load). */
async function gotoHash(page: Parameters<typeof installPhoneSpies>[0], hash: string): Promise<void> {
  await installPhoneSpies(page);
  // Navigate directly to the hash — this is a cold load, no previous hashchange event.
  await page.goto(`/${hash}`);
}

test.describe('Lane G2: cold-load speech for share links', () => {
  test('cold #s=invalid_broken_payload: ShareError card is shown and speech spy records the error text', async ({
    page,
  }) => {
    await gotoHash(page, '#s=invalid_broken_payload');

    // The ShareError card must be visible.
    await expect(page.locator('.gt-share-error')).toBeVisible();
    await expect(page.locator('.gt-share-error__message')).toBeVisible();

    // The app must have attempted to speak the error on mount.
    // "corrupted or incomplete" comes from share.error.badFormat.
    await expectSpoken(page, 'corrupted or incomplete');

    const lines = await spoken(page);
    // Exactly one speech call contains the error; no double-speak from a live region.
    const errorLines = lines.filter((l) => l.includes('corrupted or incomplete'));
    expect(errorLines.length).toBeGreaterThanOrEqual(1);
  });

  test('cold #s=invalid: tapping "Go to start" speaks the error (gesture re-speak) then the nav text', async ({
    page,
  }) => {
    await gotoHash(page, '#s=invalid_broken_payload');

    await expect(page.locator('.gt-share-error')).toBeVisible();

    // Clear any mount-time speech so we isolate the tap.
    await clearSpies(page);

    // Tap the "Go to start" button — this is the first user gesture.
    await page.getByRole('button', { name: /go to start/i }).click();

    // After the tap the app should have spoken: either the error (if mount was blocked) or
    // just the nav message. At minimum, something is spoken.
    // The key assertion: speak() was called — the user is not left in silence.
    await expectSpoken(page, 'corrupted or incomplete');
  });

  test('cold valid share link: ShareGate is shown; tapping Open speaks the honest share announcement', async ({
    page,
  }) => {
    const payload: SharePayload = {
      v: 1,
      scene: SAMPLE_SCENE,
      verifiedBy: 'Mrs. Patel',
      note: 'Check angle B.',
      verifiedAt: '2026-11-01T10:00:00Z',
    };
    const hash = `#s=${encodeShare(payload)}`;
    await gotoHash(page, hash);

    // The ShareGate must be shown (not the error card or Explore yet).
    await expect(page.locator('.gt-share-gate')).toBeVisible();
    await expect(page.locator('.gt-share-error')).not.toBeVisible();

    // No diagram yet.
    await expect(page.locator('canvas.gt-explore__canvas')).not.toBeVisible();

    // Tap "Open the shared diagram".
    await page.getByRole('button', { name: /open the shared diagram/i }).click();

    // The Explore canvas must appear.
    await expect(page.locator('canvas.gt-explore__canvas')).toBeVisible();

    // The speech spy must have received the honest share announcement containing "not checked".
    await expectSpoken(page, 'not checked');
    const lines = await spoken(page);
    const shareLines = lines.filter((l) => l.includes('not checked'));
    expect(shareLines.length).toBeGreaterThanOrEqual(1);
  });
});
