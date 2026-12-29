export const TILE = 16;
export const ROOM_COLS = 32;
export const ROOM_ROWS = 12;
export const ROOM_WIDTH = ROOM_COLS * TILE;
export const ROOM_HEIGHT = ROOM_ROWS * TILE;

export type RoomId = "practice" | "meadow" | "ledges" | "ridge";

export type Room = {
  readonly id: RoomId;
  readonly tiles: readonly string[];
};

function room(id: RoomId, rows: readonly string[]): Room {
  if (rows.length !== ROOM_ROWS) {
    throw new Error(`Room ${id} must have ${ROOM_ROWS} rows`);
  }
  for (const row of rows) {
    if (row.length !== ROOM_COLS) {
      throw new Error(`Room ${id} row must have ${ROOM_COLS} columns`);
    }
  }
  return { id, tiles: rows };
}

/** One-room slice used to tune jump feel before the full course. */
export const PRACTICE_ROOM: Room = room("practice", [
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "................................",
  "..............####..............",
  "................................",
  "................................",
  "P......................G........",
  "############..##################",
  "############..##################",
]);

export const COURSE_ROOMS: readonly Room[] = [
  room("meadow", [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "..............###...............",
    "P...............................",
    "############..##################",
    "############..##################",
  ]),
  room("ledges", [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "..................####..........",
    "................................",
    "..........####..................",
    "P...............................",
    "##########..####..##############",
    "##########..####..##############",
  ]),
  room("ridge", [
    "................................",
    "................................",
    "................................",
    "................................",
    "......................G.........",
    "....................#####.......",
    "................................",
    "..............####..............",
    "................................",
    "P.......####....................",
    "##########..####..##############",
    "##########..####..##############",
  ]),
];

export function tileAt(roomData: Room, col: number, row: number): string {
  if (col < 0 || row < 0) {
    return "#";
  }
  if (row >= ROOM_ROWS || col >= ROOM_COLS) {
    return ".";
  }
  return roomData.tiles[row]?.[col] ?? ".";
}

export function findMarker(
  roomData: Room,
  marker: "P" | "G",
): { col: number; row: number } | null {
  for (let row = 0; row < ROOM_ROWS; row += 1) {
    const line = roomData.tiles[row] ?? "";
    const col = line.indexOf(marker);
    if (col >= 0) {
      return { col, row };
    }
  }
  return null;
}
