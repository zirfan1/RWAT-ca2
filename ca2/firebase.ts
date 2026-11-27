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

// Firebase web config for this project. These values are NOT secrets — web
// config is meant to live in client code; access is controlled by Firestore
// security rules, not by hiding these values.
const firebaseConfig = {
    apiKey: 'AIzaSyDqQBNeWppE-ZgFZPpGlYxRhpwIICvmqjE',
    authDomain: 'rwat-78550.firebaseapp.com',
    projectId: 'rwat-78550',
    storageBucket: 'rwat-78550.firebasestorage.app',
    messagingSenderId: '214878515260',
    appId: '1:214878515260:web:c9d8b1535f22ee5aded339',
    measurementId: 'G-0LLNXNFMVR',
};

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
