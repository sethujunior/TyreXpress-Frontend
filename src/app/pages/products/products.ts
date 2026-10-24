import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Product, ProductCategory } from '../product-catalog';
import { CartService } from '../../services/cart';
import { ProductApiService } from '../../services/product-api';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-products',
  imports: [ProductCard, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly productApi = inject(ProductApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly cartCount = this.cartService.itemCount;
  readonly allProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  private readonly routeData = toSignal(this.route.data, {
    initialValue: this.route.snapshot.data,
  });

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  readonly category = computed<ProductCategory | undefined>(() => {
    const routeCategory = this.routeData()['category'];

    if (routeCategory === 'RIM' || routeCategory === 'TYRE') {
      return routeCategory;
    }

    const queryCategory = this.queryParams().get('category');

    return queryCategory === 'RIM' || queryCategory === 'TYRE' ? queryCategory : undefined;
  });

  readonly heading = computed(() =>
    this.category() === 'RIM' ? 'Rims' : this.category() === 'TYRE' ? 'Tyres' : 'Products',
  );

  readonly products = computed(() =>
    this.category()
      ? this.allProducts().filter((product) => product.category === this.category())
      : this.allProducts(),
  );

  addedProductId: string | null = null;

  isLoggedIn = false;
  userRole = '';

  constructor() {
    this.checkLoginStatus();
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.productApi.getAllProducts().subscribe({
      next: (products) => {
        this.allProducts.set(products);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Failed to load products:', error);
        this.errorMessage.set('Unable to load products from the database.');
        this.loading.set(false);
      },
    });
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

  addToCart(product: Product): void {
    if (this.cartService.getPrice(product) === null) {
      alert('Please contact us for the price of this product.');
      return;
    }

    if (product.stock === 'Out of stock') {
      alert('This product is currently out of stock.');
      return;
    }

    this.cartService.addToCart(product);
    this.addedProductId = product.id;
  }

  setFilter(category: ProductCategory | 'ALL'): void {
    this.router.navigate(['/products'], {
      queryParams: category === 'ALL' ? {} : { category },
    });
  }
}
