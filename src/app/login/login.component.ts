import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;
  errorMessage: string | null = null;

  constructor(private http: HttpClient, private router: Router) {}

  onSubmit() {
    this.errorMessage = null;

    // Validate inputs
    if (!this.email.trim() || !this.password.trim()) {
      this.errorMessage = 'Both email and password are required';
      return;
    }

    const loginData = {
      email: this.email.trim(),
      password: this.password.trim()
    };

    this.http.post('http://localhost:5000/api/login', loginData).subscribe({
      next: (response: any) => {
        console.log('Login successful:', response);

        // Store user data in localStorage
        localStorage.setItem('customerId', response.customerId);
        localStorage.setItem('role', response.userData.role);
        localStorage.setItem('username', response.userData.username);
        localStorage.setItem('email', response.userData.email);

        // Store userData if rememberMe is checked
        if (this.rememberMe) {
          localStorage.setItem('user', JSON.stringify(response.userData));
        }

        // Navigate based on role
        if (response.userData?.role === 'admin') {
          console.log('Navigating to /transaction-history');
          this.router.navigate(['/transaction-history']);
        } else {
          console.log('Navigating to /menu');
          this.router.navigate(['/menu']);
        }
      },
      error: (error) => {
        console.error('Login error:', error);
        this.errorMessage = error.error.message || 'Login failed. Please try again.';
      }
    });
  }
}