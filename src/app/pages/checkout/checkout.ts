import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';

interface CustomerResponse {
  customerId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: {
    addressId: number;
    street: string;
    city: string;
    province: string;
    postalCode: string;
  } | null;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  readonly cartService = inject(CartService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  readonly items = this.cartService.items;
  readonly subtotal = this.cartService.subtotal;
  readonly itemCount = this.cartService.itemCount;

  customerId: number | null = null;
  addressId: number | null = null;
  loadingCustomer = false;

  customer = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  };

  address = {
    street: '',
    city: '',
    province: '',
    postalCode: '',
    instructions: '',
  };

  // Keep the original address loaded from MySQL
  originalAddress = {
    street: '',
    city: '',
    province: '',
    postalCode: '',
  };

  provinces = [
    'Eastern Cape',
    'Free State',
    'Gauteng',
    'KwaZulu-Natal',
    'Limpopo',
    'Mpumalanga',
    'Northern Cape',
    'North West',
    'Western Cape',
  ];

  errorMessage = '';

  ngOnInit(): void {
    this.loadCustomer();
  }

  loadCustomer(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.errorMessage = 'Please log in to continue.';
      return;
    }

    let user: { userId?: number; role?: string };

    try {
      user = JSON.parse(storedUser);
    } catch {
      this.errorMessage = 'Invalid login information. Please log in again.';
      return;
    }

    if (!user.userId || user.role !== 'CUSTOMER') {
      this.errorMessage = 'Please log in with a customer account.';
      return;
    }

    this.loadingCustomer = true;

    this.http
      .get<CustomerResponse>(`http://localhost:8080/customers/by-user/${user.userId}`)
      .subscribe({
        next: (data) => {
          this.loadingCustomer = false;

          if (!data || !data.customerId) {
            this.errorMessage = 'Customer profile not found.';
            return;
          }

          this.customerId = data.customerId;
          this.addressId = data.address?.addressId ?? null;

          this.customer = {
            firstName: data.firstName ?? '',
            lastName: data.lastName ?? '',
            email: data.email ?? '',
            phone: data.phone ?? '',
          };

          if (data.address) {
            // Store the original saved address separately
            this.originalAddress = {
              street: data.address.street ?? '',
              city: data.address.city ?? '',
              province: data.address.province ?? '',
              postalCode: data.address.postalCode ?? '',
            };

            // Prefill the editable checkout form
            this.address = {
              ...this.address,
              ...this.originalAddress,
            };
          }
        },
        error: (error) => {
          this.loadingCustomer = false;
          console.error('Failed to load customer:', error);
          this.errorMessage = 'Could not load your customer details.';
        },
      });
  }

  formatPrice(amount: number): string {
    return this.cartService.formatPrice(amount);
  }

  continueToPayment(form: NgForm): void {
    this.errorMessage = '';

    if (this.loadingCustomer || this.customerId === null) {
      this.errorMessage = 'Customer details are not ready. Please try again.';
      return;
    }

    if (this.items().length === 0) {
      this.errorMessage = 'Your cart is empty.';
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    const checkoutDetails = {
      customerId: this.customerId,
      addressId: this.addressId,

      customer: { ...this.customer },

      // Address entered by the customer
      address: { ...this.address },

      // Original address saved in MySQL
      originalAddress: { ...this.originalAddress },

      items: this.items().map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        quantity: item.quantity,
        unitPrice: this.cartService.getPrice(item.product),
      })),

      subtotal: this.subtotal(),
    };

    sessionStorage.setItem('tyrexpress_checkout', JSON.stringify(checkoutDetails));

    this.router.navigate(['/payment']);
  }
}
