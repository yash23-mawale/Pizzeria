import { Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  users: User[] = [];

  constructor() {
    this.loadUsers();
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
        { name: 'Demo User', email: 'demo@pizzeria.com', phone: '9876543210', password: 'password123' }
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
      return found;
    }
    return null;
  }

  getCurrentUser(): User | null {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  }

  logout() {
    localStorage.removeItem('currentUser');
  }
}
