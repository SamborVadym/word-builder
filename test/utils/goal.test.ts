import { goalFor } from '../../src/utils/goal';

describe('goalFor', () => {
  it('is about a tenth of the possible words, in steps of 5', () => {
    expect(goalFor(200)).toBe(20);
    expect(goalFor(327)).toBe(35);
  });
  it('never goes below 10 or above 50', () => {
    expect(goalFor(35)).toBe(10);
    expect(goalFor(0)).toBe(10);
    expect(goalFor(900)).toBe(50);
  });
});
