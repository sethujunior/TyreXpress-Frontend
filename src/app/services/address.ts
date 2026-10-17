import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Address {
  addressId?: number;
  street: string;
  city: string;
  province: string;
  postalCode: string;
}

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8080/addresses';

  create(address: Address): Observable<Address> {
    return this.http.post<Address>(`${this.apiUrl}/create`, address);
  }

  read(id: number): Observable<Address> {
    return this.http.get<Address>(`${this.apiUrl}/read/${id}`);
  }

  getAll(): Observable<Address[]> {
    return this.http.get<Address[]>(`${this.apiUrl}/getAll`);
  }

  update(address: Address): Observable<Address> {
    return this.http.put<Address>(`${this.apiUrl}/update`, address);
  }

  delete(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/delete/${id}`);
  }
}
