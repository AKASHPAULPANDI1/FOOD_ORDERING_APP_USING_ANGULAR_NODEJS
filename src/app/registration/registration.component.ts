import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-registration',
  standalone: false,
  templateUrl: './registration.component.html',
  styleUrls: ['./registration.component.css']
})
export class RegistrationComponent {
  constructor(private http: HttpClient, private router: Router) {}

  onSubmit(form: NgForm) {
    // Debug: Log form values and validity
    console.log('Form values:', form.value);
    console.log('Form valid:', form.valid);
    
    // Manually check all required fields since Angular's form validation might not catch everything
    if (!form.value.username || !form.value.password || !form.value.confirmPassword || 
        !form.value.email || !form.value.role || !form.value.terms) {
      alert('Please fill out all required fields');
      return;
    }

    // Password confirmation check
    if (form.value.password !== form.value.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    // Email validation
    if (!this.validateEmail(form.value.email)) {
      alert('Please enter a valid email address');
      return;
    }

    // Password strength validation
    if (!this.validatePassword(form.value.password)) {
      alert('Password must be at least 8 characters with at least one uppercase letter, one lowercase letter, and one number');
      return;
    }

    // Prepare registration data
    const registrationData = {
      username: form.value.username,
      password: form.value.password,
      phone: form.value.phone || null, // Make phone optional
      email: form.value.email,
      gender: form.value.gender || null, // Make gender optional
      role: form.value.role,
      termsAccepted: form.value.terms
    };

    // Send to backend API
    this.http.post('http://localhost:5000/api/register', registrationData).subscribe({
      next: (response: any) => {
        console.log('Registration successful:', response);
        
        if (response.user?.role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/login']);
        }
        
        alert('Registration successful!');
        form.resetForm();
      },
      error: (error) => {
        console.error('Registration error:', error);
        alert(error.error?.message || 'Registration failed. Please try again.');
      }
    });
  }

  validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  validatePassword(password: string): boolean {
    const re = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/;
    return re.test(password);
  }
}