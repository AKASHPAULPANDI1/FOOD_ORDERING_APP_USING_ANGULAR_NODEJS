import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css'],
})
export class CartComponent {
  cartItems: any[] = [];
  total: number = 0;

  constructor(private router: Router, private http: HttpClient) {}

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

  checkout(): void {
    if (this.cartItems.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const customerId = localStorage.getItem('customerId');
    if (!customerId) {
      alert('You must be logged in to place an order.');
      this.router.navigate(['/login']);
      return;
    }

    // Validate inventory quantities
    this.http.get('http://localhost:5000/api/inventory').subscribe({
      next: (categories: any) => {
        const inventoryUpdates = this.cartItems.map((item) => {
          const category = categories.find((cat: any) =>
            cat.items.some((i: any) => i.name === item.name)
          );
          if (!category) {
            alert(`Item ${item.name} not found in inventory.`);
            return null;
          }
          const inventoryItem = category.items.find((i: any) => i.name === item.name);
          if (inventoryItem.quantity < item.quantity) {
            alert(`Insufficient quantity for ${item.name}. Available: ${inventoryItem.quantity}`);
            return null;
          }
          return {
            _id: category._id,
            name: item.name,
            quantity: item.quantity,
            price: item.price // Include price for order data
          };
        }).filter(update => update !== null);

        if (inventoryUpdates.length !== this.cartItems.length) {
          alert('Some items cannot be ordered due to insufficient inventory.');
          return;
        }

        // Prepare order data
        const orderData = {
          cartItems: inventoryUpdates,
          total: this.total.toFixed(2),
          customerId: customerId,
        };

        // Send POST request to the backend for checkout
        this.http.post('http://localhost:5000/api/checkout', orderData).subscribe({
          next: (response: any) => {
            alert('Thank you for your order! Order placed successfully.');
            // Clear cart after successful order
            localStorage.removeItem('cartItems');
            this.cartItems = [];
            this.total = 0;
            this.router.navigate(['/menu']);
          },
          error: (error) => {
            console.error('Checkout failed:', error);
            alert(error.error?.message || 'Failed to place order. Please try again.');
          },
        });
      },
      error: (error) => {
        console.error('Failed to fetch inventory:', error);
        alert('Unable to validate inventory. Please try again.');
      },
    });
  }

  goBackToMenu(): void {
    this.router.navigate(['/menu']);
  }
}