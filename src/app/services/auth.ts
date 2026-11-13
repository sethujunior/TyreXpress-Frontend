import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private authorizationHeader: string | null = null;

  setCredentials(email: string, password: string): void {
    this.authorizationHeader = 'Basic ' + btoa(`${email}:${password}`);
  }

  getAuthorizationHeader(): string | null {
    return this.authorizationHeader;
  }

  logout(): void {
    this.authorizationHeader = null;
  }
}
