import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart';

interface CustomerProfile {
  customerId: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

@Component({
  selector: 'app-my-profile',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './my-profile.html',
  styleUrl: './my-profile.css',
})
export class MyProfile implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly cartService = inject(CartService);

  readonly cartCount = this.cartService.itemCount;

  customer: CustomerProfile | null = null;
  editForm: CustomerProfile | null = null;

  loading = true;
  editing = false;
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

    this.loadProfile(String(user.userId));
  }

  loadProfile(userId: string): void {
    this.loading = true;
    this.errorMessage = '';

    this.http
      .get<CustomerProfile>(`http://localhost:8080/customers/by-user/${encodeURIComponent(userId)}`)
      .subscribe({
        next: (customer) => {
          this.customer = customer;

          if (!customer) {
            this.errorMessage = 'Customer profile not found.';
          }

          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Failed to load profile:', error);
          this.errorMessage = 'Unable to load your profile.';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
  }

  editProfile(): void {
    if (!this.customer) return;

    this.editForm = { ...this.customer };
    this.editing = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelEdit(): void {
    this.editing = false;
    this.editForm = null;
    this.errorMessage = '';
  }

  saveProfile(): void {
    if (!this.editForm || this.saving) return;

    const form = this.editForm;

    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      this.errorMessage = 'Please fill in all fields.';
      return;
    }

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.http.put<CustomerProfile>('http://localhost:8080/customers/update', form).subscribe({
      next: (updatedCustomer) => {
        this.customer = updatedCustomer;
        this.editForm = null;
        this.editing = false;
        this.saving = false;
        this.successMessage = 'Profile updated successfully!';
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Failed to update profile:', error);
        this.errorMessage = 'Unable to update your profile.';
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
