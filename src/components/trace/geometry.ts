export type BarBox = {
  left: string;
  width: string;
};

export function barBox(startMs: number, endMs: number, axisMs: number): BarBox {
  const left = (startMs / axisMs) * 100;
  const width = ((endMs - startMs) / axisMs) * 100;
  return { left: `${left}%`, width: `${width}%` };
}
