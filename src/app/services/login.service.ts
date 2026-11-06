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

  constructor() {
    this.loadUsers();
    this.loggedInSubject.next(localStorage.getItem('currentUser') !== null);
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value;
  }

  loadUsers() {
    const saved = localStorage.getItem('users');
    if (saved) {
      try {
        this.users = JSON.parse(saved);
      } catch {
        this.users = [];
      }
    } else {
      // Default demo user so testing works immediately
      this.users = [
        { name: 'Yash Mawale', email: 'yashmawale190@gmail.com', phone: '9999999999', password: 'password123' }
      ];
      localStorage.setItem('users', JSON.stringify(this.users));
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
    // Fallback to first user in list if currentUser not set
    if (this.users.length > 0) {
      return this.users[0];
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

  logout() {
    localStorage.removeItem('currentUser');
    this.loggedInSubject.next(false);
  }
}
