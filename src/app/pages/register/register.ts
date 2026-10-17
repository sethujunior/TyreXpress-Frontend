import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AddressService } from '../../services/address';

interface CreatedUser {
  userId: number;
  email: string;
  role: string;
}

interface CreatedCustomer {
  customerId: number;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly addressService = inject(AddressService);

  form = {
    phone: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    street: '',
    city: '',
    province: '',
    postalCode: '',
    country: 'South Africa',
  };

  isSubmitting = false;
  errorMessage = '';
  successMessage = '';

  async register(form: NgForm): Promise<void> {
    if (form.invalid || this.isSubmitting) {
      form.control.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    let createdUserId: number | null = null;

    try {
      // 1. Create the User account
      const user = await firstValueFrom(
        this.http.post<CreatedUser>('http://localhost:8080/users/create', {
          email: this.form.email.trim(),
          password: this.form.password,
          role: 'CUSTOMER',
        }),
      );

      if (!user.userId) {
        throw new Error('User was created without a valid ID.');
      }

      createdUserId = user.userId;

      // 2. Create the Address
      const address = await firstValueFrom(
        this.addressService.create({
          street: this.form.street.trim(),
          city: this.form.city.trim(),
          province: this.form.province.trim(),
          postalCode: this.form.postalCode.trim(),
        }),
      );

      if (!address.addressId) {
        throw new Error('Address was created without a valid ID.');
      }

      // 3. Create the Customer linked to both records
      const customer = await firstValueFrom(
        this.http.post<CreatedCustomer>('http://localhost:8080/customers/create', {
          firstName: this.form.firstName.trim(),
          lastName: this.form.lastName.trim(),
          phone: this.form.phone.trim(),
          email: this.form.email.trim(),
          user: {
            userId: user.userId,
          },
          address: {
            addressId: address.addressId,
          },
        }),
      );

      if (!customer.customerId) {
        throw new Error('Customer profile was not created correctly.');
      }

      this.successMessage = 'Account created successfully! Redirecting to login...';

      await this.router.navigate(['/login']);
    } catch (error: unknown) {
      console.error('Registration error:', error);

      this.errorMessage =
        createdUserId !== null
          ? 'Registration was only partially completed. Your user account may already exist. Please do not register again with the same email.'
          : 'Unable to create your account. Please check your details and try again.';
    } finally {
      this.isSubmitting = false;
    }
  }
}
