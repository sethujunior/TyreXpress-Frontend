import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { forkJoin, switchMap, of } from 'rxjs';
import { AuthService } from '../../services/auth';

type AdminTab = 'products' | 'orders' | 'customers';
type ProductCategory = 'TYRE' | 'RIM';
type OrderStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

interface AdminProduct {
  productID: number;
  name: string;
  brand: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  category: ProductCategory;
  size?: string;
  season?: string;
  loadIndex?: string;
  speedRating?: string;
  runFlat?: boolean;
  diameter?: number;
  width?: number;
  boltPattern?: string;
  offset?: number;
  material?: string;
  color?: string;
}

interface AdminOrder {
  orderId: number;
  customerId: string;
  date: string;
  totalAmount: number;
  status: OrderStatus;
  paymentId: string | null;
}

interface AdminCustomer {
  customerId: number;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
}

interface AdminPayment {
  paymentID: number;
  amount: number;
  status: string;
  orderID: string | null;
}

interface ProductForm {
  imageUrl: string;
  category: ProductCategory;
  name: string;
  brand: string;
  price: number;
  stock: number;
  size: string;
  season: string;
  loadIndex: string;
  speedRating: string;
  runFlat: boolean;
  diameter: number;
  width: number;
  boltPattern: string;
  offset: number;
  material: string;
  color: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  email = '';
  activeTab: AdminTab = 'products';

  products: AdminProduct[] = [];
  loadingProducts = false;
  productsError = '';

  showAddProduct = false;
  editingProductId: number | null = null;
  deletingProductId: number | null = null;
  savingProduct = false;
  saveError = '';
  saveSuccess = '';
  newProduct: ProductForm = this.emptyProduct();
  imageMethod: 'upload' | 'url' = 'upload';
  selectedImage: File | null = null;

  orders: AdminOrder[] = [];
  loadingOrders = false;
  ordersError = '';
  updatingOrderId: number | null = null;
  orderMessage = '';
  selectedStatuses: Record<number, OrderStatus> = {};

  customers: AdminCustomer[] = [];
  loadingCustomers = false;
  customersError = '';

  payments: AdminPayment[] = [];
  loadingRevenue = false;
  revenueError = '';
  totalRevenue = 0;

