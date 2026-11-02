import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../services/cart';

interface LoggedInUser {
  userId: number;
  email: string;
  role: string;
}

interface CustomerResponse {
  customerId: number;
}

interface CustomerOrder {
  orderId: number;
  totalAmount: number;
  date: string;
  status: string;
  customerId: string;
}

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './customer-dashboard.html',
  styleUrl: './customer-dashboard.css',
})
export class CustomerDashboard implements OnInit {
  email = '';
  orders: CustomerOrder[] = [];
  loadingOrders = false;
  ordersError = '';

  private readonly cartService = inject(CartService);
  readonly cartCount = this.cartService.itemCount;

  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/login']);
      return;
    }

    let user: LoggedInUser;

    try {
      user = JSON.parse(storedUser);
    } catch {
      this.router.navigate(['/login']);
      return;
    }

    if (!user.userId || user.role !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }

    this.email = user.email;
    this.loadCustomerOrders(user.userId);
  }

  private loadCustomerOrders(userId: number): void {
    this.loadingOrders = true;
    this.ordersError = '';

    // First, get the actual Customer ID for this user.
    this.http.get<CustomerResponse>(`http://localhost:8080/customers/by-user/${userId}`).subscribe({
      next: (customer) => {
        if (!customer?.customerId) {
          this.ordersError = 'Customer profile not found.';
          this.loadingOrders = false;
          this.cdr.markForCheck();
          return;
        }

        // Then load orders using Customer.customerId.
        this.loadOrders(String(customer.customerId));
      },
      error: (error) => {
        console.error('Failed to load customer profile:', error);
        this.ordersError = 'Unable to load your customer profile.';
        this.loadingOrders = false;
        this.cdr.markForCheck();
      },
    });
  }

  loadOrders(customerId: string): void {
    this.http
      .get<CustomerOrder[]>(
        `http://localhost:8080/orders/customer/${encodeURIComponent(customerId)}`,
      )
      .subscribe({
        next: (orders) => {
          this.orders = orders ?? [];
          this.loadingOrders = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Failed to load orders:', error);
          this.ordersError = 'Unable to load your orders. Please try again.';
          this.loadingOrders = false;
          this.cdr.markForCheck();
        },
      });
  }

  logout(): void {
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
