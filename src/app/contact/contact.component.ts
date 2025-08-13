import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgForm } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: false,
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {
  contact = {
    name: '',
    email: '',
    message: ''
  };

  constructor(private http: HttpClient) {}

  onSubmit(form: NgForm): void {
    if (form.valid) {
      const customerId = localStorage.getItem('customerId'); // Retrieve customerId from localStorage
  
      const formData = {
        name: this.contact.name,
        email: this.contact.email,
        message: this.contact.message,
        customerId: customerId || null, // Include customerId if available
      };
  
      this.http.post('http://localhost:5000/api/contact', formData).subscribe({
        next: (response: any) => {
          alert(`Thank you, ${this.contact.name}! ${response.message}`);
          form.resetForm(); // Reset the form
          this.contact = { name: '', email: '', message: '' }; // Clear the model
        },
        error: (error) => {
          alert(error.error.message || 'An error occurred while sending the message');
        },
      });
    } else {
      alert('Please fill out all required fields');
    }
  }
}