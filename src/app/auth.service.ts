import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5000/api';

  private role: string | null = null;
  private customerId: string | null = null;
  private username: string | null = null;
  private email: string | null = null;

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    this.role = localStorage.getItem('role');
    this.customerId = localStorage.getItem('customerId');
    this.username = localStorage.getItem('username');
    this.email = localStorage.getItem('email');
  }

  private saveToStorage(): void {
    if (this.role) localStorage.setItem('role', this.role);
    if (this.customerId) localStorage.setItem('customerId', this.customerId);
    if (this.username) localStorage.setItem('username', this.username);
    if (this.email) localStorage.setItem('email', this.email);
  }

  private clearStorage(): void {
    localStorage.removeItem('role');
    localStorage.removeItem('customerId');
    localStorage.removeItem('username');
    localStorage.removeItem('email');
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((response: any) => {
        if (response.success) {
          this.customerId = response.customerId || null;
          this.role = response.userData?.role || null;
          this.username = response.userData?.username || null;
          this.email = response.userData?.email || null;
          this.saveToStorage();
        } else {
          throw new Error(response.message || 'Login failed');
        }
      })
    );
  }

  logout(): void {
    this.role = null;
    this.customerId = null;
    this.username = null;
    this.email = null;
    this.clearStorage();
    console.log('User logged out successfully');
  }

  isLoggedIn(): boolean {
    return this.customerId !== null && this.role !== null;
  }

  getRole(): string | null {
    return this.role;
  }

  getCustomerId(): string | null {
    return this.customerId;
  }

  getUsername(): string | null {
    return this.username;
  }

  getEmail(): string | null {
    return this.email;
  }
}