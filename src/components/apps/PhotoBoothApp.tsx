"use client";

import { useEffect, useRef, useState } from "react";
import {
  BOOTH_EFFECTS,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  composeStrip,
  frameFromSource,
  paintBoothFrame,
  type BoothEffectId,
} from "@/components/apps/photoBoothCanvas";
import { rememberStrip, type PhotoBoothSave } from "@/content/photoBoothStorage";

type CameraState =
  | "requesting"
  | "live"
  | "resume"
  | "denied"
  | "missing"
  | "busy"
  | "unsupported";
type View = "live" | "effects" | "review";
type CaptureKind = "single" | "strip";
type FilmFrame = {
  readonly id: string;
  readonly kind: CaptureKind;
  readonly image: string;
};

const COUNTDOWN_MS = 1000;
const FRAME_GAP_MS = 300;
const TILE_WIDTH = 160;
const TILE_HEIGHT = 120;
const DENIED_MESSAGE = "Camera access is off";
const MISSING_MESSAGE = "No camera was found on this device.";
const BUSY_MESSAGE = "The camera is in use by another app.";
const UNSUPPORTED_MESSAGE =
  "This browser cannot open a camera. Use a photo from this device instead.";

function stopStream(stream: MediaStream | null) {
  if (!stream) {
    return;
  }
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

function shouldRetry(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "OverconstrainedError" || error.name === "NotFoundError")
  );
}

function cameraFailure(error: unknown): CameraState {
  if (!(error instanceof DOMException)) {
    return "denied";
  }
  if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
    return "denied";
  }
  if (error.name === "NotFoundError" || error.name === "OverconstrainedError") {
    return "missing";
  }
  if (error.name === "NotReadableError" || error.name === "AbortError") {
    return "busy";
  }
  return "denied";
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `booth-${Date.now()}`;
}

function isBoothRoute(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  const path = window.location.pathname;
  return path === "/photo-booth/" || path === "/photo-booth" || path.endsWith("/photo-booth/");
}

