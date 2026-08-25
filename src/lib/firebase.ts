import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, signInAnonymously, Auth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Target database ID specified in config if present with resilient long polling settings for iframe/container environments
export const db: Firestore = (() => {
  try {
    const dbId = firebaseConfig.firestoreDatabaseId || undefined;
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      ignoreUndefinedProperties: true
    }, dbId);
  } catch {
    return firebaseConfig.firestoreDatabaseId 
      ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
      : getFirestore(app);
  }
})();

export const auth: Auth = getAuth(app);

// Authenticate anonymously if enabled, but gracefully proceed if anonymous auth is restricted
export async function ensureFirebaseAuth(): Promise<void> {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }
  } catch (err: any) {
    // If anonymous auth is not enabled in Firebase Console (auth/admin-restricted-operation),
    // Firestore rules permit database access seamlessly.
    if (err?.code !== 'auth/admin-restricted-operation') {
      console.debug('Firebase auth notice:', err?.message || err);
    }
  }
}
