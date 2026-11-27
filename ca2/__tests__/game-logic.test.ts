/* Unit tests for the pure game-logic helpers (Stage 4). Run with: npm test */

import { parseBoardSize, cardsMatch, averageClicks } from '../game-logic';

describe('parseBoardSize', () => {
    // Test 1: a well-formed "rows x columns" string is parsed correctly.
    test('parses "3 x 4" into rows, cols and pair count', () => {
        expect(parseBoardSize('3 x 4')).toEqual({ rows: 3, cols: 4, pairs: 6 });
    });

    // Test 2: an odd number of cells cannot be paired, so it must throw.
    test('throws when the board has an odd number of cells', () => {
        expect(() => parseBoardSize('3 x 3')).toThrow();
    });
});

describe('cardsMatch', () => {
    // Test 3: cards match only when BOTH type and colour are equal.
    test('matches on identical type and colour, not otherwise', () => {
        const red = { type: 'circle', colour: 'red' };
        expect(cardsMatch(red, { type: 'circle', colour: 'red' })).toBe(true);
        expect(cardsMatch(red, { type: 'circle', colour: 'blue' })).toBe(false);
        expect(cardsMatch(red, { type: 'square', colour: 'red' })).toBe(false);
    });
});

describe('averageClicks', () => {
    // Test 4: averages Firestore-shaped results and returns null when empty.
    test('computes the mean click count and handles no data', () => {
        expect(averageClicks([{ clicks: 10 }, { clicks: 20 }, { clicks: 30 }])).toBe(20);
        expect(averageClicks([])).toBeNull();
    });
});