  constructor(
    private router: Router,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      this.router.navigate(['/login']);
      return;
    }
    try {
      const user = JSON.parse(storedUser);
      if (!user.userId || user.role !== 'ADMIN') {
        this.router.navigate(['/login']);
        return;
      }
      this.email = user.email;
      this.loadProducts();
      this.loadOrders();
      this.loadCustomers();
      this.loadRevenue();
    } catch {
      this.router.navigate(['/login']);
    }
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.productsError = '';
    forkJoin({
      tyres: this.http.get<AdminProduct[]>('http://localhost:8080/tyres/getAll'),
      rims: this.http.get<AdminProduct[]>('http://localhost:8080/rims/getAll'),
    }).subscribe({
      next: ({ tyres, rims }) => {
        this.products = [
          ...tyres.map((tyre) => ({ ...tyre, category: 'TYRE' as const })),
          ...rims.map((rim) => ({ ...rim, category: 'RIM' as const })),
        ];
        this.loadingProducts = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load products:', error);
        this.productsError = 'Unable to load products. Please try again.';
        this.loadingProducts = false;
        this.cdr.markForCheck();
      },
    });
  }

  selectTab(tab: AdminTab): void {
    this.activeTab = tab;
    if (tab === 'orders') this.loadOrders();
    if (tab === 'customers') this.loadCustomers();
  }

  emptyProduct(): ProductForm {
    return {
      imageUrl: '',
      category: 'TYRE',
      name: '',
      brand: '',
      price: 0,
      stock: 0,
      size: '',
      season: '',
      loadIndex: '',
      speedRating: '',
      runFlat: false,
      diameter: 0,
      width: 0,
      boltPattern: '',
      offset: 0,
      material: 'ALLOY',
      color: '',
    };
  }

  openAddProduct(): void {
    if (this.savingProduct) return;
    this.editingProductId = null;
    this.newProduct = this.emptyProduct();
    this.imageMethod = 'upload';
    this.selectedImage = null;
    this.saveError = '';
    this.saveSuccess = '';
    this.showAddProduct = true;
  }

  cancelAddProduct(): void {
    if (this.savingProduct) return;
    this.showAddProduct = false;
    this.editingProductId = null;
    this.selectedImage = null;
    this.saveError = '';
  }

  onImageMethodChange(method: 'upload' | 'url'): void {
    this.imageMethod = method;
    this.selectedImage = null;
    this.saveError = '';
  }

  editProduct(product: AdminProduct): void {
    if (this.savingProduct || this.deletingProductId !== null) return;
    this.editingProductId = product.productID;
    this.newProduct = {
      imageUrl: product.imageUrl ?? '',
      category: product.category,
      name: product.name,
      brand: product.brand,
      price: product.price,
      stock: product.stock,
      size: product.size ?? '',
      season: product.season ?? '',
      loadIndex: product.loadIndex ?? '',
      speedRating: product.speedRating ?? '',
      runFlat: product.runFlat ?? false,
      diameter: product.diameter ?? 0,
      width: product.width ?? 0,
      boltPattern: product.boltPattern ?? '',
      offset: product.offset ?? 0,
      material: product.material ?? 'ALLOY',
      color: product.color ?? '',
    };
    this.imageMethod = 'upload';
    this.selectedImage = null;
    this.saveError = '';
    this.saveSuccess = '';
    this.showAddProduct = true;
    this.cdr.markForCheck();
  }

  deleteProduct(product: AdminProduct): void {
    if (this.savingProduct || this.deletingProductId !== null) return;
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;

    this.deletingProductId = product.productID;
    this.saveError = '';
    this.saveSuccess = '';
    const kind = product.category === 'TYRE' ? 'tyres' : 'rims';

    this.http
      .delete<boolean>(`http://localhost:8080/${kind}/delete/${product.productID}`)
      .subscribe({
        next: (deleted) => {
          this.deletingProductId = null;
          if (!deleted) {
            this.saveError = 'Product was not found or could not be deleted.';
          } else {
            if (this.editingProductId === product.productID) {
              this.cancelAddProduct();
            }
            this.saveSuccess = 'Product deleted successfully!';
            this.loadProducts();
          }
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Failed to delete product:', error);
          this.deletingProductId = null;
          this.saveError = 'Unable to delete product. Please try again.';
          this.cdr.markForCheck();
        },
      });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedImage = null;
    this.saveError = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.saveError = 'Choose a JPG, PNG or WebP image.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.saveError = 'Image must not exceed 5 MB.';
      input.value = '';
      return;
    }
    this.selectedImage = file;
  }

  productImageUrl(imageUrl?: string | null): string {
    if (!imageUrl) return '';
    if (imageUrl.startsWith('/uploads/')) {
      return 'http://localhost:8080' + imageUrl;
    }
    return imageUrl;
  }

  saveProduct(): void {
    if (this.savingProduct) return;
    this.saveError = '';
    this.saveSuccess = '';

    const p = this.newProduct;

    if (
      !p.name.trim() ||
      !p.brand.trim() ||
      !Number.isFinite(p.price) ||
      p.price <= 0 ||
      !Number.isInteger(p.stock) ||
      p.stock < 0
    ) {
      this.saveError = 'Please enter valid product details.';
      return;
    }

    if (p.category === 'TYRE' && !p.size.trim()) {
      this.saveError = 'Tyre size is required.';
      return;
    }

    if (
      p.category === 'RIM' &&
      (!Number.isFinite(p.diameter) ||
        p.diameter <= 0 ||
        !Number.isFinite(p.width) ||
        p.width <= 0 ||
        !p.boltPattern.trim() ||
        !Number.isInteger(p.offset))
    ) {
      this.saveError = 'Please complete the rim details correctly.';
      return;
    }

    if (
      this.imageMethod === 'url' &&
      p.imageUrl.trim() &&
      !/^https:\/\/[^\s]+$/i.test(p.imageUrl.trim()) &&
      !p.imageUrl.trim().startsWith('/assets/') &&
      !p.imageUrl.trim().startsWith('/uploads/')
    ) {
      this.saveError = 'Enter an HTTPS image URL or a valid local image path.';
      return;
    }

    const common = {
      name: p.name.trim(),
      brand: p.brand.trim(),
      price: p.price,
      stock: p.stock,
      imageUrl: p.imageUrl.trim() || null,
    };

    const isTyre = p.category === 'TYRE';
    const editing = this.editingProductId !== null;
    const baseUrl = isTyre ? 'http://localhost:8080/tyres' : 'http://localhost:8080/rims';
    const url = `${baseUrl}/${editing ? 'update' : 'create'}`;

    const payload = isTyre
      ? {
          ...common,
          size: p.size.trim(),
          season: p.season.trim(),
          loadIndex: p.loadIndex.trim(),
          speedRating: p.speedRating.trim(),
          runFlat: p.runFlat,
        }
      : {
          ...common,
          diameter: p.diameter,
          width: p.width,
          boltPattern: p.boltPattern.trim(),
          offset: p.offset,
          material: p.material,
          color: p.color.trim(),
        };

    const requestBody = {
      ...payload,
      ...(editing ? { productID: this.editingProductId } : {}),
    };

    this.savingProduct = true;

    const imageUpload$ =
      this.imageMethod === 'upload' && this.selectedImage
        ? (() => {
            const formData = new FormData();
            formData.append('file', this.selectedImage!);
            return this.http.post<{ imageUrl: string }>(
              'http://localhost:8080/images/upload',
              formData,
            );
          })()
        : of({ imageUrl: common.imageUrl });

    imageUpload$
      .pipe(
        switchMap(({ imageUrl }) => {
          const body = { ...requestBody, imageUrl };
          return editing ? this.http.put(url, body) : this.http.post(url, body);
        }),
      )
      .subscribe({
        next: () => {
          this.savingProduct = false;
          this.showAddProduct = false;
          this.selectedImage = null;
          this.editingProductId = null;
          this.saveSuccess = editing
            ? 'Product updated successfully!'
            : 'Product added successfully!';
          this.newProduct = this.emptyProduct();
          this.loadProducts();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Failed to save product:', error);
          this.savingProduct = false;
          this.saveError = 'Unable to save the product. Please try again.';
          this.cdr.markForCheck();
        },
      });
  }

  loadOrders(): void {
    this.loadingOrders = true;
    this.ordersError = '';
    this.orderMessage = '';

    this.http.get<AdminOrder[]>('http://localhost:8080/orders/getAll').subscribe({
      next: (orders) => {
        this.orders = orders;
        this.selectedStatuses = {};
        for (const order of orders) {
          this.selectedStatuses[order.orderId] = order.status;
        }
        this.loadingOrders = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load orders:', error);
        this.ordersError = 'Unable to load customer orders.';
        this.loadingOrders = false;
        this.cdr.markForCheck();
      },
    });
  }

  updateOrderStatus(order: AdminOrder): void {
    if (this.updatingOrderId !== null) return;
    const newStatus = this.selectedStatuses[order.orderId];
    if (!newStatus || newStatus === order.status) return;

    this.updatingOrderId = order.orderId;
    this.orderMessage = '';
    this.ordersError = '';

    const url = `http://localhost:8080/orders/update-status/${order.orderId}`;

    this.http.put<AdminOrder>(url, null, { params: { status: newStatus } }).subscribe({
      next: (updatedOrder) => {
        order.status = updatedOrder.status;
        this.selectedStatuses[order.orderId] = updatedOrder.status;
        this.updatingOrderId = null;
        this.orderMessage = `Order #${order.orderId} updated successfully!`;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to update order:', error);
        this.ordersError =
          newStatus === 'SHIPPED' || newStatus === 'DELIVERED'
            ? 'Unable to update order. Check that the linked payment is PAID.'
            : 'Unable to update order status. Please try again.';
        this.selectedStatuses[order.orderId] = order.status;
        this.updatingOrderId = null;
        this.cdr.markForCheck();
      },
    });
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.customersError = '';

    this.http.get<AdminCustomer[]>('http://localhost:8080/customers/getAll').subscribe({
      next: (customers) => {
        this.customers = customers;
        this.loadingCustomers = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load customers:', error);
        this.customersError = 'Unable to load customers. Please try again.';
        this.loadingCustomers = false;
        this.cdr.markForCheck();
      },
    });
  }

  loadRevenue(): void {
    this.loadingRevenue = true;
    this.revenueError = '';

    this.http.get<AdminPayment[]>('http://localhost:8080/payment/getall').subscribe({
      next: (payments) => {
        this.payments = payments;
        this.totalRevenue = payments
          .filter((payment) => payment.status === 'PAID')
          .reduce((total, payment) => total + payment.amount, 0);
        this.loadingRevenue = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load revenue:', error);
        this.revenueError = 'Unable to load revenue.';
        this.loadingRevenue = false;
        this.cdr.markForCheck();
      },
    });
  }

  logout(): void {
    this.authService.logout();
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }
}
