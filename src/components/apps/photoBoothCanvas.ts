export const FRAME_WIDTH = 480;
export const FRAME_HEIGHT = 360;
export const STRIP_PAD = 18;
export const STRIP_GAP = 12;

export type BoothEffectId =
  | "sepia"
  | "mono"
  | "glow"
  | "comic"
  | "normal"
  | "pencil"
  | "thermal"
  | "xray"
  | "pop";

export const BOOTH_EFFECTS: readonly { id: BoothEffectId; label: string }[] = [
  { id: "sepia", label: "Sepia" },
  { id: "mono", label: "Black and White" },
  { id: "glow", label: "Glow" },
  { id: "comic", label: "Comic Book" },
  { id: "normal", label: "Normal" },
  { id: "pencil", label: "Color Pencil" },
  { id: "thermal", label: "Thermal Camera" },
  { id: "xray", label: "X-Ray" },
  { id: "pop", label: "Pop Art" },
];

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

function clampByte(value: number): number {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

function luma(r: number, g: number, b: number): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function clampIndex(value: number, max: number): number {
  if (value < 0) {
    return 0;
  }
  if (value >= max) {
    return max - 1;
  }
  return value;
}

function grayBuffer(data: Uint8ClampedArray, width: number, height: number): Float32Array {
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < gray.length; i += 1, p += 4) {
    gray[i] = luma(data[p], data[p + 1], data[p + 2]);
  }
  return gray;
}

function sobelAt(
  gray: Float32Array,
  width: number,
  height: number,
  x: number,
  y: number,
): number {
  if (x <= 0 || y <= 0 || x >= width - 1 || y >= height - 1) {
    return 0;
  }
  const i = y * width + x;
  const gx =
    -gray[i - width - 1] +
    gray[i - width + 1] -
    2 * gray[i - 1] +
    2 * gray[i + 1] -
    gray[i + width - 1] +
    gray[i + width + 1];
  const gy =
    -gray[i - width - 1] -
    2 * gray[i - width] -
    gray[i - width + 1] +
    gray[i + width - 1] +
    2 * gray[i + width] +
    gray[i + width + 1];
  return Math.hypot(gx, gy);
}

function boxBlur(
  source: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(source.length);
  const out = new Float32Array(source.length);
  const span = radius * 2 + 1;
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    for (let x = -radius; x <= radius; x += 1) {
      sum += source[y * width + clampIndex(x, width)];
    }
    for (let x = 0; x < width; x += 1) {
      tmp[y * width + x] = sum / span;
      sum +=
        source[y * width + clampIndex(x + radius + 1, width)] -
        source[y * width + clampIndex(x - radius, width)];
    }
  }
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    for (let y = -radius; y <= radius; y += 1) {
      sum += tmp[clampIndex(y, height) * width + x];
    }
    for (let y = 0; y < height; y += 1) {
      out[y * width + x] = sum / span;
      sum +=
        tmp[clampIndex(y + radius + 1, height) * width + x] -
        tmp[clampIndex(y - radius, height) * width + x];
    }
  }
  return out;
}

