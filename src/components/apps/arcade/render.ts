import { currentRoom, PLAYER_H, PLAYER_W, type ArcadeState } from "./engine";
import { ROOM_COLS, ROOM_HEIGHT, ROOM_ROWS, ROOM_WIDTH, TILE, tileAt } from "./levels";

const SKY = "#7eb6d9";
const HILL = "#5f8f62";
const DIRT = "#6b4a32";
const GRASS = "#3f7a45";
const PLATFORM = "#8a6238";
const PLAYER = "#f2d16b";
const PLAYER_DARK = "#c9842a";
const FLAG = "#e85d4c";
const GOAL = "#f4f0d8";

export function drawArcade(canvas: HTMLCanvasElement, state: ArcadeState): void {
  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  context.imageSmoothingEnabled = false;
  context.fillStyle = SKY;
  context.fillRect(0, 0, ROOM_WIDTH, ROOM_HEIGHT);

  context.fillStyle = HILL;
  context.beginPath();
  context.moveTo(0, 118);
  context.lineTo(90, 78);
  context.lineTo(180, 112);
  context.lineTo(280, 70);
  context.lineTo(ROOM_WIDTH, 108);
  context.lineTo(ROOM_WIDTH, ROOM_HEIGHT);
  context.lineTo(0, ROOM_HEIGHT);
  context.fill();

  const room = currentRoom(state);
  for (let row = 0; row < ROOM_ROWS; row += 1) {
    for (let col = 0; col < ROOM_COLS; col += 1) {
      const tile = tileAt(room, col, row);
      const x = col * TILE;
      const y = row * TILE;
      if (tile === "#") {
        const top = tileAt(room, col, row - 1) !== "#";
        context.fillStyle = top ? GRASS : DIRT;
        context.fillRect(x, y, TILE, TILE);
        if (top) {
          context.fillStyle = PLATFORM;
          context.fillRect(x, y + 4, TILE, 2);
        }
      } else if (tile === "G") {
        context.fillStyle = GOAL;
        context.fillRect(x + 7, y - 10, 2, 26);
        context.fillStyle = FLAG;
        context.fillRect(x + 9, y - 10, 8, 6);
      }
    }
  }

  const { player } = state;
  context.fillStyle = PLAYER_DARK;
  context.fillRect(player.x, player.y, PLAYER_W, PLAYER_H);
  context.fillStyle = PLAYER;
  context.fillRect(player.x + 1, player.y + 1, PLAYER_W - 2, PLAYER_H - 4);
  context.fillStyle = "#1b1b22";
  const eyeX = player.facing === 1 ? player.x + 6 : player.x + 2;
  context.fillRect(eyeX, player.y + 4, 2, 2);
}
