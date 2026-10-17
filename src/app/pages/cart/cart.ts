import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly items = this.cartService.items;
  readonly itemCount = this.cartService.itemCount;
  readonly subtotal = this.cartService.subtotal;

  proceedToCheckout(): void {
    if (this.items().length === 0) {
      return;
    }

    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/checkout' },
      });
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (!user.userId || user.role !== 'CUSTOMER') {
        this.router.navigate(['/login'], {
          queryParams: { returnUrl: '/checkout' },
        });
        return;
      }

      this.router.navigate(['/checkout']);
    } catch {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: '/checkout' },
      });
    }
  }

  increaseQuantity(productId: string): void {
    this.cartService.increaseQuantity(productId);
  }

  decreaseQuantity(productId: string): void {
    this.cartService.decreaseQuantity(productId);
  }

  removeItem(productId: string): void {
    this.cartService.removeItem(productId);
  }

  clearCart(): void {
    this.cartService.clearCart();
  }

  formatPrice(amount: number): string {
    return this.cartService.formatPrice(amount);
  }

  itemTotal(price: number, quantity: number): number {
    return price * quantity;
  }
}
