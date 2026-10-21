import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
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
    // 1. Prevent multiple submissions
    if (this.isSubmitting) {
      return;
    }

    // 2. Validate registration form

    if (form.invalid) {
      form.control.markAllAsTouched();

      const fieldLabels: Record<string, string> = {
        phone: 'Phone number',
        firstName: 'First name',
        lastName: 'Last name',
        email: 'Email address',
        password: 'Password',
        street: 'Street address',
        city: 'City',
        province: 'Province',
        postalCode: 'Postal code',
      };

      const errors: string[] = [];

      for (const [fieldName, label] of Object.entries(fieldLabels)) {
        const control = form.controls[fieldName];

        if (!control || !control.invalid) continue;

        if (control.hasError('required')) {
          errors.push(`${label} is required.`);
        } else if (fieldName === 'phone' && control.hasError('pattern')) {
          errors.push('Phone number must contain exactly 10 digits.');
        } else if (fieldName === 'postalCode' && control.hasError('pattern')) {
          errors.push('Postal code must contain exactly 4 digits.');
        } else if (fieldName === 'email' && control.hasError('email')) {
          errors.push('Please enter a valid email address.');
        } else if (fieldName === 'password' && control.hasError('minlength')) {
          errors.push('Password must be at least 8 characters.');
        } else {
          errors.push(`${label} is invalid.`);
        }
      }

      this.errorMessage = errors.join('\n');
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    let createdUserId: number | null = null;

    try {
      // 3. Create the User account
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

      // 4. Create the Address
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

      // 5. Create the Customer linked to User and Address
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

      // 6. Registration successful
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
