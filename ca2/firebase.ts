/* firebase.ts
 *
 * Stage 3: persistence of game results in Cloud Firestore.
 *
 * SETUP: replace the firebaseConfig placeholder below with the config object
 * from your own Firebase project (console -> Project settings -> "Your apps").
 * Until then the placeholder is detected and persistence is disabled, so the
 * game stays playable.
 */

import { initializeApp } from 'firebase/app';
import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    serverTimestamp,
    type Firestore,
} from 'firebase/firestore';

import { averageClicks } from './game-logic';

// --- replace this whole object with your own Firebase project's config ------
const firebaseConfig = {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT.appspot.com',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
};
// ----------------------------------------------------------------------------

// One document per finished game lives in this collection.
const RESULTS_COLLECTION = 'gameResults';

// Only initialise once the config has actually been filled in.
const isConfigured = !Object.values(firebaseConfig).some(
    value => typeof value === 'string' && value.startsWith('YOUR_')
);

let db: Firestore | null = null;
if (isConfigured) {
    db = getFirestore(initializeApp(firebaseConfig));
} else {
    console.warn(
        'Firebase is not configured yet — results will not be saved. ' +
        'Edit firebaseConfig in firebase.ts to enable persistence.'
    );
}

/** Save a completed game's click count with a server timestamp. */
export async function saveResult(clicks: number): Promise<void> {
    if (!db) return;
    await addDoc(collection(db, RESULTS_COLLECTION), {
        clicks,
        timestamp: serverTimestamp(),
    });
}

/** Return the average click count across all saved games, or null if none. */
export async function getAverageClicks(): Promise<number | null> {
    if (!db) return null;
    const snapshot = await getDocs(collection(db, RESULTS_COLLECTION));
    return averageClicks(snapshot.docs.map(doc => doc.data() as { clicks: number }));
}
