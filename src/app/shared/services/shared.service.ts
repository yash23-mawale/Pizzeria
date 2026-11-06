import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ToastMessage {
  type: 'success' | 'danger' | 'warning';
  text: string;
  icon: string;
}

@Injectable({
  providedIn: 'root'
})
export class SharedService {

  private messageSubject = new BehaviorSubject<ToastMessage | null>(null);
  public message$: Observable<ToastMessage | null> = this.messageSubject.asObservable();

  private timeoutHandle: any = null;

  // Global Login Flag managed in SharedService
  private loggedInSubject = new BehaviorSubject<boolean>(localStorage.getItem('currentUser') !== null);
  public isLoggedIn$: Observable<boolean> = this.loggedInSubject.asObservable();

  constructor() { }

  setLoggedIn(status: boolean): void {
    this.loggedInSubject.next(status);
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value;
  }

  ShowSuccessMessage(message: string, duration: number = 3000): void {
    this.showMessage(message, 'success', 'bi-check-circle-fill', duration);
  }

  ShowErrorMessage(message: string, duration: number = 3000): void {
    this.showMessage(message, 'danger', 'bi-x-circle-fill', duration);
  }

  ShowAlertMessage(message: string, duration: number = 3000): void {
    this.showMessage(message, 'warning', 'bi-exclamation-triangle-fill', duration);
  }

  ClearMessage(): void {
    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
      this.timeoutHandle = null;
    }
    this.messageSubject.next(null);
  }

  private showMessage(text: string, type: 'success' | 'danger' | 'warning', icon: string, duration: number): void {
    if (this.timeoutHandle) {
      clearTimeout(this.timeoutHandle);
    }

    this.messageSubject.next({ text, type, icon });

    if (duration > 0) {
      this.timeoutHandle = setTimeout(() => {
        this.messageSubject.next(null);
        this.timeoutHandle = null;
      }, duration);
    }
  }
}
