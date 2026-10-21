import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';

export interface OrderLine {
  orderLineId?: number;
  productId: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  orderId?: number;
  totalAmount: number;
  date: string;
  status: 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  customerId: string;
  addressId: string;
  paymentId?: string | null;
  orderLines: OrderLine[];
}

// Set to false when the backend is connected
const USE_DUMMY = true;

const DUMMY_ORDERS: Order[] = [
  {
    orderId: 1, totalAmount: 4200, date: '2026-10-02', status: 'DELIVERED',
    customerId: '1', addressId: '1', paymentId: '1',
    orderLines: [
      { orderLineId: 1, productId: '1', quantity: 4, unitPrice: 1050, lineTotal: 4200 },
    ],
  },
  {
    orderId: 2, totalAmount: 7800, date: '2026-10-10', status: 'SHIPPED',
    customerId: '1', addressId: '1', paymentId: '2',
    orderLines: [
      { orderLineId: 2, productId: '2', quantity: 4, unitPrice: 1500, lineTotal: 6000 },
      { orderLineId: 3, productId: '3', quantity: 1, unitPrice: 1800, lineTotal: 1800 },
    ],
  },
  {
    orderId: 3, totalAmount: 950, date: '2026-10-15', status: 'PENDING',
    customerId: '1', addressId: '2', paymentId: '3',
    orderLines: [
      { orderLineId: 4, productId: '4', quantity: 1, unitPrice: 950, lineTotal: 950 },
    ],
  },
];

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/orders';

  create(order: Order): Observable<Order> {
    return this.http.post<Order>(this.apiUrl, order);
  }

  read(id: number): Observable<Order> {
    if (USE_DUMMY) {
      return of(DUMMY_ORDERS.find((o) => o.orderId === id)!).pipe(delay(300));
    }
    return this.http.get<Order>(`${this.apiUrl}/read/${id}`);
  }

  getAll(): Observable<Order[]> {
    if (USE_DUMMY) return of(DUMMY_ORDERS).pipe(delay(300));
    return this.http.get<Order[]>(`${this.apiUrl}/getAll`);
  }
  getOrdersByCustomer(customerId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/customer/${encodeURIComponent(customerId)}`);
  }

  update(order: Order): Observable<Order> {
    return this.http.put<Order>(`${this.apiUrl}/update`, order);
  }

  delete(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/delete/${id}`);
  }
}