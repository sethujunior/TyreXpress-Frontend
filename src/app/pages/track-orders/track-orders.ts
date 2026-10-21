import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { OrderService, Order } from '../../services/order';

@Component({
  selector: 'app-track-orders',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './track-orders.html',
  styleUrl: './track-orders.css',
})
export class TrackOrders implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cartService = inject(CartService);

  readonly cartCount = this.cartService.itemCount;

  orders: Order[] = [];
  selectedOrder: Order | null = null;
  loading = true;
  errorMessage = '';

  readonly steps = ['PENDING', 'SHIPPED', 'DELIVERED'];

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/login']);
      return;
    }

    let user: { userId: string | number; role: string };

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
    this.loading = true;
    this.errorMessage = '';

    this.orderService.getOrdersByCustomer(customerId).subscribe({
      next: (orders) => {
        this.orders = orders;
        this.selectedOrder = orders.length > 0 ? orders[0] : null;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load orders:', error);
        this.errorMessage = 'Unable to load your orders. Please try again.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  selectOrder(order: Order): void {
    this.selectedOrder = order;
  }

  isStepCompleted(step: string): boolean {
    if (!this.selectedOrder) return false;

    const currentStatus = this.selectedOrder.status.toUpperCase();

    if (currentStatus === 'CANCELLED') return false;

    return this.steps.indexOf(step) <= this.steps.indexOf(currentStatus);
  }

  logout(): void {
    localStorage.removeItem('user');
    sessionStorage.removeItem('tyrexpress_checkout');
    sessionStorage.removeItem('tyrexpress_pending_order_id');
    this.router.navigate(['/login']);
  }
}
