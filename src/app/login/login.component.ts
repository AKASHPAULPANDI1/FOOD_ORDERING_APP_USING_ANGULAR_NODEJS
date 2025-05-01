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

  constructor(private http: HttpClient, private router: Router) {}

  onSubmit() {
    const loginData = { email: this.email, password: this.password };

    this.http.post('http://localhost:5000/api/login', loginData).subscribe({
      next: (response: any) => {
        console.log('Login successful:', response);
        // Store user data or token if rememberMe is checked
        if (this.rememberMe) {
          localStorage.setItem('user', JSON.stringify(response.user));
        }
        // Navigate to a protected route (e.g., dashboard)
        this.router.navigate(['/menu']);
      },
      error: (error) => {
        console.error('Login error:', error);
        alert(error.error.message || 'Login failed. Please try again.');
      }
    });
  }
}