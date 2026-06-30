import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, Auth, User } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from './firebaseConfig';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestoreDb: Firestore | null = null;
let cachedUser: User | null = null;

export function initFirebase(): boolean {
  if (!isFirebaseConfigured()) return false;
  if (app) return true;

  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    firestoreDb = getFirestore(app);
    return true;
  } catch (error) {
    console.error('Firebase 초기화 실패:', error);
    return false;
  }
}

export async function ensureAnonymousAuth(): Promise<User> {
  if (!auth) throw new Error('Firebase가 초기화되지 않았습니다. firebaseConfig.ts를 확인해주세요.');
  if (cachedUser) return cachedUser;

  const credential = await signInAnonymously(auth);
  cachedUser = credential.user;
  return cachedUser;
}

export function getFirestoreDb(): Firestore {
  if (!firestoreDb) throw new Error('Firestore가 초기화되지 않았습니다.');
  return firestoreDb;
}

export function isFirebaseReady(): boolean {
  return app !== null && firestoreDb !== null;
}
