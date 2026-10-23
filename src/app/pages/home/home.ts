import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  ViewChild,
  inject,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PRODUCTS, RIMS, TYRES } from '../product-catalog';
import { CartService } from '../../services/cart';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [ProductCard, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements AfterViewInit {
  @ViewChild('heroVideo') heroVideo!: ElementRef<HTMLVideoElement>;

  readonly tyres = TYRES;
  readonly rims = RIMS;

  private readonly cartService = inject(CartService);
  readonly cartCount = this.cartService.itemCount;

  addedProductId: string | null = null;

  isLoggedIn = false;
  userRole = '';

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {
    this.checkLoginStatus();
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

  addToCart(product: (typeof PRODUCTS)[number]): void {
    if (this.cartService.getPrice(product) === null) {
      alert('Please contact us for the price of this product.');
      return;
    }

    this.cartService.addToCart(product);
    this.addedProductId = product.id;
  }
}