// Every character and prop is drawn here with canvas paths: no image files.
// The turkey and the farmer are posed by numbers the engine supplies (run phase,
// flap, duck, squash, lunge), so this file only knows how things look.

import { COLOURS } from './config.js';

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * The turkey, drawn around its feet point (x, feetY) facing right.
 * pose: { runPhase, airborne, flapping, ducking, squash, blink, hurt }
 */
export function drawTurkey(ctx, x, feetY, pose) {
  const duck = pose.ducking ? 1 : 0;
  const bodyY = -54 + duck * 16;
  const stretch = 1 + duck * 0.22;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(stretch, pose.squash);

  // Legs: two orange sticks trading places on the run cycle; tucked when airborne.
  const legSwing = pose.airborne ? 0.35 : Math.sin(pose.runPhase) * 0.75;
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const phase = legSwing * side;
    const hipX = 4 + side * 9;
    const hipY = bodyY + 26;
    const footX = hipX + Math.sin(phase) * 20;
    const footY = pose.airborne ? -14 - Math.cos(phase) * 5 : Math.max(-16, Math.abs(Math.sin(phase)) * -14);
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(hipX + (footX - hipX) * 0.5, hipY + (footY - hipY) * 0.55 + 6);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(footX, footY);
    ctx.lineTo(footX + 9, footY);
    ctx.stroke();
  }

  // Tail fan: five banded feathers fanned up behind the body, flattened when ducking.
  const fanTilt = -0.5 + duck * 0.55;
  ctx.save();
  ctx.translate(-34, bodyY + 4);
  ctx.rotate(fanTilt);
  const fanColours = ['#8a4b21', '#a85f27', '#c97a35', '#a85f27', '#8a4b21'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.95 + i * 0.34;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = fanColours[i];
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3312';
    ctx.beginPath();
    ctx.ellipse(0, -52, 7.5, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath();
    ctx.ellipse(0, -44, 8.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Body: a plump teardrop with a lighter belly.
  const bodyGrad = ctx.createLinearGradient(0, bodyY - 40, 0, bodyY + 36);
  bodyGrad.addColorStop(0, '#a8642f');
  bodyGrad.addColorStop(0.6, '#8a4f22');
  bodyGrad.addColorStop(1, '#6f3d18');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, bodyY, 47, 35, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ellipse(ctx, 8, bodyY + 12, 30, 19, '#b57a3e');

  // Wing: tucked with feather scallops on the ground, swept and flapping in the air.
  ctx.save();
  ctx.translate(-2, bodyY - 2);
  if (pose.airborne) {
    const flap = Math.sin(pose.flapPhase) * (pose.flapping ? 0.85 : 0.25);
    ctx.rotate(-0.5 - flap * 0.55);
    ctx.fillStyle = '#7c4520';
    ctx.beginPath();
    ctx.ellipse(-16, -8, 30, 13, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#96602c';
    ctx.beginPath();
    ctx.ellipse(-12, -5, 22, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7c4520';
    ctx.beginPath();
    ctx.ellipse(0, 2, 27, 17, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d3312';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-8 + i * 9, 6, 8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Neck and head, stretched forward when ducking.
  const headX = 44 + duck * 14;
  const headY = bodyY - 30 + duck * 22;
  ctx.strokeStyle = '#7d8ea3';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(30, bodyY - 12);
  ctx.quadraticCurveTo(40, bodyY - 22, headX, headY + 6);
  ctx.stroke();
  ellipse(ctx, headX, headY, 16, 14, '#93a7bd');
  ellipse(ctx, headX + 3, headY - 4, 10, 8, '#a9bccd');
  // Snood over the beak and the red wattle beneath it.
  ctx.fillStyle = '#d63a2f';
  ctx.beginPath();
  ctx.ellipse(headX + 10, headY + 1, 4, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 12, 5.5, 9, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#f2a03c';
  ctx.beginPath();
  ctx.moveTo(headX + 13, headY - 2);
  ctx.lineTo(headX + 27, headY + 2);
  ctx.lineTo(headX + 13, headY + 6);
  ctx.closePath();
  ctx.fill();
  // Eye: wide with alarm, shut on a blink or when hurt.
  if (pose.blink || pose.hurt) {
    ctx.strokeStyle = COLOURS.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(headX + 2, headY - 5);
    ctx.lineTo(headX + 11, headY - 5);
    ctx.stroke();
  } else {
    ellipse(ctx, headX + 6, headY - 5, 5.5, 6, '#ffffff');
    ellipse(ctx, headX + 7.5, headY - 5, 3, 3.4, COLOURS.ink);
  }
  ctx.restore();
}

/**
 * The farmer, drawn around his feet point (x, feetY) facing right, net in hand.
 * pose: { runPhase, lunge (0..1), reach }
 */
export function drawFarmer(ctx, x, feetY, pose) {
  const lean = 0.1 + pose.lunge * 0.16;
  ctx.save();
  ctx.translate(x, feetY);
  ctx.rotate(lean * 0.35);

  // Legs in overalls, pumping opposite to the arms.
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    const swing = Math.sin(pose.runPhase + (side > 0 ? 0 : Math.PI)) * 17;
    ctx.strokeStyle = '#2e4d7a';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(side * 7, -62);
    ctx.lineTo(side * 7 + swing * 0.5, -32);
    ctx.lineTo(side * 7 + swing, -4);
    ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath();
    ctx.ellipse(side * 7 + swing + 5, -3, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Torso: red plaid shirt under denim overalls.
  roundRect(ctx, -21, -128, 44, 70, 9, '#b3402f');
  ctx.strokeStyle = '#8c2f22';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-21, -116 + i * 18);
    ctx.lineTo(23, -116 + i * 18);
    ctx.stroke();
  }
  roundRect(ctx, -17, -104, 36, 46, 6, '#35598c');
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(-6, -84, 3, 0, Math.PI * 2);
  ctx.arc(10, -84, 3, 0, Math.PI * 2);
  ctx.fill();

  // Back arm pumping; front arm reaching with the net.
  const pump = Math.sin(pose.runPhase) * 14;
  ctx.strokeStyle = '#b3402f';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(-14, -118);
  ctx.lineTo(-26, -92 + pump * 0.4);
  ctx.lineTo(-18, -70 + pump * 0.4);
  ctx.stroke();
  const handX = 30 + pose.lunge * 22;
  const handY = -104 + pose.lunge * 8;
  ctx.beginPath();
  ctx.moveTo(16, -118);
  ctx.lineTo(26, -96);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Head with a straw hat and a determined scowl.
  ellipse(ctx, 2, -146, 15, 14, '#e8b08a');
  ctx.fillStyle = '#c98d64';
  ctx.beginPath();
  ctx.ellipse(13, -140, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOURS.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(4, -152);
  ctx.lineTo(13, -150);
  ctx.stroke();
  ellipse(ctx, 8, -146, 2.2, 2.6, COLOURS.ink);
  ctx.beginPath();
  ctx.moveTo(6, -134);
  ctx.lineTo(14, -135);
  ctx.stroke();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(2, -158, 27, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -164, 14, 8, 0, 0, Math.PI);
  ctx.fill();

  // The net: a long handle, a hoop and a loose mesh, stretched toward the turkey.
  const hoopX = handX + 52 + pose.lunge * 16;
  const hoopY = handY - 16;
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(hoopX - 16, hoopY + 4);
  ctx.stroke();
  ctx.strokeStyle = '#d8d3c3';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(hoopX, hoopY, 17, 30, 0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216, 211, 195, 0.55)';
  ctx.lineWidth = 1.4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(hoopX - 14, hoopY + i * 11);
    ctx.quadraticCurveTo(hoopX + 4, hoopY + i * 11 + 7, hoopX + 15, hoopY + i * 10);
    ctx.stroke();
  }
  ctx.restore();
}

/** A cast-iron oven squatting on the ground, its door glowing with heat. */
export function drawOven(ctx, x, groundY, time) {
  const w = 96;
  const h = 86;
  const left = x - w / 2;
  const top = groundY - h;
  // Heat shimmer sparks.
  ctx.fillStyle = 'rgba(255, 150, 60, 0.75)';
  for (let i = 0; i < 3; i += 1) {
    const sx = x - 18 + i * 18 + Math.sin(time * 3 + i * 2.1) * 4;
    const sy = top - 16 - ((time * 26 + i * 23) % 30);
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  roundRect(ctx, left + 8, top - 14, 14, 16, 3, '#2c2c30');
  roundRect(ctx, left, top, w, h, 8, '#333338');
  roundRect(ctx, left, top, w, 16, 8, '#26262a');
  // Stovetop rings.
  ctx.fillStyle = '#1b1b1e';
  for (const cx of [left + 26, left + 62]) {
    ctx.beginPath();
    ctx.ellipse(cx, top + 8, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The glowing door window, flickering.
  const flicker = 0.82 + Math.sin(time * 11 + x) * 0.18;
  const glow = ctx.createRadialGradient(x, top + 48, 4, x, top + 48, 34);
  glow.addColorStop(0, `rgba(255, 214, 120, ${0.95 * flicker})`);
  glow.addColorStop(0.55, `rgba(255, 120, 40, ${0.85 * flicker})`);
  glow.addColorStop(1, 'rgba(160, 40, 10, 0.9)');
  roundRect(ctx, left + 18, top + 26, w - 36, 42, 6, '#1b1b1e');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.roundRect(left + 22, top + 30, w - 44, 34, 4);
  ctx.fill();
  ctx.strokeStyle = '#101012';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(left + 24, top + 38 + i * 10);
    ctx.lineTo(left + w - 24, top + 38 + i * 10);
    ctx.stroke();
  }
  roundRect(ctx, left + 10, top + h - 10, w - 20, 5, 2, '#1b1b1e');
}

/** A hay bale: a round straw roll with spiral binding. */
export function drawHayBale(ctx, x, groundY) {
  const r = 33;
  const cy = groundY - r + 4;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(x, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b9822e';
  ctx.lineWidth = 3;
  for (const rr of [24, 15, 7]) {
    ctx.beginPath();
    ctx.arc(x, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5f1d';
  ctx.beginPath();
  ctx.moveTo(x - r, cy - 6);
  ctx.lineTo(x + r, cy - 6);
  ctx.moveTo(x - r, cy + 10);
  ctx.lineTo(x + r, cy + 10);
  ctx.stroke();
  ctx.strokeStyle = '#e8bc62';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 24 + i * 12, cy - r + 4);
    ctx.lineTo(x - 18 + i * 12, cy - r - 5);
    ctx.stroke();
  }
}

/** A pitchfork planted prongs-up in the dirt, waiting for a careless runner. */
export function drawPitchfork(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.rotate(0.1);
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(2, -52);
  ctx.stroke();
  ctx.strokeStyle = '#9aa3ab';
  ctx.lineWidth = 5;
  for (const off of [-13, 0, 13]) {
    ctx.beginPath();
    ctx.moveTo(2 + off * 0.4, -50);
    ctx.quadraticCurveTo(2 + off * 0.8, -66, off, -88);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-11, -50);
  ctx.lineTo(15, -50);
  ctx.stroke();
  ctx.restore();
}

/** A stretch of split-rail fence the turkey must hop. */
export function drawFenceObstacle(ctx, x, groundY) {
  ctx.fillStyle = '#7c4f27';
  ctx.fillRect(x - 52, groundY - 40, 104, 10);
  ctx.fillRect(x - 52, groundY - 62, 104, 10);
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x - 50, groundY - 68, 11, 68);
  ctx.fillRect(x + 39, groundY - 68, 11, 68);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(x - 50, groundY - 68, 11, 6);
  ctx.fillRect(x + 39, groundY - 68, 11, 6);
}

/** A carving knife on its swing chain; pivot and angle come from the engine. */
export function drawKnife(ctx, pivotX, pivotY, angle, chainLength) {
  const endX = pivotX + Math.sin(angle) * chainLength;
  const endY = pivotY + Math.cos(angle) * chainLength;
  // Chain: a run of small links from the pivot to the handle.
  ctx.strokeStyle = '#565b60';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.fillStyle = '#787f85';
  const links = Math.floor(chainLength / 16);
  for (let i = 1; i < links; i += 1) {
    const t = i / links;
    ctx.beginPath();
    ctx.arc(pivotX + (endX - pivotX) * t, pivotY + (endY - pivotY) * t, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, pivotX, pivotY, 7, 7, '#3c4043');
  // The knife hangs blade-down from the chain end, tilted with the swing.
  ctx.save();
  ctx.translate(endX, endY);
  ctx.rotate(angle * 0.9 + 0.12);
  roundRect(ctx, -5, -4, 10, 26, 4, '#5d3312');
  const blade = ctx.createLinearGradient(0, 20, 0, 96);
  blade.addColorStop(0, '#d7dde2');
  blade.addColorStop(0.5, '#aeb8bf');
  blade.addColorStop(1, '#e8eef2');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-13, 20);
  ctx.lineTo(13, 20);
  ctx.lineTo(11, 66);
  ctx.quadraticCurveTo(10, 92, -4, 98);
  ctx.quadraticCurveTo(-12, 82, -13, 60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-7, 26);
  ctx.lineTo(-8, 78);
  ctx.stroke();
  ctx.restore();
  return { x: endX, y: endY };
}

/** A corn cob, plain or golden, drawn around its centre, gently bobbing. */
export function drawCorn(ctx, x, y, time, golden, index) {
  const bob = Math.sin(time * 2.6 + index * 1.7) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(-0.5);
  if (golden) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255, 205, 60, 0.5)');
    glow.addColorStop(1, 'rgba(255, 205, 60, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  // Husk leaves at the base.
  ctx.fillStyle = golden ? '#7fae3f' : '#5d9440';
  ctx.beginPath();
  ctx.ellipse(-9, 17, 6, 14, -0.6, 0, Math.PI * 2);
  ctx.ellipse(9, 17, 6, 14, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // Cob body with kernel rows.
  ctx.fillStyle = golden ? '#ffcf3d' : '#f5b93f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = golden ? '#e8a91c' : '#dd9a26';
  for (let row = -3; row <= 3; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.arc(col * 6.4, row * 5.4, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (golden) {
    ctx.fillStyle = '#fff3b0';
    const tw = (time * 2 + index) % 1;
    ctx.beginPath();
    ctx.arc(-14 + tw * 10, -16 + tw * 8, 2.4, 0, Math.PI * 2);
    ctx.arc(13 - tw * 8, 4 + tw * 10, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** A slice of pumpkin pie: the rare feather-restoring treat. */
export function drawPie(ctx, x, y, time) {
  const bob = Math.sin(time * 2.2 + 1.3) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  // Steam curls.
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.75)';
  ctx.lineWidth = 2.4;
  for (const off of [-9, 3]) {
    const lift = ((time * 14 + off * 7) % 16);
    ctx.beginPath();
    ctx.moveTo(off, -16 - lift * 0.4);
    ctx.quadraticCurveTo(off + 5, -22 - lift * 0.4, off, -28 - lift * 0.4);
    ctx.stroke();
  }
  // The slice: a wedge with a lattice crust and a cream dollop.
  ctx.fillStyle = '#d2691e';
  ctx.beginPath();
  ctx.moveTo(-24, 8);
  ctx.lineTo(24, 8);
  ctx.lineTo(0, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8833a';
  ctx.beginPath();
  ctx.moveTo(-19, 6);
  ctx.lineTo(19, 6);
  ctx.lineTo(0, -9);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a34d12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, 8);
  ctx.lineTo(24, 8);
  ctx.stroke();
  ellipse(ctx, 0, 0, 7, 5.5, '#fff6e0');
  ctx.restore();
}

/** One feather for the lives row: full and bright, or a dim outline when lost. */
export function drawFeatherIcon(ctx, x, y, scale, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.5);
  if (filled) {
    const grad = ctx.createLinearGradient(0, -16, 0, 16);
    grad.addColorStop(0, '#e8a34c');
    grad.addColorStop(1, '#a85f27');
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = 'rgba(255, 240, 210, 0.14)';
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = filled ? '#5d3312' : 'rgba(255,240,210,0.35)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 15);
  ctx.lineTo(0, -15);
  ctx.stroke();
  ctx.restore();
}
