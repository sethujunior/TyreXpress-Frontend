import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Order, OrderService } from '../../services/order';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './order-history.html',
})
export class OrderHistory implements OnInit {
  orders: Order[] = [];
  loading = true;
  errorMessage = '';

  constructor(
  private orderService: OrderService,
  private cdr: ChangeDetectorRef,
) {}

  ngOnInit() {
  this.orderService.getAll().subscribe({
    next: (all: Order[]) => {
      this.orders = all.sort((a: Order, b: Order) => b.date.localeCompare(a.date));
      this.loading = false;
      this.cdr.markForCheck();
    },
    error: () => {
      this.errorMessage = 'Could not load your orders.';
      this.loading = false;
      this.cdr.markForCheck();
    },
  });
}
}