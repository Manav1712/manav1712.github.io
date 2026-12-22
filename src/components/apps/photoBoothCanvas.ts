export const FRAME_WIDTH = 480;
export const FRAME_HEIGHT = 360;
export const STRIP_PAD = 18;
export const STRIP_GAP = 12;

export function outputSize(frameCount: number): { width: number; height: number } {
  if (frameCount <= 1) {
    return { width: FRAME_WIDTH, height: FRAME_HEIGHT };
  }
  return {
    width: FRAME_WIDTH + STRIP_PAD * 2,
    height: STRIP_PAD * 2 + frameCount * FRAME_HEIGHT + (frameCount - 1) * STRIP_GAP,
  };
}

export function drawCover(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  destX: number,
  destY: number,
  destWidth: number,
  destHeight: number,
) {
  if (sourceWidth <= 0 || sourceHeight <= 0) {
    return;
  }
  const scale = Math.max(destWidth / sourceWidth, destHeight / sourceHeight);
  const cropWidth = destWidth / scale;
  const cropHeight = destHeight / scale;
  const cropX = (sourceWidth - cropWidth) / 2;
  const cropY = (sourceHeight - cropHeight) / 2;
  context.drawImage(
    source,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    destX,
    destY,
    destWidth,
    destHeight,
  );
}

export function frameFromSource(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  mirror: boolean,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = FRAME_WIDTH;
  canvas.height = FRAME_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) {
    return canvas;
  }
  context.save();
  if (mirror) {
    context.translate(FRAME_WIDTH, 0);
    context.scale(-1, 1);
  }
  drawCover(context, source, sourceWidth, sourceHeight, 0, 0, FRAME_WIDTH, FRAME_HEIGHT);
  context.restore();
  return canvas;
}

export function composeStrip(frames: readonly HTMLCanvasElement[]): HTMLCanvasElement {
  const size = outputSize(frames.length);
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext("2d");
  if (!context) {
    return canvas;
  }
  context.fillStyle = frames.length > 1 ? "#16161a" : "#000000";
  context.fillRect(0, 0, size.width, size.height);
  frames.forEach((frame, index) => {
    const x = frames.length > 1 ? STRIP_PAD : 0;
    const y = frames.length > 1 ? STRIP_PAD + index * (FRAME_HEIGHT + STRIP_GAP) : 0;
    context.drawImage(frame, x, y, FRAME_WIDTH, FRAME_HEIGHT);
  });
  return canvas;
}
