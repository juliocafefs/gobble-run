// The three full-screen scenes: the title, the dinner table (caught) and the
// meadow beyond the gate (escaped). Each is drawn whole, backdrop included, so
// a screenshot of any one of them tells its story at a glance.

import { COLOURS, GROUND_Y, VIEW } from './config.js';
import { drawScenery } from './scenery.js';
import { drawFarmer, drawTurkey } from './sprites.js';

function text(ctx, value, x, y, size, colour, align = 'center', font = 'Georgia, serif', weight = '700') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(value, x, y);
}

function startPill(ctx, caption, time, y = 616) {
  const pulse = 1 + Math.sin(time * 3.2) * 0.025;
  const w = 430;
  const h = 56;
  const x = (VIEW.width - w) / 2;
  ctx.save();
  ctx.translate(VIEW.width / 2, y + h / 2);
  ctx.scale(pulse, pulse);
  ctx.translate(-VIEW.width / 2, -(y + h / 2));
  ctx.fillStyle = COLOURS.red;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  text(ctx, caption, VIEW.width / 2, y + 37, 21, '#fff6e0', 'center', 'Verdana, sans-serif');
  ctx.restore();
}

function statsPanel(ctx, state, best, top = 428) {
  const w = 470;
  const x = (VIEW.width - w) / 2;
  ctx.fillStyle = 'rgba(20, 10, 5, 0.66)';
  ctx.beginPath();
  ctx.roundRect(x, top, w, 118, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 213, 140, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, `SCORE  ${state.score.toLocaleString('en-US')}`, VIEW.width / 2, top + 40, 25, COLOURS.cream, 'center', 'Verdana, sans-serif');
  text(ctx, `DISTANCE  ${Math.floor(state.distanceM)} m`, VIEW.width / 2, top + 74, 20, '#ffd98a', 'center', 'Verdana, sans-serif');
  text(ctx, `BEST  ${Math.max(best, state.score).toLocaleString('en-US')}`, VIEW.width / 2, top + 104, 17, '#f7c873', 'center', 'Verdana, sans-serif');
}

/** Title: the farm at sunset, the turkey limbering up, the farmer watching. */
export function drawTitle(ctx, time, best) {
  drawScenery(ctx, time * 55, time);
  // The farmer lurks at the left edge with his net; the turkey is the hero
  // of the poster, drawn large on the open track to the right, clear of the
  // controls card above and the start pill below.
  drawFarmer(ctx, 96, GROUND_Y, { runPhase: time * 4, lunge: 0.25 + Math.sin(time * 1.4) * 0.1 });
  const bob = Math.sin(time * 2.2) * 3;
  ctx.save();
  ctx.translate(1006, GROUND_Y);
  ctx.scale(1.32, 1.32);
  ctx.translate(-1006, -GROUND_Y);
  drawTurkey(ctx, 1006, GROUND_Y + bob, {
    runPhase: time * 9, airborne: false, flapping: false, ducking: false,
    squash: 1, flapPhase: 0, blink: Math.sin(time * 0.7) > 0.985, hurt: false,
  });
  ctx.restore();

  // Title lettering with a long sunset shadow.
  text(ctx, 'GOBBLE RUN', VIEW.width / 2 + 5, 185 + 5, 96, 'rgba(60, 16, 4, 0.55)');
  text(ctx, 'GOBBLE RUN', VIEW.width / 2, 185, 96, COLOURS.cream);
  text(ctx, '— THE GREAT TURKEY ESCAPE —', VIEW.width / 2, 232, 27, COLOURS.amber);
  text(ctx, 'Thanksgiving is coming. The farmer is hungry. You are the turkey.', VIEW.width / 2, 282, 21, '#ffe9bd', 'center', 'Georgia, serif', '400 italic');

  // Controls card.
  const cardW = 560;
  const cardX = (VIEW.width - cardW) / 2;
  ctx.fillStyle = 'rgba(20, 10, 5, 0.66)';
  ctx.beginPath();
  ctx.roundRect(cardX, 330, cardW, 168, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 213, 140, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, 'HOW TO RUN', VIEW.width / 2, 366, 17, '#f7c873', 'center', 'Verdana, sans-serif');
  const lines = [
    'SPACE / ↑ / W or Click — jump, again mid-air to flap',
    '↓ / S — duck under the carving knives',
    'Dodge ovens, hay bales, pitchforks and fences',
    'Grab corn for points · pie restores a feather',
    `Reach the Freedom Gate at 1,200 m to escape!`,
  ];
  lines.forEach((line, i) => {
    text(ctx, line, VIEW.width / 2, 398 + i * 24, 16.5, COLOURS.cream, 'center', 'Verdana, sans-serif', '400');
  });

  startPill(ctx, 'PRESS SPACE OR CLICK TO START', time);
  if (best > 0) text(ctx, `Best score so far: ${best.toLocaleString('en-US')}`, VIEW.width / 2, 716, 17, '#ffd98a', 'center', 'Verdana, sans-serif', '400');
  text(ctx, 'P pause · M sound on/off', VIEW.width / 2, 756, 14.5, 'rgba(253, 243, 216, 0.75)', 'center', 'Verdana, sans-serif', '400');
}

