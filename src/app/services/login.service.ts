import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  users: User[] = [];

  private loggedInSubject = new BehaviorSubject<boolean>(localStorage.getItem('currentUser') !== null);
  public isLoggedIn$: Observable<boolean> = this.loggedInSubject.asObservable();

  private currentUserSubject = new BehaviorSubject<User | null>(this.getCurrentUser());
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();

  constructor() {
    this.loadUsers();
    this.loggedInSubject.next(localStorage.getItem('currentUser') !== null);
    this.currentUserSubject.next(this.getCurrentUser());

    // Listen to local storage changes across tabs or windows
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event: StorageEvent) => {
        if (event.key === 'currentUser') {
          const user = this.getCurrentUser();
          this.currentUserSubject.next(user);
          this.loggedInSubject.next(user !== null);
        }
      });
    }
  }

  isLoggedIn(): boolean {
    return localStorage.getItem('currentUser') !== null;
  }

  loadUsers(): void {
    const saved = localStorage.getItem('users');
    if (saved) {
      try {
        this.users = JSON.parse(saved);
      } catch {
        this.users = [];
      }
    } else {
      this.users = [];
    }
  }

  addUser(user: User): boolean {
    this.loadUsers();
    const exists = this.users.some(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (exists) {
      return false;
    }
    this.users.push(user);
    localStorage.setItem('users', JSON.stringify(this.users));
    return true;
  }

  getUsers(): User[] {
    this.loadUsers();
    return this.users;
  }

  login(email: string, password: string): User | null {
    this.loadUsers();
    const trimmedEmail = email.trim().toLowerCase();
    const found = this.users.find(
      u => (u.email.toLowerCase() === trimmedEmail || u.name.toLowerCase() === trimmedEmail) && u.password === password
    );
    if (found) {
      localStorage.setItem('currentUser', JSON.stringify(found));
      this.loggedInSubject.next(true);
      this.currentUserSubject.next({ ...found });
      return found;
    }
    return null;
  }

  getCurrentUser(): User | null {
    const user = localStorage.getItem('currentUser');
    if (user) {
      try {
        return JSON.parse(user);
      } catch {
        return null;
      }
    }
    return null;
  }

  updateProfile(name: string, phone: string): { success: boolean; message: string } {
    this.loadUsers();
    const current = this.getCurrentUser();
    if (!current) {
      return { success: false, message: 'User not logged in.' };
    }

    current.name = name.trim();
    current.phone = phone.trim();

    // Update in users list
    const index = this.users.findIndex(u => u.email.toLowerCase() === current.email.toLowerCase());
    if (index > -1) {
      this.users[index] = { ...this.users[index], name: current.name, phone: current.phone };
      localStorage.setItem('users', JSON.stringify(this.users));
    }

    localStorage.setItem('currentUser', JSON.stringify(current));
    this.currentUserSubject.next({ ...current });
    return { success: true, message: 'Profile updated successfully!' };
  }

  updatePassword(currentPass: string, newPass: string): { success: boolean; message: string } {
    this.loadUsers();
    const current = this.getCurrentUser();
    if (!current) {
      return { success: false, message: 'User not logged in.' };
    }

    // Verify current password
    if (current.password !== currentPass) {
      return { success: false, message: 'Current password is incorrect!' };
    }

    // Update password
    current.password = newPass;

    const index = this.users.findIndex(u => u.email.toLowerCase() === current.email.toLowerCase());
    if (index > -1) {
      this.users[index].password = newPass;
      localStorage.setItem('users', JSON.stringify(this.users));
    }

    localStorage.setItem('currentUser', JSON.stringify(current));
    return { success: true, message: 'Password changed successfully!' };
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.loggedInSubject.next(false);
    this.currentUserSubject.next(null);
  }
}
