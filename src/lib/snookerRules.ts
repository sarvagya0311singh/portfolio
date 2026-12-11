/**
 * The rules of a frame of snooker, for one player (practice), as a pure
 * function: given what was "on" and what happened during a shot, decide
 * whether it was a foul, what it scored, which colours go back on their spots
 * and what is on next.
 *
 * - Reds first. After each red, any colour. Colours potted while reds remain
 *   (and the colour taken after the last red) come back to their spots.
 * - With the reds gone, the colours in order: yellow, green, brown, blue,
 *   pink, black. These stay down. Potting the black ends the frame.
 * - Fouls: the white goes in, nothing is hit, the wrong ball is hit first, or
 *   a ball that isn't on goes in. A foul costs the value of the ball on or of
 *   the ball wrongly hit or potted, at least 4 and at most 7. Colours potted on
 *   a foul are respotted; reds stay down.
 */

export type Colour = 'yellow' | 'green' | 'brown' | 'blue' | 'pink' | 'black';
export type ObjectBall = 'red' | Colour;

export const COLOURS: readonly Colour[] = ['yellow', 'green', 'brown', 'blue', 'pink', 'black'];

export const VALUE: Record<ObjectBall, number> = {
  red: 1,
  yellow: 2,
  green: 3,
  brown: 4,
  blue: 5,
  pink: 6,
  black: 7,
};

/** What the player must hit (and may pot) next. */
export type On =
  | { type: 'red' }
  /** Any colour, after potting a red. `afterLastRed` once the reds are gone. */
  | { type: 'colour'; afterLastRed: boolean }
  /** The colours in order, once the reds and the colour after them are done. */
  | { type: 'seq'; next: Colour }
  | { type: 'over' };

export type Shot = {
  /** The first object ball the white touched, or null if it touched none. */
  firstHit: ObjectBall | null;
  /** Object balls that went down during the shot. */
  potted: ObjectBall[];
  /** The white went down. */
  cuePotted: boolean;
};

export type Verdict = {
  foul: boolean;
  /** Points scored (0 on a foul). */
  points: number;
  /** Penalty for a foul (0 when legal). */
  penalty: number;
  /** Colours to put back on their spots. */
  respot: Colour[];
  next: On;
  /** The break (run of scoring shots) ends after this shot. */
  breakEnds: boolean;
  /** A sentence for the player. */
  text: string;
};

const isColour = (k: ObjectBall): k is Colour => k !== 'red';
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function onLabel(on: On): string {
  if (on.type === 'red') return 'a red';
  if (on.type === 'colour') return 'any colour';
  if (on.type === 'seq') return `the ${on.next}`;
  return 'nothing';
}

/** The lowest-value colour in a list, for "what's on" once the reds are gone. */
function lowest(colours: Iterable<Colour>): Colour | null {
  let best: Colour | null = null;
  for (const c of colours) if (!best || VALUE[c] < VALUE[best]) best = c;
  return best;
}

/**
 * @param on        what was on for this shot
 * @param shot      what happened
 * @param redsLeft  reds still on the table after the shot
 * @param coloursOnTable colours still on the table after the shot (before any respot)
 */
export function judge(on: On, shot: Shot, redsLeft: number, coloursOnTable: Colour[]): Verdict {
  if (on.type === 'over') {
    return {
      foul: false,
      points: 0,
      penalty: 0,
      respot: [],
      next: on,
      breakEnds: true,
      text: 'Frame over. Restart for a new rack.',
    };
  }

  const { firstHit, potted, cuePotted } = shot;
  const pottedColours = potted.filter(isColour);
  const pottedReds = potted.filter((k) => k === 'red').length;

  // What counts as a legal first contact and a legal pot this shot.
  let firstOk: boolean;
  let nominated: ObjectBall | null = null; // the one ball (kind) that may be potted
  let onValue: number;
  if (on.type === 'red') {
    firstOk = firstHit === 'red';
    onValue = 1;
  } else if (on.type === 'colour') {
    firstOk = firstHit !== null && isColour(firstHit);
    // The colour you hit first is the one you've nominated.
    nominated = firstOk ? firstHit : null;
    onValue = nominated ? VALUE[nominated] : 4;
  } else {
    firstOk = firstHit === on.next;
    nominated = on.next;
    onValue = VALUE[on.next];
  }

  const badPots =
    on.type === 'red'
      ? pottedColours
      : potted.filter((k, i) => k !== nominated || potted.indexOf(k) !== i);

  const foul = cuePotted || !firstOk || badPots.length > 0;

  if (foul) {
    const involved = [onValue, ...badPots.map((k) => VALUE[k])];
    if (firstHit && !firstOk) involved.push(VALUE[firstHit]);
    const penalty = Math.min(7, Math.max(4, ...involved));
    const respot = pottedColours;
    const onTable = new Set<Colour>([...coloursOnTable, ...respot]);
    const lo = lowest(onTable);
    const next: On =
      redsLeft > 0 ? { type: 'red' } : lo ? { type: 'seq', next: lo } : { type: 'over' };

    let why: string;
    if (!firstHit) why = 'you missed every ball';
    else if (!firstOk) why = `the ${firstHit} was hit first, but ${onLabel(on)} was on`;
    else if (badPots.length) why = `the ${badPots[0]} went in, and it wasn't on`;
    else why = 'the white went in';
    if (cuePotted && why !== 'the white went in') why += ', and the white went in';
    const hand = cuePotted ? ' White in hand: place it in the D.' : '';
    return {
      foul: true,
      points: 0,
      penalty,
      respot,
      next,
      breakEnds: true,
      text: `Foul: ${why} (−${penalty}).${hand}`,
    };
  }

  // Legal shot with nothing potted: the break ends.
  if (potted.length === 0) {
    let next: On = on;
    if (redsLeft > 0) next = { type: 'red' };
    else if (on.type === 'colour') next = { type: 'seq', next: 'yellow' };
    return {
      foul: false,
      points: 0,
      penalty: 0,
      respot: [],
      next,
      breakEnds: true,
      text: `No pot. ${cap(onLabel(next))} is on.`,
    };
  }

  if (on.type === 'red') {
    const next: On = { type: 'colour', afterLastRed: redsLeft === 0 };
    const what = pottedReds === 1 ? 'Red' : `${pottedReds} reds`;
    const after =
      redsLeft === 0 ? 'That was the last red: take any colour.' : 'Now take any colour.';
    return {
      foul: false,
      points: pottedReds,
      penalty: 0,
      respot: [],
      next,
      breakEnds: false,
      text: `${what} (+${pottedReds}). ${after}`,
    };
  }

  if (on.type === 'colour') {
    const c = nominated as Colour;
    const next: On = redsLeft > 0 ? { type: 'red' } : { type: 'seq', next: 'yellow' };
    const after = redsLeft > 0 ? 'Next: a red.' : 'Now the colours in order, from the yellow.';
    return {
      foul: false,
      points: VALUE[c],
      penalty: 0,
      respot: [c],
      next,
      breakEnds: false,
      text: `${cap(c)} (+${VALUE[c]}), back on its spot. ${after}`,
    };
  }

  // Colours in order.
  const c = on.next;
  const i = COLOURS.indexOf(c);
  const following = COLOURS[i + 1];
  const next: On = following ? { type: 'seq', next: following } : { type: 'over' };
  return {
    foul: false,
    points: VALUE[c],
    penalty: 0,
    respot: [],
    next,
    breakEnds: false,
    text: following
      ? `${cap(c)} (+${VALUE[c]}). Next: the ${following}.`
      : `Black (+7). Frame over!`,
  };
}
