import { Component, OnInit } from '@angular/core';

interface MenuItem {
  name: string;
  price: number;
  image: string;
  quantity: number;
}

@Component({
  selector: 'app-menu',
  standalone: false,
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})

export class MenuComponent implements OnInit {
  isLoggedIn: boolean = false;
  searchTerm: string = '';
  menuItems: MenuItem[] = [
    { name: 'Idli', price: 40.00, image: '/idlli.jpg', quantity: 1 },
    { name: 'Dosa', price: 60.00, image: '/dosa.jpg', quantity: 1 },
    { name: 'Chapati', price: 20.00, image: '/chapati.jpg', quantity: 1 },
    { name: 'Veg Biryani', price: 120.00, image: '/biriyani.jpg', quantity: 1 },
    { name: 'Medu Vada', price: 35.00, image: '/vada.jpg', quantity: 1 },
    { name: 'Samosa', price: 20.00, image: '/samosa.jpg', quantity: 1 },
    { name: 'Pongal', price: 50.00, image: '/pongal.jpg', quantity: 1 },
    { name: 'Uttapam', price: 65.00, image: '/uttapam.jpg', quantity: 1 },
    { name: 'Puri', price: 45.00, image: '/puri.jpg', quantity: 1 },
    { name: 'Paratha', price: 30.00, image: '/paratha.jpg', quantity: 1 },
    { name: 'Paneer Butter Masala', price: 130.00, image: '/paneer_butter_masala.jpg', quantity: 1 },
    { name: 'Chole Bhature', price: 80.00, image: '/chole_bhature.jpg', quantity: 1 },
    { name: 'Dal Tadka', price: 70.00, image: '/dal_tadka.jpg', quantity: 1 },
    { name: 'Veg Fried Rice', price: 90.00, image: '/veg_fried_rice.jpg', quantity: 1 },
    { name: 'Manchurian', price: 100.00, image: '/manchurian.jpg', quantity: 1 },
    { name: 'Pav Bhaji', price: 75.00, image: '/pav_bhaji.jpg', quantity: 1 },
    { name: 'Vada Pav', price: 25.00, image: '/vada_pav.jpg', quantity: 1 },
    { name: 'Misal Pav', price: 60.00, image: '/misal_pav.jpg', quantity: 1 },
    { name: 'Aloo Tikki', price: 30.00, image: '/aloo_tikki.jpg', quantity: 1 },
    { name: 'Pakora', price: 35.00, image: '/pakora.jpg', quantity: 1 },
    { name: 'Masala Chai', price: 20.00, image: '/masala_chai.jpg', quantity: 1 },
    { name: 'Filter Coffee', price: 25.00, image: '/filter_coffee.jpg', quantity: 1 },
    { name: 'Lassi', price: 40.00, image: '/lassi.jpg', quantity: 1 },
    { name: 'Mango Juice', price: 35.00, image: '/mango_juice.jpg', quantity: 1 },
    { name: 'Cold Coffee', price: 50.00, image: '/cold_coffee.jpg', quantity: 1 },
    { name: 'Gulab Jamun', price: 30.00, image: '/gulab_jamun.jpg', quantity: 1 },
    { name: 'Rasgulla', price: 25.00, image: '/rasgulla.jpg', quantity: 1 },
    { name: 'Jalebi', price: 40.00, image: '/jalebi.jpg', quantity: 1 },
    { name: 'Kheer', price: 50.00, image: '/kheer.jpg', quantity: 1 },
    { name: 'Ice Cream', price: 35.00, image: '/ice_cream.jpg', quantity: 1 },
    { name: 'Butter Naan', price: 25.00, image: '/butter_naan.jpg', quantity: 1 },
    { name: 'Tandoori Roti', price: 20.00, image: '/tandoori_roti.jpg', quantity: 1 },
    { name: 'Aloo Paratha', price: 50.00, image: '/aloo_paratha.jpg', quantity: 1 },
    { name: 'Palak Paneer', price: 120.00, image: '/palak_paneer.jpg', quantity: 1 },
    { name: 'Rajma', price: 70.00, image: '/rajma.jpg', quantity: 1 },
    { name: 'Veg Pulao', price: 80.00, image: '/veg_pulao.jpg', quantity: 1 },
    { name: 'Schezwan Noodles', price: 90.00, image: '/schezwan_noodles.jpg', quantity: 1 },
    { name: 'Spring Roll', price: 40.00, image: '/spring_roll.jpg', quantity: 1 },
    { name: 'Dahi Vada', price: 45.00, image: '/dahi_vada.jpg', quantity: 1 },
    { name: 'Kachori', price: 25.00, image: '/kachori.jpg', quantity: 1 },
    { name: 'Dhokla', price: 35.00, image: '/dhokla.jpg', quantity: 1 },
    { name: 'Sandwich', price: 50.00, image: '/sandwich.jpg', quantity: 1 },
    { name: 'French Fries', price: 60.00, image: '/french_fries.jpg', quantity: 1 },
    { name: 'Pizza Slice', price: 80.00, image: '/pizza_slice.jpg', quantity: 1 },
    { name: 'Burger', price: 70.00, image: '/burger.jpg', quantity: 1 },
    { name: 'Momos', price: 50.00, image: '/momos.jpg', quantity: 1 },
    { name: 'Paneer Tikka', price: 100.00, image: '/paneer_tikka.jpg', quantity: 1 },
    { name: 'Chaat', price: 40.00, image: '/chaat.jpg', quantity: 1 },
    { name: 'Fruit Salad', price: 60.00, image: '/fruit_salad.jpg', quantity: 1 },
    { name: 'Lemonade', price: 30.00, image: '/lemonade.jpg', quantity: 1 },
    { name: 'Butter Milk', price: 25.00, image: '/butter_milk.jpg', quantity: 1 },
    { name: 'Kesari', price: 45.00, image: '/kesari.jpg', quantity: 1 }
  ];
  filteredMenu: MenuItem[] = [...this.menuItems];

  ngOnInit() {
    this.isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  }
  
  filterMenu() {
    this.filteredMenu = this.menuItems.filter(item =>
      item.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
  

  addToCart(item: MenuItem) {
    if (item.quantity < 1) {
      alert('Please select a quantity of 1 or more.');
      return;
    }
  
    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const existingItem = cartItems.find((cartItem: MenuItem) => cartItem.name === item.name);
  
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cartItems.push({ ...item });
    }
  
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  
    const total = item.quantity * item.price;
    alert(`${item.quantity} x ${item.name} added to cart (₹${total})`);
  
    item.quantity = 1; // Reset quantity after adding to cart
  }  
}