import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

interface User {
  _id: string;
  username: string;
  email: string;
  phone: string | null;
  gender: string | null;
  role: string;
  customerId: string;
  profileImage?: string;
  fullName?: string;
  joined?: string;
  createdAt?: string;
}

interface Order {
  _id: string;
  customerId: string;
  customerEmail: string;
  items: { name: string; price: number; quantity: number; subtotal: string }[];
  total: string;
  orderedAt: string;
  status: string;
}

@Component({
  selector: 'app-user-profile',
  standalone: false,
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  user: User | null = null;
  orders: Order[] = [];

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const customerId = this.authService.getCustomerId();
    if (!this.authService.isLoggedIn()) {
      console.log('User not logged in. Redirecting to login...');
      this.router.navigate(['/login']);
      return;
    }
    if (!customerId) {
      console.log('Customer ID missing. Redirecting to login...');
      this.router.navigate(['/login']);
      return;
    }
    this.fetchUser(customerId);
    this.fetchOrders(customerId);
  }

  fetchUser(customerId: string): void {
    this.http.get<User>(`http://localhost:5000/api/users/cmd?customerId=${customerId}`).subscribe({
      next: (user) => {
        this.user = user;
        if (user.createdAt) {
          user.joined = this.formatDate(user.createdAt);
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching user data:', error);
        alert('Failed to load user data. Please log in again.');
        this.router.navigate(['/login']);
      }
    });
  }

  fetchOrders(customerId: string): void {
    this.http.get<Order[]>(`http://localhost:5000/api/orders/cmd?customerId=${customerId}`).subscribe({
      next: (orders) => {
        this.orders = orders;
        console.log('Orders fetched successfully:', orders);
        // Log formatted data for debugging
        orders.forEach(order => {
          console.log('Formatted Date:', this.formatDate(order.orderedAt));
          console.log('Formatted Items:', this.formatItems(order.items));
        });
        this.cdr.detectChanges(); // Force change detection
      },
      error: (error) => {
        console.error('Error fetching order data:', error);
        if (error.status === 404) {
          console.warn('No orders found for customerId:', customerId);
          this.orders = []; // Clear orders list
        } else {
          alert('Failed to load orders. Please try again later.');
        }
        this.cdr.detectChanges();
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatItems(items: { name: string; quantity: number }[]): string {
    return items.map(item => `${item.name} (x${item.quantity})`).join(', ');
  }

  downloadAllBills(): void {
    if (!this.orders.length) {
      alert('No orders to download.');
      return;
    }

    let allBills = '=== Your Purchase History ===\n\n';

    this.orders.forEach((order, index) => {
      allBills += `Bill #${index + 1}\n`;
      allBills += `Date: ${this.formatDate(order.orderedAt)}\n`;
      allBills += `Items: ${this.formatItems(order.items)}\n`;
      allBills += `Total Amount: ${order.total}\n`;
      allBills += `Status: ${order.status}\n`;
      allBills += '-------------------------\n\n';
    });

    allBills += 'Thank you for your purchases!';

    const blob = new Blob([allBills], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'all_bills.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}