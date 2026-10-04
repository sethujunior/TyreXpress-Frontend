import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Payment {
  paymentID: string;
  amount: number;
  method: string;
  status: string;
  orderID: string;
}

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private apiUrl = 'http://localhost:8080/payment';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.apiUrl}/getall`);
  }

  create(payment: Payment): Observable<Payment> {
    return this.http.post<Payment>(`${this.apiUrl}/create`, payment);
  }

  update(payment: Payment): Observable<Payment> {
    return this.http.put<Payment>(`${this.apiUrl}/update`, payment);
  }

  delete(id: string): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/delete/${id}`);
  }
}
