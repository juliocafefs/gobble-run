// The in-run heads-up display: score and distance on the left, the road to the
// Freedom Gate across the top, feathers and the farmer meter on the right.
// Everything sits on translucent panels so it stays readable over the sunset.

import { COLOURS, FARMER, FREEDOM_METRES, MAX_FEATHERS, VIEW } from './config.js';
import { drawFeatherIcon } from './sprites.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24, 12, 6, 0.62)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 213, 140, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function label(ctx, text, x, y, size, colour, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `700 ${size}px Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

export function drawHud(ctx, state, muted) {
  // Score and distance, top left.
  panel(ctx, 18, 16, 252, 92);
  label(ctx, 'SCORE', 36, 44, 13, '#f7c873');
  label(ctx, String(state.score).padStart(6, '0'), 36, 80, 32, COLOURS.cream);
  label(ctx, `${Math.floor(state.distanceM)} m`, 258, 80, 20, '#ffd98a', 'right');
  label(ctx, 'DISTANCE', 258, 44, 13, '#f7c873', 'right');

  // The road to the Freedom Gate, top centre.
  const barX = 330;
  const barW = 470;
  panel(ctx, barX - 14, 16, barW + 28, 62);
  label(ctx, `FREEDOM GATE · ${FREEDOM_METRES.toLocaleString('en-US')} m`, barX + barW / 2, 40, 12.5, '#f7c873', 'center');
  ctx.fillStyle = 'rgba(255, 240, 210, 0.18)';
  ctx.beginPath();
  ctx.roundRect(barX, 50, barW, 12, 6);
  ctx.fill();
  const fill = Math.min(1, state.distanceM / FREEDOM_METRES);
  ctx.fillStyle = COLOURS.green;
  ctx.beginPath();
  ctx.roundRect(barX, 50, Math.max(12, barW * fill), 12, 6);
  ctx.fill();
  // A little turkey marker riding the bar, and the gate flag at its end.
  ctx.fillStyle = COLOURS.cream;
  ctx.beginPath();
  ctx.arc(barX + barW * fill, 56, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLOURS.amber;
  ctx.fillRect(barX + barW - 2, 34, 3, 28);
  ctx.beginPath();
  ctx.moveTo(barX + barW + 1, 34);
  ctx.lineTo(barX + barW + 15, 39);
  ctx.lineTo(barX + barW + 1, 44);
  ctx.closePath();
  ctx.fill();

  // Feathers and the farmer meter, top right.
  panel(ctx, VIEW.width - 268, 16, 250, 92);
  label(ctx, 'FEATHERS', VIEW.width - 250, 44, 13, '#f7c873');
  for (let i = 0; i < MAX_FEATHERS; i += 1) {
    drawFeatherIcon(ctx, VIEW.width - 226 + i * 34, 66, 0.95, i < state.feathers);
  }
  label(ctx, 'FARMER', VIEW.width - 148, 44, 13, '#f7c873');
  const meterX = VIEW.width - 148;
  const meterW = 118;
  ctx.fillStyle = 'rgba(255, 240, 210, 0.18)';
  ctx.beginPath();
  ctx.roundRect(meterX, 54, meterW, 12, 6);
  ctx.fill();
  const gapW = Math.max(4, meterW * state.gap);
  ctx.fillStyle = state.gap < 0.3 ? COLOURS.red : state.gap < 0.55 ? COLOURS.amber : COLOURS.green;
  ctx.beginPath();
  ctx.roundRect(meterX, 54, gapW, 12, 6);
  ctx.fill();
  label(ctx, state.gap < 0.3 ? 'HE IS RIGHT THERE!' : state.gap < 0.55 ? 'He is gaining…' : 'Losing him!', meterX, 88, 12.5, COLOURS.cream);
  if (muted) label(ctx, 'SOUND OFF (M)', meterX + meterW, 88, 11, '#f7c873', 'right');

  // Controls reminder along the bottom.
  ctx.fillStyle = 'rgba(24, 12, 6, 0.45)';
  ctx.beginPath();
  ctx.roundRect(18, VIEW.height - 40, 512, 28, 9);
  ctx.fill();
  label(ctx, 'SPACE jump · again mid-air to flap · ↓ duck · P pause · M sound', 32, VIEW.height - 21, 13.5, 'rgba(253, 243, 216, 0.9)');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(16, 8, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  label(ctx, 'PAUSED', VIEW.width / 2, 380, 54, COLOURS.cream, 'center');
  label(ctx, 'Press P or SPACE to keep running', VIEW.width / 2, 424, 20, '#ffd98a', 'center');
}
