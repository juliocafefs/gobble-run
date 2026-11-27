// The golden-hour farm the escape crosses, drawn in parallax layers. Every
// feature is placed by a hash of its segment index, so the countryside is
// endless, deterministic for a given scroll position, and needs no state.

import { COLOURS, FREEDOM_METRES, GROUND_Y, PX_PER_METRE, TURKEY, VIEW } from './config.js';

/** Stable 0..1 hash of an integer, for per-segment feature placement. */
function hash(n) {
  let t = (Math.imul(n ^ 0x9e3779b9, 2654435761)) >>> 0;
  t ^= t >>> 15;
  t = Math.imul(t, 2246822519);
  t ^= t >>> 13;
  return (t >>> 0) / 4294967296;
}

function drawCloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255, 214, 170, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * s, y + 5 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 32 * s, y + 4 * s, 38 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 2 * s, y - 11 * s, 32 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(ctx, x, baseY, s, variant) {
  ctx.fillStyle = COLOURS.treeTrunk;
  ctx.fillRect(x - 4 * s, baseY - 52 * s, 8 * s, 52 * s);
  const canopy = [COLOURS.leafOrange, COLOURS.leafRed, COLOURS.leafGold][variant % 3];
  ctx.fillStyle = canopy;
  ctx.beginPath();
  ctx.arc(x, baseY - 74 * s, 30 * s, 0, Math.PI * 2);
  ctx.arc(x - 22 * s, baseY - 58 * s, 21 * s, 0, Math.PI * 2);
  ctx.arc(x + 22 * s, baseY - 58 * s, 21 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 90, 0.35)';
  ctx.beginPath();
  ctx.arc(x - 9 * s, baseY - 82 * s, 13 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, baseY, s) {
  const w = 150 * s;
  const h = 96 * s;
  ctx.fillStyle = COLOURS.barn;
  ctx.fillRect(x, baseY - h, w, h);
  ctx.fillStyle = COLOURS.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, baseY - h);
  ctx.lineTo(x + w * 0.5, baseY - h - 38 * s);
  ctx.lineTo(x + w + 10 * s, baseY - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLOURS.barnDark;
  ctx.fillRect(x + w * 0.36, baseY - 52 * s, w * 0.28, 52 * s);
  ctx.strokeStyle = COLOURS.cream;
  ctx.lineWidth = 3 * s;
  ctx.strokeRect(x + w * 0.36, baseY - 52 * s, w * 0.28, 52 * s);
  ctx.beginPath();
  ctx.moveTo(x + w * 0.36, baseY - 52 * s);
  ctx.lineTo(x + w * 0.64, baseY);
  ctx.moveTo(x + w * 0.64, baseY - 52 * s);
  ctx.lineTo(x + w * 0.36, baseY);
  ctx.stroke();
  ctx.fillStyle = COLOURS.cream;
  ctx.fillRect(x + w * 0.44, baseY - h - 20 * s, w * 0.12, 14 * s);
}

function drawPumpkin(ctx, x, y, s) {
  ctx.fillStyle = '#d2691e';
  ctx.beginPath();
  ctx.ellipse(x, y, 15 * s, 11 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a34d12';
  ctx.lineWidth = 1.6;
  for (const off of [-7, 0, 7]) {
    ctx.beginPath();
    ctx.ellipse(x + off * s, y, 6 * s, 10.4 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a7a2e';
  ctx.fillRect(x - 2 * s, y - 14 * s, 4 * s, 5 * s);
}

/** The Freedom Gate: two posts, an arch and a banner, meadow glowing beyond. */
function drawGate(ctx, gateX) {
  const topY = GROUND_Y - 252;
  // Meadow light spilling past the gate line.
  const glow = ctx.createLinearGradient(gateX, 0, VIEW.width, 0);
  glow.addColorStop(0, 'rgba(140, 220, 120, 0)');
  glow.addColorStop(1, 'rgba(140, 220, 120, 0.28)');
  ctx.fillStyle = glow;
  ctx.fillRect(gateX, topY - 40, VIEW.width - gateX, GROUND_Y - topY + 40);
  ctx.fillStyle = '#5d4020';
  ctx.fillRect(gateX - 8, topY, 16, GROUND_Y - topY);
  ctx.fillRect(gateX + 118, topY, 16, GROUND_Y - topY);
  ctx.fillStyle = '#7c5227';
  ctx.fillRect(gateX - 16, topY - 18, 166, 20);
  // Banner.
  ctx.fillStyle = COLOURS.cream;
  ctx.beginPath();
  ctx.moveTo(gateX - 10, topY + 4);
  ctx.lineTo(gateX + 140, topY + 4);
  ctx.lineTo(gateX + 132, topY + 40);
  ctx.lineTo(gateX - 2, topY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a2d12';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FREEDOM', gateX + 65, topY + 23);
  // Bunting triangles under the arch.
  const bunting = [COLOURS.leafRed, COLOURS.leafGold, COLOURS.leafOrange, COLOURS.green, COLOURS.leafRed];
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = bunting[i];
    ctx.beginPath();
    ctx.moveTo(gateX + 8 + i * 26, topY + 44);
    ctx.lineTo(gateX + 32 + i * 26, topY + 44);
    ctx.lineTo(gateX + 20 + i * 26, topY + 62);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Draw the whole countryside for a scroll position. `scrollPx` is how far the
 * world has moved; `time` animates clouds and leaf-light only.
 */
export function drawScenery(ctx, scrollPx, time) {
  // Sky and the low sun.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, COLOURS.skyTop);
  sky.addColorStop(0.45, COLOURS.skyMid);
  sky.addColorStop(0.8, COLOURS.skyLow);
  sky.addColorStop(1, COLOURS.horizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  const sunX = 1005;
  const sunY = 168;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 240);
  sunGlow.addColorStop(0, 'rgba(255, 217, 138, 0.9)');
  sunGlow.addColorStop(0.25, 'rgba(255, 183, 90, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 250, 0, 500, 430);
  ctx.fillStyle = COLOURS.sunCore;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fill();

  // Clouds, barely moving.
  const cloudScroll = scrollPx * 0.07 + time * 4;
  const cloudSeg = 430;
  const cloudFirst = Math.floor(cloudScroll / cloudSeg) - 1;
  for (let i = cloudFirst; i < cloudFirst + 6; i += 1) {
    const x = i * cloudSeg - cloudScroll + hash(i * 3 + 11) * 190;
    drawCloud(ctx, x, 52 + hash(i * 5 + 1) * 120, 0.7 + hash(i * 7 + 2) * 0.7);
  }

  // Far hills.
  ctx.fillStyle = COLOURS.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  const hillScroll = scrollPx * 0.2;
  for (let x = 0; x <= VIEW.width; x += 32) {
    const worldX = x + hillScroll;
    const y = GROUND_Y - 118 - Math.sin(worldX * 0.004) * 30 - Math.sin(worldX * 0.0013 + 2) * 22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Tree line with the occasional barn, at walking pace.
  const treeScroll = scrollPx * 0.42;
  const treeSeg = 300;
  const treeFirst = Math.floor(treeScroll / treeSeg) - 1;
  ctx.fillStyle = COLOURS.hillNear;
  ctx.fillRect(0, GROUND_Y - 64, VIEW.width, 64);
  for (let i = treeFirst; i < treeFirst + 7; i += 1) {
    const baseX = i * treeSeg - treeScroll;
    if (hash(i * 13 + 4) < 0.16) {
      drawBarn(ctx, baseX + 30, GROUND_Y - 40, 0.92);
    } else {
      drawTree(ctx, baseX + 60 + hash(i * 17) * 120, GROUND_Y - 38, 0.95 + hash(i * 19) * 0.5, i);
      if (hash(i * 23) > 0.45) drawTree(ctx, baseX + 200 + hash(i * 29) * 60, GROUND_Y - 36, 0.7 + hash(i * 31) * 0.4, i + 2);
    }
  }

  // Grass strip the fences stand in.
  const grass = ctx.createLinearGradient(0, GROUND_Y - 46, 0, GROUND_Y);
  grass.addColorStop(0, '#8a6a2a');
  grass.addColorStop(1, '#6e5220');
  ctx.fillStyle = grass;
  ctx.fillRect(0, GROUND_Y - 46, VIEW.width, 46);

  // Split-rail fence line scrolling at two-thirds pace.
  const fenceScroll = scrollPx * 0.66;
  const postEvery = 96;
  const postFirst = Math.floor(fenceScroll / postEvery) - 1;
  ctx.fillStyle = '#77512a';
  const railY = GROUND_Y - 34;
  ctx.fillRect(0, railY, VIEW.width, 7);
  ctx.fillRect(0, railY + 17, VIEW.width, 7);
  ctx.fillStyle = '#86602f';
  for (let i = postFirst; i < postFirst + 16; i += 1) {
    if (hash(i * 37) < 0.08) continue; // a missing post here and there
    const x = i * postEvery - fenceScroll;
    ctx.fillRect(x, railY - 9, 9, 46);
  }

  // The dirt track and the ground below it, at full scroll speed.
  ctx.fillStyle = COLOURS.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = COLOURS.track;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 88);
  ctx.fillStyle = COLOURS.trackEdge;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 5);
  ctx.fillRect(0, GROUND_Y + 84, VIEW.width, 4);
  // Dirt speckles and small stones, one hash per half-metre.
  const dirtSeg = 23;
  const dirtFirst = Math.floor(scrollPx / dirtSeg) - 1;
  for (let i = dirtFirst; i < dirtFirst + 60; i += 1) {
    const x = i * dirtSeg - scrollPx + hash(i * 41) * 14;
    const y = GROUND_Y + 12 + hash(i * 43) * 118;
    ctx.fillStyle = hash(i * 47) > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,220,160,0.13)';
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + hash(i * 53) * 6, 1.8 + hash(i * 59) * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pumpkin patches resting in the foreground dirt.
  const patchSeg = 560;
  const patchFirst = Math.floor(scrollPx / patchSeg) - 1;
  for (let i = patchFirst; i < patchFirst + 5; i += 1) {
    if (hash(i * 61) < 0.35) continue;
    const baseX = i * patchSeg - scrollPx + hash(i * 67) * 260;
    const baseY = GROUND_Y + 118 + hash(i * 71) * 22;
    drawPumpkin(ctx, baseX, baseY, 1);
    drawPumpkin(ctx, baseX + 30, baseY + 6, 0.75);
    drawPumpkin(ctx, baseX - 27, baseY + 8, 0.62);
  }

  // The Freedom Gate, when the run has nearly reached it.
  const gateWorldX = FREEDOM_METRES * PX_PER_METRE;
  const gateX = TURKEY.x + (gateWorldX - scrollPx);
  if (gateX < VIEW.width + 60 && gateX > -260) drawGate(ctx, gateX);
}

/** Falling autumn leaves, drawn over the world but under the HUD. */
export function drawLeaves(ctx, leaves) {
  for (const leaf of leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.spin);
    ctx.fillStyle = leaf.colour;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
