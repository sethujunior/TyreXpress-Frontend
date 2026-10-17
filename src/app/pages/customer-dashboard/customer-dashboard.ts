import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../services/cart';

interface LoggedInUser {
  userId: number;
  email: string;
  role: string;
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

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      const user: LoggedInUser = JSON.parse(storedUser);

      if (!user.userId || user.role !== 'CUSTOMER') {
        this.router.navigate(['/login']);
        return;
      }

      this.email = user.email;

      this.loadOrders(String(user.userId));
    } catch {
      this.router.navigate(['/login']);
    }
  }

  loadOrders(customerId: string): void {
    this.loadingOrders = true;
    this.ordersError = '';

    this.http
      .get<CustomerOrder[]>(
        `http://localhost:8080/orders/customer/${encodeURIComponent(customerId)}`,
      )
      .subscribe({
        next: (orders) => {
          this.orders = orders;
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
