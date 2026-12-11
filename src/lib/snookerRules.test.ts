import { describe, expect, it } from 'vitest';
import { COLOURS, judge, type Colour } from './snookerRules';

const ALL = [...COLOURS] as Colour[];

describe('judge: reds and colours', () => {
  it('scores a red and puts a colour on', () => {
    const v = judge(
      { type: 'red' },
      { firstHit: 'red', potted: ['red'], cuePotted: false },
      14,
      ALL
    );
    expect(v).toMatchObject({
      foul: false,
      points: 1,
      next: { type: 'colour', afterLastRed: false },
    });
  });

  it('scores every red that goes in on one shot', () => {
    const v = judge(
      { type: 'red' },
      { firstHit: 'red', potted: ['red', 'red'], cuePotted: false },
      13,
      ALL
    );
    expect(v.points).toBe(2);
  });

  it('respots a colour potted while reds remain, and puts a red on', () => {
    const v = judge(
      { type: 'colour', afterLastRed: false },
      { firstHit: 'pink', potted: ['pink'], cuePotted: false },
      9,
      ALL.filter((c) => c !== 'pink')
    );
    expect(v).toMatchObject({ foul: false, points: 6, respot: ['pink'], next: { type: 'red' } });
  });

  it('respots the colour after the last red, then starts the sequence', () => {
    const v = judge(
      { type: 'colour', afterLastRed: true },
      { firstHit: 'black', potted: ['black'], cuePotted: false },
      0,
      ALL.filter((c) => c !== 'black')
    );
    expect(v).toMatchObject({
      points: 7,
      respot: ['black'],
      next: { type: 'seq', next: 'yellow' },
    });
  });

  it('marks the colour after the last red', () => {
    const v = judge(
      { type: 'red' },
      { firstHit: 'red', potted: ['red'], cuePotted: false },
      0,
      ALL
    );
    expect(v.next).toEqual({ type: 'colour', afterLastRed: true });
  });
});

describe('judge: colours in order', () => {
  it('leaves sequence colours down and moves on', () => {
    const v = judge(
      { type: 'seq', next: 'yellow' },
      { firstHit: 'yellow', potted: ['yellow'], cuePotted: false },
      0,
      ['green', 'brown', 'blue', 'pink', 'black']
    );
    expect(v).toMatchObject({ points: 2, respot: [], next: { type: 'seq', next: 'green' } });
  });

  it('ends the frame on the black', () => {
    const v = judge(
      { type: 'seq', next: 'black' },
      { firstHit: 'black', potted: ['black'], cuePotted: false },
      0,
      []
    );
    expect(v.next).toEqual({ type: 'over' });
    expect(v.points).toBe(7);
  });

  it('fouls hitting the wrong colour first', () => {
    const v = judge(
      { type: 'seq', next: 'green' },
      { firstHit: 'black', potted: [], cuePotted: false },
      0,
      ['green', 'brown', 'blue', 'pink', 'black']
    );
    expect(v).toMatchObject({ foul: true, penalty: 7, next: { type: 'seq', next: 'green' } });
  });
});

describe('judge: fouls', () => {
  it('fouls a miss for at least 4', () => {
    const v = judge({ type: 'red' }, { firstHit: null, potted: [], cuePotted: false }, 15, ALL);
    expect(v).toMatchObject({ foul: true, penalty: 4, breakEnds: true });
  });

  it('fouls hitting a colour when on a red, at that colour’s value', () => {
    const v = judge({ type: 'red' }, { firstHit: 'pink', potted: [], cuePotted: false }, 15, ALL);
    expect(v).toMatchObject({ foul: true, penalty: 6 });
  });

  it('fouls potting a colour off a red, and respots it', () => {
    const v = judge(
      { type: 'red' },
      { firstHit: 'red', potted: ['red', 'blue'], cuePotted: false },
      14,
      ALL.filter((c) => c !== 'blue')
    );
    expect(v).toMatchObject({
      foul: true,
      points: 0,
      penalty: 5,
      respot: ['blue'],
      next: { type: 'red' },
    });
  });

  it('fouls hitting a red when on a colour', () => {
    const v = judge(
      { type: 'colour', afterLastRed: false },
      { firstHit: 'red', potted: [], cuePotted: false },
      10,
      ALL
    );
    expect(v).toMatchObject({ foul: true, penalty: 4, next: { type: 'red' } });
  });

  it('fouls potting a different colour from the one hit first', () => {
    const v = judge(
      { type: 'colour', afterLastRed: false },
      { firstHit: 'yellow', potted: ['black'], cuePotted: false },
      10,
      ALL.filter((c) => c !== 'black')
    );
    expect(v).toMatchObject({ foul: true, penalty: 7, respot: ['black'] });
  });

  it('fouls an in-off and gives ball in hand', () => {
    const v = judge(
      { type: 'red' },
      { firstHit: 'red', potted: ['red'], cuePotted: true },
      14,
      ALL
    );
    expect(v).toMatchObject({ foul: true, points: 0, penalty: 4 });
    expect(v.text).toMatch(/in hand/);
  });

  it('respots a sequence colour potted on a foul', () => {
    const v = judge(
      { type: 'seq', next: 'yellow' },
      { firstHit: 'yellow', potted: ['yellow'], cuePotted: true },
      0,
      ['green', 'brown', 'blue', 'pink', 'black']
    );
    expect(v).toMatchObject({
      foul: true,
      respot: ['yellow'],
      next: { type: 'seq', next: 'yellow' },
    });
  });
});

describe('judge: misses', () => {
  it('ends the break and puts a red back on', () => {
    const v = judge(
      { type: 'colour', afterLastRed: false },
      { firstHit: 'blue', potted: [], cuePotted: false },
      8,
      ALL
    );
    expect(v).toMatchObject({ foul: false, points: 0, breakEnds: true, next: { type: 'red' } });
  });

  it('starts the sequence after missing the colour after the last red', () => {
    const v = judge(
      { type: 'colour', afterLastRed: true },
      { firstHit: 'blue', potted: [], cuePotted: false },
      0,
      ALL
    );
    expect(v.next).toEqual({ type: 'seq', next: 'yellow' });
  });
});
