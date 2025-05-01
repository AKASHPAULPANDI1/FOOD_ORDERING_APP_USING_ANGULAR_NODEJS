import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http'; // ✅ Import HttpClient

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent {
  cartItems: any[] = [];
  total: number = 0;

  constructor(private router: Router, private http: HttpClient) {}  // ✅ Inject HttpClient

  ngOnInit(): void {
    this.loadCartItems();
    this.calculateTotal();
  }

  loadCartItems(): void {
    const storedItems = localStorage.getItem('cartItems');
    this.cartItems = storedItems ? JSON.parse(storedItems) : [];
  }

  calculateTotal(): void {
    this.total = this.cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  removeItem(index: number): void {
    this.cartItems.splice(index, 1);
    localStorage.setItem('cartItems', JSON.stringify(this.cartItems));
    this.calculateTotal();
  }

  // ✅ Modified Checkout with POST request
  checkout(): void {
    if (this.cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    // Example: get userEmail from localStorage (or leave it blank as guest)
    const userEmail = localStorage.getItem('userEmail') || 'guest';

    // Prepare data
    const orderData = {
      cartItems: this.cartItems,
      total: this.total.toFixed(2),
      userEmail: userEmail
    };

    // Send POST request to backend
    this.http.post('http://localhost:5000/api/checkout', orderData).subscribe({
      next: (response: any) => {
        alert('Thank you for your order! Order placed successfully.');
        localStorage.removeItem('cartItems');
        this.router.navigate(['/menu']);
      },
      error: (error) => {
        console.error('Checkout failed:', error);
        alert('Failed to place order. Please try again.');
      }
    });
  }

  goBackToMenu(): void {
    this.router.navigate(['/menu']);
  }
}
