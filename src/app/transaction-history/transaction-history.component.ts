import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

interface Transaction {
  datetime: string;
  customerId: string;
  items: string;
  amount: string; // Includes "$" prefix
}

interface Order {
  _id: string;
  customerId: string;
  customerEmail: string;
  items: { name: string; price: number; quantity: number; subtotal: string }[];
  total: string;
  orderedAt: string;
  status: string;
  deliveryAddress: string | null;
}

@Component({
  selector: 'app-transaction-history',
  standalone: false,
  templateUrl: './transaction-history.component.html',
  styleUrls: ['./transaction-history.component.css']
})
export class TransactionHistoryComponent implements OnInit {
  selectedPeriod: string = 'today';
  transactions: Transaction[] = [];
  allOrders: Order[] = [];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    const role = localStorage.getItem('role');
    if (role !== 'admin') {
      console.log('User not authorized. Redirecting to login...');
      this.router.navigate(['/login']);
      return;
    }
    this.fetchOrders();
  }

  fetchOrders(): void {
    this.http.get<Order[]>('http://localhost:5000/api/orders').subscribe({
      next: (orders) => {
        console.log('Fetched orders:', orders);
        this.allOrders = orders;
        this.showPeriod(this.selectedPeriod);
      },
      error: (error) => {
        console.error('Error fetching orders:', error);
        alert('Failed to load transaction history. Please try again.');
      }
    });
  }

  showPeriod(period: string): void {
    this.selectedPeriod = period;
    const now = new Date();
    const filteredOrders = this.allOrders.filter(order => {
      const orderDate = new Date(order.orderedAt);
      if (isNaN(orderDate.getTime())) {
        console.warn(`Invalid date for order ${order._id}: ${order.orderedAt}`);
        return false;
      }
      const diffTime = now.getTime() - orderDate.getTime();
      const diffDays = diffTime / (1000 * 3600 * 24);

      switch (period) {
        case 'today':
          return diffDays < 1 && orderDate.toDateString() === now.toDateString();
        case 'weekly':
          return diffDays <= 7;
        case 'monthly':
          return diffDays <= 30;
        case 'yearly':
          return diffDays <= 365;
        default:
          return true;
      }
    });

    this.transactions = filteredOrders.map(order => ({
      datetime: this.formatDate(order.orderedAt),
      customerId: order.customerId,
      items: this.formatItems(order.items),
      amount: `$${order.total}`,
    }));
    console.log(`Transactions for ${period}:`, this.transactions);
  }

  goToStack(): void {
    this.router.navigate(['/stack']);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }
    const datePart = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const timePart = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${datePart}, ${timePart}`;
  }

  formatItems(items: { name: string; quantity: number }[]): string {
    return items.map(item => `${item.quantity} x ${item.name}`).join(', ');
  }
}