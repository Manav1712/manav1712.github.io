import {
  COURSE_ROOMS,
  PRACTICE_ROOM,
  ROOM_HEIGHT,
  ROOM_WIDTH,
  TILE,
  findMarker,
  tileAt,
  type Room,
} from "./levels";

export const ARCADE_ENGINE_MARKER = "arcade-engine";

export const DT = 1 / 60;
export const MOVE_SPEED = 92;
export const GRAVITY = 780;
export const JUMP_VELOCITY = -268;
export const MAX_FALL = 340;
export const COYOTE_SEC = 0.1;
export const JUMP_BUFFER_SEC = 0.12;
export const PLAYER_W = 10;
export const PLAYER_H = 14;

export type ArcadeStatus = "ready" | "playing" | "paused" | "dead" | "won";

export type ArcadeInput = {
  readonly left: boolean;
  readonly right: boolean;
  readonly jumpPressed: boolean;
  readonly jumpReleased: boolean;
};

export type PlayerState = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  onGround: boolean;
  facing: 1 | -1;
};

export type ArcadeState = {
  status: ArcadeStatus;
  rooms: readonly Room[];
  roomIndex: number;
  player: PlayerState;
  coyote: number;
  jumpBuffer: number;
  elapsed: number;
  deaths: number;
};

export const EMPTY_INPUT: ArcadeInput = {
  left: false,
  right: false,
  jumpPressed: false,
  jumpReleased: false,
};

function spawnPlayer(room: Room): PlayerState {
  const marker = findMarker(room, "P") ?? { col: 1, row: 9 };
  return {
    x: marker.col * TILE + 3,
    y: (marker.row + 1) * TILE - PLAYER_H,
    vx: 0,
    vy: 0,
    onGround: true,
    facing: 1,
  };
}

export function createGame(rooms: readonly Room[] = COURSE_ROOMS): ArcadeState {
  const first = rooms[0] ?? PRACTICE_ROOM;
  return {
    status: "ready",
    rooms,
    roomIndex: 0,
    player: spawnPlayer(first),
    coyote: 0,
    jumpBuffer: 0,
    elapsed: 0,
    deaths: 0,
  };
}

export function createPracticeGame(): ArcadeState {
  return createGame([PRACTICE_ROOM]);
}

export function currentRoom(state: ArcadeState): Room {
  return state.rooms[state.roomIndex] ?? PRACTICE_ROOM;
}

export function startGame(state: ArcadeState): ArcadeState {
  if (state.status === "ready" || state.status === "paused") {
    return { ...state, status: "playing" };
  }
  return state;
}

export function pauseGame(state: ArcadeState): ArcadeState {
  if (state.status === "playing") {
    return { ...state, status: "paused" };
  }
  return state;
}

export function retryRoom(state: ArcadeState): ArcadeState {
  const room = currentRoom(state);
  return {
    ...state,
    status: "playing",
    player: spawnPlayer(room),
    coyote: 0,
    jumpBuffer: 0,
  };
}

export function playAgain(state: ArcadeState): ArcadeState {
  return {
    ...createGame(state.rooms),
    status: "playing",
  };
}

function overlapsSolid(
  room: Room,
  x: number,
  y: number,
  w: number,
  h: number,
): boolean {
  const left = Math.floor(x / TILE);
  const right = Math.floor((x + w - 0.01) / TILE);
  const top = Math.floor(y / TILE);
  const bottom = Math.floor((y + h - 0.01) / TILE);
  for (let row = top; row <= bottom; row += 1) {
    for (let col = left; col <= right; col += 1) {
      if (tileAt(room, col, row) === "#") {
        return true;
      }
    }
  }
  return false;
}

function overlapsMarker(
  room: Room,
  marker: "G",
  x: number,
  y: number,
  w: number,
  h: number,
): boolean {
  const left = Math.floor(x / TILE);
  const right = Math.floor((x + w - 0.01) / TILE);
  const top = Math.floor(y / TILE);
  const bottom = Math.floor((y + h - 0.01) / TILE);
  for (let row = top; row <= bottom; row += 1) {
    for (let col = left; col <= right; col += 1) {
      if (tileAt(room, col, row) === marker) {
        return true;
      }
    }
  }
  return false;
}