/** Caught: a lamplit kitchen, a table, and a cloche with a familiar silhouette. */
export function drawCaught(ctx, state, best, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  wall.addColorStop(0, '#1d0f14');
  wall.addColorStop(0.6, '#33202a');
  wall.addColorStop(1, '#241016');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A window with cold blue night, and a hanging lamp's warm pool of light.
  ctx.fillStyle = '#20344d';
  ctx.fillRect(120, 110, 190, 230);
  ctx.strokeStyle = '#0f0a08';
  ctx.lineWidth = 10;
  ctx.strokeRect(120, 110, 190, 230);
  ctx.beginPath();
  ctx.moveTo(215, 110);
  ctx.lineTo(215, 340);
  ctx.moveTo(120, 225);
  ctx.lineTo(310, 225);
  ctx.stroke();
  ctx.fillStyle = '#dfe9f5';
  ctx.beginPath();
  ctx.arc(262, 152, 21, 0, Math.PI * 2);
  ctx.fill();
  // The lamp hangs centred over the table, high enough that its shade
  // clears the headline and its pool of light falls on the cloche.
  const lamp = ctx.createRadialGradient(640, 300, 30, 640, 300, 470);
  lamp.addColorStop(0, 'rgba(255, 190, 90, 0.34)');
  lamp.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = '#0f0a08';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 54);
  ctx.stroke();
  ctx.fillStyle = '#51331c';
  ctx.beginPath();
  ctx.moveTo(598, 88);
  ctx.lineTo(682, 88);
  ctx.lineTo(660, 54);
  ctx.lineTo(620, 54);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 88, 8, 0, Math.PI * 2);
  ctx.fill();

  // The table and its cloth.
  ctx.fillStyle = '#5d3312';
  ctx.fillRect(300, 560, 680, 26);
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.moveTo(280, 470);
  ctx.lineTo(1000, 470);
  ctx.lineTo(1020, 566);
  ctx.lineTo(260, 566);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(180, 60, 40, 0.5)';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(292 + i * 80, 470, 34, 96);

  // The serving plate and cloche — with the turkey's head poking out, defiant.
  ctx.fillStyle = '#cfd6da';
  ctx.beginPath();
  ctx.ellipse(640, 478, 168, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  const cloche = ctx.createLinearGradient(480, 330, 800, 470);
  cloche.addColorStop(0, '#9aa5ab');
  cloche.addColorStop(0.5, '#dde4e8');
  cloche.addColorStop(1, '#79838a');
  ctx.fillStyle = cloche;
  ctx.beginPath();
  ctx.arc(640, 474, 128, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#79838a';
  ctx.beginPath();
  ctx.arc(640, 340, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(634, 340, 12, 12);
  // Head and wattle escaping the rim, plus a tail feather or three behind.
  drawTurkey(ctx, 836, 486, {
    runPhase: 0, airborne: false, flapping: false, ducking: true,
    squash: 1, flapPhase: 0, blink: false, hurt: true,
  });
  // Cutlery standing by.
  ctx.strokeStyle = '#aeb8bf';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(392, 420);
  ctx.lineTo(392, 486);
  ctx.moveTo(376, 420);
  ctx.lineTo(376, 452);
  ctx.moveTo(408, 420);
  ctx.lineTo(408, 452);
  ctx.moveTo(888, 420);
  ctx.lineTo(888, 486);
  ctx.stroke();

  text(ctx, 'CAUGHT!', VIEW.width / 2, 178, 84, '#ff7a5c');
  text(ctx, `The farmer caught up at ${Math.floor(state.distanceM)} metres. Dinner is served… almost.`, VIEW.width / 2, 224, 21, '#ffe9bd', 'center', 'Georgia, serif', '400 italic');
  // The stats sit under the table, and the pill under them.
  statsPanel(ctx, state, best, 596);
  startPill(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', time, 726);
}

/** Escaped: green meadow, open gate behind, one very free turkey. */
export function drawEscaped(ctx, state, best, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#7ec8e3');
  sky.addColorStop(0.55, '#bfe6c8');
  sky.addColorStop(1, '#e9f7d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(1085, 128, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  for (const [cx, cy, s] of [[220, 120, 1], [520, 84, 0.7], [880, 190, 0.55]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 56 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 5 * s, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling meadow.
  ctx.fillStyle = '#69a84f';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 452, 640, 512);
  ctx.quadraticCurveTo(960, 566, 1280, 500);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#578f3e';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(400, 590, 800, 636);
  ctx.quadraticCurveTo(1060, 664, 1280, 626);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
  // Wildflowers.
  const flowerColours = ['#ff8fab', '#ffd93d', '#ffffff', '#c39bff'];
  for (let i = 0; i < 46; i += 1) {
    const fx = (i * 173) % 1280;
    const fy = 640 + ((i * 97) % 130);
    ctx.fillStyle = flowerColours[i % 4];
    ctx.beginPath();
    ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The Freedom Gate, standing open behind on the left: a worn path leads
  // through it, the name board hangs under the top beam, and the gate door
  // itself is swung wide on the left post's hinges.
  ctx.fillStyle = 'rgba(216, 190, 132, 0.45)';
  ctx.beginPath();
  ctx.moveTo(122, 556);
  ctx.lineTo(254, 556);
  ctx.lineTo(336, 668);
  ctx.lineTo(92, 668);
  ctx.closePath();
  ctx.fill();
  // Posts with pointed caps.
  ctx.fillStyle = '#5d4020';
  ctx.fillRect(92, 408, 16, 152);
  ctx.fillRect(268, 408, 16, 152);
  ctx.fillStyle = '#4a3319';
  for (const px of [92, 268]) {
    ctx.beginPath();
    ctx.moveTo(px - 3, 408);
    ctx.lineTo(px + 8, 389);
    ctx.lineTo(px + 19, 408);
    ctx.closePath();
    ctx.fill();
  }
  // Top beam, and the name board hung beneath it between the posts.
  ctx.fillStyle = '#6e4a24';
  ctx.fillRect(84, 396, 208, 13);
  ctx.fillStyle = '#7c5227';
  ctx.beginPath();
  ctx.roundRect(116, 416, 144, 34, 5);
  ctx.fill();
  ctx.strokeStyle = '#4a3319';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'FREEDOM GATE', 188, 439, 15.5, '#ffe9bd', 'center', 'Verdana, sans-serif');
  // The door, swung open flat against the farm side of the left post: two
  // rails, three slats and a diagonal brace, sloping as it hangs.
  ctx.strokeStyle = '#7c5227';
  ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(106, 452);
  ctx.lineTo(12, 468);
  ctx.moveTo(106, 524);
  ctx.lineTo(12, 540);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(82, 456);
  ctx.lineTo(82, 528);
  ctx.moveTo(56, 460);
  ctx.lineTo(56, 532);
  ctx.moveTo(30, 464);
  ctx.lineTo(30, 536);
  ctx.moveTo(102, 518);
  ctx.lineTo(18, 474);
  ctx.stroke();
  // Hinge straps tying the door to the post.
  ctx.fillStyle = '#33383c';
  ctx.fillRect(100, 447, 15, 7);
  ctx.fillRect(100, 519, 15, 7);

  // The turkey, strutting in the open with its tail high.
  const bob = Math.abs(Math.sin(time * 5)) * 4;
  drawTurkey(ctx, 992, 668 - bob, {
    runPhase: time * 10, airborne: false, flapping: false, ducking: false,
    squash: 1, flapPhase: 0, blink: Math.sin(time * 0.9) > 0.99, hurt: false,
  });

  text(ctx, 'YOU ESCAPED!', VIEW.width / 2, 168, 84, '#2e6b1e');
  text(ctx, 'Through the Freedom Gate and into the meadow — free as a bird.', VIEW.width / 2, 214, 21, '#33512a', 'center', 'Georgia, serif', '400 italic');
  statsPanel(ctx, state, best);
  startPill(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', time);
}
