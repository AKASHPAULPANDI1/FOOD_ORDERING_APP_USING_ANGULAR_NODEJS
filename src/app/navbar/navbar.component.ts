import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  @Output() searchTermChange = new EventEmitter<string>();
  username: string | null = null;
  searchTerm: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.updateLoginStatus();
  }

  isLoggedIn(): boolean {
    // Check if localStorage contains customerId to determine login status
    return localStorage.getItem('customerId') !== null;
  }

  updateLoginStatus(): void {
    if (this.isLoggedIn()) {
      this.username = localStorage.getItem('username'); // Fetch username from localStorage
    } else {
      this.username = null; // Clear username if logged out
    }
  }

  logout(): void {
    this.authService.logout(); // Call the logout function from AuthService
    this.updateLoginStatus(); // Update the login status
    this.router.navigate(['/menu']); // Redirect to the menu or login page
  }

  filterMenu(): void {
    this.searchTermChange.emit(this.searchTerm);
  }
}