import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PRODUCTS } from '../product-catalog';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-product-details',
  imports: [NgOptimizedImage, RouterLink],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly cartService = inject(CartService);

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  readonly product = computed(() =>
    PRODUCTS.find((item) => item.id === this.routeParams().get('id')),
  );

  addedToCart = false;

  addToCart(): void {
    const selectedProduct = this.product();

    if (!selectedProduct) return;

    if (this.cartService.getPrice(selectedProduct) === null) {
      alert('Please contact us for the price of this product.');
      return;
    }

    this.cartService.addToCart(selectedProduct);
    this.addedToCart = true;
  }
}
