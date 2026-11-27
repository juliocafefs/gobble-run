// The world simulation: turkey physics (run, jump, flap, duck), the farmer's
// closing gap, spawning, collisions and the two ways a run can end. The engine
// never draws and never plays sound; it reports events and the main loop turns
// them into gobbles, dings and thuds.

import {
  FARMER, FREEDOM_METRES, GROUND_Y, MAX_FEATHERS, PHYSICS, PX_PER_METRE, SCORE, TURKEY, VIEW,
} from './config.js';
import { createRandom } from './random.js';
import {
  OB_KNIFE, PK_CORN, PK_GOLD, PK_PIE, createSpawner, obstacleBox,
} from './obstacles.js';

export const EV_JUMP = 1;
export const EV_FLAP = 2;
export const EV_HIT = 4;
export const EV_CORN = 8;
export const EV_GOLD = 16;
export const EV_PIE = 32;
export const EV_CAUGHT = 64;
export const EV_ESCAPED = 128;

const LEAF_COLOURS = ['#e2703a', '#c0392b', '#f39c3c', '#d98a2b'];

export function createWorld(seed) {
  const random = createRandom(seed);
  const spawner = createSpawner(random);
  const state = {};

  function reset() {
    state.time = 0;
    state.scrollPx = 0;
    state.distanceM = 0;
    state.bonusScore = 0;
    state.score = 0;
    state.feathers = MAX_FEATHERS;
    state.gap = FARMER.startGap;
    state.speed = PHYSICS.baseSpeed;
    state.turkey = {
      height: 0, vy: 0, grounded: true, jumps: 0, ducking: false,
      runPhase: 0, flapPhase: 0, squashT: 0, blinkT: random.range(1, 3), blink: 0,
    };
    state.farmer = { runPhase: 0, lunge: 0 };
    state.obstacles = [];
    state.pickups = [];
    state.leaves = [];
    state.stumbleT = 0;
    state.invulnT = 0;
    state.spawnCursor = 950;
    state.over = null;
    state.overT = 0;
    state.flapT = 0;
  }

  function farmerX() {
    const behind = FARMER.nearBehind + (FARMER.farBehind - FARMER.nearBehind) * state.gap;
    return TURKEY.x - behind;
  }

  function turkeyBox() {
    const feetY = GROUND_Y - state.turkey.height;
    const top = state.turkey.ducking ? TURKEY.hitTopDuck : TURKEY.hitTopStand;
    return {
      x0: TURKEY.x - TURKEY.hitHalfWidth,
      x1: TURKEY.x + TURKEY.hitHalfWidth,
      y0: feetY - top,
      y1: feetY,
      feetY,
    };
  }

  function overlaps(a, b) {
    return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  }

  function step(dt, input) {
    let events = 0;
    state.time += dt;
    const t = state.turkey;

    // Leaves keep falling whatever the run is doing.
    if (random.chance(0.3)) {
      state.leaves.push({
        x: random.range(-20, VIEW.width + 20), y: -12,
        vx: random.range(-26, -8), vy: random.range(26, 58),
        spin: random.range(0, 6.28), spinV: random.range(-2.4, 2.4),
        colour: random.pick(LEAF_COLOURS),
      });
    }
    for (let i = state.leaves.length - 1; i >= 0; i -= 1) {
      const leaf = state.leaves[i];
      leaf.x += (leaf.vx - state.speed * 0.12) * dt + Math.sin(state.time * 2 + leaf.spin) * 12 * dt;
      leaf.y += leaf.vy * dt;
      leaf.spin += leaf.spinV * dt;
      if (leaf.y > VIEW.height + 16) state.leaves.splice(i, 1);
    }

    if (state.over) {
      state.overT += dt;
      return events;
    }

    // Speed: ramps with distance, sags while stumbling.
    const target = Math.min(PHYSICS.maxSpeed, PHYSICS.baseSpeed + (state.distanceM / 100) * PHYSICS.speedPer100m);
    state.speed += (target - state.speed) * Math.min(1, dt * 2.2);
    const pace = state.stumbleT > 0 ? state.speed * PHYSICS.stumbleSpeedShare : state.speed;
    state.scrollPx += pace * dt;
    state.distanceM = state.scrollPx / PX_PER_METRE;
    state.score = Math.floor(state.distanceM) * SCORE.perMetre + state.bonusScore;
    if (state.stumbleT > 0) state.stumbleT -= dt;
    if (state.invulnT > 0) state.invulnT -= dt;

    // The farmer: clean running wins the gap back, slowly.
    if (state.stumbleT <= 0) state.gap = Math.min(1, state.gap + FARMER.recoverPerSecond * dt);
    state.farmer.runPhase += dt * (pace / 26);
    const lungeTarget = state.stumbleT > 0 ? 1 : state.gap < 0.35 ? 0.55 : 0.12;
    state.farmer.lunge += (lungeTarget - state.farmer.lunge) * Math.min(1, dt * 7);

    // Turkey movement.
    t.ducking = input.duck && t.grounded;
    if (input.jump) {
      if (t.grounded) {
        t.vy = -PHYSICS.jumpVelocity; // height is measured upward, so up is positive
        t.grounded = false;
        t.jumps = 1;
        events |= EV_JUMP;
      } else if (t.jumps < 2) {
        t.vy = -PHYSICS.flapVelocity;
        t.jumps = 2;
        state.flapT = 0.32;
        events |= EV_FLAP;
      }
    }
    if (!t.grounded) {
      if (input.duck) t.vy = Math.min(t.vy, -PHYSICS.fastFallVelocity);
      t.height += t.vy * dt;
      t.vy -= PHYSICS.gravity * dt;
      t.flapPhase += dt * 24;
      if (t.height <= 0) {
        t.height = 0;
        t.grounded = true;
        t.jumps = 0;
        if (t.vy < -500) t.squashT = 0.13;
      }
    } else {
      t.runPhase += dt * (pace / 24);
    }
    if (state.flapT > 0) state.flapT -= dt;
    if (t.squashT > 0) t.squashT -= dt;
    t.blinkT -= dt;
    if (t.blinkT <= 0) {
      t.blink = 0.12;
      t.blinkT = random.range(1.6, 3.6);
    }
    if (t.blink > 0) t.blink -= dt;

    // Spawning, in world coordinates ahead of the turkey.
    while (state.spawnCursor < state.scrollPx + VIEW.width + 620) {
      const planned = spawner.plan(state.spawnCursor, state.speed, state.distanceM);
      for (const entity of planned.entities) {
        if (entity.kind === PK_CORN || entity.kind === PK_GOLD || entity.kind === PK_PIE) state.pickups.push(entity);
        else state.obstacles.push(entity);
      }
      state.spawnCursor = planned.nextCursor;
    }
    // Screen positions, refreshed for the renderer and the collision pass.
    for (const ob of state.obstacles) ob.x = TURKEY.x + (ob.worldX - state.scrollPx);
    for (const pk of state.pickups) pk.x = TURKEY.x + (pk.worldX - state.scrollPx);
    state.obstacles = state.obstacles.filter((ob) => ob.x > -240);
    state.pickups = state.pickups.filter((pk) => pk.x > -160 && !pk.taken);

    // Collisions.
    const box = turkeyBox();
    if (state.invulnT <= 0) {
      for (let i = 0; i < state.obstacles.length; i += 1) {
        const ob = state.obstacles[i];
        if (ob.x < TURKEY.x - 190 || ob.x > TURKEY.x + 190) continue;
        if (overlaps(box, obstacleBox(ob, state.time))) {
          state.obstacles.splice(i, 1);
          state.feathers -= 1;
          state.gap -= FARMER.stumbleCost;
          state.stumbleT = PHYSICS.stumbleSeconds;
          state.invulnT = PHYSICS.invulnerableSeconds;
          events |= EV_HIT;
          if (state.feathers <= 0 || state.gap <= 0.001) {
            state.over = 'caught';
            events |= EV_CAUGHT;
          }
          break;
        }
      }
    }
    if (!state.over) {
      for (const pk of state.pickups) {
        if (pk.taken) continue;
        if (Math.abs(pk.x - TURKEY.x) < 54 && pk.y > box.y0 - 16 && pk.y < box.y1 + 10) {
          pk.taken = true;
          if (pk.kind === PK_CORN) {
            state.bonusScore += SCORE.corn;
            events |= EV_CORN;
          } else if (pk.kind === PK_GOLD) {
            state.bonusScore += SCORE.goldenCorn;
            events |= EV_GOLD;
          } else if (pk.kind === PK_PIE) {
            state.bonusScore += SCORE.pie;
            state.feathers = Math.min(MAX_FEATHERS, state.feathers + 1);
            events |= EV_PIE;
          }
        }
      }
    }

    if (!state.over && state.distanceM >= FREEDOM_METRES) {
      state.over = 'escaped';
      state.score = Math.floor(state.distanceM) * SCORE.perMetre + state.bonusScore;
      events |= EV_ESCAPED;
    }
    return events;
  }

  reset();
  return { state, reset, step, farmerX, turkeyBox };
}
