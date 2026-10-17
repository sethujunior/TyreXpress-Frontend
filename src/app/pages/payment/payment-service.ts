import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Payment {
  paymentID?: number;
  amount: number;
  method: 'CARD' | 'EFT' | 'CASH';
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  orderID: string;
}

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private apiUrl = 'http://localhost:8080/payment';

  constructor(private http: HttpClient) {}

  create(payment: Payment): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/create`, payment);
  }

  getAll(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/getall`);
  }

  read(id: number): Observable<Payment> {
    return this.http.get<Payment>(`${this.apiUrl}/read/${id}`);
  }

  update(payment: Payment): Observable<Payment> {
    return this.http.put<Payment>(`${this.apiUrl}/update`, payment);
  }

  delete(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/delete/${id}`);
  }
}
