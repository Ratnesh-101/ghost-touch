/** T131: full-screen in-page camera. Eyes-closed usable: spoken on open, focus trapped to 2 big buttons. */
import { useEffect, useRef, type JSX } from 'react';
import { AccessibleButton } from './AccessibleButton';
import { t } from '../i18n';
import {
  captureFrame,
  classifyCameraError,
  openRearCamera,
  stopStream,
  type LiveCameraFailure,
} from '../drivers/liveCamera';

export interface InAppCameraProps {
  onCapture: (file: File) => void;
  onCancel: () => void;
  onError: (why: LiveCameraFailure) => void;
  speak: (text: string) => void;
}

export function InAppCamera({ onCapture, onCancel, onError, speak }: InAppCameraProps): JSX.Element {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const takeRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef(false);

  const stop = (): void => {
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  useEffect(() => {
    let cancelled = false;
    takeRef.current?.focus();
    speak(t('camera.open'));
    openRearCamera().then(
      (stream) => {
        if (cancelled) {
          stopStream(stream);
          return;
        }
        streamRef.current = stream;
        const v = videoRef.current;
        if (v) {
          v.srcObject = stream;
          void v.play?.()?.catch?.(() => undefined);
        }
      },
      (err: unknown) => {
        if (cancelled) return;
        doneRef.current = true;
        onError(classifyCameraError(err));
      },
    );
    const onVis = (): void => {
      if (document.visibilityState === 'hidden' && !doneRef.current) {
        doneRef.current = true;
        stop();
        onCancel();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = (): void => {
    if (doneRef.current) return;
    doneRef.current = true;
    stop();
    onCancel();
  };

  const take = async (): Promise<void> => {
    const v = videoRef.current;
    if (doneRef.current || !v || !streamRef.current || v.videoWidth === 0) {
      speak(t('camera.notReady'));
      return;
    }
    doneRef.current = true;
    try {
      const file = await captureFrame(v);
      stop();
      onCapture(file);
    } catch {
      stop();
      onError('failed');
    }
  };

  return (
    <div
      className="gt-camera"
      role="dialog"
      aria-modal="true"
      aria-label={t('camera.title')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          cancel();
        }
        if (e.key === 'Tab') {
          const takeEl = takeRef.current;
          const btns = Array.from(e.currentTarget.querySelectorAll('button'));
          const first = btns[0];
          const last = btns[btns.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            (first ?? takeEl)?.focus();
          }
        }
      }}
    >
      <video ref={videoRef} className="gt-camera__video" playsInline muted autoPlay aria-hidden="true" />
      <div className="gt-camera__controls">
        <AccessibleButton
          ref={takeRef}
          className="gt-capture__button gt-capture__button--primary gt-camera__take"
          onClick={() => void take()}
        >
          {t('camera.take')}
        </AccessibleButton>
        <AccessibleButton
          className="gt-capture__button gt-capture__button--secondary gt-camera__cancel"
          onClick={cancel}
        >
          {t('camera.cancel')}
        </AccessibleButton>
      </div>
    </div>
  );
}
