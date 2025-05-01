import { Component, OnInit } from '@angular/core';

interface PurchaseHistory {
  date: string;
  items: string;
  amount: string;
}

@Component({
  selector: 'app-user-profile',
  standalone: false,
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  // User profile data
  user = {
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1234567890',
    joined: 'January 15, 2024',
    profileImage: 'assets/images/profile.avif'
  };

  // Purchase history data
  purchaseHistory: PurchaseHistory[] = [
    { date: '2025-04-20', items: 'Pizza, Coke', amount: '$15.00' },
    { date: '2025-03-10', items: 'Burger, Fries', amount: '$12.50' },
    { date: '2025-02-05', items: 'Pasta, Lemonade', amount: '$18.00' }
  ];

  ngOnInit(): void {
    // Initialization logic (if needed)
  }

  downloadAllBills(): void {
    let allBills = '=== Your Purchase History ===\n\n';

    this.purchaseHistory.forEach((history, index) => {
      allBills += `Bill #${index + 1}\n`;
      allBills += `Date: ${history.date}\n`;
      allBills += `Items: ${history.items}\n`;
      allBills += `Total Amount: ${history.amount}\n`;
      allBills += `-------------------------\n\n`;
    });

    allBills += 'Thank you for your purchases!';

    const blob = new Blob([allBills], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'all_bills.pdf'; // Note: Outputs .txt, misnamed as .pdf
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}