function resolveAxis(
  room: Room,
  player: PlayerState,
  axis: "x" | "y",
): void {
  if (!overlapsSolid(room, player.x, player.y, PLAYER_W, PLAYER_H)) {
    return;
  }

  if (axis === "x") {
    if (player.vx > 0) {
      const col = Math.floor((player.x + PLAYER_W - 0.01) / TILE);
      player.x = col * TILE - PLAYER_W;
    } else if (player.vx < 0) {
      const col = Math.floor(player.x / TILE);
      player.x = (col + 1) * TILE;
    }
    player.vx = 0;
    return;
  }

  if (player.vy > 0) {
    const row = Math.floor((player.y + PLAYER_H - 0.01) / TILE);
    player.y = row * TILE - PLAYER_H;
    player.vy = 0;
    player.onGround = true;
  } else if (player.vy < 0) {
    const row = Math.floor(player.y / TILE);
    player.y = (row + 1) * TILE;
    player.vy = 0;
  }
}

export function stepGame(state: ArcadeState, input: ArcadeInput, dt = DT): ArcadeState {
  if (state.status !== "playing") {
    return state;
  }

  const room = currentRoom(state);
  const player: PlayerState = { ...state.player };
  let coyote = state.coyote;
  let jumpBuffer = state.jumpBuffer;
  const wasOnGround = player.onGround;

  if (input.left === input.right) {
    player.vx = 0;
  } else if (input.left) {
    player.vx = -MOVE_SPEED;
    player.facing = -1;
  } else {
    player.vx = MOVE_SPEED;
    player.facing = 1;
  }

  if (input.jumpPressed) {
    jumpBuffer = JUMP_BUFFER_SEC;
  } else {
    jumpBuffer = Math.max(0, jumpBuffer - dt);
  }

  const canJump = player.onGround || coyote > 0;
  if (canJump && jumpBuffer > 0) {
    player.vy = JUMP_VELOCITY;
    player.onGround = false;
    coyote = 0;
    jumpBuffer = 0;
  } else if (input.jumpReleased && player.vy < 0) {
    player.vy *= 0.45;
  }

  player.vy = Math.min(MAX_FALL, player.vy + GRAVITY * dt);

  player.x += player.vx * dt;
  player.x = Math.max(0, Math.min(ROOM_WIDTH - PLAYER_W, player.x));
  resolveAxis(room, player, "x");

  player.onGround = false;
  player.y += player.vy * dt;
  resolveAxis(room, player, "y");

  if (!player.onGround) {
    player.onGround =
      player.vy >= 0 &&
      overlapsSolid(room, player.x, player.y + 1, PLAYER_W, PLAYER_H);
    if (player.onGround) {
      player.vy = 0;
    }
  }

  if (wasOnGround && !player.onGround && player.vy >= 0) {
    coyote = COYOTE_SEC;
  } else if (!player.onGround) {
    coyote = Math.max(0, coyote - dt);
  } else {
    coyote = 0;
  }

  const next: ArcadeState = {
    ...state,
    player,
    coyote,
    jumpBuffer,
    elapsed: state.elapsed + dt,
  };

  if (player.y > ROOM_HEIGHT + 4) {
    return {
      ...next,
      status: "dead",
      deaths: state.deaths + 1,
    };
  }

  if (overlapsMarker(room, "G", player.x, player.y, PLAYER_W, PLAYER_H)) {
    return { ...next, status: "won" };
  }

  if (player.x >= ROOM_WIDTH - PLAYER_W - 1 && state.roomIndex < state.rooms.length - 1) {
    const roomIndex = state.roomIndex + 1;
    const nextRoom = state.rooms[roomIndex] ?? room;
    return {
      ...next,
      roomIndex,
      player: spawnPlayer(nextRoom),
      coyote: 0,
      jumpBuffer: 0,
    };
  }

  return next;
}

export function stepFrames(
  state: ArcadeState,
  input: ArcadeInput,
  frames: number,
): ArcadeState {
  let next = state;
  for (let i = 0; i < frames; i += 1) {
    next = stepGame(next, i === 0 ? input : { ...input, jumpPressed: false, jumpReleased: false });
  }
  return next;
}

export function botInput(state: ArcadeState): ArcadeInput {
  const room = currentRoom(state);
  const player = state.player;
  const lookX = player.x + PLAYER_W + 6;
  const footRow = Math.floor((player.y + PLAYER_H + 1) / TILE);
  const bodyRow = Math.floor((player.y + PLAYER_H / 2) / TILE);
  const aheadCol = Math.floor(lookX / TILE);
  const gapAhead = tileAt(room, aheadCol, footRow) !== "#";
  const wallAhead = tileAt(room, aheadCol, bodyRow) === "#";
  const jump = player.onGround && (gapAhead || wallAhead);
  return {
    left: false,
    right: true,
    jumpPressed: jump,
    jumpReleased: false,
  };
}
