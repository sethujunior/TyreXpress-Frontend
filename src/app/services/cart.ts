import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../pages/product-catalog';

export interface CartItem {
  product: Product;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly storageKey = 'tyrexpress_cart';

  private readonly itemsSignal = signal<CartItem[]>(this.loadCart());

  readonly items = this.itemsSignal.asReadonly();

  readonly itemCount = computed(() =>
    this.items().reduce((total, item) => total + item.quantity, 0),
  );

  readonly subtotal = computed(() =>
    this.items().reduce((total, item) => {
      const price = this.getPrice(item.product);
      return total + (price ?? 0) * item.quantity;
    }, 0),
  );

  addToCart(product: Product, quantity: number = 1): void {
    if (!Number.isInteger(quantity) || quantity < 1) return;

    if (this.getPrice(product) === null) {
      return;
    }

    const currentItems = this.itemsSignal();
    const existingItem = currentItems.find((item) => item.product.id === product.id);

    if (existingItem) {
      this.saveCart(
        currentItems.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        ),
      );
    } else {
      this.saveCart([...currentItems, { product, quantity }]);
    }
  }

  increaseQuantity(productId: string): void {
    this.updateQuantity(productId, 1);
  }

  decreaseQuantity(productId: string): void {
    this.updateQuantity(productId, -1);
  }

  updateQuantity(productId: string, change: number): void {
    this.saveCart(
      this.itemsSignal().map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity: Math.max(1, item.quantity + change),
            }
          : item,
      ),
    );
  }

  removeItem(productId: string): void {
    this.saveCart(this.itemsSignal().filter((item) => item.product.id !== productId));
  }

  clearCart(): void {
    this.saveCart([]);
  }

  getPrice(product: Product): number | null {
    if (!/^R\s*[\d\s]+(?:,\d{2})?$/.test(product.price.trim())) {
      return null;
    }

    const price = Number(product.price.replace(/[R\s]/g, '').replace(',', '.'));

    return Number.isFinite(price) ? price : null;
  }

  formatPrice(amount: number): string {
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: 'ZAR',
    }).format(amount);
  }

  private saveCart(items: CartItem[]): void {
    this.itemsSignal.set(items);

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(items));
    }
  }

  private loadCart(): CartItem[] {
    if (typeof localStorage === 'undefined') return [];

    try {
      const saved = localStorage.getItem(this.storageKey);
      if (!saved) return [];

      const parsed: unknown = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed.filter(
        (item): item is CartItem =>
          item !== null &&
          typeof item === 'object' &&
          item.product !== null &&
          typeof item.product === 'object' &&
          typeof item.product.id === 'string' &&
          typeof item.product.price === 'string' &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      );
    } catch {
      return [];
    }
  }
}
