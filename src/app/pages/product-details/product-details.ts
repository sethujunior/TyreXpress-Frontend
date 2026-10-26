import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../product-catalog';
import { ProductApiService } from '../../services/product-api';
import { CartService } from '../../services/cart';
import { productImageSrc } from '../../shared/product-image';

interface PriceParts {
  rands: string;
  cents: string;
}

@Component({
  selector: 'app-product-details',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly cartService = inject(CartService);
  private readonly productApi = inject(ProductApiService);

  private readonly allProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  readonly product = computed(() =>
    this.allProducts().find((item) => item.id === this.routeParams().get('id')),
  );

  readonly quantity = signal(1);
  readonly addedToCart = signal(false);

  readonly unitPrice = computed(() => {
    const selectedProduct = this.product();
    return selectedProduct ? this.cartService.getPrice(selectedProduct) : null;
  });

  readonly unitPriceParts = computed(() => this.splitPrice(this.unitPrice()));

  readonly totalPriceParts = computed(() => {
    const price = this.unitPrice();

    return price === null ? null : this.splitPrice(price * this.quantity());
  });

  imageSrc(imageUrl: string | null): string {
    return productImageSrc(imageUrl);
  }

  ngOnInit(): void {
    this.productApi.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts.set(products);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load product:', error);
        this.errorMessage.set('Unable to load product details.');
        this.loading.set(false);
      },
    });
  }

  addToCart(): void {
    const selectedProduct = this.product();

    if (!selectedProduct) return;

    if (this.cartService.getPrice(selectedProduct) === null) {
      alert('Please contact us for the price of this product.');
      return;
    }

    if (selectedProduct.stock === 'Out of stock') {
      alert('This product is currently out of stock.');
      return;
    }

    this.cartService.addToCart(selectedProduct, this.quantity());
    this.addedToCart.set(true);
  }

  changeQuantity(change: number): void {
    this.quantity.update((quantity) => Math.max(1, quantity + change));

    this.addedToCart.set(false);
  }

  onImageError(event: Event): void {
    const image = event.currentTarget;

    if (image instanceof HTMLImageElement && !image.src.endsWith('/product-placeholder.svg')) {
      image.src = '/assets/images/product-placeholder.svg';
    }
  }

  enquiryHref(productName: string): string {
    const subject = encodeURIComponent(`Product enquiry: ${productName}`);

    return `mailto:sales@tyrexpress.co.za?subject=${subject}`;
  }

  private splitPrice(amount: number | null): PriceParts | null {
    if (amount === null) return null;

    const centsValue = Math.round(amount * 100);

    return {
      rands: new Intl.NumberFormat('en-ZA').format(Math.floor(centsValue / 100)),
      cents: (centsValue % 100).toString().padStart(2, '0'),
    };
  }
}
