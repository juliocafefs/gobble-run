// Gobble Run tuning: every number the game balances on lives here, so the engine,
// the sprites and the HUD all read the same values.

export const VIEW = { width: 1280, height: 800 };

/** The dirt line the turkey runs on, in canvas pixels from the top. */
export const GROUND_Y = 648;

/** How many scrolled pixels make one metre of escape distance. */
export const PX_PER_METRE = 46;

/** Reaching this distance means the turkey slips through the Freedom Gate. */
export const FREEDOM_METRES = 1200;

/** Feathers are lives: the turkey starts with three and can never hold more. */
export const MAX_FEATHERS = 3;

/** Fixed simulation step, in seconds: the world advances in these slices only. */
export const STEP = 1 / 60;

export const PHYSICS = {
  gravity: 2650,
  jumpVelocity: -1010,
  flapVelocity: -905,
  fastFallVelocity: 1150,
  baseSpeed: 335,
  /** Extra pixels per second of scroll speed per 100 metres covered. */
  speedPer100m: 21,
  maxSpeed: 585,
  /** While stumbling the world crawls at this share of its normal speed. */
  stumbleSpeedShare: 0.42,
  stumbleSeconds: 0.85,
  invulnerableSeconds: 1.25,
};

export const TURKEY = {
  /** The turkey's nose stays at this x; the world scrolls past it. */
  x: 372,
  width: 104,
  standHeight: 96,
  duckHeight: 56,
  /** Half-extents of the forgiving hitbox, smaller than the drawing. */
  hitHalfWidth: 38,
  hitTopStand: 88,
  hitTopDuck: 50,
};

export const FARMER = {
  /** Gap is 0..1: 1 is a comfortable lead, 0 is a hand on the tail feathers. */
  startGap: 0.78,
  /** Clean running wins the gap back at this rate per second. */
  recoverPerSecond: 0.014,
  /** A stumble hands the farmer this much of the gap. */
  stumbleCost: 0.34,
  /** The farmer stands this far behind the turkey's nose when the gap is full... */
  farBehind: 330,
  /** ...and this far when the gap is empty and he is lunging. */
  nearBehind: 148,
};

export const SCORE = {
  perMetre: 10,
  corn: 50,
  goldenCorn: 250,
  pie: 100,
};

export const BEST_KEY = 'gobble-run-best-score';

export const COLOURS = {
  skyTop: '#2e1a47',
  skyMid: '#8a3b2e',
  skyLow: '#e2703a',
  horizon: '#f7b733',
  sun: '#ffd98a',
  sunCore: '#fff3c4',
  hillFar: '#5d2f43',
  hillNear: '#74382f',
  barn: '#a33327',
  barnDark: '#7c241b',
  barnRoof: '#5d2f43',
  treeTrunk: '#4a2c1a',
  leafOrange: '#e2703a',
  leafRed: '#c0392b',
  leafGold: '#f39c3c',
  ground: '#6e4525',
  groundDark: '#59371d',
  track: '#8a5a30',
  trackEdge: '#a06a38',
  cream: '#fdf3d8',
  ink: '#2b1608',
  amber: '#ffb52e',
  red: '#e23b2e',
  green: '#58c14e',
};
