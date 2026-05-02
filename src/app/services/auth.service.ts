import { Injectable } from '@angular/core';
import { initializeApp, getApps } from 'firebase/app';
import { firebaseConfig } from 'src/environments/firebase-config';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail as fbSendPasswordResetEmail,
  updateProfile,
  signOut as fbSignOut,
  User,
  UserCredential
} from 'firebase/auth';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private initialized = false;

  constructor() {
    // Initialize Firebase app once
    if (!getApps().length) {
      initializeApp(firebaseConfig as any);
    }
    this.initialized = true;
  }

  // Email / Password Sign In
  async signInWithEmail(email: string, password: string): Promise<UserCredential> {
    const auth = getAuth();
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Create account and update displayName
  async signUp(email: string, password: string, displayName?: string, username?: string): Promise<UserCredential> {
    const auth = getAuth();
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    if (credential && credential.user) {
      await updateProfile(credential.user, { displayName: displayName || '' });
      // Caller may persist extra info (username) locally
    }
    return credential;
  }

  // Google Sign In (popup)
  async signInWithGooglePopup(): Promise<UserCredential> {
    const auth = getAuth();
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  }

  // Facebook Sign In (popup)
  async signInWithFacebookPopup(): Promise<UserCredential> {
    const auth = getAuth();
    const provider = new FacebookAuthProvider();
    return signInWithPopup(auth, provider);
  }

  // Redirect helpers (useful for native/redirect flows)
  async signInWithRedirectProvider(providerName: 'google' | 'facebook') {
    const auth = getAuth();
    const provider = providerName === 'google' ? new GoogleAuthProvider() : new FacebookAuthProvider();
    return signInWithRedirect(auth, provider);
  }

  async getRedirectResult() {
    const auth = getAuth();
    return getRedirectResult(auth);
  }

  // Send password reset email
  async sendPasswordResetEmail(email: string) {
    const auth = getAuth();
    return fbSendPasswordResetEmail(auth, email);
  }

  // Sign out
  async signOut() {
    const auth = getAuth();
    await fbSignOut(auth);
    localStorage.removeItem('user');
  }

  // Helper to persist minimal user info
  persistUser(user: User | any | null, extra?: { username?: string }) {
    if (!user) return;
    const data = {
      uid: user.uid,
      email: user.email,
      displayName: (user.displayName as string) || '',
      username: extra?.username || ''
    };
    localStorage.setItem('user', JSON.stringify(data));
  }
}
