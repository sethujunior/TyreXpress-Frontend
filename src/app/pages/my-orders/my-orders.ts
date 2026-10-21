import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { OrderService, Order } from '../../services/order';

interface LoggedInUser {
  userId: number;
  email: string;
  role: string;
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

    this.loadOrders(String(user.userId));
  }

  loadOrders(customerId: string): void {
    this.loadingOrders = true;
    this.ordersError = '';

    this.orderService.getOrdersByCustomer(customerId).subscribe({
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
    sessionStorage.removeItem('tyrexpress_checkout');
    sessionStorage.removeItem('tyrexpress_pending_order_id');
    this.router.navigate(['/login']);
  }
}