export function PhotoBoothApp() {
  const [camera, setCamera] = useState<CameraState>("requesting");
  const [view, setView] = useState<View>("live");
  const [effect, setEffect] = useState<BoothEffectId>("normal");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [canSwitch, setCanSwitch] = useState(false);
  const [filmstrip, setFilmstrip] = useState<FilmFrame[]>([]);
  const aliveRef = useRef(true);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingRef = useRef<Promise<MediaStream> | null>(null);
  const tokenRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());
  const rafRef = useRef(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const liveRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const tileRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const kindRef = useRef<CaptureKind>("single");
  const effectRef = useRef<BoothEffectId>("normal");
  const viewRef = useRef<View>("live");
  const cameraRef = useRef<CameraState>("requesting");
  const mirrorRef = useRef(true);
  const facingRef = useRef<"user" | "environment">("user");
  const deviceIdRef = useRef<string | undefined>(undefined);
  const devicesRef = useRef<MediaDeviceInfo[]>([]);
  const startCameraRef = useRef<() => Promise<void>>(async () => undefined);

  function dropHardware() {
    tokenRef.current += 1;
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    pendingRef.current = null;
    const stream = streamRef.current;
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    stopStream(stream);
  }

  async function refreshDevices() {
    if (!navigator.mediaDevices?.enumerateDevices) {
      setCanSwitch(false);
      return;
    }
    try {
      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(
        (device) => device.kind === "videoinput",
      );
      devicesRef.current = devices;
      if (aliveRef.current) {
        setCanSwitch(devices.length > 1);
      }
    } catch {
      if (aliveRef.current) {
        setCanSwitch(false);
      }
    }
  }

  async function startCamera() {
    if (!isBoothRoute() || document.visibilityState === "hidden") {
      return;
    }
    if (streamRef.current || pendingRef.current) {
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamera("unsupported");
      return;
    }

    const generation = ++tokenRef.current;
    setStatus(null);
    setCountdown(null);
    setCamera("requesting");

    const videoConstraint: MediaTrackConstraints = deviceIdRef.current
      ? { deviceId: { exact: deviceIdRef.current } }
      : { facingMode: facingRef.current };
    const constraints = {
      video: videoConstraint,
      audio: false,
    };

    try {
      let request = navigator.mediaDevices.getUserMedia(constraints);
      pendingRef.current = request;
      let stream: MediaStream;
      try {
        stream = await request;
      } catch (error) {
        if (!aliveRef.current || pendingRef.current !== request || generation !== tokenRef.current) {
          return;
        }
        if (!shouldRetry(error)) {
          throw error;
        }
        request = navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        pendingRef.current = request;
        stream = await request;
      }

      if (!aliveRef.current || pendingRef.current !== request || generation !== tokenRef.current) {
        stopStream(stream);
        return;
      }

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const facing = track?.getSettings?.().facingMode;
      mirrorRef.current = facing !== "environment";
      if (facing === "environment" || facing === "user") {
        facingRef.current = facing;
      }
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });
      if (!aliveRef.current || generation !== tokenRef.current) {
        stopStream(stream);
        if (streamRef.current === stream) {
          streamRef.current = null;
        }
        return;
      }
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        try {
          await video.play();
          if (aliveRef.current && generation === tokenRef.current) {
            setCamera("live");
          }
        } catch {
          if (aliveRef.current && generation === tokenRef.current) {
            setCamera("resume");
          }
        }
      } else if (aliveRef.current && generation === tokenRef.current) {
        setCamera("live");
      }
      if (!aliveRef.current || generation !== tokenRef.current) {
        stopStream(stream);
        if (streamRef.current === stream) {
          streamRef.current = null;
        }
        return;
      }
      await refreshDevices();
    } catch (error) {
      if (!aliveRef.current || generation !== tokenRef.current) {
        return;
      }
      setCamera(cameraFailure(error));
    } finally {
      if (generation === tokenRef.current) {
        pendingRef.current = null;
      }
    }
  }

  useEffect(() => {
    startCameraRef.current = startCamera;
    effectRef.current = effect;
    viewRef.current = view;
    cameraRef.current = camera;
  });

  useEffect(() => {
    aliveRef.current = true;
    if (isBoothRoute()) {
      void startCameraRef.current();
    }

    function onVisibility() {
      if (document.visibilityState === "hidden") {
        dropHardware();
        setCountdown(null);
        setCamera((current) => {
          if (
            current === "denied" ||
            current === "missing" ||
            current === "busy" ||
            current === "unsupported"
          ) {
            return current;
          }
          return "requesting";
        });
        setView((current) => (current === "review" ? current : "live"));
        return;
      }
      if (isBoothRoute() && !streamRef.current) {
        void startCameraRef.current();
      }
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      aliveRef.current = false;
      document.removeEventListener("visibilitychange", onVisibility);
      dropHardware();
    };
  }, []);

  useEffect(() => {
    if (camera !== "live" && camera !== "resume") {
      return;
    }
    let active = true;
    const tick = () => {
      if (!active) {
        return;
      }
      const video = videoRef.current;
      if (video && video.videoWidth > 0 && video.videoHeight > 0) {
        const mirror = mirrorRef.current;
        if (viewRef.current === "effects") {
          BOOTH_EFFECTS.forEach((item, index) => {
            const tile = tileRefs.current[index];
            if (!tile) {
              return;
            }
            if (tile.width !== TILE_WIDTH) {
              tile.width = TILE_WIDTH;
            }
            if (tile.height !== TILE_HEIGHT) {
              tile.height = TILE_HEIGHT;
            }
            paintBoothFrame(
              tile,
              video,
              video.videoWidth,
              video.videoHeight,
              mirror,
              item.id,
            );
          });
        } else if (viewRef.current === "live") {
          const live = liveRef.current;
          if (live) {
            if (live.width !== FRAME_WIDTH) {
              live.width = FRAME_WIDTH;
            }
            if (live.height !== FRAME_HEIGHT) {
              live.height = FRAME_HEIGHT;
            }
            paintBoothFrame(
              live,
              video,
              video.videoWidth,
              video.videoHeight,
              mirror,
              effectRef.current,
            );
          }
        }
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [camera]);

  function delay(ms: number, generation: number) {
    return new Promise<void>((resolve) => {
      if (generation !== tokenRef.current) {
        resolve();
        return;
      }
      const id = window.setTimeout(() => {
        timersRef.current.delete(id);
        resolve();
      }, ms);
      timersRef.current.add(id);
    });
  }

  function rememberCapture(preview: HTMLCanvasElement, kind: CaptureKind) {
    const image = preview.toDataURL("image/jpeg", 0.72);
    setFilmstrip((current) => [{ id: createId(), kind, image }, ...current].slice(0, 12));
  }

  function showFrames(frames: readonly HTMLCanvasElement[], kind: CaptureKind) {
    const preview = previewRef.current;
    if (!preview) {
      return;
    }
    const composed = composeStrip(frames);
    preview.width = composed.width;
    preview.height = composed.height;
    const context = preview.getContext("2d");
    if (!context) {
      return;
    }
    context.drawImage(composed, 0, 0);
    kindRef.current = kind;
    rememberCapture(preview, kind);
    setCountdown(null);
    setStatus(null);
    setView("review");
  }

  function captureVideoFrame(): HTMLCanvasElement | null {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    return frameFromSource(
      video,
      video.videoWidth,
      video.videoHeight,
      mirrorRef.current,
      effectRef.current,
    );
  }

  function takePhoto() {
    const frame = captureVideoFrame();
    if (!frame) {
      setStatus("The camera has no picture yet.");
      return;
    }
    showFrames([frame], "single");
  }

  async function takeStrip() {
    const generation = tokenRef.current;
    if (!streamRef.current || videoRef.current?.videoWidth === 0) {
      setStatus("The camera has no picture yet.");
      return;
    }
    setView("live");
    setCountdown(3);
    setStatus(null);
    for (const step of [3, 2, 1]) {
      if (generation !== tokenRef.current) {
        return;
      }
      setCountdown(step);
      await delay(COUNTDOWN_MS, generation);
    }
    if (generation !== tokenRef.current) {
      return;
    }
    setCountdown(null);
    const frames: HTMLCanvasElement[] = [];
    for (let index = 0; index < 3; index += 1) {
      if (generation !== tokenRef.current) {
        return;
      }
      const frame = captureVideoFrame();
      if (!frame) {
        setStatus("The camera has no picture yet.");
        setView("live");
        return;
      }
      frames.push(frame);
      if (index < 2) {
        await delay(FRAME_GAP_MS, generation);
      }
    }
    if (generation !== tokenRef.current) {
      return;
    }
    showFrames(frames, "strip");
  }

  function retake() {
    setStatus(null);
    setCountdown(null);
    if (streamRef.current) {
      setView("live");
      return;
    }
    setView("live");
    if (
      cameraRef.current === "denied" ||
      cameraRef.current === "missing" ||
      cameraRef.current === "busy" ||
      cameraRef.current === "unsupported"
    ) {
      return;
    }
    void startCamera();
  }

  function clearSession() {
    setFilmstrip([]);
    setStatus(null);
    setCountdown(null);
    if (streamRef.current) {
      setView("live");
      return;
    }
    setView("live");
  }

  async function onPickFiles(list: FileList | null, kind: CaptureKind) {
    if (!list || list.length === 0) {
      return;
    }
    const files = [...list];
    if (kind === "strip" && files.length < 3) {
      setStatus("Choose three photos to build a strip.");
      return;
    }
    const chosen = kind === "strip" ? files.slice(0, 3) : files.slice(0, 1);
    try {
      const bitmaps = await Promise.all(chosen.map((file) => createImageBitmap(file)));
      if (!aliveRef.current) {
        return;
      }
      showFrames(
        bitmaps.map((bitmap) =>
          frameFromSource(bitmap, bitmap.width, bitmap.height, false, effectRef.current),
        ),
        kind,
      );
    } catch {
      if (aliveRef.current) {
        setStatus("That photo could not be read.");
      }
    }
  }

  function saveLocally() {
    const preview = previewRef.current;
    if (!preview) {
      return;
    }
    const save: PhotoBoothSave = {
      id: createId(),
      kind: kindRef.current,
      createdAt: new Date().toISOString(),
      image: preview.toDataURL("image/jpeg", 0.85),
    };
    setStatus(
      rememberStrip(save)
        ? "Saved on this device."
        : "This device blocked saving the photo. Download still works.",
    );
  }

  async function download() {
    const preview = previewRef.current;
    if (!preview) {
      return;
    }
    const blob = await new Promise<Blob | null>((resolve) => {
      preview.toBlob((result) => resolve(result), "image/jpeg", 0.85);
    });
    if (!blob) {
      setStatus("The photo could not be downloaded.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = kindRef.current === "strip" ? "photo-booth-strip.jpg" : "photo-booth.jpg";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function resumePlayback() {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    try {
      await video.play();
      setCamera("live");
    } catch {
      setCamera("resume");
    }
  }

  async function switchCamera() {
    const devices = devicesRef.current;
    if (devices.length < 2) {
      return;
    }
    const currentId =
      deviceIdRef.current ?? streamRef.current?.getVideoTracks()[0]?.getSettings?.().deviceId;
    const currentIndex = Math.max(
      0,
      devices.findIndex((device) => device.deviceId === currentId),
    );
    const next = devices[(currentIndex + 1) % devices.length];
    dropHardware();
    deviceIdRef.current = next.deviceId;
    facingRef.current = facingRef.current === "user" ? "environment" : "user";
    mirrorRef.current = facingRef.current !== "environment";
    await startCamera();
  }

  function openFilmFrame(frame: FilmFrame) {
    const preview = previewRef.current;
    if (!preview) {
      return;
    }
    const image = new Image();
    image.onload = () => {
      preview.width = image.naturalWidth;
      preview.height = image.naturalHeight;
      const context = preview.getContext("2d");
      if (!context) {
        return;
      }
      context.drawImage(image, 0, 0);
      kindRef.current = frame.kind;
      setView("review");
    };
    image.src = frame.image;
  }

  const fallback =
    camera === "denied" ||
    camera === "missing" ||
    camera === "busy" ||
    camera === "unsupported";
  const cameraReady = camera === "live" || camera === "resume";
  const showLive = cameraReady && view === "live";
  const showEffects = cameraReady && view === "effects";
  const fallbackMessage =
    camera === "denied"
      ? DENIED_MESSAGE
      : camera === "missing"
        ? MISSING_MESSAGE
        : camera === "busy"
          ? BUSY_MESSAGE
          : UNSUPPORTED_MESSAGE;

  return (
    <div className="booth">
      <video
        ref={videoRef}
        className="booth-source"
        data-testid="booth-video"
        playsInline
        muted
        autoPlay
        aria-label="Camera preview"
      />

      {showEffects && (
        <div className="booth-effects" data-testid="booth-effects">
          {BOOTH_EFFECTS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              className="booth-effect"
              aria-pressed={effect === item.id}
              onClick={() => {
                setEffect(item.id);
                setView("live");
              }}
            >
              <canvas
                ref={(node) => {
                  tileRefs.current[index] = node;
                }}
                width={TILE_WIDTH}
                height={TILE_HEIGHT}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
      <div className="booth-stage" hidden={showEffects}>
        <canvas
          ref={liveRef}
          className="booth-live"
          data-testid="booth-live"
          width={FRAME_WIDTH}
          height={FRAME_HEIGHT}
          hidden={!showLive}
          aria-label="Live preview"
        />
        <canvas
          ref={previewRef}
          className="booth-preview"
          data-testid="booth-preview"
          hidden={view !== "review"}
        />
        {camera === "requesting" && (
          <div className="booth-overlay" data-testid="booth-requesting">
            <p>Asking for the camera…</p>
          </div>
        )}
        {camera === "resume" && view !== "review" && (
          <div className="booth-overlay">
            <button type="button" className="booth-button" onClick={() => void resumePlayback()}>
              Resume camera
            </button>
          </div>
        )}
        {fallback && view !== "review" && (
          <div className="booth-overlay booth-denied" data-testid="booth-denied">
            <p>{fallbackMessage}</p>
            {camera !== "unsupported" && (
              <button
                type="button"
                className="booth-button"
                onClick={() => {
                  dropHardware();
                  void startCamera();
                }}
              >
                Retry
              </button>
            )}
          </div>
        )}
        {countdown !== null && (
          <p className="booth-countdown tabular-nums" data-testid="booth-countdown" aria-live="polite">
            {countdown}
          </p>
        )}
      </div>

      {status && (
        <p className="booth-status" data-testid="booth-status" role="status">
          {status}
        </p>
      )}

      {filmstrip.length > 0 && (
        <div className="booth-filmstrip" data-testid="booth-filmstrip">
          {filmstrip.map((frame) => (
            <button
              key={frame.id}
              type="button"
              className="booth-thumb"
              onClick={() => openFilmFrame(frame)}
              aria-label="Open capture"
            >
              {/* Session thumbnails are local data URLs, not remote assets. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={frame.image} alt="" />
            </button>
          ))}
        </div>
      )}

      <div className="booth-controls">
        {cameraReady && view === "live" && (
          <>
            <button
              type="button"
              className="booth-shutter"
              onClick={takePhoto}
              disabled={countdown !== null}
              aria-label="Take photo"
            />
            <button
              type="button"
              className="booth-button"
              onClick={() => setView("effects")}
              disabled={countdown !== null}
            >
              Effects
            </button>
            <button
              type="button"
              className="booth-button"
              onClick={() => void takeStrip()}
              disabled={countdown !== null}
            >
              Three-shot strip
            </button>
          </>
        )}
        {cameraReady && view === "effects" && (
          <button type="button" className="booth-button" onClick={() => setView("live")}>
            Close effects
          </button>
        )}
        {cameraReady && view === "live" && effect !== "normal" && (
          <button type="button" className="booth-button" onClick={() => setView("effects")}>
            Back to effects
          </button>
        )}
        {view === "review" && (
          <>
            <button type="button" className="booth-button" onClick={retake}>
              Retake
            </button>
            <button type="button" className="booth-button" onClick={saveLocally}>
              Save on this device
            </button>
            <button type="button" className="booth-button" onClick={() => void download()}>
              Download
            </button>
            {cameraReady && (
              <button type="button" className="booth-button" onClick={() => setView("effects")}>
                Effects
              </button>
            )}
          </>
        )}
        {canSwitch && cameraReady && view !== "review" && (
          <button type="button" className="booth-button" onClick={() => void switchCamera()}>
            Switch camera
          </button>
        )}
        {(filmstrip.length > 0 || view === "review") && (
          <button type="button" className="booth-button" onClick={clearSession}>
            Clear
          </button>
        )}
        {fallback && (
          <>
            <label className="booth-file">
              Use a photo from this device
              <input
                className="booth-file-input"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  void onPickFiles(event.target.files, "single");
                  event.target.value = "";
                }}
              />
            </label>
            <label className="booth-file">
              Build a strip from photos
              <input
                className="booth-file-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => {
                  void onPickFiles(event.target.files, "strip");
                  event.target.value = "";
                }}
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
}
