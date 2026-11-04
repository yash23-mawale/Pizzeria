import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoginService {

  users: any[] = [];

  constructor() {
    this.users = JSON.parse(localStorage.getItem('users') || '[]');
  }

  addUser(user: any) {
    this.users.push(user);
    localStorage.setItem('users', JSON.stringify(this.users));
  }

  getUsers() {
    return this.users;
  }

}
