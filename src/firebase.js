// Firestore score history (bonus task). Config comes from Firebase console > Project settings > Your apps > Web app.
import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, doc, setDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyA_i-bp9tj4DlemLhXMRWEEdbkJ2VRHREQ', // web keys are public identifiers, not secrets; Firestore rules protect the data
  authDomain: 'smd-proj-61435.firebaseapp.com',
  projectId: 'smd-proj-61435',
  appId: '1:155876534081:web:ab63d8662cf80ef12be3c0',
}); // ponytail: Analytics skipped, the web analytics SDK does not run in React Native
const db = initializeFirestore(app, { experimentalForceLongPolling: true }); // long-polling is the reliable mode in React Native

// Offline Firestore calls never fail, they just wait forever: reject after 10s so the UI can show an error / retry.
const timeout = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 10000))]);

// Doc id = game id, so pressing SAVE AGAIN can never create a duplicate.
export const saveGame = (g) =>
  timeout(setDoc(doc(db, 'games', g.id), {
    won: g.champ === 0,
    champion: g.players[g.champ].name,
    rounds: g.round,
    scores: g.players.map((p) => ({ name: p.name, score: p.score })),
    at: Date.now(),
  }));

export const loadGames = async () =>
  (await timeout(getDocs(query(collection(db, 'games'), orderBy('at', 'desc'), limit(30))))).docs.map((d) => ({ id: d.id, ...d.data() }));
