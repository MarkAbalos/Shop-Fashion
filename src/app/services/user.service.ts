import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface UserProfile {
  name?: string;
  fullName?: string; // some pages use fullName
  email?: string;
  avatar?: string;
  location?: string;
  isLoggedIn?: boolean;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Guest User',
  email: 'guest@shofashion.com',
  avatar: 'assets/images/default-avatar.png',
  isLoggedIn: false
};

@Injectable({ providedIn: 'root' })
export class UserService {
  private key = 'userProfile';
  private subject = new BehaviorSubject<UserProfile>(this.loadFromStorage());
  readonly user$ = this.subject.asObservable();

  constructor() {}

  private loadFromStorage(): UserProfile {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return DEFAULT_PROFILE;
      return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) || {}) } as UserProfile;
    } catch (e) {
      console.error('UserService: failed to parse stored profile', e);
      return DEFAULT_PROFILE;
    }
  }

  private persist(profile: UserProfile) {
    try {
      localStorage.setItem(this.key, JSON.stringify(profile));
    } catch (e) {
      console.error('UserService: failed to persist profile', e);
    }
  }

  setProfile(profile: UserProfile) {
    const merged = { ...this.subject.value, ...profile };
    this.subject.next(merged);
    this.persist(merged);
  }

  updateProfile(partial: Partial<UserProfile>) {
    this.setProfile({ ...this.subject.value, ...partial });
  }

  clearProfile() {
    this.subject.next(DEFAULT_PROFILE);
    try {
      localStorage.removeItem(this.key);
    } catch (e) {
      console.error('UserService: failed to remove storage', e);
    }
  }

  getSnapshot(): UserProfile {
    return this.subject.value;
  }
}
