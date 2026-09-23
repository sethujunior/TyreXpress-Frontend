import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { Cart as CartModel, CartItem } from '../../models/cart.model';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  private readonly cartService = inject(CartService);

  readonly activeCart = signal<CartModel | null>(null);
  readonly cartItems = signal<CartItem[]>([]);
  readonly loading = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);

  customerIdInput = '';
  productIdInput = '';
  quantityInput = 1;

  loadOrCreateCart(): void {
    const customerId = this.customerIdInput.trim();
    if (!customerId) {
      this.errorMessage.set('Please enter a valid Customer ID.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.cartService.getAllCarts().subscribe({
      next: (carts) => {
        const existingCart = carts.find(c => c.customerId === customerId);

        if (existingCart) {
          this.activeCart.set(existingCart);
          this.fetchCartItems(existingCart.cartId!);
        } else {
          this.cartService.createCart(customerId).subscribe({
            next: (newCart) => {
              this.activeCart.set(newCart);
              this.fetchCartItems(newCart.cartId!);
            },
            error: (err) => this.handleError('Failed to create cart', err)
          });
        }
      },
      error: (err) => this.handleError('Failed to fetch carts', err)
    });
  }

  addItem(): void {
    const cart = this.activeCart();
    if (!cart || !cart.cartId) {
      this.errorMessage.set('No active cart loaded.');
      return;
    }

    const productId = this.productIdInput.trim();
    if (!productId || this.quantityInput <= 0) {
      this.errorMessage.set('Enter a valid Product ID and Quantity.');
      return;
    }

    this.loading.set(true);
    this.cartService.addCartItem({
      cartId: cart.cartId,
      productId,
      quantity: this.quantityInput
    }).subscribe({
      next: () => {
        this.productIdInput = '';
        this.quantityInput = 1;
        this.fetchCartItems(cart.cartId!);
      },
      error: (err) => this.handleError('Failed to add item', err)
    });
  }

  deleteItem(cartItemId?: number): void {
    if (!cartItemId) return;

    const cart = this.activeCart();
    if (!cart || !cart.cartId) return;

    this.loading.set(true);
    this.cartService.deleteCartItem(cartItemId).subscribe({
      next: () => this.fetchCartItems(cart.cartId!),
      error: (err) => this.handleError('Failed to delete item', err)
    });
  }

  private fetchCartItems(cartId: number): void {
    this.cartService.getAllCartItems().subscribe({
      next: (items) => {
        const filtered = items.filter(item => item.cartId === cartId);
        this.cartItems.set(filtered);
        this.loading.set(false);
      },
      error: (err) => this.handleError('Failed to load cart items', err)
    });
  }

  private handleError(message: string, error: unknown): void {
    console.error(error);
    this.errorMessage.set(message);
    this.loading.set(false);
  }
}
