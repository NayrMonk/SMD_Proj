// Firestore score history (bonus task). Config comes from Firebase console > Project settings > Your apps > Web app.
import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, addDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';

const app = initializeApp({
  apiKey: 'AIzaSyA_i-bp9tj4DlemLhXMRWEEdbkJ2VRHREQ', // web keys are public identifiers, not secrets; Firestore rules protect the data
  authDomain: 'smd-proj-61435.firebaseapp.com',
  projectId: 'smd-proj-61435',
  appId: '1:155876534081:web:ab63d8662cf80ef12be3c0',
}); // ponytail: Analytics skipped, the web analytics SDK does not run in React Native
const db = initializeFirestore(app, { experimentalForceLongPolling: true }); // long-polling is the reliable mode in React Native

export const saveGame = (g) =>
  addDoc(collection(db, 'games'), {
    won: g.champ === 0,
    champion: g.players[g.champ].name,
    rounds: g.round,
    scores: g.players.map((p) => ({ name: p.name, score: p.score })),
    at: Date.now(),
  });

export const loadGames = async () =>
  (await getDocs(query(collection(db, 'games'), orderBy('at', 'desc'), limit(30)))).docs.map((d) => ({ id: d.id, ...d.data() }));
