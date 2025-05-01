import { Component } from '@angular/core';

interface Offer {
  badge: string;
  image: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  quantity: number;
}

@Component({
  selector: 'app-offers',
  standalone: false,
  templateUrl: './offers.component.html',
  styleUrls: ['./offers.component.css']
})
export class OffersComponent {
  searchTerm: string = '';
  offers: Offer[] = [
    {
      badge: '20% OFF',
      image: '/images/burger.jpg',
      name: 'Cheesy Burger',
      description: 'Loaded with cheese & veggies',
      price: 80,
      originalPrice: 100,
      quantity: 1
    },
    {
      badge: 'Buy 1 Get 1',
      image: '/images/pizza.jpg',
      name: 'Mini Pizza',
      description: 'Buy 1 get 1 free – Today only!',
      price: 120,
      quantity: 1
    },
    {
      badge: '15% OFF',
      image: '/images/coffee.jpg',
      name: 'Cold Coffee',
      description: 'Perfect for summer days',
      price: 42,
      originalPrice: 50,
      quantity: 1
    },
    {
      badge: '30% OFF',
      image: '/images/frenchfries.jpg',
      name: 'Crispy Fries',
      description: 'Golden & crunchy potato fries',
      price: 35,
      originalPrice: 50,
      quantity: 1
    },
    {
      badge: 'Combo',
      image: '/images/combo.jpg',
      name: 'Lunch Combo',
      description: 'Rice + Curry + Drink',
      price: 99,
      quantity: 1
    },
    {
      badge: '10% OFF',
      image: '/images/momos.jpg',
      name: 'Steamed Momos',
      description: '6 pieces with spicy dip',
      price: 45,
      originalPrice: 50,
      quantity: 1
    },
    {
      badge: 'Special',
      image: '/images/noodles.jpg',
      name: 'Veg Noodles',
      description: 'Street-style hot & spicy noodles',
      price: 70,
      quantity: 1
    },
    {
      badge: 'Free Drink',
      image: '/images/sandwich.jpg',
      name: 'Club Sandwich',
      description: 'Comes with a free cold drink',
      price: 85,
      quantity: 1
    },
    {
      badge: 'Limited',
      image: '/images/pastry.jpg',
      name: 'Chocolate Pastry',
      description: 'Rich creamy chocolate layers',
      price: 30,
      quantity: 1
    },
    {
      badge: 'New',
      image: '/images/samosa.jpg',
      name: 'Spicy Samosa',
      description: 'Classic Indian snack with chutney',
      price: 20,
      quantity: 1
    },
    {
      badge: '25% OFF',
      image: '/images/icecream.jpg',
      name: 'Vanilla Ice Cream',
      description: 'Chilled delight in a cup',
      price: 30,
      originalPrice: 40,
      quantity: 1
    },
    {
      badge: 'Hot Item',
      image: '/images/maggi.jpg',
      name: 'Masala Maggi',
      description: 'Instant noodles with extra flavor',
      price: 35,
      quantity: 1
    }
  ];
  filteredOffers: Offer[] = [...this.offers];

  filterOffers(): void {
    this.filteredOffers = this.offers.filter(offer =>
      offer.name.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  addToCart(offer: Offer): void {
    if (offer.quantity < 1) {
      alert('Please select a quantity of 1 or more.');
      return;
    }

    const cartItems = JSON.parse(localStorage.getItem('cartItems') || '[]');
    const existingItem = cartItems.find((cartItem: any) => cartItem.name === offer.name);

    if (existingItem) {
      existingItem.quantity += offer.quantity;
    } else {
      cartItems.push({
        name: offer.name,
        price: offer.price,
        quantity: offer.quantity,
        image: offer.image
      });
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    alert(`${offer.quantity} x ${offer.name} added to cart`);
    offer.quantity = 1; // Reset quantity after adding to cart
  }
}