function mixChannel(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

function thermalColor(t: number): [number, number, number] {
  const stops: Array<[number, number, number, number]> = [
    [0, 0, 0, 8],
    [0.18, 12, 18, 140],
    [0.38, 168, 24, 168],
    [0.58, 230, 48, 16],
    [0.78, 255, 196, 24],
    [1, 255, 255, 230],
  ];
  let index = 0;
  while (index < stops.length - 2 && t > stops[index + 1][0]) {
    index += 1;
  }
  const start = stops[index];
  const end = stops[index + 1];
  const span = end[0] - start[0] || 1;
  const amount = Math.min(1, Math.max(0, (t - start[0]) / span));
  return [
    mixChannel(start[1], end[1], amount),
    mixChannel(start[2], end[2], amount),
    mixChannel(start[3], end[3], amount),
  ];
}

const POP_PALETTES: ReadonlyArray<ReadonlyArray<[number, number, number]>> = [
  [
    [18, 12, 28],
    [232, 48, 128],
    [255, 214, 64],
    [255, 248, 236],
  ],
  [
    [8, 28, 48],
    [24, 168, 196],
    [255, 92, 64],
    [244, 244, 240],
  ],
  [
    [28, 16, 8],
    [255, 132, 32],
    [48, 92, 220],
    [255, 236, 196],
  ],
  [
    [12, 32, 20],
    [48, 196, 112],
    [236, 72, 148],
    [240, 248, 232],
  ],
];

export function applyBoothEffect(image: ImageData, effect: BoothEffectId): void {
  if (effect === "normal") {
    return;
  }
  const { width, height, data } = image;
  if (effect === "sepia") {
    for (let p = 0; p < data.length; p += 4) {
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      data[p] = clampByte(0.393 * r + 0.769 * g + 0.189 * b);
      data[p + 1] = clampByte(0.349 * r + 0.686 * g + 0.168 * b);
      data[p + 2] = clampByte(0.272 * r + 0.534 * g + 0.131 * b);
    }
    return;
  }
  if (effect === "mono") {
    for (let p = 0; p < data.length; p += 4) {
      const y = luma(data[p], data[p + 1], data[p + 2]);
      data[p] = y;
      data[p + 1] = y;
      data[p + 2] = y;
    }
    return;
  }
  if (effect === "xray") {
    for (let p = 0; p < data.length; p += 4) {
      const inverted = 255 - luma(data[p], data[p + 1], data[p + 2]);
      const contrasted = clampByte((inverted - 128) * 1.4 + 128);
      data[p] = clampByte(contrasted * 0.72);
      data[p + 1] = clampByte(contrasted * 0.9);
      data[p + 2] = clampByte(contrasted * 1.12);
    }
    return;
  }
  if (effect === "thermal") {
    for (let p = 0; p < data.length; p += 4) {
      const [r, g, b] = thermalColor(luma(data[p], data[p + 1], data[p + 2]) / 255);
      data[p] = r;
      data[p + 1] = g;
      data[p + 2] = b;
    }
    return;
  }
  if (effect === "glow") {
    const bright = new Float32Array(width * height);
    for (let i = 0, p = 0; i < bright.length; i += 1, p += 4) {
      const y = luma(data[p], data[p + 1], data[p + 2]);
      bright[i] = y > 96 ? (y - 96) / 159 : 0;
    }
    const radius = Math.max(4, Math.round(Math.min(width, height) / 22));
    const bloom = boxBlur(bright, width, height, radius);
    for (let i = 0, p = 0; i < bloom.length; i += 1, p += 4) {
      const lift = bloom[i] * 255;
      data[p] = clampByte(mixChannel(data[p], 255, Math.min(0.55, bloom[i] * 0.7)) + lift * 0.35);
      data[p + 1] = clampByte(mixChannel(data[p + 1], 255, Math.min(0.5, bloom[i] * 0.62)) + lift * 0.28);
      data[p + 2] = clampByte(mixChannel(data[p + 2], 245, Math.min(0.42, bloom[i] * 0.5)) + lift * 0.18);
    }
    return;
  }
  if (effect === "comic" || effect === "pencil") {
    const gray = grayBuffer(data, width, height);
    if (effect === "comic") {
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const p = (y * width + x) * 4;
          const edge = sobelAt(gray, width, height, x, y);
          if (edge > 78) {
            data[p] = 18;
            data[p + 1] = 16;
            data[p + 2] = 20;
            continue;
          }
          data[p] = Math.round(data[p] / 51) * 51;
          data[p + 1] = Math.round(data[p + 1] / 51) * 51;
          data[p + 2] = Math.round(data[p + 2] / 51) * 51;
        }
      }
      return;
    }
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const p = (y * width + x) * 4;
        const paper = 232 + ((x * 13 + y * 7) % 11);
        const edge = Math.min(1, sobelAt(gray, width, height, x, y) / 110);
        const tone = 0.28 + gray[y * width + x] / 640;
        data[p] = clampByte(mixChannel(paper, data[p], tone) * (1 - edge * 0.86));
        data[p + 1] = clampByte(mixChannel(paper - 8, data[p + 1], tone) * (1 - edge * 0.86));
        data[p + 2] = clampByte(mixChannel(paper - 18, data[p + 2], tone) * (1 - edge * 0.86));
      }
    }
    return;
  }
  const midX = width / 2;
  const midY = height / 2;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const p = (y * width + x) * 4;
      const palette = POP_PALETTES[(x >= midX ? 1 : 0) + (y >= midY ? 2 : 0)];
      const t = luma(data[p], data[p + 1], data[p + 2]) / 255;
      const swatch = palette[Math.min(3, Math.floor(t * 4))];
      data[p] = swatch[0];
      data[p + 1] = swatch[1];
      data[p + 2] = swatch[2];
    }
  }
}

export function paintBoothFrame(
  dest: HTMLCanvasElement,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  mirror: boolean,
  effect: BoothEffectId,
) {
  const context = dest.getContext("2d", { willReadFrequently: true });
  if (!context || dest.width <= 0 || dest.height <= 0) {
    return;
  }
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, dest.width, dest.height);
  if (mirror) {
    context.translate(dest.width, 0);
    context.scale(-1, 1);
  }
  drawCover(context, source, sourceWidth, sourceHeight, 0, 0, dest.width, dest.height);
  context.restore();
  if (effect !== "normal") {
    const image = context.getImageData(0, 0, dest.width, dest.height);
    applyBoothEffect(image, effect);
    context.putImageData(image, 0, 0);
  }
}

export function frameFromSource(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  mirror: boolean,
  effect: BoothEffectId = "normal",
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = FRAME_WIDTH;
  canvas.height = FRAME_HEIGHT;
  paintBoothFrame(canvas, source, sourceWidth, sourceHeight, mirror, effect);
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
