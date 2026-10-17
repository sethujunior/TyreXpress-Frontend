import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';

import { AddressService } from '../../services/address';
import { OrderService, Order } from '../../services/order';
import { PaymentService } from './payment-service';
import { CartService } from '../../services/cart';

interface CheckoutItem {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number | null;
}

interface DeliveryAddress {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  instructions?: string;
}

interface CheckoutDetails {
  customerId: number;
  addressId: number | null;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  address: DeliveryAddress;
  originalAddress?: DeliveryAddress;
  items: CheckoutItem[];
  subtotal: number;
}

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class PaymentComponent implements OnInit {
  checkout: CheckoutDetails | null = null;
  selectedMethod: 'CARD' | 'EFT' | 'CASH' = 'CARD';
  errorMessage = '';
  successMessage = '';
  isProcessing = false;
  orderNumber: number | null = null;

  private readonly router = inject(Router);
  private readonly addressService = inject(AddressService);
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly cartService = inject(CartService);
  private readonly cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    const storedCheckout = sessionStorage.getItem('tyrexpress_checkout');

    if (!storedCheckout) {
      this.router.navigate(['/checkout']);
      return;
    }

    try {
      const data = JSON.parse(storedCheckout) as CheckoutDetails;

      if (
        !data.customerId ||
        !Array.isArray(data.items) ||
        data.items.length === 0 ||
        !Number.isFinite(data.subtotal) ||
        data.subtotal < 0
      ) {
        this.router.navigate(['/checkout']);
        return;
      }

      this.checkout = data;
    } catch {
      this.router.navigate(['/checkout']);
    }
  }

  formatPrice(amount: number): string {
    return (
      'R ' +
      amount.toLocaleString('en-ZA', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  private addressChanged(data: CheckoutDetails): boolean {
    if (!data.addressId || !data.originalAddress) {
      return true;
    }

    const fields: (keyof DeliveryAddress)[] = ['street', 'city', 'province', 'postalCode'];

    return fields.some(
      (field) =>
        (data.address[field] ?? '').trim() !== (data.originalAddress?.[field] ?? '').trim(),
    );
  }

  private async getDeliveryAddressId(data: CheckoutDetails): Promise<number> {
    if (!this.addressChanged(data) && data.addressId) {
      return data.addressId;
    }

    const savedAddress = await firstValueFrom(
      this.addressService.create({
        street: data.address.street,
        city: data.address.city,
        province: data.address.province,
        postalCode: data.address.postalCode,
      }),
    );

    if (!savedAddress.addressId) {
      throw new Error('The delivery address was not saved correctly.');
    }

    return savedAddress.addressId;
  }

  async continuePayment(): Promise<void> {
    if (!this.checkout || this.isProcessing || this.successMessage) {
      return;
    }

    this.errorMessage = '';
    this.isProcessing = true;

    try {
      const data = this.checkout;

      const invalidItem = data.items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0 ||
          item.unitPrice === null ||
          !Number.isFinite(item.unitPrice) ||
          item.unitPrice < 0,
      );

      if (invalidItem) {
        throw new Error('Some products do not have valid prices. Please review your cart.');
      }

      // If an order was already created, reuse it on retry.
      const pendingOrderId = sessionStorage.getItem('tyrexpress_pending_order_id');

      let orderId: number;

      if (pendingOrderId) {
        orderId = Number(pendingOrderId);

        if (!Number.isInteger(orderId) || orderId <= 0) {
          throw new Error('The saved order reference is invalid. Please contact support.');
        }
      } else {
        const addressId = await this.getDeliveryAddressId(data);

        const today = new Date();
        const localDate = [
          today.getFullYear(),
          String(today.getMonth() + 1).padStart(2, '0'),
          String(today.getDate()).padStart(2, '0'),
        ].join('-');

        const order: Order = {
          totalAmount: data.subtotal,
          date: localDate,
          status: 'PENDING',
          customerId: String(data.customerId),
          addressId: String(addressId),
          paymentId: null,
          orderLines: data.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice as number,
            lineTotal: Number(((item.unitPrice as number) * item.quantity).toFixed(2)),
          })),
        };

        const savedOrder = await firstValueFrom(this.orderService.create(order));

        if (!savedOrder.orderId) {
          throw new Error(
            'The order response did not include an order ID. Check your orders before trying again.',
          );
        }

        orderId = savedOrder.orderId;

        // Save the ID before attempting payment creation.
        sessionStorage.setItem('tyrexpress_pending_order_id', String(orderId));
      }

      console.log('Creating payment for order:', orderId);

      const savedPayment = await firstValueFrom(
        this.paymentService
          .create({
            amount: data.subtotal,
            method: this.selectedMethod,
            status: 'PENDING',
            orderID: String(orderId),
          })
          .pipe(timeout(15000)),
      );
      console.log('Payment response received:', savedPayment);

      this.orderNumber = orderId;
      this.successMessage =
        `Order #${orderId} has been placed successfully. ` +
        'Your payment is pending confirmation.';

      sessionStorage.removeItem('tyrexpress_pending_order_id');
      sessionStorage.removeItem('tyrexpress_checkout');
      this.cartService.clearCart();
    } catch (error: unknown) {
      console.error('Checkout error:', error);

      this.errorMessage =
        error instanceof Error && !(error as any).status
          ? error.message
          : 'Unable to complete your order. Please try again.';

      if (sessionStorage.getItem('tyrexpress_pending_order_id')) {
        this.errorMessage += ' Your order may already be saved. Do not start another checkout.';
      }
    } finally {
      this.isProcessing = false;
      this.cdr.markForCheck();
    }
  }
}
