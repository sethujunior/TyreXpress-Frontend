import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductCategory, PRODUCTS } from '../product-catalog';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-products',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products {
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly cartCount = this.cartService.itemCount;

  readonly category = inject(ActivatedRoute).snapshot.data['category'] as
    ProductCategory | undefined;

  readonly heading =
    this.category === 'RIM' ? 'Rims' : this.category === 'TYRE' ? 'Tyres' : 'Products';

  readonly products = this.category
    ? PRODUCTS.filter((product) => product.category === this.category)
    : PRODUCTS;

  addedProductId: string | null = null;

  isLoggedIn = false;
  userRole = '';

  constructor() {
    this.checkLoginStatus();
  }

  checkLoginStatus(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.isLoggedIn = false;
      this.userRole = '';
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      this.isLoggedIn = !!user.userId;
      this.userRole = user.role ?? '';
    } catch {
      this.isLoggedIn = false;
      this.userRole = '';
    }
  }

  logout(): void {
    localStorage.removeItem('user');
    sessionStorage.removeItem('tyrexpress_checkout');
    sessionStorage.removeItem('tyrexpress_pending_order_id');

    this.isLoggedIn = false;
    this.userRole = '';

    this.router.navigate(['/login']);
  }

  addToCart(product: (typeof PRODUCTS)[number]): void {
    if (this.cartService.getPrice(product) === null) {
      alert('Please contact us for the price of this product.');
      return;
    }

    this.cartService.addToCart(product);
    this.addedProductId = product.id;
  }
}
