/* game-logic.ts
 *
 * Pure, DOM-free helper functions for the memory card game.
 *
 * These are kept separate from the <memory-game> element so they can be
 * unit-tested in isolation (see __tests__/game-logic.test.ts) without a
 * browser, a DOM or the shape-card element.
 */

export interface BoardSize {
    rows: number;
    cols: number;
    pairs: number;
}

export interface CardFace {
    type: string;
    colour: string;
}

/**
 * Parse a board-size string of the form "rows x columns" (e.g. "3 x 4").
 * Throws if it is malformed, if a dimension is not a positive integer, or if
 * the board has an odd number of cells (cards must pair up).
 */
export function parseBoardSize(value: string): BoardSize {
    const parts = String(value).toLowerCase().split('x').map(s => s.trim());

    if (parts.length !== 2) {
        throw new Error(`Invalid size "${value}". Expected "rows x columns", e.g. "3 x 4".`);
    }

    const rows = Number(parts[0]);
    const cols = Number(parts[1]);

    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 1 || cols < 1) {
        throw new Error(`Invalid size "${value}". Rows and columns must be positive whole numbers.`);
    }

    if ((rows * cols) % 2 !== 0) {
        throw new Error(`A ${rows}x${cols} board has ${rows * cols} cells (odd). Cards cannot be paired.`);
    }

    return { rows, cols, pairs: (rows * cols) / 2 };
}

/**
 * Two shape-cards match when they share the same type AND the same colour.
 */
export function cardsMatch(a: CardFace, b: CardFace): boolean {
    return a.type === b.type && a.colour === b.colour;
}

/**
 * Average the click counts of a set of game results. Accepts plain numbers or
 * Firestore-shaped objects ({ clicks }). Returns null when there is no data.
 */
export function averageClicks(results: Array<number | { clicks: number }>): number | null {
    const numbers = results
        .map(r => (typeof r === 'number' ? r : r?.clicks))
        .filter((n): n is number => typeof n === 'number' && !Number.isNaN(n));

    if (numbers.length === 0) {
        return null;
    }

    const total = numbers.reduce((sum, n) => sum + n, 0);
    return total / numbers.length;
}
