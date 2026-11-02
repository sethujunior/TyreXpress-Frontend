import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../services/cart';
import { OrderService, Order } from '../../services/order';

interface LoggedInUser {
  userId: number;
  email: string;
  role: string;
}

interface CustomerResponse {
  customerId: number;
}

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css',
})
export class MyOrders implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cartService = inject(CartService);
  private readonly http = inject(HttpClient);

  readonly cartCount = this.cartService.itemCount;

  orders: Order[] = [];
  loadingOrders = true;
  ordersError = '';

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

    // Retrieve the actual customer ID using the logged-in user's ID.
    this.http
      .get<CustomerResponse>(`http://localhost:8080/customers/by-user/${user.userId}`)
      .subscribe({
        next: (customer) => {
          if (!customer?.customerId) {
            this.ordersError = 'Customer profile not found.';
            this.loadingOrders = false;
            this.cdr.markForCheck();
            return;
          }

          // Fetch orders using Customer.customerId, not User.userId.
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
    this.loadingOrders = true;
    this.ordersError = '';

    this.orderService.getOrdersByCustomer(customerId).subscribe({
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
    sessionStorage.removeItem('tyrexpress_checkout');
    sessionStorage.removeItem('tyrexpress_pending_order_id');
    this.router.navigate(['/login']);
  }
}
