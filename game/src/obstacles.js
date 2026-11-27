// What the turkey dodges and what it grabs: obstacle and pickup kinds, their
// hitboxes, and the pattern spawner that deals them onto the track with fair
// spacing that widens as the run speeds up.

import { GROUND_Y } from './config.js';

export const OB_OVEN = 'oven';
export const OB_KNIFE = 'knife';
export const OB_HAY = 'hay';
export const OB_FORK = 'fork';
export const OB_FENCE = 'fence';

export const PK_CORN = 'corn';
export const PK_GOLD = 'golden-corn';
export const PK_PIE = 'pie';

/** Knife rigging: the pivot sits above the frame; the blade hangs this far below it. */
export const KNIFE_PIVOT_Y = 92;
export const KNIFE_CHAIN = 395;

export function knifeAngle(ob, time) {
  return Math.sin(time * ob.swingSpeed + ob.phase) * 0.46;
}

export function knifeBladePos(ob, time) {
  const angle = knifeAngle(ob, time);
  return {
    angle,
    x: ob.x + Math.sin(angle) * KNIFE_CHAIN,
    y: KNIFE_PIVOT_Y + Math.cos(angle) * KNIFE_CHAIN,
  };
}

/**
 * The forgiving hitbox of an obstacle whose centre is at screen x `ob.x`.
 * Returns { x0, x1, y0, y1 } in canvas pixels.
 */
export function obstacleBox(ob, time) {
  switch (ob.kind) {
    case OB_OVEN:
      return { x0: ob.x - 40, x1: ob.x + 40, y0: GROUND_Y - 78, y1: GROUND_Y };
    case OB_HAY:
      return { x0: ob.x - 26, x1: ob.x + 26, y0: GROUND_Y - 56, y1: GROUND_Y };
    case OB_FORK:
      return { x0: ob.x - 9, x1: ob.x + 15, y0: GROUND_Y - 82, y1: GROUND_Y };
    case OB_FENCE:
      return { x0: ob.x - 48, x1: ob.x + 48, y0: GROUND_Y - 60, y1: GROUND_Y };
    case OB_KNIFE: {
      const blade = knifeBladePos(ob, time);
      return { x0: blade.x - 30, x1: blade.x + 30, y0: blade.y + 24, y1: blade.y + 94 };
    }
    default:
      return { x0: ob.x, x1: ob.x, y0: GROUND_Y, y1: GROUND_Y };
  }
}

const GROUND_KINDS = [OB_OVEN, OB_HAY, OB_FORK, OB_FENCE];
const LOW_Y = GROUND_Y - 56;
const HIGH_Y = GROUND_Y - 168;

/**
 * The spawner plans in world pixels: given the distance already planned up to,
 * it returns the entities of one pattern and the new planning cursor. Patterns
 * are little scenes (a lone oven, a knife with a corn arc behind it, a corn
 * trail) separated by a gap that grows with speed, so every pattern is fair.
 */
export function createSpawner(random) {
  function cornTrail(entities, startX, count, high) {
    for (let i = 0; i < count; i += 1) {
      const lift = high ? Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 34 : 0;
      entities.push({ kind: high && i === Math.floor(count / 2) && random.chance(0.3) ? PK_GOLD : PK_CORN, worldX: startX + i * 62, y: (high ? HIGH_Y : LOW_Y) - lift, taken: false });
    }
    return count * 62;
  }

  function plan(cursor, speed, distanceM) {
    const entities = [];
    const roll = random.next();
    const late = distanceM > 350; // forks and doubles join once the run warms up
    let length;
    if (roll < 0.30) {
      // A single ground obstacle, sometimes trailed by corn.
      const kind = random.pick(late ? GROUND_KINDS : [OB_OVEN, OB_HAY, OB_FENCE]);
      entities.push({ kind, worldX: cursor, phase: random.range(0, 6), swingSpeed: random.range(1.2, 1.6) });
      length = 120;
      if (random.chance(0.45)) length += cornTrail(entities, cursor + 190, random.int(3, 4), random.chance(0.5)) + 130;
    } else if (roll < 0.52) {
      // A swinging knife to duck under, corn low behind it for the brave.
      entities.push({ kind: OB_KNIFE, worldX: cursor, phase: random.range(0, 6), swingSpeed: random.range(1.15, 1.5) });
      length = 170;
      if (random.chance(0.5)) length += cornTrail(entities, cursor + 230, 3, false) + 120;
    } else if (roll < 0.72) {
      // A corn trail on its own, low or in a jump arc.
      length = cornTrail(entities, cursor, random.int(3, 5), random.chance(0.55)) + 60;
    } else if (roll < 0.86 && late) {
      // A double: two ground obstacles with a honest gap between them.
      entities.push({ kind: random.pick(GROUND_KINDS), worldX: cursor, phase: random.range(0, 6), swingSpeed: 1.3 });
      entities.push({ kind: random.pick(GROUND_KINDS), worldX: cursor + 315, phase: random.range(0, 6), swingSpeed: 1.3 });
      length = 435;
    } else if (roll < 0.94) {
      // A golden corn, high and shining.
      entities.push({ kind: PK_GOLD, worldX: cursor, y: HIGH_Y - 10, taken: false });
      length = 110;
    } else {
      // The rarest sight on the track: a slice of pie.
      entities.push({ kind: PK_PIE, worldX: cursor, y: LOW_Y - 6, taken: false });
      length = 110;
    }
    const gap = random.range(330, 520) + speed * 0.38;
    return { entities, nextCursor: cursor + length + gap };
  }

  return { plan };
}
