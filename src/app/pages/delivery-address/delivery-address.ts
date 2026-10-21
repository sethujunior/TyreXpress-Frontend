import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart';

interface Address {
  addressId: number;
  street: string;
  city: string;
  province: string;
  postalCode: string;
}

interface Customer {
  customerId: number;
  address: {
    addressId: number;
  };
}

@Component({
  selector: 'app-delivery-address',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './delivery-address.html',
  styleUrl: './delivery-address.css',
})
export class DeliveryAddress implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cartService = inject(CartService);

  readonly cartCount = this.cartService.itemCount;

  address: Address = {
    addressId: 0,
    street: '',
    city: '',
    province: '',
    postalCode: '',
  };

  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');

    if (!storedUser) {
      this.router.navigate(['/login']);
      return;
    }

    let user: { userId: number | string; role: string };

    try {
      user = JSON.parse(storedUser);
    } catch {
      this.router.navigate(['/login']);
      return;
    }

    if (!user.userId || user.role !== 'CUSTOMER') {
      this.router.navigate(['/login']);
      return;
    }

    this.loadCustomer(String(user.userId));
  }

  loadCustomer(userId: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.http
      .get<Customer>(`http://localhost:8080/customers/by-user/${encodeURIComponent(userId)}`)
      .subscribe({
        next: (customer) => {
          if (!customer?.address?.addressId) {
            this.errorMessage = 'No delivery address found for this customer.';
            this.loading = false;
            this.cdr.markForCheck();
            return;
          }

          this.loadAddress(customer.address.addressId);
        },
        error: (error) => {
          console.error('Failed to load customer:', error);
          this.errorMessage = 'Unable to load customer information.';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
  }

  loadAddress(addressId: number): void {
    this.http.get<Address>(`http://localhost:8080/addresses/read/${addressId}`).subscribe({
      next: (address) => {
        if (!address) {
          this.errorMessage = 'Delivery address not found.';
        } else {
          this.address = address;
        }

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to load address:', error);
        this.errorMessage = 'Unable to load your delivery address.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  saveAddress(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.address.addressId ||
      !this.address.street.trim() ||
      !this.address.city.trim() ||
      !this.address.province.trim() ||
      !this.address.postalCode.trim()
    ) {
      this.errorMessage = 'Please fill in all address fields.';
      return;
    }

    if (!/^\d{4}$/.test(this.address.postalCode.trim())) {
      this.errorMessage = 'Postal code must contain exactly 4 digits.';
      return;
    }

    this.saving = true;

    this.http.put<Address>('http://localhost:8080/addresses/update', this.address).subscribe({
      next: (updatedAddress) => {
        this.address = updatedAddress;
        this.successMessage = 'Delivery address updated successfully!';
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to update address:', error);
        this.errorMessage = 'Unable to update your address. Please try again.';
        this.saving = false;
        this.cdr.markForCheck();
      },
    });
  }

  logout(): void {
    localStorage.removeItem('user');
    sessionStorage.removeItem('tyrexpress_checkout');
    sessionStorage.removeItem('tyrexpress_pending_order_id');
    this.router.navigate(['/login']);
  }
}
