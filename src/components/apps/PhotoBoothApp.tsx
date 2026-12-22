"use client";

import { useEffect, useRef, useState } from "react";
import {
  composeStrip,
  frameFromSource,
} from "@/components/apps/photoBoothCanvas";
import { rememberStrip, type PhotoBoothSave } from "@/content/photoBoothStorage";

type Phase = "idle" | "requesting" | "live" | "countdown" | "review" | "denied";
type CaptureKind = "single" | "strip";

const COUNTDOWN_MS = 1000;
const FRAME_GAP_MS = 300;
const BLOCKED_MESSAGE =
  "The camera is blocked or unavailable. Retry, or use a photo from this device.";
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

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `booth-${Date.now()}`;
}

export function PhotoBoothApp() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [deniedMessage, setDeniedMessage] = useState(BLOCKED_MESSAGE);
  const aliveRef = useRef(true);
  const streamRef = useRef<MediaStream | null>(null);
  const pendingRef = useRef<Promise<MediaStream> | null>(null);
  const tokenRef = useRef(0);
  const timersRef = useRef<Set<number>>(new Set());
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const kindRef = useRef<CaptureKind>("single");
  const blockedRef = useRef(false);

  function dropHardware() {
    tokenRef.current += 1;
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current.clear();
    pendingRef.current = null;
    const stream = streamRef.current;
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    stopStream(stream);
  }

  useEffect(() => {
    aliveRef.current = true;

    function onVisibility() {
      if (document.visibilityState !== "hidden") {
        return;
      }
      dropHardware();
      setCountdown(null);
      setPhase((current) => {
        if (current === "review" || current === "denied") {
          return current;
        }
        return "idle";
      });
    }

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      aliveRef.current = false;
      document.removeEventListener("visibilitychange", onVisibility);
      dropHardware();
    };
  }, []);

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
    setCountdown(null);
    setStatus(null);
    setPhase("review");
  }

  function captureVideoFrame(): HTMLCanvasElement | null {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }
    return frameFromSource(video, video.videoWidth, video.videoHeight, true);
  }

  async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
      blockedRef.current = true;
      setDeniedMessage(UNSUPPORTED_MESSAGE);
      setPhase("denied");
      return;
    }

    const generation = ++tokenRef.current;
    setStatus(null);
    setCountdown(null);
    setPhase("requesting");

    const constraints = {
      video: { facingMode: "user" as const },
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
      blockedRef.current = false;
      setPhase("live");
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
        } catch {
          // A rejected play() can still leave a readable frame on the element.
        }
      }
      if (!aliveRef.current || generation !== tokenRef.current) {
        stopStream(stream);
        if (streamRef.current === stream) {
          streamRef.current = null;
        }
      }
    } catch {
      if (!aliveRef.current || generation !== tokenRef.current) {
        return;
      }
      blockedRef.current = true;
      setDeniedMessage(BLOCKED_MESSAGE);
      setPhase("denied");
    } finally {
      if (generation === tokenRef.current) {
        pendingRef.current = null;
      }
    }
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
    setPhase("countdown");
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
        setPhase("live");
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
      setPhase("live");
      return;
    }
    setPhase(blockedRef.current ? "denied" : "idle");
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
        bitmaps.map((bitmap) => frameFromSource(bitmap, bitmap.width, bitmap.height, false)),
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

  const showVideo = phase === "live" || phase === "countdown";
  const showFiles = phase === "idle" || phase === "denied";

  return (
    <div className="booth">
      <div className="booth-stage">
        <video
          ref={videoRef}
          className="booth-video"
          data-testid="booth-video"
          playsInline
          muted
          autoPlay
          hidden={!showVideo}
          aria-label="Camera preview"
        />
        <canvas
          ref={previewRef}
          className="booth-preview"
          data-testid="booth-preview"
          hidden={phase !== "review"}
        />
        {countdown !== null && (
          <p className="booth-countdown tabular-nums" data-testid="booth-countdown" aria-live="polite">
            {countdown}
          </p>
        )}
      </div>

      {phase === "requesting" && <p className="booth-status">Asking for the camera…</p>}

      {phase === "denied" && (
        <div data-testid="booth-denied">
          <p>{deniedMessage}</p>
        </div>
      )}

      {status && (
        <p className="booth-status" data-testid="booth-status" role="status">
          {status}
        </p>
      )}

      <div className="booth-actions">
        {phase === "idle" && (
          <button type="button" className="booth-button" onClick={() => void startCamera()}>
            Start camera
          </button>
        )}
        {phase === "denied" && (
          <button type="button" className="booth-button" onClick={() => void startCamera()}>
            Retry
          </button>
        )}
        {(phase === "live" || phase === "countdown") && (
          <>
            <button
              type="button"
              className="booth-button"
              onClick={takePhoto}
              disabled={phase === "countdown"}
            >
              Take photo
            </button>
            <button
              type="button"
              className="booth-button"
              onClick={() => void takeStrip()}
              disabled={phase === "countdown"}
            >
              Three-shot strip
            </button>
          </>
        )}
        {phase === "review" && (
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
          </>
        )}
        {showFiles && (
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
