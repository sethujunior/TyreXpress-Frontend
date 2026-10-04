import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Payment, PaymentService } from './payment-service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css'
})
export class PaymentComponent implements OnInit {

  payments: Payment[] = [];
  showForm = false;
  isEditing = false;

  newPayment: Payment = {
    paymentID: '',
    amount: 0,
    method: 'CARD',
    status: 'PENDING',
    orderID: ''
  };

  constructor(private paymentService: PaymentService) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.paymentService.getAll().subscribe({
      next: (data) => this.payments = data,
      error: (err) => console.error('Error loading payments', err)
    });
  }

  openAddForm(): void {
    this.showForm = true;
    this.isEditing = false;
    this.newPayment = {
      paymentID: '',
      amount: 0,
      method: 'CARD',
      status: 'PENDING',
      orderID: ''
    };
  }

  editPayment(payment: Payment): void {
    this.showForm = true;
    this.isEditing = true;
    this.newPayment = { ...payment };
  }

  savePayment(): void {
    if (this.isEditing) {
      this.paymentService.update(this.newPayment).subscribe({
        next: () => {
          this.loadPayments();
          this.showForm = false;
        },
        error: (err) => console.error('Error updating payment', err)
      });
    } else {
      this.paymentService.create(this.newPayment).subscribe({
        next: () => {
          this.loadPayments();
          this.showForm = false;
        },
        error: (err) => console.error('Error creating payment', err)
      });
    }
  }

  deletePayment(id: string): void {
    if (confirm('Are you sure you want to delete this payment?')) {
      this.paymentService.delete(id).subscribe({
        next: () => this.loadPayments(),
        error: (err) => console.error('Error deleting payment', err)
      });
    }
  }

  cancelForm(): void {
    this.showForm = false;
  }
}
