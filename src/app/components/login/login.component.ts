import { Component } from '@angular/core';
import { User } from 'src/app/models/user';
import { LoginService } from 'src/app/services/login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  User: User = {
    name: '',
    email: '',
    phone: '',
    password: ''
  }

  constructor(private loginService : LoginService){

  }

  signUp(){
    this.loginService.addUser(this.User);
  }
}
