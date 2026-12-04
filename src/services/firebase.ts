import { initializeApp, getApps, getApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { Firestore, getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyB1pVCXVNF8ZFTcOMI4tko6gzl3boFZztk',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'venceu-3990f.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'venceu-3990f',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'venceu-3990f.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '703766494085',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:703766494085:web:343994d3b3aac582d022ec',
};

// Evita reinicializar o Firebase no hot reload do Expo
const isNewApp = getApps().length === 0;
const app = isNewApp ? initializeApp(firebaseConfig) : getApp();

// Auth configurado com persistência nativa via AsyncStorage (Metro resolve a condição react-native de firebase/auth)
function initFirebaseAuth(): firebaseAuth.Auth {
  if (!isNewApp) {
    try {
      return firebaseAuth.getAuth(app);
    } catch {
      // fallback para inicializar caso ainda não tenha sido criado
    }
  }

  const getRNPersistence = (firebaseAuth as any).getReactNativePersistence as
    | ((storage: typeof AsyncStorage) => firebaseAuth.Persistence)
    | undefined;

  if (typeof getRNPersistence === 'function') {
    try {
      return firebaseAuth.initializeAuth(app, {
        persistence: getRNPersistence(AsyncStorage),
      });
    } catch {
      return firebaseAuth.getAuth(app);
    }
  }

  return firebaseAuth.getAuth(app);
}

function initFirestoreDb(): Firestore {
  if (!isNewApp) {
    try {
      return getFirestore(app);
    } catch {
      // fallback
    }
  }
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
    });
  } catch {
    return getFirestore(app);
  }
}

const auth = initFirebaseAuth();
const db = initFirestoreDb();
const storage = getStorage(app);

export { app, auth, db, storage };
