import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';

let firebaseApp: FirebaseApp | null = null;
let firestore: Firestore | null = null;
let auth: Auth | null = null;

export const getFirebaseApp = (): FirebaseApp => {
  if (firebaseApp) return firebaseApp;

  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  // Guard to provide clearer error when env vars are missing.
  Object.entries(firebaseConfig).forEach(([key, value]) => {
    if (!value) {
      throw new Error(
        `Variável de ambiente ausente: ${key}. Configure o Firebase nas variáveis VITE_FIREBASE_*`
      );
    }
  });

  firebaseApp = initializeApp(firebaseConfig);
  return firebaseApp;
};

export const getDb = (): Firestore => {
  if (firestore) return firestore;
  firestore = getFirestore(getFirebaseApp());
  return firestore;
};

export const getFirebaseAuth = (): Auth => {
  if (auth) return auth;
  auth = getAuth(getFirebaseApp());
  return auth;
};

