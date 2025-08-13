import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

interface InventoryItem {
  name: string;
  price: number;
  quantity: number;
  offer?: string;
  _id?: string;
}

interface Category {
  _id: string;
  name: string;
  items: InventoryItem[];
}

interface InventoryUpdateItem {
  _id: string;
  name: string;
  quantity: number;
}

@Component({
  selector: 'app-admin-food-inventory',
  standalone: false,
  templateUrl: './admin-food-inventory.component.html',
  styleUrls: ['./admin-food-inventory.component.css']
})
export class AdminFoodInventoryComponent implements OnInit {
  searchText: string = '';
  categories: Category[] = [];
  filteredCategories: Category[] = [];
  errorMessage: string | null = null;
  isLoading: boolean = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn() || this.authService.getRole() !== 'admin') {
      console.log('User not authorized. Redirecting to login...');
      this.router.navigate(['/login']);
      return;
    }
    this.fetchInventory();
  }

  fetchInventory(): void {
    this.isLoading = true;
    this.errorMessage = null;
    this.categories = [];
    this.filteredCategories = [];

    this.http.get<Category[]>('http://localhost:5000/api/inventory').subscribe({
      next: (categories) => {
        console.log('Fetched inventory:', categories);
        if (!categories || categories.length === 0) {
          this.errorMessage = 'No inventory data found in the database.';
        } else {
          this.categories = categories.map(category => ({
            _id: category._id.toString(),
            name: category.name,
            items: category.items.map(item => ({
              _id: item._id?.toString(),
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              offer: item.offer
            }))
          }));
          this.filterItems();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching inventory:', error);
        this.errorMessage = 'Failed to load inventory from the server.';
        this.isLoading = false;
      }
    });
  }

  filterItems(): void {
    if (!this.searchText) {
      this.filteredCategories = [...this.categories];
      return;
    }

    const searchLower = this.searchText.toLowerCase();
    this.filteredCategories = this.categories.map(category => ({
      ...category,
      items: category.items.filter(item =>
        item.name.toLowerCase().includes(searchLower)
      )
    })).filter(category => category.items.length > 0);
  }

  modifyInventory(): void {
    const updatedItems: InventoryUpdateItem[] = [];
    this.categories.forEach(category => {
      category.items.forEach(item => {
        updatedItems.push({
          _id: category._id,
          name: item.name,
          quantity: item.quantity
        });
      });
    });

    this.http.put('http://localhost:5000/api/inventory', updatedItems).subscribe({
      next: (response) => {
        console.log('Inventory updated:', response);
        alert('Inventory updated successfully!');
        this.fetchInventory();
      },
      error: (error) => {
        console.error('Error updating inventory:', error);
        alert('Failed to update inventory. Please try again.');
      }
    });
  }

  onAmountClick(): void {
    // Navigate to transaction-history route
    this.router.navigate(['/transaction-history']);
  }
}