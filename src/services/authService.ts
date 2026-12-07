import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { OperationType, handleFirestoreError } from './firebaseErrors';

export const BOOTSTRAPPED_ADMIN_EMAIL = '80880q0q0@gmail.com';

export interface AdminProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'admin' | 'super_admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export async function verifyAdminRole(user: User | null): Promise<AdminProfile | null> {
  if (!user) return null;

  const isVerified = user.emailVerified;
  const normalizedEmail = (user.email || '').toLowerCase();

  // Check Firestore admins collection first
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    if (snap.exists()) {
      const data = snap.data() as AdminProfile;
      if (isVerified && (data.role === 'admin' || data.role === 'super_admin')) {
        return data;
      }
    }
  } catch (err) {
    // If bootstrapped admin hasn't got an admins/{uid} doc yet, fall through below
    if (normalizedEmail !== BOOTSTRAPPED_ADMIN_EMAIL) {
      console.warn('Admin role lookup check:', err);
    }
  }

  // Bootstrapped owner email check
  if (isVerified && normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL) {
    const profile: AdminProfile = {
      uid: user.uid,
      email: normalizedEmail,
      displayName: user.displayName || 'Noor Bajwa',
      role: 'super_admin',
    };
    // Ensure bootstrapped admin record exists in Firestore
    try {
      await setDoc(
        doc(db, 'admins', user.uid),
        {
          uid: user.uid,
          email: normalizedEmail,
          displayName: user.displayName || 'Noor Bajwa',
          role: 'super_admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch {
      // Non-fatal if doc already exists with immutable createdAt
    }
    return profile;
  }

  // Fallback check via admins directory for email-invited admins if rules permit
  if (adminPath) {
    return null;
  }
  return null;
}

export async function loginWithGoogleAdmin(): Promise<{ user: User; profile: AdminProfile }> {
  const result = await signInWithPopup(auth, googleProvider);
  const profile = await verifyAdminRole(result.user);
  if (!profile) {
    await signOut(auth);
    throw new Error(
      `Access denied: ${result.user.email || 'This account'} is not registered as an authorized FLORA LUXE administrator.`
    );
  }
  return { user: result.user, profile };
}

export async function loginWithEmailAdmin(
  email: string,
  password: string
): Promise<{ user: User; profile: AdminProfile }> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (!result.user.emailVerified) {
    await signOut(auth);
    throw new Error(
      'Your email address is not verified yet. Please verify your email or sign in using Google.'
    );
  }
  const profile = await verifyAdminRole(result.user);
  if (!profile) {
    await signOut(auth);
    throw new Error(
      `Access denied: ${result.user.email || 'This account'} does not have administrator privileges.`
    );
  }
  return { user: result.user, profile };
}

export async function resetAdminPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutAdmin(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuthState(
  callback: (user: User | null, adminProfile: AdminProfile | null) => void
): () => void {
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null, null);
      return;
    }
    const profile = await verifyAdminRole(user);
    callback(user, profile);
  });
}

export async function fetchAdminsList(): Promise<AdminProfile[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.slice(0, 50).map((d) => d.data() as AdminProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertAdminAccount(
  uid: string,
  email: string,
  displayName: string,
  role: 'admin' | 'super_admin' = 'admin'
): Promise<void> {
  const cleanUid = uid.trim();
  const path = `admins/${cleanUid}`;
  try {
    const existing = await getDoc(doc(db, 'admins', cleanUid));
    if (existing.exists()) {
      await setDoc(
        doc(db, 'admins', cleanUid),
        {
          uid: cleanUid,
          email: email.trim().toLowerCase(),
          displayName: displayName.trim(),
          role,
          createdAt: existing.data().createdAt,
          updatedAt: serverTimestamp(),
        }
      );
    } else {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: email.trim().toLowerCase(),
        displayName: displayName.trim(),
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteAdminAccount(uid: string): Promise<void> {
  const path = `admins/${uid}`;
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
