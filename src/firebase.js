import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, onValue, set } from 'firebase/database';

// Live mode needs your own project's settings (see .env.example). Nothing is built in,
// so a copy of this app can never reach someone else's garage by default.
const env = import.meta.env;
const config = {
  apiKey: env.REACT_APP_FIREBASE_API_KEY,
  authDomain: env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  databaseURL: env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.REACT_APP_FIREBASE_APP_ID,
};

let db = null;
if (config.apiKey && config.databaseURL) {
  try {
    db = getDatabase(getApps()[0] || initializeApp(config));
  } catch (error) {
    console.warn('Firebase could not start:', error.message);
  }
}

export { db, ref, onValue, set };
