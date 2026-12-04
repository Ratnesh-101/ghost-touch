/**
 * T131: in-page camera via getUserMedia, so Android does not discard the tab
 * the way it can when the separate camera app opens. Browser APIs live here (tech.md).
 */
import { computeTargetSize, MAX_IMAGE_SIDE } from './camera';

export const LIVE_JPEG_QUALITY = 0.9;

export function isLiveCameraAvailable(): boolean {
  if (import.meta.env.VITE_FEATURE_CAMERA === '0') return false;
  return typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';
}

export type LiveCameraFailure = 'denied' | 'failed';

export function classifyCameraError(err: unknown): LiveCameraFailure {
  const name = (err as { name?: unknown } | null)?.name;
  return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'failed';
}

export async function openRearCamera(): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } },
  });
}

export function stopStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

/** Grab the current video frame as a JPEG File, longest side <= 1600. */
export async function captureFrame(video: HTMLVideoElement): Promise<File> {
  const { width, height } = computeTargetSize(video.videoWidth, video.videoHeight, MAX_IMAGE_SIDE);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx === null) throw new Error('no-canvas');
  ctx.drawImage(video, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', LIVE_JPEG_QUALITY),
  );
  canvas.width = 0; // free canvas memory early
  canvas.height = 0;
  if (blob === null || blob.size === 0) throw new Error('no-blob');
  return new File([blob], 'camera.jpg', { type: 'image/jpeg' });
}
