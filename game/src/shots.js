// Deterministic screenshot scenes behind ?shot=title|run|knife|escaped|caught.
// Each scene arranges the real world state by hand — the same fields the engine
// writes — so the frame is exactly what the game renders, composed to show the
// moment the scene is about. The renderer does the rest.

import { GROUND_Y, PX_PER_METRE, TURKEY } from './config.js';
import { OB_HAY, OB_KNIFE, OB_OVEN, PK_CORN, PK_GOLD } from './obstacles.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const LEAF_COLOURS = ['#e2703a', '#c0392b', '#f39c3c', '#d98a2b'];

/** Place an entity so it appears at a given screen x in the staged frame. */
function place(state, entity, screenX) {
  entity.worldX = state.scrollPx + (screenX - TURKEY.x);
  entity.x = screenX;
  return entity;
}

function scatterLeaves(state, count) {
  state.leaves = [];
  for (let i = 0; i < count; i += 1) {
    state.leaves.push({
      x: 60 + ((i * 197) % 1180),
      y: 90 + ((i * 131) % 480),
      vx: 0, vy: 0, spin: (i * 1.37) % 6.28, spinV: 0,
      colour: LEAF_COLOURS[i % LEAF_COLOURS.length],
    });
  }
}

function baseScene(world, metres, score, feathers, gap) {
  world.reset();
  const state = world.state;
  state.scrollPx = metres * PX_PER_METRE;
  state.distanceM = metres;
  state.bonusScore = score - Math.floor(metres) * 10;
  state.score = score;
  state.feathers = feathers;
  state.gap = gap;
  state.time = 3.2;
  scatterLeaves(state, 9);
  return state;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and the
 * best score to show. Unknown names stage the title.
 */
export function stageShot(name, world) {
  if (name === 'run') {
    const state = baseScene(world, 486, 7260, 3, 0.42);
    const t = state.turkey;
    t.height = 128;
    t.grounded = false;
    t.flapPhase = 2.4;
    state.flapT = 0.3;
    state.obstacles.push(place(state, { kind: OB_OVEN, phase: 0, swingSpeed: 1.3 }, 408));
    state.obstacles.push(place(state, { kind: OB_HAY, phase: 0, swingSpeed: 1.3 }, 1096));
    state.pickups.push(place(state, { kind: PK_CORN, y: GROUND_Y - 168, taken: false }, 636));
    state.pickups.push(place(state, { kind: PK_CORN, y: GROUND_Y - 196, taken: false }, 706));
    state.pickups.push(place(state, { kind: PK_GOLD, y: GROUND_Y - 178, taken: false }, 776));
    return { screen: SCREEN_PLAY, best: 9100 };
  }
  if (name === 'knife') {
    const state = baseScene(world, 642, 8970, 2, 0.6);
    state.time = 0; // phase 0.71 catches the knife mid-swing (angle ≈ 0.30)
    state.turkey.ducking = true;
    state.turkey.runPhase = 3.1;
    // The pivot sits left so the swung blade (which leans back as it hangs)
    // ends over the ducking turkey's back — clear of the tail fan behind and
    // the head in front, with daylight between the blade's tip and the feathers.
    state.obstacles.push(place(state, { kind: OB_KNIFE, phase: 0.71, swingSpeed: 1.3 }, 302));
    state.obstacles.push(place(state, { kind: OB_HAY, phase: 0, swingSpeed: 1.3 }, 905));
    state.obstacles.push(place(state, { kind: OB_OVEN, phase: 0, swingSpeed: 1.3 }, 1130));
    state.pickups.push(place(state, { kind: PK_CORN, y: GROUND_Y - 56, taken: false }, 716));
    state.pickups.push(place(state, { kind: PK_CORN, y: GROUND_Y - 56, taken: false }, 782));
    return { screen: SCREEN_PLAY, best: 9100 };
  }
  if (name === 'escaped') {
    const state = baseScene(world, 1200, 15240, 2, 0.85);
    state.over = 'escaped';
    return { screen: SCREEN_OVER, best: 9100 };
  }
  if (name === 'caught') {
    const state = baseScene(world, 812, 10420, 0, 0);
    state.over = 'caught';
    return { screen: SCREEN_OVER, best: 9100 };
  }
  world.reset();
  return { screen: SCREEN_TITLE, best: 0 };
}
