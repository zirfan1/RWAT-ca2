/* memory-game.ts
 *
 * A <memory-game> custom element written with Lit + TypeScript (the Week 9
 * library/tooling style), built on top of the given vanilla <shape-card>
 * element (which is NOT modified).
 *
 *     <memory-game size="3 x 4"></memory-game>
 *
 * The only attribute is `size`, in the form "rows x columns". The board holds
 * (rows*cols)/2 matching pairs, shuffled by the card's own static helper.
 */

import { LitElement, html, css, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { ShapeCard } from './shapecard.js';
import { parseBoardSize, cardsMatch, type CardFace } from './game-logic';
import { saveResult, getAverageClicks } from './firebase';

/** The slice of the shape-card interface this element relies on. */
type FlipCard = HTMLElement & { flip(): void; isFaceUp(): boolean };

@customElement('memory-game')
export class MemoryGame extends LitElement {
    /** How long a non-matching pair stays visible before flipping back (ms). */
    static readonly FLIP_BACK_DELAY = 900;

    /** Board dimensions, e.g. "3 x 4" — the element's only parameter. */
    @property() size = '2 x 2';

    // Reactive UI state (changing these re-renders the view).
    @state() private clicks = 0;
    @state() private message = '';
    @state() private average = '';

    // Non-reactive game bookkeeping.
    private cols = 0;
    private totalPairs = 0;
    private boardHtml = '';
    private firstCard: FlipCard | null = null;
    private matchedPairs = 0;
    private locked = false;

    static styles = css`
        :host { display: inline-block; font-family: system-ui, sans-serif; color: #222; }
        .panel {
            display: inline-flex;
            flex-direction: column;
            gap: 14px;
            padding: 16px;
            border: 1px solid #ddd;
            border-radius: 12px;
            background: #fafafa;
        }
        .stats { display: flex; justify-content: space-between; gap: 24px; align-items: center; }
        .message { font-weight: 600; color: #1a7f37; min-height: 1.2em; }
        .board { display: grid; gap: 10px; }
        shape-card { cursor: pointer; }
        .board.locked shape-card { cursor: default; }
        .controls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        button {
            padding: 8px 14px;
            border: 1px solid #0969da;
            background: #0969da;
            color: #fff;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.95rem;
        }
        button.secondary { background: #fff; color: #0969da; }
        button:hover { filter: brightness(0.95); }
        .average { font-size: 0.95rem; color: #444; }
    `;

    /** Rebuild the board whenever the size attribute changes. */
    willUpdate(changed: PropertyValues<this>) {
        if (changed.has('size')) {
            this.setUpBoard();
        }
    }

    render() {
        return html`
            <div class="panel">
                <div class="stats">
                    <span>Clicks: <b>${this.clicks}</b></span>
                    <span class="message">${this.message}</span>
                </div>

                <div class="board ${this.locked ? 'locked' : ''}"
                     style="grid-template-columns: repeat(${this.cols}, 100px)"
                     @click=${this.onBoardClick}>
                    ${unsafeHTML(this.boardHtml)}
                </div>

                <div class="controls">
                    <button @click=${this.newGame}>New game</button>
                    <button class="secondary" @click=${this.showAverage}>Show average clicks</button>
                    <span class="average">${this.average}</span>
                </div>
            </div>
        `;
    }

    /** Parse the size, lay out a fresh shuffled board and reset all state. */
    private setUpBoard() {
        const { cols, pairs } = parseBoardSize(this.size);
        this.cols = cols;
        this.totalPairs = pairs;
        this.boardHtml = ShapeCard.getUniqueRandomCardsAsHTML(pairs, true);
        this.firstCard = null;
        this.matchedPairs = 0;
        this.locked = false;
        this.clicks = 0;
        this.message = '';
        this.average = '';
    }

    /** "New game" button: reshuffle with the same size. */
    private newGame = () => {
        this.setUpBoard();
        this.requestUpdate();
    };

    /** Delegated click handler for the whole board. */
    private onBoardClick = (event: Event) => {
        const card = (event.target as HTMLElement).closest('shape-card') as FlipCard | null;

        // Ignore clicks on gaps, during a flip-back, or on already-up cards.
        if (!card || this.locked || card.isFaceUp()) {
            return;
        }

        card.flip();
        this.clicks += 1;

        if (!this.firstCard) {
            this.firstCard = card;
            return;
        }

        const first = this.firstCard;
        this.firstCard = null;

        if (cardsMatch(this.faceOf(first), this.faceOf(card))) {
            this.onMatch();
        } else {
            this.onMismatch(first, card);
        }
    };

    private onMatch() {
        this.matchedPairs += 1;
        if (this.matchedPairs === this.totalPairs) {
            this.message = `You won in ${this.clicks} clicks!`;
            // Fire-and-forget: a save failure must never break the game.
            saveResult(this.clicks).catch(err => console.warn('Could not save result:', err));
        }
    }

    private onMismatch(first: FlipCard, second: FlipCard) {
        this.locked = true;
        setTimeout(() => {
            first.flip();
            second.flip();
            this.locked = false;
        }, MemoryGame.FLIP_BACK_DELAY);
    }

    /** Stage 3: show the average clicks across all recorded games. */
    private showAverage = async () => {
        this.average = 'Loading…';
        try {
            const avg = await getAverageClicks();
            this.average = avg === null
                ? 'No games recorded yet.'
                : `Average clicks to win: ${avg.toFixed(1)}`;
        } catch (err) {
            console.warn('Could not load average:', err);
            this.average = 'Could not load average (is Firebase configured?).';
        }
    };

    private faceOf(card: HTMLElement): CardFace {
        return {
            type: card.getAttribute('type') ?? '',
            colour: card.getAttribute('colour') ?? '',
        };
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'memory-game': MemoryGame;
    }
}
