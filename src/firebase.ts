import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDocFromServer,
  Firestore,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyC2dXXoOD1JXuWO09TwEZKu6v87DVXFv10',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'flora-luxe-20749.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'flora-luxe-20749',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'flora-luxe-20749.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '636352520810',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:636352520810:web:4e12085da5213ff9366013',
  firestoreDatabaseId: import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || '',
};

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Persist auth session cleanly across browser reloads
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Auth persistence setup notice:', err);
});

// Initialize Cloud Firestore with multi-tab persistent local cache so user & catalog data stays saved
function initPersistentDb(): Firestore {
  try {
    const cacheConfig = {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    };
    return firebaseConfig.firestoreDatabaseId
      ? initializeFirestore(app, cacheConfig, firebaseConfig.firestoreDatabaseId)
      : initializeFirestore(app, cacheConfig);
  } catch {
    return firebaseConfig.firestoreDatabaseId
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
  }
}

export const db: Firestore = initPersistentDb();
export const storage = getStorage(app);

let connectionChecked = false;

export async function testConnection(): Promise<boolean> {
  if (connectionChecked) return true;
  connectionChecked = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Firestore connection failed: Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

void testConnection();

export default app;
