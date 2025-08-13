import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import { FormsModule } from '@angular/forms';
import { RegistrationComponent } from './registration/registration.component';
import { MenuComponent } from './menu/menu.component';
import { CartComponent } from './cart/cart.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { HelpAppComponent } from './help-app/help-app.component';
import { OffersComponent } from './offers/offers.component';
import { AdminFoodInventoryComponent } from './admin-food-inventory/admin-food-inventory.component';
import { TransactionHistoryComponent } from './transaction-history/transaction-history.component';
import { AuthService } from './auth.service';
import { NavbarComponent } from './navbar/navbar.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegistrationComponent,
    MenuComponent,
    CartComponent,
    AboutComponent,
    ContactComponent,
    HelpAppComponent,
    OffersComponent,
    AdminFoodInventoryComponent,
    TransactionHistoryComponent,
    NavbarComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule
  ],
  providers: [AuthService],
  bootstrap: [AppComponent]
})
export class AppModule { }
