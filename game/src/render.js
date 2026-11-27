// The renderer composes one frame: scenery, pickups, obstacles, the farmer,
// the turkey, drifting leaves, then the HUD or the current screen on top.
// It reads the world state and never changes it.

import { GROUND_Y, TURKEY, VIEW } from './config.js';
import { drawLeaves, drawScenery } from './scenery.js';
import {
  drawCorn, drawFarmer, drawFenceObstacle, drawHayBale, drawKnife, drawOven, drawPie, drawPitchfork, drawTurkey,
} from './sprites.js';
import { KNIFE_CHAIN, KNIFE_PIVOT_Y, OB_FENCE, OB_HAY, OB_KNIFE, OB_OVEN, OB_FORK, PK_CORN, PK_GOLD, PK_PIE, knifeAngle } from './obstacles.js';
import { drawHud, drawPaused } from './hud.js';
import { drawCaught, drawEscaped, drawTitle } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function drawObstacle(ctx, ob, time) {
  switch (ob.kind) {
    case OB_OVEN: drawOven(ctx, ob.x, GROUND_Y, time); break;
    case OB_HAY: drawHayBale(ctx, ob.x, GROUND_Y); break;
    case OB_FORK: drawPitchfork(ctx, ob.x, GROUND_Y); break;
    case OB_FENCE: drawFenceObstacle(ctx, ob.x, GROUND_Y); break;
    case OB_KNIFE: drawKnife(ctx, ob.x, KNIFE_PIVOT_Y, knifeAngle(ob, time), KNIFE_CHAIN); break;
    default: break;
  }
}

function drawPickup(ctx, pk, time, index) {
  if (pk.kind === PK_CORN) drawCorn(ctx, pk.x, pk.y, time, false, index);
  else if (pk.kind === PK_GOLD) drawCorn(ctx, pk.x, pk.y, time, true, index);
  else if (pk.kind === PK_PIE) drawPie(ctx, pk.x, pk.y, time);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawWorld(state, farmerXValue) {
    const t = state.turkey;
    drawScenery(ctx, state.scrollPx, state.time);
    state.pickups.forEach((pk, i) => drawPickup(ctx, pk, state.time, i));
    for (const ob of state.obstacles) drawObstacle(ctx, ob, state.time);

    drawFarmer(ctx, farmerXValue, GROUND_Y, { runPhase: state.farmer.runPhase, lunge: state.farmer.lunge });

    // A hurt turkey flickers while it is briefly untouchable.
    if (state.invulnT > 0 && state.over === null) {
      ctx.globalAlpha = Math.sin(state.time * 30) > 0 ? 0.45 : 0.85;
    }
    const squash = t.squashT > 0 ? 1 - 0.24 * Math.sin((1 - t.squashT / 0.13) * Math.PI) : 1;
    drawTurkey(ctx, TURKEY.x, GROUND_Y - t.height, {
      runPhase: t.runPhase,
      airborne: !t.grounded,
      flapping: state.flapT > 0,
      ducking: t.ducking,
      squash,
      flapPhase: t.flapPhase,
      blink: t.blink > 0,
      hurt: state.over === 'caught',
    });
    ctx.globalAlpha = 1;
    drawLeaves(ctx, state.leaves);
  }

  return {
    draw(state, screen, best, farmerXValue, muted) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      if (screen === SCREEN_TITLE) {
        drawTitle(ctx, state.time, best);
        return;
      }
      if (screen === SCREEN_OVER && state.over === 'caught') {
        drawCaught(ctx, state, best, state.time);
        return;
      }
      if (screen === SCREEN_OVER && state.over === 'escaped') {
        drawEscaped(ctx, state, best, state.time);
        return;
      }
      drawWorld(state, farmerXValue);
      drawHud(ctx, state, muted);
      if (screen === SCREEN_PAUSED) drawPaused(ctx);
    },
  };
}
