import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
  computed,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../product-catalog';
import { CartService } from '../../services/cart';
import { ProductApiService } from '../../services/product-api';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ProductCard, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, AfterViewInit {
  @ViewChild('heroVideo') heroVideo!: ElementRef<HTMLVideoElement>;

  private readonly cartService = inject(CartService);
  private readonly productApi = inject(ProductApiService);

  readonly cartCount = this.cartService.itemCount;

  readonly allProducts = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');

  readonly tyres = computed(() =>
    this.allProducts()
      .filter((product) => product.category === 'TYRE')
      .slice(0, 4),
  );

  readonly rims = computed(() =>
    this.allProducts()
      .filter((product) => product.category === 'RIM')
      .slice(0, 4),
  );

  addedProductId: string | null = null;

  isLoggedIn = false;
  userRole = '';

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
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
        console.error('Failed to load home products:', error);
        this.errorMessage.set('Unable to load products from the database.');
        this.loading.set(false);
      },
    });
  }

  ngAfterViewInit(): void {
    const video = this.heroVideo.nativeElement;
    video.muted = true;
    video.play().catch(() => {});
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
    this.cdr.markForCheck();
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
    this.cdr.markForCheck();
  }
}
